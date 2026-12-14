const {
  app,
  safeStorage,
  BrowserWindow,
  ipcMain,
  dialog,
  clipboard,
  powerMonitor,
  session,
  Tray,
  Menu,
  globalShortcut,
  nativeImage,
  screen,
} = require("electron");
const path = require("path"),
  fs = require("fs"),
  { randomUUID, createHash } = require("crypto");
const historyStore = require("./history");
const v = require("./crypto"),
  { check } = v,
  r = require("./records");
const page = path.join(__dirname, "ui", "index.html"),
  url = require("url").pathToFileURL(page).href;
if (process.env.PORTABLE_EXECUTABLE_DIR && app.isPackaged) {
  const dir = path.join(process.env.PORTABLE_EXECUTABLE_DIR, "AurorasData");
  fs.mkdirSync(dir, { recursive: true });
  app.setPath("userData", dir);
} else if (!app.commandLine.hasSwitch("user-data-dir")) {
  // Keep existing profiles accessible after the public product rename.
  const legacy = path.join(app.getPath("appData"), "Auroras Vault");
  fs.mkdirSync(legacy, { recursive: true });
  app.setPath("userData", legacy);
}
const managed = app.getPath("userData"),
  prefs = path.join(managed, "preferences.json");
const locations = require("./locations");
let external = null;
function walletRoot() {
  return external ? locations.verify(external) : managed;
}
let win,
  tray,
  s,
  busy = false,
  epoch = 0,
  last = 0,
  clearTimer,
  digest,
  exiting = false,
  generated,
  settings = { theme: "system", close: "ask", minimize: false, startup: false },
  conflicts = [];
const storage = require("./storage"),
  privacy = require("./privacy");
function sessionView() {
  return {
    ...r.view({ ...s.data, level: privacy.effective(s) }),
    walletId: s.id,
    savedLevel: s.data.level,
    versions: historyStore.inventory(walletRoot(), s.id),
    temporary: s.temporary ?? null,
    policy: privacy.policy(s),
  };
}
const hash = (x) => createHash("sha256").update(x).digest("hex");
async function clear() {
  clearTimeout(clearTimer);
  const expected = digest;
  if (!expected) return;
  try {
    const current = await clipboard.readText();
    if (expected === digest && expected === hash(current)) clipboard.clear();
  } catch {
  } finally {
    if (expected === digest) digest = null;
  }
}
async function copy(value) {
  const token = epoch,
    seconds = privacy.policy(s).clip;
  clearTimeout(clearTimer);
  digest = null;
  await clipboard.writeText(value);
  digest = hash(value);
  if (epoch !== token) await clear();
  else if (seconds) clearTimer = setTimeout(clear, seconds * 1000);
}
let destination = null;
function lock(refresh = true, target = null) {
  destination = target;
  finishQuick(false);
  epoch++;
  s?.key.fill(0);
  s = null;
  generated = null;
  clear();
  if (refresh && win && !win.isDestroyed())
    win.webContents.reloadIgnoringCache();
  menu();
}
const { accountStore, support } = require("./account");
const localAccounts = support(
  process.platform,
  process.env.PORTABLE_EXECUTABLE_DIR,
)
  ? accountStore(managed, safeStorage)
  : null;
function list() {
  let wallets = [],
    unavailable = false;
  try {
    wallets = locations.wallets(walletRoot());
  } catch {
    unavailable = true;
  }
  return {
    settings,
    accountEnabled: !!(s && !external && localAccounts?.exists(s.id)),
    version: app.getVersion(),
    conflicts,
    windows:
      process.platform === "win32" && !process.env.PORTABLE_EXECUTABLE_DIR,
    wallets,
    external: !!external,
    unavailable,
    location: external?.root || "Application data",
  };
}
const audit = require("./audit");
function persist(next, event, rewrap = false) {
  if (!rewrap) next = { ...next, data: audit.record(next.data, event) };

  next.stamp = storage.save(walletRoot(), next, s?.data.retention, rewrap);
  if (s && s.key !== next.key) s.key.fill(0);
  s = next;
  menu();
}
function select() {
  return dialog.showOpenDialogSync(win, { properties: ["openFile"] })?.[0];
}
const factors = require("./factors"),
  rsa = require("./asymmetric");
