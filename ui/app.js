"use strict";
const main = document.querySelector("main"),
  statusLine = document.querySelector("footer"),
  profiles = [
    "0 · Trusted Workspace",
    "1 · Relaxed",
    "2 · Standard",
    "3 · High Privacy",
    "4 · Maximum Privacy",
  ];
let info,
  data,
  page = "Overview",
  content,
  query = "",
  noticeTimer,
  hideTimer;
function el(tag, ...children) {
  const e = document.createElement(tag);
  e.append(...children);
  return e;
}
function group(cls, ...children) {
  const e = el("div", ...children);
  e.className = cls;
  return e;
}
const row = (...c) => group("row", ...c),
  box = (...c) => group("box", ...c),
  label = (t, e) => {
    if (!e.hasAttribute("aria-label")) e.setAttribute("aria-label", t);
    return el("label", t, e);
  };
function notify(msg) {
  clearTimeout(noticeTimer);
  statusLine.textContent = msg;
  noticeTimer = setTimeout(() => (statusLine.textContent = ""), 4000);
}
function button(t, fn, primary = false) {
  const b = el("button", t);
  if (primary) b.className = "primary";
  if (Object.hasOwn(symbols, t)) b.prepend(glyph(symbols[t]));
  b.onclick = async () => {
    b.disabled = true;
    try {
      await fn();
    } catch {
      notify("Unable to complete. Check credentials, input and file limits.");
    } finally {
      b.disabled = false;
    }
  };
  return b;
}
function input(h = "", value = "", type = "text") {
  const e = el(type === "area" ? "textarea" : "input");
  if (type !== "area") e.type = type;
  e.autocomplete = "off";
  e.spellcheck = false;
  e.placeholder = h;
  e.setAttribute("aria-label", h);
  e.value = value;
  return e;
}
function select(options, value) {
  const e = el("select");
  options.forEach((x) => e.append(el("option", x)));
  e.value = value;
  return e;
}
async function call(op, args) {
  const response = await vault[op](args);
  if (response.error) throw Error();
  return response.result;
}
let activeMethod = 0;
const methods = [
  "Master password",
  "Key file only",
  "Password + key file",
  "RSA private key",
];
function factorsPicker(p, repeat) {
  const method = select(methods, methods[0]);
  method.setAttribute("aria-label", "Authentication method");
  method.onchange = () => {
    p.disabled = repeat.disabled = [1, 3].includes(method.selectedIndex);
    generate.textContent =
      method.selectedIndex === 3
        ? "Generate RSA private key"
        : "Generate key file";
    if (p.disabled) p.value = repeat.value = "";
  };
  const generate = button("Generate key file", async () => {
    if (await call(method.selectedIndex === 3 ? "newPrivateKey" : "newKeyFile"))
      notify("Saved. Select this file when prompted.");
  });
  return { method, generate };
}
function promptPassword() {
  return new Promise((resolve) => {
    const modal = el("dialog"),
      p = input("Master password", "", "password");
    modal.append(
      el("h3", "Confirm · " + methods[activeMethod]),
      p,
      row(
        button("Cancel", () => modal.close()),
        button("Continue", () => modal.close("yes"), true),
      ),
    );
    p.disabled = [1, 3].includes(activeMethod);
    modal.onclose = () => {
      const password = p.value;
      p.value = "";
      modal.remove();
      resolve(modal.returnValue === "yes" ? password : null);
    };
    document.body.append(modal);
    modal.showModal();
  });
}
async function authorized(op, args = {}, threshold = 3) {
  const password = data.level >= threshold ? await promptPassword() : undefined;
  if (password === null) throw Error();
  return call(op, { ...args, password });
}
const system = matchMedia("(prefers-color-scheme: light)");
function mark() {
  return document.documentElement.classList.contains("light")
    ? "logo-light.svg"
    : "logo.svg";
}
function theme() {
  document.documentElement.classList.toggle(
    "light",
    info.settings.theme === "light" ||
      (info.settings.theme === "system" && system.matches),
  );
  for (const img of main.querySelectorAll("img:not(.splash img)"))
    img.src = mark();
}
system.onchange = () => {
  if (info) theme();
};
const symbols = {
  Overview: "house",
  "All secrets": "vault",
  Favorites: "star",
  Collections: "folders",
  Servers: "server",
  "Recently Used": "clock-3",
  Trash: "trash-2",
  "Environment Studio": "file-code-2",
  "SSH keys": "key-round",
  "SSH configuration": "square-terminal",
  "Hosts files": "network",
  Generators: "wand-sparkles",
  Wallets: "wallet",
  "Import and Export": "arrow-right-left",
  Backups: "hard-drive-download",
  Security: "shield-check",
  Settings: "settings",
  "Help and About": "circle-help",
  "New secret": "plus",
  Lock: "lock-keyhole",
  "New server": "server",
  "Generate password": "wand-sparkles",
  "Generate SSH key": "file-key-2",
  "Create environment": "file-plus-2",
  "Import .env": "upload",
  "Import wallet": "wallet",
  "Manage backups": "archive",
  "Security review": "shield-check",
  "Choose folder": "folder-open",
  "Import backup": "download",
  Continue: "arrow-right",
  Back: "arrow-left",
  "Create wallet": "circle-plus",
  "Save record": "save",
  "Save environment": "save",
  "Add variable": "plus",
  "Add field": "plus",
  "Link field": "link-2",
  "Move up": "arrow-up",
  "Duplicate variable": "copy",
  "Duplicate field": "copy",
  "Remove variable": "trash-2",
  Remove: "trash-2",
  Rename: "pencil",
  Edit: "pencil",
  Duplicate: "copy",
  "Attach file": "paperclip",
  "Move to trash": "trash-2",
  "Reveal all": "eye",
  "Hide all": "eye-off",
  "Edit environment": "file-pen-line",
  "Previous versions": "history",
};
function glyph(key) {
  const ns = "http://www.w3.org/2000/svg";
  const svg = document.createElementNS(ns, "svg");
  for (const [k, v] of Object.entries({
    viewBox: "0 0 24 24",
    width: 16,
    height: 16,
    fill: "none",
    stroke: "currentColor",
    "stroke-width": 1.75,
    "stroke-linecap": "round",
    "stroke-linejoin": "round",
    "aria-hidden": "true",
  }))
    svg.setAttribute(k, String(v));
  for (const [tag, props] of strokes[key]) {
    const part = document.createElementNS(ns, tag);
    for (const [k, v] of Object.entries(props)) part.setAttribute(k, v);
    svg.append(part);
  }
  return svg;
}
function iconOnly(b, key, title) {
  b.classList.add("icon-only");
  b.setAttribute("aria-label", title);
  b.title = title;
  b.replaceChildren(glyph(key));
  return b;
}
function disclosure(trigger, panel) {
  panel.popover = "auto";
  trigger.popoverTargetElement = panel;
  trigger.setAttribute("aria-expanded", "false");
  panel.addEventListener("toggle", () =>
    trigger.setAttribute(
      "aria-expanded",
      String(panel.matches(":popover-open")),
    ),
  );
  return group("disclosure", trigger, panel);
}
function more(title, ...actions) {
  const trigger = iconOnly(el("button"), "ellipsis", title);
  const panel = group("context", ...actions);
  panel.addEventListener(
    "click",
    (e) => {
      if (e.target.closest("button") && panel.matches(":popover-open"))
        panel.hidePopover();
    },
    true,
  );
  panel.onkeydown = (e) => {
    const items = [...panel.querySelectorAll("button")];
    if (["ArrowUp", "ArrowDown"].includes(e.key)) {
      e.preventDefault();
      items[
        (items.indexOf(document.activeElement) +
          (e.key === "ArrowUp" ? -1 : 1) +
          items.length) %
          items.length
      ].focus();
    }
  };
  panel.addEventListener("toggle", () => {
    if (panel.matches(":popover-open")) actions[0]?.focus();
  });
  return disclosure(trigger, panel);
}
function variableRow(key, value, actions) {
  const line = group("variable-row", key, value, actions);
  line.oncontextmenu = (e) => {
    if (
      e.target.matches("textarea,input:not([readonly])") ||
      !actions.classList.contains("disclosure")
    )
      return;
    e.preventDefault();
    actions.firstChild.click();
  };
  return line;
}
function badgePicker(current) {
  const result = current ? { ...current } : { name: "wallet", color: 6 };
  const opener = iconOnly(el("button"), result.name, "Choose wallet icon");
  const filter = input("Search icons");
  const grid = group("marks");
  const swatches = group("swatches");
  const palette = [
    "Slate",
    "Red",
    "Orange",
    "Gold",
    "Green",
    "Blue",
    "Purple",
    "Pink",
  ];
  const panel = group(
    "badge-picker",
    row(
      filter,
      button("Clear", () => {
        filter.value = "";
        draw();
      }),
    ),
    swatches,
    grid,
  );
  function draw() {
    opener.dataset.tint = grid.dataset.tint = String(result.color);
    opener.replaceChildren(glyph(result.name));
    swatches.replaceChildren(
      ...palette.map((name, i) => {
        const b = button("", () => {
          result.color = i;
          draw();
        });
        b.dataset.tint = String(i);
        b.title = name;
        b.setAttribute("aria-label", name);
        b.setAttribute("aria-pressed", String(i === result.color));
        return b;
      }),
    );
    grid.replaceChildren(
      ...walletMarks
        .filter((x) => x.includes(filter.value.toLowerCase()))
        .map((key) => {
          const b = iconOnly(
            button("", () => {
              result.name = key;
              draw();
              panel.hidePopover();
              opener.focus();
            }),
            key,
            key,
          );
          b.setAttribute("aria-pressed", String(key === result.name));
          return b;
        }),
    );
    if (!grid.children.length) grid.append(el("small", "No matches"));
  }
  filter.oninput = draw;
  filter.onkeydown = (e) => {
    if (e.key === "Enter") {
      e.stopPropagation();
      grid.querySelector("button")?.click();
    }
  };
  draw();
  return { result, control: disclosure(opener, panel) };
}

function themes() {
  const panel = group("theme-toggle");
  panel.setAttribute("role", "group");
  panel.setAttribute("aria-label", "Theme");
  for (const [name, key] of [
    ["system", "monitor"],
    ["light", "sun"],
    ["dark", "moon"],
  ]) {
    const b = iconOnly(
      button("", async () => {
        info = await call("settings", { ...info.settings, theme: name });
        theme();
        for (const item of panel.children)
          item.setAttribute("aria-pressed", String(item === b));
      }),
      key,
      name + " theme",
    );
    b.setAttribute("aria-pressed", String(info.settings.theme === name));
    panel.append(b);
  }
  return panel;
}
function welcome(mode = info.wallets.length ? "unlock" : "create") {
  const create = mode === "create",
    unlock = mode === "unlock",
    section = el("section"),
    p = input("Master password", "", "password"),
    repeat = input("Confirm password", "", "password"),
    name = input("Wallet name"),
    profile = select(profiles, profiles[2]),
    wallets = select(
      info.wallets,
      info.wallets.includes(info.destination)
        ? info.destination
        : info.wallets[0],
    ),
    strength = el("p");
  wallets.setAttribute("aria-label", "Wallet ID");
  const { method, generate } = factorsPicker(p, repeat);
  const demo = input("Include fictional data", "", "checkbox"),
    icon = badgePicker(),
    retention = select(["0", "3", "10", "30"], "3"),
    planBackup = input("Open Backups after setup", "", "checkbox");
  const close = select(["ask", "exit", "tray"], info.settings.close),
    start = input("Launch at Windows sign-in", "", "checkbox");
  start.checked = info.settings.startup;

  p.oninput = () =>
    (strength.textContent =
      p.value.length < 12
        ? "Use at least 12 characters"
        : p.value.length < 20
          ? "Consider a longer passphrase"
          : "Length target met. Use unique, unpredictable words.");
  const submit = button(
    create ? "Create wallet" : unlock ? "Unlock" : "Restore as new wallet",
    async () => {
      if (create && p.value !== repeat.value)
        return notify("Passwords must match");
      const result = await call(mode, {
        password: p.value,
        method: method.selectedIndex,
        name: name.value,
        badge: icon.result,
        demo: demo.checked,
        retention: Number(retention.value),
        level: profile.selectedIndex,
        id: wallets.value,
      });
      if (result) {
        if (create) {
          try {
            info = await call("settings", {
              ...info.settings,
              close: close.value,
              startup: start.checked,
            });
          } catch {
            notify(
              "Wallet created. Review startup and close preferences in Settings.",
            );
            info = await call("list");
          }
        } else info = await call("list");
        activeMethod = method.selectedIndex;
        data = result;
        p.value = repeat.value = "";
        navigate(create && planBackup.checked ? "Backups" : "Overview");
      }
    },
    true,
  );
  section.append(
    row(
      Object.assign(el("img"), { src: mark(), width: 58, alt: "" }),
      el("h1", "Auroras Vault"),
    ),
    el("p", "Your infrastructure. Your secrets. Your control."),
    el(
      "small",
      create
        ? "NEW ENCRYPTED WALLET"
        : unlock
          ? "UNLOCK WALLET"
          : "RESTORE AS A NEW WALLET",
    ),
  );
  const chooseLocation = async (external) => {
    const result = await call("location", { external });
    if (result) {
      info = result;
      welcome();
    }
  };
  const locationPanel = el(
    "div",
    el("small", info.external ? "PORTABLE WALLET FOLDER" : "WALLET STORAGE"),
    el("p", info.location),
    el(
      "small",
      "Choose a private local folder to create or open its Auroras Wallets subfolder.",
    ),
    row(
      button("Choose folder", () => chooseLocation(true)),
      ...(info.external
        ? [button("Use application data", () => chooseLocation(false))]
        : []),
    ),
  );
  locationPanel.className = "location";
  if (info.unavailable) {
    section.append(
      el(
        "strong",
        "Storage unavailable. Reconnect the drive or choose another folder.",
      ),
      button("Retry storage", initialize, true),
      locationPanel,
    );
    section.setAttribute("role", "alert");
    main.replaceChildren(section);
    return;
  }
  if (!create) section.append(locationPanel);
  if (create) {
    const heading = el("h2"),
      body = el("div"),
      steps = el("small"),
      controls = row();
    const stages = [
      [
        "Your workspace",
        () => [
          el(
            "p",
            "Create a local encrypted wallet on this device. Open an existing encrypted copy with Import backup.",
          ),
          locationPanel,
          el("small", "WALLET NAME"),
          row(icon.control, name),
          label("Include fictional data", demo),
        ],
      ],
      [
        "Protect your wallet",
        () => [
          label("Authentication", method),
          p,
          repeat,
          strength,
          generate,
          el(
            "p",
            "Use a unique passphrase of at least 12 characters. Store key files separately. RSA requires a dedicated unencrypted PKCS#8 private key. Combined mode requires both factors.",
          ),
        ],
      ],
      [
        "Recovery and privacy",
        () => [
          el(
            "p",
            "Lost authentication factors cannot be recovered. Automatic versions protect against mistakes. Keep a separate encrypted backup off this device.",
          ),
          label("Previous versions to keep", retention),
          label("Open Backups after setup", planBackup),
          label("Privacy profile", profile),
          el(
            "p",
            "Trusted Workspace shows all values and disables idle locking and clipboard expiry.",
          ),
        ],
      ],
      [
        "Desktop preferences",
        () => [
          row(el("span", "Theme"), themes()),
          label("When closing", close),
          ...(info.windows
            ? [label("Launch locked in the tray at Windows sign-in", start)]
            : []),
          el("p", "Wallet storage · " + info.location),
        ],
      ],
    ];
    let index = 0;
    function draw() {
      const [title, fields] = stages[index];
      steps.textContent = "STEP " + (index + 1) + " OF " + stages.length;
      heading.textContent = title;
      body.replaceChildren(...fields());
      const next = button(
        "Continue",
        () => {
          if (index === 0 && (!name.value.trim() || name.value.length > 256))
            return notify("Enter a name of 1 to 256 characters.");
          if (
            index === 1 &&
            ![1, 3].includes(method.selectedIndex) &&
            (p.value.length < 12 ||
              p.value.length > 1024 ||
              p.value !== repeat.value)
          )
            return notify("Use matching passwords of 12 to 1,024 characters.");
          index++;
          draw();
        },
        true,
      );
      const primary = index === stages.length - 1 ? submit : next;
      controls.replaceChildren();
      if (index)
        controls.append(
          button("Back", () => {
            index--;
            draw();
          }),
        );
      controls.append(primary);
      section.onkeydown = (e) => {
        if (e.key === "Enter" && e.target.tagName === "INPUT") {
          e.preventDefault();
          primary.click();
        }
      };
      if (index === 0) name.focus();
      else body.querySelector("input,select")?.focus();
    }
    section.append(
      steps,
      heading,
      body,
      controls,
      el("hr"),
      row(
        button("Import backup", () => welcome("restore")),
        ...(info.wallets.length
          ? [button("Unlock existing", () => welcome("unlock"))]
          : []),
      ),
    );
    main.replaceChildren(section);
    draw();
    return;
  }
  if (unlock) {
    const panel = el("div");
    wallets.onchange = () => panel.replaceChildren();
    section.append(
      wallets,
      button("Previous versions", async () => {
        const id = wallets.value,
          versions = await call("revisions", { id });
        if (!versions.length)
          return notify("No automatic backups for this wallet");
        const dates = versions.map((f) =>
          new Date(Number(f.slice(0, 13))).toLocaleString(),
        );
        const picker = select(dates, dates[0]);
        panel.replaceChildren(
          picker,
          button("Restore selected as copy", async () => {
            data = await call("revision", {
              id,
              revision: versions[picker.selectedIndex],
              password: p.value,
              method: method.selectedIndex,
            });
            activeMethod = method.selectedIndex;
            info = await call("list");
            navigate("Overview");
          }),
        );
      }),
      panel,
    );
  }
  if (unlock && info.windows && !info.external)
    section.append(
      button("Unlock with enrolled Windows account", async () => {
        const result = await call("accountUnlock", { id: wallets.value });
        activeMethod = result.method;
        data = result.data;
        info = await call("list");
        navigate("Overview");
      }),
    );
  section.append(method, p);
  if (mode === "restore") {
    section.append(
      el(
        "p",
        "Verify a file without restoring it, or choose an encrypted wallet to restore as a new copy. Use its original authentication factors.",
      ),
      button("Verify backup only", async () => {
        try {
          const ok = await call("verifyBackup", {
            method: method.selectedIndex,
            password: p.value,
          });
          if (ok)
            notify(
              "Backup authenticated and validated. Wallet remains locked.",
            );
        } catch {
          notify(
            "Verification failed. Check the file and its original factors.",
          );
        } finally {
          p.value = "";
        }
      }),
    );
  }
  section.append(submit);
  const actions = row(themes());
  for (const [op, t] of Object.entries({
    unlock: "Unlock existing",
    create: "New wallet",
    restore: "Import backup",
  }))
    if (op !== mode && (op !== "unlock" || info.wallets.length))
      actions.append(button(t, () => welcome(op)));
  section.append(
    el("hr"),
    actions,
    el("small", "AURORAS TECHNOLOGIES  /  " + info.version),
  );
  section.onkeydown = (e) => {
    if (unlock && e.key === "Enter" && e.target.tagName === "INPUT")
      submit.click();
  };
  main.replaceChildren(section);
}
const templates = {
  "Generic secret": "Username,Password",
  "Linux server":
    "Hostname,IP address,SSH port,Username,Password,SSH private key,SSH public key,Operating system,Environment,Notes",
  "Windows server": "Hostname,IP address,Username,Password",
  "SSH connection": "Host,User,Port",
  Database: "Host,Port,Database,Username,Password",
  API: "URL,Token",
  "Cloud account": "Provider,Username,Password",
  "Git repository": "URL,Token",
  "Personal access token": "Token",
  "TLS certificate": "Certificate,Private key",
  "Software license": "License",
  "Wi-Fi": "SSID,Password",
  "Service account": "User,Secret",
  VPN: "Host,Configuration",
  "Docker registry": "Registry,Username,Password",
  Custom: "",
};
let collapsed = false;
function navigate(target) {
  clearTimeout(hideTimer);
  page = target === "Open" || target === "Search" ? "All secrets" : target;
  query = "";
  const nav = el(
    "aside",
    row(
      Object.assign(el("img"), { src: mark(), width: 38, alt: "" }),
      el("b", "Auroras Vault"),
    ),
    el("small", "WORKSPACE"),
  );
  nav.setAttribute("role", "navigation");
  nav.setAttribute("aria-label", "Workspace");
  nav.id = "workspace-nav";
  for (const item of [
    "Overview",
    "All secrets",
    "Favorites",
    "Collections",
    "Servers",
    "Recently Used",
    "Trash",
    "TOOLS",
    "Environment Studio",
    "SSH keys",
    "SSH configuration",
    "Hosts files",
    "Generators",
    "MANAGEMENT",
    "Wallets",
    "Import and Export",
    "Backups",
    "Security",
    "Settings",
    "Help and About",
  ]) {
    if (item === item.toUpperCase()) {
      nav.append(el("small", item));
      continue;
    }
    const b = button(item, () => navigate(item));
    if (item === page) {
      b.className = "active";
      b.setAttribute("aria-current", "page");
    }
    nav.append(b);
  }
  const bar = el(
    "div",
    el(
      "span",
      (info.external ? "Portable storage" : "Application storage") +
        " · v" +
        info.version,
    ),
    el("span", versionStatus()),
    el("strong", profiles[data.level]),
  );
  bar.className = "wallet-status";
  bar.setAttribute("role", "status");
  const profile = select(profiles, profiles[data.level]);
  profile.setAttribute("aria-label", "Privacy");
  if (data.temporary)
    profile.options[0].textContent +=
      " · " +
      (data.temporary.until
        ? "until " + new Date(data.temporary.until).toLocaleTimeString()
        : "until lock");

  profile.onchange = async () => {
    const level = profile.selectedIndex;
    profile.selectedIndex = data.level;
    try {
      data = await authorized(
        "profile",
        { level },
        level < data.savedLevel ? 0 : 5,
      );
      navigate(page);
    } catch {
      notify("Profile unchanged");
    }
  };
  content = el("div");
  const search = input("Search titles, tags and field names…");
  search.oninput = () => {
    query = search.value;
    records("All secrets");
  };
  nav.hidden = collapsed;
  const toggle = button("☰", () => {
    collapsed = !collapsed;
    nav.hidden = collapsed;
    toggle.setAttribute("aria-expanded", String(!collapsed));
  });
  toggle.setAttribute("aria-controls", nav.id);
  toggle.setAttribute("aria-label", "Toggle navigation");
  toggle.setAttribute("aria-expanded", String(!collapsed));
  iconOnly(toggle, "panel-left", "Toggle navigation");
  const walletMark = el(
    "span",
    data.badge ? glyph(data.badge.name) : data.icon || "◇",
  );
  if (data.badge) {
    walletMark.dataset.tint = String(data.badge.color);
    walletMark.title = data.badge.name;
  }
  const heading = row(
    toggle,
    walletMark,
    Object.assign(
      button(data.name, () => navigate("Wallets")),
      { title: "Manage or switch wallets", className: "active-wallet" },
    ),
    profile,
    themes(),
    button("Lock", () => call("lock")),
  );
  const article = el(
    "article",
    heading,
    row(
      glyph("search"),
      search,
      button("New secret", () => navigate("New secret"), true),
    ),
    content,
    bar,
  );
  const skip = button("Skip to search", () => search.focus());
  skip.className = "skip";
  main.replaceChildren(skip, nav, article);
  window.scrollTo(0, 0);
  if (target === "Search") search.focus();
  if (page === "New secret") editor();
  else if (page === "Settings") settings();
  else if (page === "Generators") generator();
  else if (["SSH configuration", "Hosts files"].includes(page))
    configuration(page === "Hosts files");
  else if (page === "Recently Used") recentPage();
  else if (page === "Import and Export") transfers();
  else if (page === "Help and About") help();
  else if (page === "Wallets") walletManager();
  else if (page === "Backups") backups();
  else if (page === "Security") security();
  else if (page === "Overview") overview();
  else records(page);
}
function walletManager(preferred) {
  const active = data.walletId;
  const badge = badgePicker(data.badge);
  const others = info.wallets.filter((id) => id !== active);
  const picker = select(others, preferred || others[0]);
  const copyName = input("Name for duplicate");
  content.replaceChildren(
    el("small", "MANAGEMENT  /  WALLETS"),
    el("h1", "Wallets"),
    box(
      el("small", "ACTIVE WALLET"),
      row(
        badge.control,
        el("h2", data.name),
        button("Save icon", async () => {
          await mutate("rename", { name: data.name, badge: badge.result });
          notify("Icon saved");
        }),
      ),
      el("p", active),
      el("p", info.location),
      row(
        button("Lock and create wallet", () =>
          call("lock", { target: "create" }),
        ),
        button("Lock and import backup", () =>
          call("lock", { target: "restore" }),
        ),
        button("Manage authentication", () => navigate("Security")),
      ),
    ),
    box(
      el("h2", "Switch wallet"),
      el(
        "p",
        "Switching locks the current wallet. Other wallet names stay encrypted until unlock.",
      ),
      others.length
        ? row(
            label("Destination wallet ID", picker),
            button(
              "Lock and switch",
              () => call("lock", { target: picker.value }),
              true,
            ),
          )
        : el("small", "No other wallets in this folder."),
    ),
    box(
      el("h2", "Duplicate wallet"),
      el(
        "p",
        "The copy uses a fresh encryption key and the same portable authentication factors. It includes trash, attachments and environment history. Windows enrollment, audit history and previous wallet versions stay here.",
      ),
      data.savedLevel === 4
        ? el("strong", "Maximum Privacy blocks duplication.")
        : row(
            copyName,
            button(
              "Create duplicate",
              async () => {
                if (
                  !copyName.value.trim() ||
                  copyName.value.trim() === data.name
                )
                  return notify("Choose a different wallet name.");
                const id = await authorized(
                  "duplicateWallet",
                  { name: copyName.value },
                  0,
                );
                info = await call("list");
                walletManager(id);
                notify(
                  "Copy created and selected. The original is still open.",
                );
              },
              true,
            ),
          ),
    ),
  );
}
function versionStatus() {
  const versions = data.versions;
  if (!versions) return "Version history unavailable";
  const policy = data.retention
    ? "Keep " + data.retention
    : "Automatic versions off";
  return (
    policy +
    " · " +
    versions.count +
    " local version" +
    (versions.count === 1 ? "" : "s")
  );
}
function backupButton() {
  return button("Encrypted backup", async () => {
    if (await authorized("backup", {}, 2)) notify("Backup saved");
  });
}
function backups() {
  const versions = data.versions;
  content.replaceChildren(
    el("small", "MANAGEMENT  /  RECOVERY"),
    el("h1", "Backups"),
    box(
      el("h2", "Independent encrypted copy"),
      el(
        "p",
        "Save a new file on a separate drive. Keep the original authentication factors safe. Windows account access does not transfer.",
      ),
      data.level === 4
        ? el("strong", "Maximum Privacy blocks export.")
        : backupButton(),
    ),
    box(
      el("h2", "Automatic versions"),
      el("strong", versionStatus()),
      el(
        "p",
        "Previous snapshots share this wallet’s storage. These dates come from filenames and have not been verified.",
      ),
      button("Change retention in Security", () => navigate("Security")),
    ),
    el("h2", "Verify or restore"),
    el(
      "p",
      "Lock the wallet and choose Import backup to verify an external file. Choose Previous versions on the unlock screen to restore a local snapshot. Restoration creates a separate wallet.",
    ),
    button("Lock for recovery", () => call("lock")),
  );
  if (versions?.count) {
    content.append(el("h3", "Latest local versions"));
    const list = el("ol");
    for (const time of versions.dates)
      list.append(el("li", new Date(time).toLocaleString()));
    content.append(list);
  }
}
// This list belongs only to the current renderer. Lock reloads the document.
let recentIds = [];
function remember(id) {
  recentIds = [id, ...recentIds.filter((x) => x !== id)].slice(0, 30);
}
function recentRecords() {
  const current = new Map(
    data.records.filter((r) => !r.trash).map((r) => [r.id, r]),
  );
  recentIds = recentIds.filter((id) => current.has(id));
  return recentIds.map((id) => current.get(id));
}
function recentPage() {
  const items = recentRecords();
  content.replaceChildren(
    el("small", "WORKSPACE  /  ACTIVITY"),
    el("h1", "Recently Used"),
    el(
      "p",
      "Up to 30 records opened this session, including Quick Access copies. Locking clears this list.",
    ),
  );
  if (!items.length)
    content.append(
      box(
        el("h2", "No recent activity"),
        button("Browse records", () => navigate("All secrets")),
      ),
    );
  else
    content.append(
      button("Clear recent activity", () => {
        recentIds = [];
        recentPage();
      }),
      ...items.map(summary),
    );
}
function help() {
  content.replaceChildren(
    el("small", "MANAGEMENT  /  HELP"),
    el("h1", "Auroras Vault · " + info.version),
    el("p", "Auroras Technologies · auroras.ae"),
    box(
      el("h2", "Getting started"),
      el(
        "p",
        "Create a secret with a template or your own field names. Search uses unlocked metadata. Recently Used clears when you lock.",
      ),
      row(
        button("Create a record", () => navigate("New secret")),
        button("Switch wallets", () => navigate("Wallets")),
      ),
    ),
    box(
      el("h2", "Recovery and privacy"),
      el(
        "p",
        "Save a separate encrypted backup. Keep its original authentication factors safe. There is no password reset. Lock before ejecting a drive. Clipboard history may retain copied values.",
      ),
      row(
        button("Review backups", () => navigate("Backups")),
        button("Review security", () => navigate("Security")),
      ),
    ),
    el("h2", "Keyboard shortcuts"),
    row(el("strong", "Ctrl+K"), el("span", "Focus search in the workspace")),
    el("h3", "Global shortcuts"),
  );
  for (const [key, action] of Object.entries({
    V: "Open Vault",
    K: "Quick Access",
    N: "New secret",
    P: "Generators",
    E: "Environment Studio",
    S: "SSH keys",
    L: "Lock all wallets",
  })) {
    const chord = (key === "L" ? "Ctrl+Shift+" : "Ctrl+Alt+") + key;
    content.append(
      row(
        el("strong", chord),
        el(
          "span",
          action + (info.conflicts.includes(chord) ? " · unavailable" : ""),
        ),
      ),
    );
  }
  content.append(
    el("h2", "Development build"),
    el(
      "p",
      "Use fictional data only. Report security concerns privately to the repository owner. Never include credentials or wallet files.",
    ),
    el("small", "Built with Electron, Node.js, hash-wasm and sshpk."),
  );
}
function overview() {
  const live = data.records.filter((x) => !x.trash);
  const projects = new Set(
    live
      .filter((x) => x.category === "Environment" && x.collection)
      .map((x) => x.collection),
  ).size;
  content.replaceChildren(
    el("small", "WORKSPACE   /   OVERVIEW"),
    el("h1", "Wallet overview"),
    el(
      "p",
      "Encrypted locally  ·  " +
        info.wallets.length +
        (info.wallets.length === 1 ? " wallet" : " wallets") +
        " in this folder · " +
        projects +
        (projects === 1
          ? " named environment project"
          : " named environment projects"),
    ),
  );
  const cards = row();
  for (const [name, test] of [
    ["All secrets", () => true],
    ["Servers", (x) => /server/i.test(x.category)],
    ["Favorites", (x) => x.favorite],
    ["SSH keys", (x) => x.category === "SSH key"],
    ["Environment Studio", (x) => x.category === "Environment"],
  ]) {
    cards.append(
      box(
        el("h1", String(live.filter(test).length)),
        button(name, () => navigate(name)),
      ),
    );
  }
  const shortcuts = row(
    button("New server", () => editor(undefined, undefined, "Linux server")),
    button("Generate password", () => navigate("Generators")),
    button("Generate SSH key", () => ssh()),
    button("Create environment", () => environment("")),
    button("Import .env", importEnv),
    button("Import wallet", () => call("lock", { target: "restore" })),
  );
  shortcuts.classList.add("shortcuts");
  content.append(cards, shortcuts);
  content.append(
    row(
      el("strong", versionStatus()),
      button("Manage backups", () => navigate("Backups")),
      button("Security review", () => navigate("Security")),
    ),
  );
  const soon = live
    .filter(
      (x) => x.expires && Date.parse(x.expires) <= Date.now() + 30 * 86400000,
    )
    .sort((a, b) => a.expires.localeCompare(b.expires));
  if (soon.length) {
    content.append(el("h2", "Expired or due within 30 days"));
    for (const x of soon.slice(0, 10))
      content.append(
        row(
          el("strong", x.expires),
          button(x.title, () => detail(x)),
        ),
      );
  }
  const opened = recentRecords().slice(0, 5);
  if (opened.length)
    content.append(
      el("h2", "Recently used"),
      row(...opened.map((r) => button(r.title, () => detail(r)))),
    );
  content.append(el("h2", "Recently modified"));
  const recent = live
    .sort((a, b) => b.updated.localeCompare(a.updated))
    .slice(0, 6);
  if (!live.length)
    content.append(
      box(
        el("h3", "Your wallet is empty"),
        el("p", "Start with a template or create a custom secret."),
        button("Create first record", () => editor(), true),
      ),
    );
  recent.forEach((x) => content.append(summary(x)));
}
function summary(r) {
  return box(
    row(
      button(r.title, () => detail(r)),
      el("strong", r.category),
      r.favorite ? "★" : "",
    ),
    el("p", [r.collection, r.tags, r.description].filter(Boolean).join(" · ")),
  );
}
function records(scope) {
  content.replaceChildren(el("h1", scope));
  if (scope === "Environment Studio")
    content.append(
      button("New environment", () => environment(""), true),
      button("Import .env", () => importEnv()),
    );
  if (scope === "SSH keys")
    content.append(button("Generate or import key", ssh, true));
  const candidates = data.records.filter(
    (x) =>
      x.trash === (scope === "Trash") &&
      (scope !== "Favorites" || x.favorite) &&
      (scope !== "Servers" || /server/i.test(x.category)) &&
      (scope !== "Environment Studio" || x.category === "Environment") &&
      (scope !== "SSH keys" || x.category === "SSH key"),
  );
  const categories = [...new Set(candidates.map((x) => x.category))].sort();
  const paths = new Set();
  for (const x of candidates) {
    if (!x.collection) continue;
    const parts = x.collection.split("/");
    for (let i = 1; i <= parts.length; i++)
      paths.add(parts.slice(0, i).join("/"));
  }
  const collections = [...paths].sort();
  const byCategory = select(
    ["All categories", ...categories],
    "All categories",
  );
  const byCollection = select(
    ["All collections", "Unfiled", ...collections],
    "All collections",
  );
  const order = select(["Best match", "Title", "Last modified"], "Best match");
  const display = select(["List", "Grid"], "List");
  const bulk = el("div"),
    results = el("div");
  content.append(
    row(
      label("Category filter", byCategory),
      label(
        scope === "Environment Studio" ? "Project filter" : "Collection filter",
        byCollection,
      ),
      label("Order", order),
      label("Layout", display),
    ),
    bulk,
    results,
  );
  function render() {
    results.replaceChildren();
    bulk.replaceChildren();
    results.className = display.value === "Grid" ? "record-grid" : "";
    const term = query.trim().toLowerCase();
    const matches = [];
    for (const x of candidates) {
      if (byCategory.selectedIndex && x.category !== byCategory.value) continue;
      if (byCollection.selectedIndex === 1 && x.collection) continue;
      if (
        byCollection.selectedIndex > 1 &&
        x.collection !== byCollection.value &&
        !x.collection.startsWith(byCollection.value + "/")
      )
        continue;
      const title = x.title.toLowerCase();
      const rank = !term
        ? 0
        : title === term
          ? 4
          : title.startsWith(term)
            ? 3
            : title.includes(term)
              ? 2
              : [
                    x.description,
                    x.collection,
                    x.category,
                    x.tags,
                    ...(x.variables || []),
                    ...x.fields.flatMap((f) => [f.key, f.file]),
                  ]
                    .join(" ")
                    .toLowerCase()
                    .includes(term)
                ? 1
                : -1;
      if (rank >= 0) matches.push({ x, rank });
    }
    matches.sort((a, b) =>
      order.selectedIndex === 0
        ? b.rank - a.rank
        : order.selectedIndex === 1
          ? a.x.title.localeCompare(b.x.title)
          : b.x.updated.localeCompare(a.x.updated),
    );
    const selected = new Set();
    function refresh() {
      bulk.replaceChildren();
      if (!selected.size) return;
      const field = input("Collection path or tag");
      const apply = (kind) =>
        mutate("organize", { ids: [...selected], kind, value: field.value });
      bulk.append(
        row(
          el("b", selected.size + " selected"),
          field,
          button("Move to collection", () => apply("collection")),
          button("Add tag", () => apply("tag")),
        ),
      );
    }
    if (!matches.length) results.append(el("p", "No matching records."));
    let offset = 0;
    function more() {
      matches.slice(offset, offset + 50).forEach(({ x }) => {
        const card = summary(x);
        if (!x.trash) {
          const mark = input("Select " + x.title, "", "checkbox");
          mark.onchange = () => {
            if (mark.checked) selected.add(x.id);
            else selected.delete(x.id);
            refresh();
          };
          card.firstChild.prepend(mark);
        }
        results.append(card);
      });
      offset += 50;
      if (offset < matches.length) {
        const b = button("Load more", () => {
          b.remove();
          more();
        });
        results.append(b);
      }
    }
    more();
  }
  for (const control of [byCategory, byCollection, order, display])
    control.onchange = render;
  render();
}
async function mutate(op, args) {
  const next = await call(op, args);
  if (next) {
    data = next;
    navigate(page === "New secret" ? "All secrets" : page);
  }
}
function detail(r) {
  if (!r.trash) remember(r.id);
  content.replaceChildren(el("h1", r.title), el("p", r.description));
  if (r.expires) content.append(el("p", "Expires " + r.expires));
  const action = (name, op) => button(name, () => mutate(op, { id: r.id }));
  if (r.trash) {
    content.append(
      action("Restore", "restoreRecord"),
      button("Delete permanently", () => {
        if (confirm("Permanently delete this record?"))
          return mutate("purge", { id: r.id });
      }),
    );
    return;
  }
  const actions = row(
    button("Edit", () => editor(r)),
    action("Duplicate", "duplicate"),
    action("Attach file", "attach"),
    action("Move to trash", "trash"),
  );
  content.append(actions);
  const dotenv = envField(r);
  if (dotenv)
    actions.append(
      button("Edit environment", async () =>
        environment(
          await authorized("reveal", { id: r.id, field: dotenv.id }),
          r,
        ),
      ),
    );
  const templateName = input("Template name");
  const saveTemplate = el(
    "details",
    el("summary", "Save as reusable template"),
    el("p", "Only the category and text field names are saved."),
    row(
      templateName,
      button("Save template", () =>
        mutate("template", { id: r.id, name: templateName.value }),
      ),
    ),
  );
  content.append(saveTemplate);
  const reveals = new Map();
  for (const f of r.fields) {
    const args = { id: r.id, field: f.id },
      value = el("pre", f.file ?? f.value ?? "••••••••"),
      tools = row(el("b", f.key));
    let visible = data.level < 2;
    if (!f.file && data.level !== 0) {
      let timer;
      function showValue(text) {
        clearTimeout(timer);
        visible = text !== undefined;
        value.textContent = visible ? text : "••••••••";
        iconOnly(
          reveal,
          visible ? "eye-off" : "eye",
          visible ? "Hide" : "Reveal",
        );
        if (visible && data.level >= 2)
          timer = setTimeout(() => showValue(), data.policy.reveal * 1000);
      }
      const reveal = button(visible ? "Hide" : "Reveal", async () =>
        showValue(visible ? undefined : await authorized("reveal", args)),
      );
      reveals.set(f.id, showValue);
      tools.append(reveal);
    }
    if (data.level !== 4)
      tools.append(
        button("Copy", async () => {
          await authorized("copy", args);
          notify("Copied");
        }),
        button("Export", () => authorized("exportFile", args, 2)),
      );
    const key = tools.firstChild;
    key.remove();
    for (const b of tools.children)
      iconOnly(
        b,
        { Hide: "eye-off", Reveal: "eye", Copy: "copy", Export: "download" }[
          b.textContent
        ],
        b.textContent,
      );
    content.append(variableRow(key, value, tools));
  }
  if (reveals.size)
    actions.append(
      button("Reveal all", async () => {
        const pairs = await authorized("revealAll", { id: r.id });
        for (const [id, value] of pairs) reveals.get(id)?.(value);
      }),
      button("Hide all", () => reveals.forEach((show) => show())),
    );
}
function editor(record, initial, preset = "Generic secret") {
  const title = input("Title", record?.title),
    category = input("Category", record?.category || "Generic secret"),
    desc = input("Description", record?.description),
    expires = input("Expiration date", record?.expires, "date"),
    tags = input("Tags", record?.tags),
    collection = input("Collection", record?.collection),
    fav = input("Favorite", "", "checkbox");
  fav.checked = !!record?.favorite;
  const list = group("variables"),
    fields = (record?.fields || initial || []).map((f) => ({ ...f }));
  function draw() {
    list.replaceChildren();
    fields.forEach((f, i) => {
      const key = input("Field name", f.key),
        value = input(
          f.id ? "Unchanged · type to replace" : "Value",
          f.value || "",
          data.level < 2 ? "area" : "password",
        );
      key.oninput = () => (f.key = key.value);
      value.oninput = () => (f.value = value.value);
      const tools = row(
        button("Remove", () => {
          fields.splice(i, 1);
          draw();
        }),
      );
      if (i)
        tools.append(
          button("Move up", () => {
            fields.splice(i - 1, 0, ...fields.splice(i, 1));
            draw();
          }),
        );
      if (!f.file)
        tools.append(
          button("Duplicate field", async () => {
            const v =
              f.value ??
              (await authorized("reveal", { id: record.id, field: f.id }));
            fields.push({ key: f.key, value: v });
            draw();
          }),
        );
      list.append(
        variableRow(
          key,
          f.file ? el("span", f.file) : value,
          more("Field actions " + (i + 1), ...tools.children),
        ),
      );
    });
  }
  content.replaceChildren(el("h1", record ? "Edit record" : "New secret"));
  if (!record && !initial) {
    const built = Object.keys(templates),
      custom = data.templates || [];
    const t = select(
      [...built, ...custom.map((x) => "Saved · " + x.name)],
      preset,
    );
    const remove = button("Remove template", () =>
      mutate("removeTemplate", {
        id: custom[t.selectedIndex - built.length].id,
      }),
    );
    t.onchange = () => {
      const saved = custom[t.selectedIndex - built.length];
      remove.hidden = !saved;
      category.value = saved?.category ?? t.value;
      fields.length = 0;
      for (const key of saved?.keys ??
        templates[t.value].split(",").filter(Boolean))
        fields.push({ key, value: "" });
      draw();
    };
    t.onchange();
    content.append(label("Template", t), remove);
  }
  draw();
  content.append(
    row(title, category),
    desc,
    row(tags, collection),
    label("Expiration date", expires),
    row("Favorite", fav),
    list,
    row(
      button("Add field", () => {
        fields.push({ key: "", value: "" });
        draw();
      }),
      button(
        "Save record",
        () =>
          mutate("save", {
            record: {
              id: record?.id,
              title: title.value,
              category: category.value,
              description: desc.value,
              expires: expires.value,
              tags: tags.value,
              collection: collection.value,
              favorite: fav.checked,
              fields,
            },
          }),
        true,
      ),
      button("Cancel", () => navigate("All secrets")),
    ),
  );
}
function generator() {
  const kind = select(
      ["password", "UUID", "hex", "base64", "base64url"],
      "password",
    ),
    length = input("Length", "32", "number"),
    out = el("div");
  content.replaceChildren(
    el("h1", "Generators"),
    el("p", "12–128 characters for passwords or bytes for encoded output."),
    row(
      kind,
      length,
      button(
        "Generate",
        async () => {
          const value = await call("generate", {
            kind: kind.value,
            length: Number(length.value),
          });
          out.replaceChildren(
            box(
              el("pre", value),
              button("Save as record", () =>
                editor(null, [{ key: kind.value, value }]),
              ),
            ),
          );
          if (data.level < 4)
            out.append(button("Copy", () => call("copyGenerated")));
          if (data.level >= 2)
            hideTimer = setTimeout(
              () => out.replaceChildren(),
              data.policy.reveal * 1000,
            );
        },
        true,
      ),
    ),
    out,
  );
}
function ssh() {
  const name = input("Key name"),
    algorithm = select(["ed25519", "rsa3072", "rsa4096"], "ed25519"),
    pem = input("Paste private key to import instead", "", "area");
  content.replaceChildren(
    el("h1", "SSH key pair"),
    el(
      "p",
      "Imported and generated private keys are protected by the wallet. Individual exports have no passphrase.",
    ),
    name,
    algorithm,
    pem,
    button(
      "Save key pair",
      () =>
        mutate("ssh", {
          name: name.value,
          algorithm: algorithm.value,
          pem: pem.value,
        }),
      true,
    ),
  );
}
function importEnv() {
  const file = input("Choose dotenv file", "", "file");
  file.onchange = async () => {
    const f = file.files[0];
    if (f && f.size <= 1000000) {
      try {
        const target = content,
          source = new TextDecoder("utf-8", {
            fatal: true,
            ignoreBOM: true,
          }).decode(await f.arrayBuffer());
        if (target === content) environment(source);
      } catch {
        notify("Import requires UTF-8 text.");
      }
    } else notify("Choose a file under 1 MB");
  };
  file.click();
}
function envField(r) {
  return (
    r.category === "Environment" &&
    r.fields.find((f) => f.key === "dotenv" && !f.file)
  );
}
function environment(source, record) {
  let ending = source.includes("\r\n") ? "\r\n" : "\n";
  const project = input("Project", record?.collection);
  const required = input("Required names", record?.required?.join(", "));
  const comments = input("Keep reviewed comments", "", "checkbox");
  const checks = el("div"),
    historyPanel = el("div");
  const sourceText = () => raw.value.replaceAll("\n", ending);
  function diagnose() {
    try {
      const missing = missingVariables(
        parseEnv(raw.value),
        requiredKeys(required.value),
      );
      checks.textContent = missing.length
        ? "Missing required variables · " + missing.join(", ")
        : "";
    } catch {
      checks.textContent =
        "Check syntax, duplicate variables and required names.";
    }
  }

  const title = input("Project / profile", record?.title),
    raw = input("Raw dotenv", source, "area"),
    visual = el("div"),
    preview = el("div");
  const links = data.records
    .filter((r) => !r.trash && r.category !== "Environment")
    .flatMap((r) =>
      r.fields
        .filter((f) => !f.file)
        .map((f) => ({
          name: r.title + " / " + f.key,
          token: "@vault:" + r.id + ":" + f.id,
        })),
    );
  if (record?.versionList?.length) {
    const versions = record.versionList;
    const options = versions.map(
      (x, i) => "Version " + (i + 1) + " · " + new Date(x.at).toLocaleString(),
    );
    const picker = select(options, options[0]);
    historyPanel.append(
      row(
        label("Previous content", picker),
        button("Load version into editor", async () => {
          const value = await authorized("environmentVersion", {
            id: record.id,
            version: versions[picker.selectedIndex].id,
          });
          if (!raw.isConnected) return;
          ending = value.includes("\r\n") ? "\r\n" : "\n";
          raw.value = value;
          render();
          notify("Previous content loaded. Save to restore.");
        }),
      ),
    );
  }
  const search = input("Filter variable names");
  const add = input("New variable name");
  visual.className = "variables";
  function edit(op, key, name) {
    try {
      raw.value = editVariable(raw.value, op, key, name);
      render();
      return true;
    } catch {
      notify("Use a unique variable name and valid dotenv syntax.");
      return false;
    }
  }
  search.oninput = render;
  required.oninput = diagnose;
  comments.onchange = () => preview.replaceChildren();
  function render() {
    diagnose();
    visual.replaceChildren();
    preview.replaceChildren();
    try {
      const doc = parseEnv(raw.value);
      const all = doc.rows.filter((x) => x.key);
      const vars = all.filter((x) =>
        x.key.toLowerCase().includes(search.value.toLowerCase()),
      );
      if (vars.length > 200)
        visual.append(
          el(
            "p",
            "Visual controls cover the first 200 variables. All lines remain editable in raw text.",
          ),
        );
      for (const x of vars.slice(0, 200)) {
        const value = input(x.key, x.value, "area");
        value.placeholder = "Empty value";
        value.setAttribute("aria-label", "Value for " + x.key);
        value.oninput = () => {
          x.value = value.value;
          raw.value = serializeEnv(doc);
          diagnose();
          preview.replaceChildren();
        };
        const link = button("Link field", () => {
          if (!links.length) return notify("Create a text field first");
          const choices = select(
            links.map((l) => l.name),
            links[0].name,
          );
          preview.replaceChildren(
            choices,
            button("Use reference", () => {
              x.value = links[choices.selectedIndex].token;
              raw.value = serializeEnv(doc);
              render();
            }),
          );
        });
        const name = input("Variable name", x.key);
        name.readOnly = true;
        const finish = () => {
          if (name.readOnly) return;
          name.readOnly = true;
          if (name.value !== x.key && !edit("rename", x.key, name.value))
            name.value = x.key;
        };
        name.onblur = finish;
        name.onkeydown = (e) => {
          if (e.key === "Escape") name.value = x.key;
          if (["Escape", "Enter"].includes(e.key)) name.blur();
        };
        name.ondblclick = () => {
          name.readOnly = false;
          name.select();
        };
        const tools = row(
          button("Rename", () => {
            name.readOnly = false;
            name.focus();
            name.select();
          }),
          link,
        );
        if (x !== all[0])
          tools.append(button("Move up", () => edit("up", x.key)));
        tools.append(
          button("Duplicate variable", () => {
            let key = x.key + "_COPY";
            const names = new Set(all.map((v) => v.key));
            while (names.has(key)) key += "_";
            edit("duplicate", x.key, key);
          }),
          button("Remove variable", () => edit("remove", x.key)),
        );
        visual.append(
          variableRow(
            name,
            value,
            more("Actions for " + x.key, ...tools.children),
          ),
        );
        if (
          x.value.startsWith("@vault:") &&
          !links.some((l) => l.token === x.value)
        )
          visual.append(el("strong", "Broken link · export blocked"));
      }
    } catch {
      visual.append(el("p", "Fix duplicate variables or invalid syntax."));
    }
  }
  raw.oninput = render;
  render();
  const save = async (example) => {
    const doc = parseEnv(sourceText()),
      text = example ? exampleText(doc, comments.checked) : sourceText();
    if (!title.value.trim()) return notify("Enter a profile name.");
    const old = example ? null : record;
    await mutate("save", {
      record: {
        category: "Environment",
        tags: "",
        description: "",
        favorite: false,
        ...old,
        title: title.value.trim() + (example ? " .env.example" : ""),
        collection: project.value.trim(),
        required: requiredKeys(required.value),
        fields: old
          ? old.fields.map((f) =>
              f.id === envField(old).id
                ? { id: f.id, key: "dotenv", value: text }
                : f,
            )
          : [{ key: "dotenv", value: text }],
      },
    });
  };
  const compare = button("Compare", async () => {
    const others = data.records.filter(
      (x) =>
        x.category === "Environment" &&
        !x.trash &&
        x.id !== record?.id &&
        envField(x),
    );
    if (!others.length) return notify("Save a second environment first");
    const picker = select(
      others.map((x) => [x.collection, x.title].filter(Boolean).join(" / ")),
      [others[0].collection, others[0].title].filter(Boolean).join(" / "),
    );
    preview.replaceChildren(
      picker,
      button("Show changes", async () => {
        const other = others[picker.selectedIndex],
          incoming = await authorized("reveal", {
            id: other.id,
            field: envField(other).id,
          });
        const doc = parseEnv(raw.value);
        preview.replaceChildren();
        const missing = missingVariables(
          parseEnv(incoming),
          requiredKeys(required.value),
        );
        if (missing.length)
          preview.append(
            el("strong", "Incoming profile lacks · " + missing.join(", ")),
          );
        for (const diff of compareEnv(raw.value, incoming)) {
          const line = row(diff.status, diff.key);
          if (diff.status !== "Unchanged")
            line.append(
              button("Use incoming", () => {
                const index = doc.rows.findIndex((x) => x.key === diff.key);
                if (diff.status === "Removed") doc.rows.splice(index, 1);
                else if (index >= 0) doc.rows[index].value = diff.value;
                else
                  doc.rows.push({
                    key: diff.key,
                    prefix: "\n" + diff.key + "=",
                    value: diff.value,
                    suffix: "\n",
                  });
                raw.value = serializeEnv(doc);
                render();
              }),
            );
          preview.append(line);
        }
      }),
    );
  });
  content.replaceChildren(
    el("h1", "Environment Studio"),
    el("p", "Editor shows plaintext. Review comments before sharing examples."),
    group(
      "studio-meta",
      label("Project", project),
      label("Profile", title),
      label("Required names, comma separated", required),
    ),
    checks,
    historyPanel,
    Object.assign(
      el("details", el("summary", "Raw dotenv"), group("studio-source", raw)),
      { className: "raw-editor" },
    ),
    row("Keep reviewed comments", comments),
    row(
      button("Save environment", () => save(false), true),
      compare,
      button("Preview example", () =>
        preview.replaceChildren(
          el("pre", exampleText(parseEnv(sourceText()), comments.checked)),
          button("Save example", () => save(true)),
        ),
      ),
    ),
    preview,
    el("h2", "Variables"),
    row(
      search,
      add,
      button("Add variable", () => {
        if (edit("add", null, add.value)) {
          add.value = "";
          search.value = "";
          render();
        }
      }),
    ),
    visual,
  );
  if (data.level >= 2) {
    let timer;
    const reset = () => {
      clearTimeout(timer);
      timer = setTimeout(() => {
        if (raw.isConnected) navigate("Environment Studio");
      }, 60000);
    };
    for (const field of [title, required, project, raw, search, add])
      field.addEventListener("input", reset);
    visual.addEventListener("input", reset);
    reset();
  }
}
function security() {
  const next = input("New password", "", "password"),
    repeat = input("Confirm new password", "", "password");
  const { method, generate } = factorsPicker(next, repeat);
  const findings = el("div");
  const scan = button("Review wallet locally", async () => {
    const report = await authorized("inspect", {}, 0);
    const recordsById = new Map(data.records.map((r) => [r.id, r]));
    findings.replaceChildren(
      el(
        "p",
        "Checked non-empty password, passphrase, passwd and pwd fields outside Trash. Name-based checks may miss credentials.",
      ),
      el("strong", report.versions + " automatic versions on this device"),
    );
    for (const [title, ids] of [
      ["Passwords under 12 characters", report.short],
      ["Repeated passwords", report.reused],
    ]) {
      findings.append(el("h3", title + " · " + ids.length + " records"));
      for (const id of ids.slice(0, 50)) {
        const record = recordsById.get(id);
        if (record) findings.append(button(record.title, () => detail(record)));
      }
    }
    findings.append(el("h3", "Recent wallet changes"));
    for (const entry of report.history.slice(0, 20))
      findings.append(
        el("p", new Date(entry.at).toLocaleString() + " · " + entry.label),
      );
  });
  content.replaceChildren(
    el("h1", "Security"),
    scan,
    findings,
    el("strong", profiles[data.level]),
    el(
      "p",
      methods[activeMethod] +
        (activeMethod === 3 ? " · OAEP-SHA256" : " · Argon2id") +
        " · AES-256-GCM",
    ),
    el(
      "p",
      "Old backups keep their original passwords. Restore from the locked screen.",
    ),
    label("New authentication or export protection", method),
    generate,
    next,
    repeat,
    button("Change authentication", async () => {
      if (next.value !== repeat.value) return notify("Passwords must match");
      const changed = await authorized(
        "password",
        { next: next.value, method: method.selectedIndex },
        0,
      );
      activeMethod = method.selectedIndex;
      info = await call("list");
      security();
      notify(
        changed.cleanupFailed
          ? "Changed. Obsolete account file could not be removed."
          : "Authentication updated",
      );
    }),
    button("Rotate encryption key", async () => {
      const rotated = await authorized("rotate", {}, 0);
      info = await call("list");
      security();
      notify(
        rotated.cleanupFailed
          ? "Rotated. Obsolete account file could not be removed."
          : "Key rotated",
      );
    }),
  );
  if (data.level > 0) {
    const duration = select(
      ["5 minutes", "15 minutes", "60 minutes", "Until lock or restart"],
      "15 minutes",
    );
    const idle = input("Idle minutes", String(data.policy.idle), "number");
    const clip = input("Clipboard seconds", String(data.policy.clip), "number");
    const reveal = input(
      "Reveal seconds",
      String(data.policy.reveal),
      "number",
    );
    const maximum = [
      [0, 0, 0],
      [60, 120, 0],
      [10, 30, 15],
      [2, 15, 15],
      [1, 5, 15],
    ][data.level];
    [idle, clip, reveal].forEach((field, i) => {
      field.min = "1";
      field.max = String(maximum[i]);
    });
    content.append(
      el("h3", "Privacy timers"),
      el(
        "p",
        "Set shorter limits for this profile. Maximums are " +
          maximum[0] +
          " minutes idle, " +
          maximum[1] +
          " seconds clipboard" +
          (maximum[2] ? ", " + maximum[2] + " seconds reveal." : "."),
      ),
      row(
        label("Idle minutes", idle),
        label("Clipboard seconds", clip),
        ...(maximum[2] ? [label("Reveal seconds", reveal)] : []),
      ),
      button("Save timers", async () => {
        data = await authorized(
          "timers",
          {
            timers: {
              idle: Number(idle.value),
              clip: Number(clip.value),
              reveal: Number(reveal.value),
            },
          },
          0,
        );
        security();
        notify("Timers saved");
      }),
      el("h3", "Temporary Trusted Workspace"),
      el(
        "p",
        "Shows all values and disables automatic clipboard clearing and idle lock. Timed access ends by locking this wallet. The title bar selector changes your saved profile.",
      ),
      row(
        duration,
        button("Start temporary access", async () => {
          data = await authorized(
            "profile",
            {
              level: 0,
              duration: [5, 15, 60, "session"][duration.selectedIndex],
            },
            0,
          );
          navigate("Security");
        }),
      ),
    );
  } else if (data.temporary)
    content.append(
      button("End temporary access", async () => {
        data = await call("profile", { level: data.savedLevel });
        navigate("Security");
      }),
    );
  if (info.windows && !info.external) {
    content.append(
      el("h3", "Windows account access"),
      el(
        "p",
        "Optional local unlock for this signed-in account. No Hello verification. Keep portable factors for recovery and sensitive actions. Changing authentication or rotating the encryption key revokes access.",
      ),
    );
    if (info.accountEnabled)
      content.append(
        el(
          "strong",
          "Account file present. Rotate the encryption key to revoke.",
        ),
      );
    else
      content.append(
        button("Enroll Windows account", async () => {
          info = await authorized("accountEnroll", {}, 0);
          security();
        }),
      );
  }
  const count = select(["0", "3", "10", "30"], String(data.retention || 0));
  const name = input("Wallet name", data.name);
  content.append(
    row(
      name,
      button("Rename wallet", () => mutate("rename", { name: name.value })),
    ),
    el("h3", "Automatic encrypted backups"),
    el(
      "p",
      "Keep previous versions on this device before each change. Zero stops backups. Existing copies remain recoverable using their old passwords.",
    ),
    row(
      count,
      button("Set retention", async () =>
        mutate("retention", {
          count: Number(count.value),
          password: await promptPassword(),
        }),
      ),
    ),
  );
  appendExports(next, repeat, method, security);
}
function transfers() {
  content.replaceChildren(
    el("small", "MANAGEMENT  /  TRANSFER"),
    el("h1", "Import and Export"),
    box(
      el("h2", "Import an encrypted wallet"),
      el(
        "p",
        "Lock first, then verify or restore an .aurvault file as a separate wallet. The current wallet stays unchanged.",
      ),
      button("Lock and choose wallet", () =>
        call("lock", { target: "restore" }),
      ),
    ),
  );
  if (data.level === 4) {
    content.append(el("strong", "Maximum Privacy blocks exports."));
    return;
  }
  const next = input("Export password", "", "password"),
    repeat = input("Confirm export password", "", "password");
  const { method, generate } = factorsPicker(next, repeat);
  content.append(
    el("h2", "Export the full wallet"),
    el(
      "p",
      "Includes trash, attachments and history. Choose new protection for an encrypted copy. Encrypted backup keeps the current portable factors. JSON exposes all values and cannot be imported here.",
    ),
    label("Export protection", method),
    generate,
    row(next, repeat),
  );
  appendExports(next, repeat, method, transfers);
}
function appendExports(next, repeat, method, refresh) {
  if (data.level < 4)
    content.append(
      button("Export JSON (plaintext)", async () => {
        if (await authorized("exportJSON", {}, 2)) notify("JSON saved");
      }),
      button("Export encrypted copy", async () => {
        if (next.value !== repeat.value) return notify("Passwords must match");
        if (
          await authorized(
            "exportEncrypted",
            { next: next.value, method: method.selectedIndex },
            2,
          )
        ) {
          refresh();
          notify("Encrypted export saved");
        }
      }),
      backupButton(),
    );
}
function settings() {
  const close = select(["ask", "exit", "tray"], info.settings.close),
    min = input("Minimize to tray", "", "checkbox"),
    start = input("Start locked in tray with Windows", "", "checkbox");
  min.checked = info.settings.minimize;
  start.checked = info.settings.startup;
  content.replaceChildren(
    el("h1", "Settings"),
    el("p", "Wallet storage · " + info.location),
    label("When closing", close),
    row("Minimize to tray", min),
  );
  if (info.windows) content.append(row("Launch at Windows sign-in", start));
  content.append(
    button(
      "Save settings",
      async () => {
        info = await call("settings", {
          ...info.settings,
          close: close.value,
          minimize: min.checked,
          startup: start.checked,
        });
        notify("Saved");
      },
      true,
    ),
    el("p", "Shortcut conflicts · " + (info.conflicts.join(", ") || "None")),
    el("p", "Auroras Technologies · auroras.ae · " + info.version),
  );
}
let activity = 0;
for (const event of ["keydown", "pointerdown"])
  document.addEventListener(event, () => {
    if (data && Date.now() - activity > 5000) {
      activity = Date.now();
      call("activity");
    }
  });