function credential(mode, password) {
  if (mode === undefined || mode === 0) return password;
  check([1, 2, 3].includes(mode));
  const file = dialog.showOpenDialogSync(win, {
    title:
      mode === 3
        ? "Select wallet RSA private key (PKCS#8)"
        : "Select dedicated Auroras key file",
    properties: ["openFile"],
  })?.[0];
  check(file);
  const bytes = v.read(file, mode === 3 ? 16384 : 44);
  try {
    return mode === 3
      ? rsa.parse(bytes)
      : factors.combine(mode, password, bytes);
  } finally {
    bytes.fill(0);
  }
}
function output(bytes, plain, keyFile = false) {
  if (
    plain &&
    dialog.showMessageBoxSync(win, {
      type: "warning",
      message:
        "This writes unencrypted data outside your wallet. Use a private location.",
      buttons: ["Cancel", "Save unencrypted"],
      cancelId: 0,
    }) !== 1
  )
    return false;
  const target = dialog.showSaveDialogSync(win, {
    defaultPath:
      keyFile === "rsa"
        ? "Auroras-private.pem"
        : keyFile
          ? "Auroras.key"
          : plain
            ? "export.txt"
            : "backup.aurvault",
    properties: ["showOverwriteConfirmation"],
  });
  if (!target) return false;
  const parent = fs.realpathSync.native(path.dirname(target));
  for (const reserved of [managed, walletRoot()])
    check(!locations.contains(fs.realpathSync.native(reserved), parent));
  check(!fs.existsSync(target));
  if (plain)
    fs.writeFileSync(target, bytes, { flag: "wx", mode: 0o600, flush: true });
  else v.atomic(target, bytes);
  return true;
}
async function action(op, a) {
  check(a && Object.getPrototypeOf(a) === Object.prototype);
  if (op === "lock") {
    const target =
      s &&
      (a.target === "create" ||
        a.target === "restore" ||
        (typeof a.target === "string" && /^[a-f0-9-]{36}$/.test(a.target)))
        ? a.target
        : null;
    lock(true, target);
    return true;
  }
  if (s && privacy.expired(s, last, Date.now())) {
    lock();
    throw Error();
  }
  if (op === "fitSetup") {
    if (s || quick) return false;
    check(Number.isSafeInteger(a.height) && a.height > 0 && a.height <= 8192);
    if (win.isMaximized()) win.unmaximize();
    win.setMinimumSize(420, 300);
    const area = screen.getDisplayMatching(win.getBounds()).workArea;
    const height = Math.min(a.height, area.height - 66);
    win.setContentSize(484, Math.max(300, height));
    win.center();
    compact = true;
    return true;
  }
  if (op === "activity") {
    if (s) last = Date.now();
    return true;
  }
  if (op === "list") {
    const result = { ...list(), destination };
    destination = null;
    return result;
  }
  if (op === "finishQuick") {
    check(typeof a.hide === "boolean");
    finishQuick(a.hide);
    return true;
  }
  check(!busy);
  busy = true;
  const token = epoch,
    live = () => check(token === epoch);
  try {
    const accounts = external ? null : localAccounts;
    if (op === "location") {
      check(!s && typeof a.external === "boolean");
      if (a.external) {
        const selected = dialog.showOpenDialogSync(win, {
          title: "Choose a private local folder for Auroras Wallets",
          properties: ["openDirectory", "createDirectory"],
        })?.[0];
        if (!selected) return false;
        live();
        external = locations.select(selected, managed);
      } else external = null;
      return list();
    }
    if (op === "settings") {
      check(s || a.startup === settings.startup);
      check(
        ["system", "light", "dark"].includes(a.theme) &&
          ["ask", "tray", "exit"].includes(a.close) &&
          typeof a.minimize === "boolean" &&
          typeof a.startup === "boolean",
      );
      if (a.startup !== settings.startup) {
        check(
          process.platform === "win32" && !process.env.PORTABLE_EXECUTABLE_DIR,
        );
        app.setLoginItemSettings({ openAtLogin: a.startup, args: ["--tray"] });
      }
      settings = {
        theme: a.theme,
        close: a.close,
        minimize: a.minimize,
        startup: a.startup,
      };
      v.atomic(prefs, JSON.stringify(settings));
      return list();
    }
    if (op === "newPrivateKey") {
      const bytes = await rsa.generate();
      try {
        live();
        return output(bytes, true, "rsa");
      } finally {
        bytes.fill(0);
      }
    }
    if (op === "newKeyFile") {
      const bytes = factors.generate();
      try {
        return output(bytes, true, true);
      } finally {
        bytes.fill(0);
      }
    }
    if (!s) {
      let next;
      if (op === "accountUnlock") {
        check(accounts);
        const next = await accounts.unlock(a.id, live);
        try {
          live();
          r.validate(next.data);
        } catch (error) {
          next.key.fill(0);
          throw error;
        }
        s = next;
        last = Date.now();
        menu();
        return { method: next.method, data: sessionView() };
      }
      if (op === "create") {
        check(r.text(a.name).trim());
        next = await v.create(
          r.initialize(a),
          credential(a.method, a.password),
        );
      } else {
        if (op === "revisions") return historyStore.list(walletRoot(), a.id);
        check(["unlock", "restore", "revision", "verifyBackup"].includes(op));
        let file;
        if (op === "revision") {
          check(historyStore.list(walletRoot(), a.id).includes(a.revision));
          file = path.join(
            historyStore.directory(walletRoot(), a.id),
            a.revision,
          );
        } else
          file =
            op === "unlock" ? storage.walletPath(walletRoot(), a.id) : select();
        if (!file) return false;
        check(fs.lstatSync(file).isFile());
        const bytes = v.read(file);
        const secret = credential(a.method, a.password);
        next = await v.decode(bytes, secret);
        try {
          r.validate(next.data);
          live();
          if (op === "verifyBackup") return true;
        } catch (error) {
          next.key.fill(0);
          throw error;
        } finally {
          if (op !== "unlock") next.key.fill(0);
        }
        if (op === "restore" || op === "revision") {
          next = await v.create(next.data, secret);
        }
        if (op === "unlock") {
          next.stamp = storage.stamp(bytes);
          next.id = a.id;
        }
      }
      walletRoot();
      next.method = a.method || 0;
      live();
      last = Date.now();
      if (!next.id) {
        next.id = randomUUID();
        persist(next, op);
      } else {
        s = next;
        menu();
      }
      return sessionView();
    }
    const level = privacy.effective(s);
    const auth = async () => {
      check(a.password !== null);
      const secret = credential(s.method, a.password);
      await v.verify(s, secret);
      live();
      return secret;
    };
    if (op === "duplicateWallet") {
      check(s.data.level !== 4);
      const secret = await auth();
      const result = await require("./wallets").duplicate(
        s.data,
        a.name,
        secret,
        live,
        walletRoot,
      );
      return result;
    }
    if (op === "accountEnroll") {
      check(accounts);
      await auth();
      check(
        dialog.showMessageBoxSync(win, {
          type: "warning",
          message:
            "Allow this Windows account to unlock this wallet without portable factors? Other software running as you may access it. This does not verify Windows Hello.",
          buttons: ["Cancel", "Allow account access"],
          cancelId: 0,
        }) === 1,
      );
      live();
      await accounts.enroll(s, live);
      live();
      return list();
    }
    if (op === "inspect") {
      await auth();
      return {
        ...audit.inspect(s.data),
        versions: historyStore.list(walletRoot(), s.id).length,
      };
    }
    if (op === "timers") {
      check(level > 0);
      const updated = privacy.validate(level, a.timers);
      await auth();
      const timers = { ...s.data.timers, [level]: updated };
      await clear();
      live();
      persist({ ...s, data: { ...s.data, timers } }, op);
      return sessionView();
    }
    if (op === "profile") {
      const requested = r.level(a.level);
      if (requested < s.data.level || a.duration !== undefined) await auth();
      generated = null;
      await clear();
      live();
      if (a.duration !== undefined) {
        check(requested === 0 && s.data.level !== 0);
        s.temporary = privacy.temporary(a.duration, Date.now());
        menu();
      } else {
        try {
          persist(
            {
              ...s,
              temporary: null,
              data: { ...s.data, level: requested },
            },
            op,
          );
        } catch (error) {
          if (requested > level) lock();
          throw error;
        }
      }
      return sessionView();
    }
    if (op === "password" || op === "rotate") {
      const secret = await auth();
      if (op === "rotate" || accounts?.exists(s.id)) {
        const replacement =
          op === "rotate" ? secret : credential(a.method, a.next);
        const next = await v.create(s.data, replacement);
        await v.verify(next, replacement);
        live();
        persist(
          {
            ...s,
            ...next,
            method: op === "rotate" ? s.method : a.method || 0,
          },
          op,
        );
        if (accounts?.exists(s.id)) {
          try {
            accounts.forget(s.id);
          } catch {
            return { cleanupFailed: true };
          }
        }
      } else {
        const replacement = credential(a.method, a.next);
        const header = await v.wrap(s.key, replacement);
        await v.verify({ header, key: s.key }, replacement);
        live();
        persist({ ...s, header, method: a.method || 0 }, op, true);
      }
      return true;
    }
    if (op === "exportJSON") {
      check(level < 4);
      if (level >= 2) await auth();
      return output(
        Buffer.from(JSON.stringify({ version: 1, wallet: s.data })),
        true,
      );
    }
    if (op === "exportEncrypted") {
      check(level < 4);
      if (level >= 2) await auth();
      const portable = await v.create(s.data, credential(a.method, a.next));
      try {
        live();
        return output(v.encode(portable), false);
      } finally {
        portable.key.fill(0);
      }
    }
    if (op === "backup") {
      check(level < 4);
      if (level >= 2) await auth();
      const bytes = v.encode(s);
      return output(bytes, false);
    }
    if (op === "generate") {
      generated = r.generate(a.kind, a.length);
      return generated;
    }
    if (op === "copyGenerated") {
      check(level < 4 && generated);
      await copy(generated);
      return true;
    }
    if (op === "environmentVersion") {
      if (level >= 3) await auth();
      return require("./studio").readVersion(s.data, a.id, a.version);
    }
    if (op === "revealAll") {
      const record = s.data.records.find((x) => x.id === a.id && !x.trash);
      check(record);
      if (level >= 3) await auth();
      return record.fields.filter((f) => !f.file).map((f) => [f.id, f.value]);
    }
    if (["copy", "reveal", "exportFile"].includes(op)) {
      const record = s.data.records.find((x) => x.id === a.id && !x.trash);
      let f = record?.fields.find((x) => x.id === a.field);
      check(f);
      if (op !== "reveal") check(level < 4);
      if (level >= 3 || (level === 2 && op === "exportFile")) await auth();
      if (
        op !== "reveal" &&
        record.category === "Environment" &&
        f.key === "dotenv" &&
        !f.file
      )
        f = { ...f, value: require("./links").resolve(s.data, f.value) };
      if (op === "exportFile")
        return output(
          f.file ? Buffer.from(f.value, "base64") : Buffer.from(f.value),
          true,
        );
      if (op === "copy") {
        const value = f.file
          ? new TextDecoder("utf-8", { fatal: true }).decode(
              Buffer.from(f.value, "base64"),
            )
          : f.value;
        check(!value.includes("\0"));
        await copy(value);
        return true;
      }
      check(!f.file);
      return f.value;
    }
    const d = structuredClone(s.data),
      entry = d.records.find((x) => x.id === a.id);
    switch (op) {
      case "template":
        r.template(d, a.name, a.id);
        break;
      case "removeTemplate": {
        const index = d.templates.findIndex((t) => t.id === a.id);
        check(index >= 0);
        d.templates.splice(index, 1);
        break;
      }
      case "organize":
        r.organize(d, a);
        break;
      case "retention":
        check([0, 3, 10, 30].includes(a.count));
        await auth();
        d.retention = a.count;
        break;
      case "rename":
        check(r.text(a.name).trim());
        d.name = a.name;
        if (a.badge !== undefined) d.badge = a.badge;
        break;
      case "save":
        r.update(d, a.record);
        break;
      case "attach": {
        check(entry && !entry.trash);
        const file = select();
        if (!file) return false;
        entry.fields.push({
          id: randomUUID(),
          key: "File",
          file: path.basename(file),
          value: v.read(file, 2097152).toString("base64"),
        });
        break;
      }
      case "duplicate": {
        const clone = structuredClone(entry);
        clone.id = randomUUID();
        delete clone.versions;
        clone.title += " copy";
        clone.fields.forEach((f) => (f.id = randomUUID()));
        d.records.unshift(clone);
        break;
      }
      case "trash":
      case "restoreRecord":
        entry.trash = op === "trash";
        break;
      case "purge":
        check(entry.trash);
        d.records.splice(d.records.indexOf(entry), 1);
        break;
      case "ssh":
        await require("./ssh")(d, a);
        break;
      default:
        throw Error();
    }
    live();
    persist({ ...s, data: r.validate(d) }, op);
    return sessionView();
  } finally {
    busy = false;
  }
}
ipcMain.handle("vault", async (e, op, args) => {
  try {
    check(
      e.sender === win.webContents &&
        e.senderFrame === win.webContents.mainFrame &&
        e.senderFrame.url === url,
    );
    return { result: await action(op, args) };
  } catch {
    return { error: true };
  }
});
let quick;
function finishQuick(hide) {
  if (!quick) return;
  const previous = quick;
  quick = null;
  win.setAlwaysOnTop(false);
  win.setBounds(previous.bounds);
  win.setMinimumSize(820, 620);
  if (previous.maximized) win.maximize();
  if (hide && !previous.visible) win.hide();
}
function show(name) {
  if (name === "Search" && s) {
    if (!quick) {
      quick = {
        bounds: win.getNormalBounds(),
        maximized: win.isMaximized(),
        visible: win.isVisible() && !win.isMinimized(),
      };
      win.unmaximize();
      win.setMinimumSize(490, 340);
      win.setSize(640, 490);
      win.center();
      win.setAlwaysOnTop(true);
    }
  } else finishQuick(false);

  win.restore();
  win.show();
  win.focus();
  if (s && name) win.webContents.send("navigate", name);
}
const routes = [
  "Open",
  "Search",
  "New secret",
  "Environment Studio",
  "SSH keys",
  "Generators",
  "Settings",
];
let compact = true;
function menu() {
  if (s && compact) {
    compact = false;
    const area = screen.getDisplayMatching(win.getBounds()).workArea;
    win.setMinimumSize(820, 620);
    win.setSize(Math.min(1160, area.width), Math.min(790, area.height));
    win.center();
  }
  if (!tray) return;
  const state = !s
    ? "Locked"
    : privacy.effective(s) === 0
      ? "Trusted Workspace"
      : "Unlocked";
  tray.setImage(
    nativeImage
      .createFromPath(
        path.join(
          __dirname,
          "ui",
          (!s ? "locked" : privacy.effective(s) === 0 ? "trusted" : "open") +
            ".png",
        ),
      )
      .resize({ width: 20, height: 20 }),
  );
  tray.setToolTip("Veyra · " + state);
  tray.setContextMenu(
    Menu.buildFromTemplate([
      ...routes.map((label) => ({ label, click: () => show(label) })),
      {
        label: "Privacy profile",
        enabled: !!s,
        submenu: [
          "Trusted Workspace",
          "Relaxed",
          "Standard",
          "High Privacy",
          "Maximum Privacy",
        ].map((label, i) => ({
          label,
          type: "radio",
          checked: !!s && privacy.effective(s) === i,
          click: () => show("privacy" + i),
        })),
      },
      { label: "Lock all wallets", click: () => lock() },
      { label: "Exit application", click: () => app.quit() },
    ]),
  );
}
if (!app.requestSingleInstanceLock()) app.quit();
else {
  app.on("second-instance", () => win && show());
  app.on("before-quit", (e) => {
    if (exiting) return;
    if (digest) {
      e.preventDefault();
      const pending = clear();
      const prior = s;
      s = null;
      epoch++;
      prior?.key.fill(0);
      pending.finally(() => app.quit());
      return;
    }
    exiting = true;
    lock(false);
    globalShortcut.unregisterAll();
    tray?.destroy();
    tray = null;
  });
  app.whenReady().then(() => {
    fs.mkdirSync(managed, { recursive: true });
    try {
      settings = JSON.parse(v.read(prefs, 4096));
    } catch {}
    session.defaultSession.setPermissionRequestHandler((_, __, cb) =>
      cb(false),
    );
    session.defaultSession.setPermissionCheckHandler(() => false);
    session.defaultSession.webRequest.onBeforeRequest((details, cb) =>
      cb({
        cancel: ![
          url,
          ...[
            "splash.png",
            "icons.js",
            "desktop.css",
            "icon.png",
            "env.js",
            "config.js",
            "generated/theme.js",
            "generated/theme.css",
            "app.js",
            "style.css",
          ].map((x) => new URL(x, url).href),
        ].includes(details.url),
      }),
    );
    const icon = nativeImage.createFromPath(
      path.join(__dirname, "ui", "icon.png"),
    );
    win = new BrowserWindow({
      width: 484,
      height: 460,
      useContentSize: true,
      minWidth: 420,
      minHeight: 300,
      backgroundColor: "#150c26",
      icon,
      show: !process.argv.includes("--tray"),
      webPreferences: {
        sandbox: true,
        nodeIntegration: false,
        contextIsolation: true,
        devTools: !app.isPackaged,
        additionalArguments: ["--auroras-version=" + app.getVersion()],
        preload: path.join(__dirname, "preload.js"),
      },
    });
    win.removeMenu();
    win.webContents.setWindowOpenHandler(() => ({ action: "deny" }));
    win.webContents.on("will-navigate", (e) => e.preventDefault());
    win.webContents.on("render-process-gone", () => lock());
    win.webContents.on("did-start-loading", () => {
      if (s) lock(false);
    });
    tray = new Tray(icon.resize({ width: 20, height: 20 }));
    tray.on("double-click", () => show());
    menu();
    win.on("minimize", () => {
      if (settings.minimize) win.hide();
    });
    win.on("close", async (e) => {
      if (exiting) return;
      e.preventDefault();
      if (quick) {
        win.webContents.send("navigate", "dismiss");
        return;
      }
      let mode = settings.close;
      if (mode === "ask") {
        const result = await dialog.showMessageBox(win, {
          checkboxLabel: "Remember my choice",
          message: "Close Veyra?",
          buttons: ["Keep running in tray", "Exit completely", "Cancel"],
          cancelId: 2,
        });
        mode = ["tray", "exit", "cancel"][result.response];
        if (result.checkboxChecked && mode !== "cancel") {
          settings.close = mode;
          v.atomic(prefs, JSON.stringify(settings));
        }
      }
      if (mode === "tray") win.hide();
      else if (mode === "exit") app.quit();
    });
    for (const event of ["lock-screen", "suspend"])
      powerMonitor.on(event, () => lock());
    setInterval(() => {
      if (s && external) {
        try {
          walletRoot();
        } catch {
          lock();
          return;
        }
      }
      if (s && privacy.expired(s, last, Date.now())) lock();
    }, 1000);
    for (const [key, name] of Object.entries({
      V: "Open",
      K: "Search",
      N: "New secret",
      P: "Generators",
      E: "Environment Studio",
      S: "SSH keys",
      L: "Lock",
    })) {
      const shortcut = (key === "L" ? "Ctrl+Shift+" : "Ctrl+Alt+") + key;
      if (
        !globalShortcut.register(shortcut, () =>
          name === "Lock" ? lock() : show(name),
        )
      )
        conflicts.push(shortcut);
    }
    win.loadFile(page);
  });
}