vault.navigate((name) => {
  if (!data) return;
  if (name === "Search") {
    quickSearch();
    return;
  }
  if (name === "dismiss") {
    dismissQuick();
    return;
  }
  main.classList.remove("quick");
  if (name.startsWith("privacy")) {
    navigate("Overview");
    const selector = document.querySelector('[aria-label="Privacy"]');
    selector.selectedIndex = Number(name.slice(-1));
    selector.onchange();
  } else navigate(name);
});
document.getElementById("version").textContent = "v" + vault.version;
async function initialize() {
  main.setAttribute("aria-busy", "true");
  try {
    info = await call("list");
    theme();
    welcome(
      ["create", "restore"].includes(info.destination)
        ? info.destination
        : undefined,
    );
  } catch {
    const error = el(
      "section",
      el("h1", "Unable to read wallets"),
      el("p", "Check that your storage is connected and available."),
      button("Retry storage", initialize, true),
    );
    error.setAttribute("role", "alert");
    main.replaceChildren(error);
  } finally {
    main.removeAttribute("aria-busy");
  }
}
const observeSetup = new ResizeObserver((entries) => {
  const section = entries[0].target;
  if (section.isConnected && !data)
    call("fitSetup", {
      height: Math.ceil(section.getBoundingClientRect().height) + 16,
    }).catch(() => {});
});
new MutationObserver(() => {
  observeSetup.disconnect();
  const section = main.querySelector(":scope > section");
  if (section) observeSetup.observe(section);
}).observe(main, { childList: true });
const art = main.querySelector(".splash img");
if (sessionStorage.getItem("launched")) initialize();
else {
  sessionStorage.setItem("launched", "1");
  art
    .decode()
    .catch(() => {})
    .finally(() =>
      document.hidden
        ? initialize()
        : requestAnimationFrame(() => requestAnimationFrame(initialize)),
    );
}
document.addEventListener("keydown", (event) => {
  if (
    !event.ctrlKey ||
    event.altKey ||
    event.shiftKey ||
    event.metaKey ||
    event.key.toLowerCase() !== "k" ||
    document.querySelector("dialog[open]")
  )
    return;
  const skip = main.querySelector(".skip");
  if (skip) {
    event.preventDefault();
    skip.click();
  }
});
function configuration(hosts) {
  const title = input(
    "Snapshot name",
    hosts ? "Hosts snapshot" : "SSH configuration",
  );
  const raw = input("Configuration text", "", "area"),
    visual = el("div"),
    preview = el("div");
  let original = "",
    ending = "\n";
  function source() {
    return raw.value.replaceAll("\n", ending);
  }
  function render() {
    visual.replaceChildren();
    preview.replaceChildren();
    const lines = configLines(source(), hosts);
    const refresh = () => {
      raw.value = configText(lines);
      preview.replaceChildren();
    };
    for (const x of lines.filter((x) => x.key).slice(0, 200)) {
      const key = input(hosts ? "Address" : "Directive", x.key),
        value = input(hosts ? "Hostnames" : "Arguments", x.value);
      key.oninput = () => {
        x.key = key.value;
        refresh();
      };
      value.oninput = () => {
        x.value = value.value;
        refresh();
      };
      const tools = row(
        value,
        button("Remove", () => {
          lines.splice(lines.indexOf(x), 1);
          refresh();
          render();
        }),
      );
      if (hosts)
        tools.append(
          button(x.disabled ? "Enable" : "Disable", () => {
            x.disabled = x.disabled ? "" : "# ";
            refresh();
            render();
          }),
        );
      visual.append(tools);
    }
  }
  raw.oninput = render;
  const load = button("Open file", () => {
    const file = input("File", "", "file");
    file.onchange = async () => {
      const f = file.files[0];
      if (!f || f.size > 1000000) return notify("Choose a file under 1 MB");
      try {
        original = new TextDecoder("utf-8", {
          fatal: true,
          ignoreBOM: true,
        }).decode(await f.arrayBuffer());
        ending = original.includes("\r\n") ? "\r\n" : "\n";
        raw.value = original;
        render();
      } catch {
        notify("Use UTF-8 and at most 10,000 lines");
      }
    };
    file.click();
  });
  const review = button("Review changes", () => {
    const before = original.split(/\r?\n/),
      after = raw.value.split("\n"),
      changes = [];
    for (let i = 0; i < Math.max(before.length, after.length); i++)
      if (before[i] !== after[i]) {
        if (before[i] !== undefined) changes.push("- " + before[i]);
        if (after[i] !== undefined) changes.push("+ " + after[i]);
      }
    const warnings = hosts ? conflicts(configLines(source(), true)) : [];
    preview.replaceChildren(
      el("strong", warnings.join(" · ")),
      el("pre", changes.join("\n") || "No changes"),
      button(
        "Save encrypted snapshot",
        () =>
          mutate("save", {
            record: {
              title: title.value,
              category: hosts ? "Hosts" : "SSH configuration",
              tags: "",
              description: "",
              collection: "",
              favorite: false,
              fields: [{ key: hosts ? "hosts" : "config", value: source() }],
            },
          }),
        true,
      ),
    );
  });
  content.replaceChildren(
    el("h1", page),
    el(
      "p",
      "Edit a copy. Nothing runs or modifies system files. Export a new file from the saved record. The first 200 recognized lines have visual controls.",
    ),
    title,
    row(
      load,
      button(hosts ? "Add mapping" : "Add host", () => {
        raw.value +=
          (raw.value && !raw.value.endsWith("\n") ? "\n" : "") +
          (hosts
            ? "127.0.0.1 example.test\n"
            : "Host lab\n  HostName example.test\n  Port 22\n");
        render();
      }),
      review,
    ),
    raw,
    preview,
    el("h2", "Variables"),
    row(
      search,
      add,
      button("Add variable", () => {
        if (edit("add", null, add.value)) {
          add.value = "";
          search.value = "";
          render();
        }
      }),
    ),
    visual,
  );
}

async function dismissQuick() {
  await call("finishQuick", { hide: true });
  main.classList.remove("quick");
  navigate("Overview");
}
function quickSearch() {
  main.classList.add("quick");
  const search = input("Quick search"),
    results = el("div");
  main.replaceChildren(
    el(
      "article",
      row(
        el("strong", profiles[data.level]),
        button("Close", dismissQuick),
        button("Lock", () => call("lock")),
      ),
      search,
      results,
    ),
  );
  let index = 0,
    hits = [];
  function refresh() {
    const rank = new Map(recentRecords().map((r, i) => [r.id, i]));
    hits = data.records
      .filter(
        (r) =>
          !r.trash &&
          [
            r.title,
            r.category,
            r.tags,
            r.description,
            ...r.fields.map((f) => f.key),
          ]
            .join(" ")
            .toLowerCase()
            .includes(search.value.toLowerCase()),
      )
      .sort(
        (a, b) =>
          (rank.get(a.id) ?? 31) - (rank.get(b.id) ?? 31) ||
          Number(b.favorite) - Number(a.favorite) ||
          b.updated.localeCompare(a.updated),
      )
      .slice(0, 20);
    index = Math.max(0, Math.min(index, hits.length - 1));
    results.replaceChildren();
    for (const [i, r] of hits.entries()) {
      const open = button(
        (r.favorite ? "★ " : "") + r.title,
        async () => {
          await call("finishQuick", { hide: false });
          main.classList.remove("quick");
          navigate("All secrets");
          detail(r);
        },
        i === index,
      );
      const actions = row(open);
      if (i === index && data.level < 4)
        for (const f of r.fields.filter((f) => !f.file).slice(0, 8)) {
          actions.append(
            button("Copy " + f.key, async () => {
              await authorized("copy", { id: r.id, field: f.id });
              remember(r.id);
              notify("Copied");
            }),
          );
        }
      results.append(actions);
    }
    if (!hits.length) results.append(el("p", "No matching records."));
    results.children[index]?.scrollIntoView({ block: "nearest" });
  }
  search.oninput = () => {
    index = 0;
    refresh();
  };
  search.onkeydown = (e) => {
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      index += e.key === "ArrowDown" ? 1 : -1;
      refresh();
    }
    if (e.key === "Enter") results.children[index]?.firstChild.click();
  };
  refresh();
  search.focus();
}
document.addEventListener("keydown", (e) => {
  if (
    e.key === "Escape" &&
    main.classList.contains("quick") &&
    !document.querySelector("dialog")
  )
    dismissQuick();
});
