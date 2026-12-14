const { _electron } = require("playwright"),
  fs = require("fs"),
  path = require("path"),
  assert = require("assert/strict");
fs.mkdirSync("docs/screenshots", { recursive: true });
const dir = fs.mkdtempSync(path.join(require("os").tmpdir(), "av-test-"));
(async () => {
  const files = fs.mkdtempSync(path.join(require("os").tmpdir(), "av-files-"));
  const backup = path.join(files, "backup.aurvault");
  const app = await _electron.launch({
    executablePath: process.env.AV_EXE,
    args: [
      "--user-data-dir=" + dir,
      ...(process.env.HEADLESS
        ? ["--ozone-platform=headless", "--disable-gpu"]
        : []),
      ...(process.env.AV_EXE ? [] : [path.resolve(__dirname, "..")]),
    ],
    timeout: 15000,
  });
  try {
    const w = await app.firstWindow();
    w.setDefaultTimeout(15000);
    const failures = [];
    w.on("pageerror", (e) => failures.push(e.name));
    const click = (name) =>
      w.getByRole("button", { name, exact: true }).first().click();
    const fill = (name, value) =>
      w.getByPlaceholder(name, { exact: true }).first().fill(value);
    const pass = "fictional disposable fixture";
    assert.equal(
      await w.evaluate(() => window.vault.version),
      await app.evaluate(({ app }) => app.getVersion()),
    );
    await fill("Wallet name", "Northern Lab");
    await w.waitForFunction(
      () =>
        Math.abs(
          innerHeight -
            document.querySelector("section").getBoundingClientRect().height -
            16,
        ) < 3,
    );
    await w.screenshot({ path: "docs/screenshots/wizard.png" });
    await click("Choose wallet icon");
    await click("Pink");
    await w.screenshot({ path: "docs/screenshots/picker.png" });
    await fill("Search icons", "folder");
    await click("folder");
    await click("Continue");
    await fill("Master password", pass);
    await click("Continue");
    await w.getByText(/Use matching passwords/).waitFor();
    await fill("Confirm password", pass);
    await click("Back");
    assert.equal(
      await w.getByPlaceholder("Wallet name").inputValue(),
      "Northern Lab",
    );
    await click("Continue");
    await click("Continue");
    await w.getByLabel("Open Backups after setup").check();
    await click("Continue");
    await click("Create wallet");
    await w
      .locator(".wallet-status")
      .getByText("Keep 3 · 0 local versions")
      .waitFor();
    await click("Overview");
    await w
      .getByRole("navigation", { name: "Workspace" })
      .getByRole("button", { name: "Overview", exact: true })
      .waitFor();
    assert.equal(
      await w.locator('[aria-current="page"]').innerText(),
      "Overview",
    );
    const sidebar = w.locator("#workspace-nav");
    const collapse = w.getByRole("button", { name: "Toggle navigation" });
    assert.equal(await sidebar.locator("button").count(), 18);
    await collapse.press("Enter");
    await sidebar.waitFor({ state: "hidden" });
    await collapse.press("Space");
    await sidebar.waitFor();
    await sidebar.getByText("Favorites", { exact: true }).press("Enter");
    await sidebar
      .locator('[aria-current="page"]')
      .filter({ hasText: "Favorites" })
      .waitFor();
    await sidebar.getByText("Overview", { exact: true }).press("Space");
    await w.keyboard.press("Control+k");
    assert(
      await w
        .getByPlaceholder("Search titles, tags and field names…")
        .evaluate((e) => e === document.activeElement),
    );
    await w.locator('article span[data-tint="7"][title="folder"]').waitFor();
    await w.locator(".active-wallet").click();
    await click("Choose wallet icon");
    await click("Blue");
    await click("database");
    await click("Save icon");
    await w.locator('article span[data-tint="5"][title="database"]').waitFor();
    await click("Overview");
    await click("New server");
    assert.equal(
      await w.getByLabel("Template", { exact: true }).inputValue(),
      "Linux server",
    );
    await click("Cancel");
    await click("Hosts files");
    await click("Add mapping");
    await w.getByLabel("Address", { exact: true }).fill("192.0.2.8");
    await click("Disable");
    await click("Review changes");
    assert(
      (await w.locator("veyra-configuration pre").textContent()).includes(
        "# 192.0.2.8 example.test",
      ),
    );
    await click("SSH configuration");
    await click("Add host");
    await w.getByLabel("Arguments").first().fill("fixture");
    await click("Review changes");
    assert(
      (await w.locator("veyra-configuration pre").textContent()).includes(
        "Host fixture",
      ),
    );
    await click("Help and About");
    await w.getByText("Ctrl+Shift+L", { exact: true }).waitFor();
    await click("Create a record");
    await fill("Title", "Atlas staging");
    await w.getByLabel("Expiration date").fill("2024-01-01");
    await fill("Value", "synthetic");
    await click("Save record");
    await click("Atlas staging");
    await click("Edit");
    assert.equal(
      await w
        .getByPlaceholder("Unchanged · type to replace")
        .first()
        .inputValue(),
      "",
    );
    await click("Save record");
    await click("Atlas staging");
    await click("Reveal");
    await w.getByText("synthetic", { exact: true }).waitFor();
    await click("Hide");
    await click("Reveal all");
    await w.getByText("synthetic", { exact: true }).waitFor();
    await click("Hide all");
    assert.equal(await w.getByText("synthetic", { exact: true }).count(), 0);
    await click("Copy");
    await w.getByText("Copied", { exact: true }).waitFor();
    assert.equal(
      await app.evaluate(({ clipboard }) => clipboard.readText()),
      "synthetic",
    );
    await click("Recently Used");
    assert.equal(
      await w
        .getByRole("button", { name: "Atlas staging", exact: true })
        .count(),
      1,
    );
    assert.equal(await w.getByText("synthetic", { exact: true }).count(), 0);
    await click("Clear recent activity");
    await w.getByText("No recent activity").waitFor();
    await fill("Search titles, tags and field names…", "Atlas");
    await click("Atlas staging");
    await w.getByText("Save as reusable template").click();
    await fill("Template name", "Atlas shape");
    await click("Save template");
    await w.locator("details").waitFor({ state: "detached" });
    await click("New secret");
    await w
      .getByLabel("Template", { exact: true })
      .selectOption({ label: "Saved · Atlas shape" });
    assert.equal(
      await w.getByPlaceholder("Value", { exact: true }).first().inputValue(),
      "",
    );
    await click("Cancel");
    await click("Collections");
    await w.getByLabel("Select Atlas staging").check();
    await fill("Collection path or tag", "Ops/Atlas");
    await click("Move to collection");
    await w.locator(".box").getByText("Ops/Atlas", { exact: true }).waitFor();
    await w.getByLabel("Collection filter").selectOption({ label: "Ops" });
    await w.getByLabel("Layout").selectOption({ label: "Grid" });
    await w.locator(".record-grid").getByText("Atlas staging").waitFor();
    await click("Atlas staging");
    await click("Move to trash");
    await w.getByText("No matching records.").waitFor();
    await click("Trash");
    await click("Atlas staging");
    await click("Restore");
    await w.getByText("No matching records.").waitFor();
    await click("All secrets");
    await w.getByLabel("Select Atlas staging").waitFor();
    await click("Generators");
    await w.getByLabel("Generator type").selectOption("hex");
    await click("Generate");
    await w.locator("veyra-generator pre").waitFor();
    assert(
      await w
        .locator("veyra-generator pre")
        .evaluate((e) => /^[a-f0-9]{64}$/.test(e.textContent)),
    );
    await w.getByLabel("Generator type").selectOption("UUID");
    await click("Save as record");
    assert.equal(
      await w.getByPlaceholder("Field name", { exact: true }).inputValue(),
      "hex",
    );
    await click("Cancel");
    await click("Environment Studio");
    await click("New environment");
    await fill("Project / profile", "Atlas / development");
    await fill("Project", "Atlas");
    await fill("Required names", "ZONE, REGION");
    await w.locator(".raw-editor summary").click();
    await fill("Raw dotenv", "ZONE=north # fixture comment");
    await w.getByText("Missing required variables · REGION").waitFor();
    await click("Preview example");
    assert.equal((await w.locator("pre").textContent()).trim(), "ZONE=");
    await click("Save environment");
    await click("Atlas / development");
    await click("Edit environment");
    await w.locator(".raw-editor summary").click();
    await fill("Raw dotenv", "ZONE=south");
    await click("Save environment");
    await click("Atlas / development");
    await click("Edit environment");
    await click("Load version into editor");
    await w.getByText(/Previous content loaded/).waitFor();
    assert.equal(
      await w.getByPlaceholder("Raw dotenv").inputValue(),
      "ZONE=north # fixture comment",
    );
    await fill("New variable name", "REGION");
    await click("Add variable");
    assert(
      (await w.getByPlaceholder("Raw dotenv").inputValue()).includes("REGION="),
    );
    await w.evaluate(() => window.scrollTo(0, 0));
    assert.equal(
      await w
        .locator(".variables .variable-row")
        .first()
        .evaluate((e) => e.offsetHeight),
      32,
    );
    await click("Actions for REGION");
    await click("Duplicate variable");
    await click("Actions for REGION_COPY");
    await click("Rename");
    const editKey = w.locator(".variables input:not([readonly])");
    await editKey.fill("REGION_EXTRA");
    await editKey.press("Enter");
    await click("Actions for REGION_EXTRA");
    await click("Remove variable");
    await click("Actions for REGION");
    await click("Link field");
    await click("Use reference");
    assert(
      (await w.getByPlaceholder("Raw dotenv").inputValue()).includes(
        "REGION=@vault:",
      ),
    );
    await w.getByLabel("Value for REGION", { exact: true }).fill("eu-west");
    await w
      .locator("footer")
      .filter({ hasText: /./ })
      .waitFor({ state: "hidden", timeout: 8000 });
    await click("Actions for REGION");
    await w.screenshot({ path: "docs/screenshots/studio.png" });
    await w.keyboard.press("Escape");

    await click("Save environment");
    await click("SSH keys");
    await click("Generate or import key");
    await fill("Key name", "Lab machine");
    await click("Save key pair");
    await w.getByText("Lab machine").waitFor();
    await click("Overview");
    await click("dark theme");
    await w
      .locator(
        'veyra-theme button[aria-pressed=true][title="dark theme"]:enabled',
      )
      .waitFor();
    await w.waitForFunction(
      () =>
        document.querySelector('aside img[src="icon.png"]')?.naturalWidth > 0 &&
        !document.documentElement.classList.contains("light"),
    );
    assert.equal(
      await w.locator("veyra-overview .shortcuts button").count(),
      6,
    );
    await w.getByText("Expired or due within 30 days").waitFor();
    await w.getByText("Copied", { exact: true }).waitFor({ state: "hidden" });
    await w
      .locator("footer")
      .filter({ hasText: /./ })
      .waitFor({ state: "hidden", timeout: 8000 });
    await w.screenshot({ path: "docs/screenshots/dashboard.png" });
    await w.getByText(/1 named environment project\s*$/).waitFor();
    await click("Import and Export");
    const exported = path.join(files, "export.aurvault");
    await app.evaluate(({ dialog }, file) => {
      dialog.showSaveDialogSync = () => file;
    }, exported);
    await fill("Export password", "fictional alternate passphrase");
    await fill("Confirm export password", "fictional alternate passphrase");
    await click("Export encrypted copy");
    await fill("Master password", pass);
    await click("Continue");
    await w.getByText("Encrypted export saved").waitFor();
    const encrypted = fs.readFileSync(exported);
    assert(!encrypted.includes("Atlas staging"));
    const decoded = await require("../crypto").decode(
      encrypted,
      "fictional alternate passphrase",
    );
    assert(decoded.data.records.some((x) => x.title === "Atlas staging"));
    decoded.key.fill(0);
    assert.equal(
      await w.getByPlaceholder("Export password", { exact: true }).inputValue(),
      "",
    );
    await app.evaluate(({ dialog }, backup) => {
      dialog.showSaveDialogSync = () => backup;
      dialog.showOpenDialogSync = () => [backup];
    }, backup);
    await click("Security");
    await click("Review wallet locally");
    await fill("Master password", pass);
    await click("Continue");
    await w.getByText("Recent wallet changes").waitFor();
    await fill("Clipboard seconds", "1");
    await click("Save timers");
    await fill("Master password", pass);
    await click("Continue");
    await w.getByText("Timers saved").waitFor();
    await click("Start temporary access");
    await fill("Master password", pass);
    await click("Continue");
    await w.getByText("End temporary access").waitFor();
    await click("Overview");
    await click("Atlas staging");
    await w.getByText("synthetic", { exact: true }).waitFor();
    await click("Lock");
    await fill("Master password", pass);
    await click("Unlock");
    await click("Recently Used");
    await w.getByText("No recent activity").waitFor();
    await click("Browse records");
    await click("Atlas staging");
    assert.equal(await w.getByText("synthetic", { exact: true }).count(), 0);
    await click("Copy");
    await w.getByText("Copied", { exact: true }).waitFor();
    await app.evaluate(({ clipboard }) =>
      clipboard.writeText("unrelated fixture"),
    );
    await new Promise((resolve) => setTimeout(resolve, 1300));
    assert.equal(
      await app.evaluate(({ clipboard }) => clipboard.readText()),
      "unrelated fixture",
    );
    await click("Overview");
    await click("Manage backups");
    await w.getByText("Latest local versions").waitFor();
    await w.getByText("Copied", { exact: true }).waitFor({ state: "hidden" });
    await w.screenshot({ path: "docs/screenshots/recovery.png" });
    await click("Encrypted backup");
    await fill("Master password", pass);
    await click("Continue");
    await w.getByText("Backup saved").waitFor();
    assert(!fs.readFileSync(backup).includes("Atlas"));
    await click("Lock");
    await w.getByText("Unlock", { exact: true }).waitFor();
    assert(!(await w.locator("body").innerText()).includes("Atlas"));
    await fill("Master password", pass);
    await click("Unlock");
    await click("Atlas staging");
    const privacy = w.getByLabel("Privacy", { exact: true });
    await privacy.selectOption({ index: 0 });
    await w.getByRole("dialog").getByRole("button", { name: "Cancel" }).click();
    await w.locator("veyra-toolbar select:enabled").waitFor();
    assert.equal(await privacy.evaluate((e) => e.selectedIndex), 2);
    await w.getByLabel("Privacy").selectOption({ index: 0 });
    await fill("Master password", pass);
    await click("Continue");
    await click("Atlas staging");
    await w.getByText("synthetic", { exact: true }).waitFor();
    await click("light theme");
    await w.waitForFunction(
      () =>
        document.querySelector('aside img[src="icon.png"]')?.naturalWidth > 0,
    );
    await click("Overview");
    await w.screenshot({ path: "docs/screenshots/light.png" });
    await click("Settings");
    await click("Save settings");
    await w.getByText("Saved", { exact: true }).waitFor();
    await app.evaluate(({ BrowserWindow }) =>
      BrowserWindow.getAllWindows()[0].webContents.send("navigate", "Search"),
    );
    await fill("Quick search", "Atlas staging");
    await w.keyboard.press("Enter");
    await w.getByText("synthetic", { exact: true }).waitFor();
    await app.evaluate(({ BrowserWindow }) =>
      BrowserWindow.getAllWindows()[0].webContents.send("navigate", "privacy2"),
    );
    await w
      .locator(".wallet-status strong")
      .filter({ hasText: "Standard" })
      .waitFor();
    await app.evaluate(({ BrowserWindow }) =>
      BrowserWindow.getAllWindows()[0].webContents.send("navigate", "Search"),
    );
    await fill("Quick search", "Atlas staging");
    await w.keyboard.press("Enter");
    await w.getByRole("heading", { name: "Atlas staging" }).waitFor();
    assert.equal(await w.getByText("synthetic", { exact: true }).count(), 0);
    await click("Lock");
    await click("Import backup");
    const beforeCheck = fs
      .readdirSync(dir)
      .filter((x) => x.endsWith(".aurvault"));
    await fill("Master password", "wrong fictional pass");
    await click("Verify backup only");
    await w.getByText(/Verification failed/).waitFor();
    await fill("Master password", pass);
    await w.getByPlaceholder("Master password").press("Enter");
    await click("Verify backup only");
    await w.getByText(/Backup authenticated/).waitFor();
    assert.deepEqual(
      fs.readdirSync(dir).filter((x) => x.endsWith(".aurvault")),
      beforeCheck,
    );
    assert(
      (
        await w.evaluate(() =>
          window.vault.generate({ kind: "password", length: 16 }),
        )
      ).error,
    );
    assert.equal(await w.getByPlaceholder("Master password").inputValue(), "");
    await fill("Master password", pass);
    await click("Restore as new wallet");
    await click("Atlas staging");
    assert(!(await w.locator("body").innerText()).includes("synthetic"));
    await click("Lock");
    await w.getByText("Unlock", { exact: true }).waitFor();
    assert.equal(
      await w.evaluate(
        async () =>
          (await window.vault.generate({ kind: "password", length: 16 })).error,
      ),
      true,
    );
    await app.evaluate(
      ({ dialog }, file) => {
        dialog.showSaveDialogSync = () => file;
        dialog.showOpenDialogSync = () => [file];
        dialog.showMessageBoxSync = () => 1;
      },
      path.join(files, "fixture.key"),
    );
    await click("New wallet");
    await fill("Wallet name", "Two factors");
    await w.getByLabel("Include fictional data").check();
    await click("Continue");
    await w.getByLabel("Authentication method").selectOption({ index: 2 });
    await click("Generate key file");
    await w.getByText(/Saved. Select this file/).waitFor();
    await fill("Master password", pass);
    await fill("Confirm password", pass);
    const existing = fs.readdirSync(dir).filter((x) => x.endsWith(".aurvault"));
    await click("Continue");
    await click("Continue");
    await click("Create wallet");
    await w.getByText("Two factors").waitFor();
    const added = fs
      .readdirSync(dir)
      .find((x) => x.endsWith(".aurvault") && !existing.includes(x));
    await click("Lock");
    await w.getByLabel("Authentication method").selectOption({ index: 2 });
    await w
      .locator("select")
      .filter({ hasText: added.slice(0, -9) })
      .selectOption(added.slice(0, -9));
    await fill("Master password", pass);
    await click("Unlock");
    await w.getByText("Two factors").waitFor();
    await w.getByText("Orion staging").waitFor();
    await click("Toggle navigation");
    assert(await w.locator("aside").isHidden());
    await click("Toggle navigation");
    assert(await w.locator("aside").isVisible());
    await app.evaluate(
      ({ dialog }, [keyFile, pem]) => {
        dialog.showSaveDialogSync = () => pem;
        dialog.showOpenDialogSync = (_, options) => [
          options.title?.includes("RSA") ? pem : keyFile,
        ];
      },
      [path.join(files, "fixture.key"), path.join(files, "private.pem")],
    );
    await click("Security");
    await w.getByLabel("Authentication method").selectOption({ index: 3 });
    await click("Generate RSA private key");
    await w.getByText(/Saved. Select this file/).waitFor({ timeout: 15000 });
    await click("Change authentication");
    await fill("Master password", pass);
    await click("Continue");
    await w.getByText("Authentication updated").waitFor();
    await click("Lock");
    await w.getByLabel("Authentication method").selectOption({ index: 3 });
    await w
      .locator("select")
      .filter({ hasText: added.slice(0, -9) })
      .selectOption(added.slice(0, -9));
    await click("Unlock");
    await w.getByText("Orion staging").waitFor();
    await w.getByLabel("Privacy").selectOption({ index: 3 });
    await click("Orion staging");
    await click("Reveal");
    await w.getByText(/Confirm · RSA/).waitFor();
    await click("Continue");
    await w.getByText("staging.example.test", { exact: true }).waitFor();
    await w.getByLabel("Privacy").selectOption({ index: 4 });
    await w.getByRole("heading", { name: "Wallet overview" }).waitFor();
    assert(
      (
        await w.evaluate(() =>
          window.vault.duplicateWallet({ name: "blocked" }),
        )
      ).error,
    );
    await click("Orion staging");
    assert.equal(
      await w.getByRole("button", { name: "Copy", exact: true }).count(),
      0,
    );
    assert.equal(
      await w.getByRole("button", { name: "Export", exact: true }).count(),
      0,
    );
    await click("Import and Export");
    await w.getByText("Maximum Privacy blocks exports.").waitFor();
    assert.equal(
      await w.getByRole("button", { name: "Export encrypted copy" }).count(),
      0,
    );
    await click("Overview");
    await w.getByLabel("Privacy").selectOption({ index: 1 });
    await click("Continue");
    await click("Orion staging");
    await w.getByText("staging.example.test", { exact: true }).waitFor();
    if (process.platform === "win32") {
      await click("Security");
      await click("Enroll Windows account");
      await click("Continue");
      await w.getByText(/Account file present/).waitFor();
      await click("Lock");
      await w
        .locator("select")
        .filter({ hasText: added.slice(0, -9) })
        .selectOption(added.slice(0, -9));
      await click("Unlock with enrolled Windows account");
      await w.getByText("Orion staging").waitFor();
      await click("Security");
      await click("Rotate encryption key");
      await click("Continue");
      await w.getByText("Key rotated").waitFor();
      assert(!fs.existsSync(path.join(dir, added + ".account")));
    } else {
      await click("Security");
      assert.equal(await w.getByText("Enroll Windows account").count(), 0);
      assert((await w.evaluate(() => window.vault.accountEnroll())).error);
    }
    // Portable storage
    assert(
      (await w.evaluate(() => window.vault.location({ external: false })))
        .error,
    );
    await app.evaluate(({ dialog }, folder) => {
      dialog.showOpenDialogSync = (_, opts) =>
        opts.properties.includes("openDirectory") ? [folder] : undefined;
    }, files);
    await click("Lock");
    await click("Choose folder");
    await w.getByText("PORTABLE WALLET FOLDER", { exact: true }).waitFor();
    await w.waitForFunction(
      () =>
        Math.abs(
          innerHeight -
            document.querySelector("section").getBoundingClientRect().height -
            16,
        ) < 3,
    );
    await w.screenshot({ path: "docs/screenshots/portable.png" });
    await fill("Wallet name", "Travel fixture");
    await click("Continue");
    await fill("Master password", pass);
    await fill("Confirm password", pass);
    await click("Continue");
    await click("Continue");
    await click("Create wallet");
    const travel = w.getByText("Travel fixture", { exact: true });
    await travel.waitFor();
    assert((await w.evaluate(() => window.vault.accountEnroll())).error);
    const media = path.join(files, "Auroras Wallets");
    const ids = fs.readdirSync(media).filter((x) => x.endsWith(".aurvault"));
    assert.equal(ids.length, 1);
    assert(
      !fs.readFileSync(path.join(media, ids[0])).includes("Travel fixture"),
    );
    await click("Lock");
    await click("Use application data");
    await w.getByText("WALLET STORAGE", { exact: true }).waitFor();
    await click("Choose folder");
    await w.getByText("PORTABLE WALLET FOLDER", { exact: true }).waitFor();
    await fill("Master password", pass);
    await click("Unlock");
    await travel.waitFor();
    // Switch through a locked session.
    assert(
      (
        await w.evaluate(() =>
          window.vault.duplicateWallet({
            name: "Rejected copy",
            password: "incorrect fixture password",
          }),
        )
      ).error,
    );
    assert.deepEqual(
      fs.readdirSync(media).filter((x) => x.endsWith(".aurvault")),
      ids,
    );
    await click("Travel fixture");
    await fill("Name for duplicate", "Travel copy");
    await click("Create duplicate");
    await fill("Master password", pass);
    await click("Continue");
    await w.getByText(/Copy created and selected/).waitFor();
    const selected = await w.getByLabel("Destination wallet ID").inputValue();
    assert.notEqual(selected, ids[0].slice(0, -9));
    assert(fs.existsSync(path.join(media, selected + ".aurvault")));
    await w
      .getByText(/Copy created and selected/)
      .waitFor({ state: "hidden", timeout: 8000 });
    await w.screenshot({
      path: "docs/screenshots/wallets.png",
      fullPage: true,
    });
    await click("Lock and switch");
    await w.getByLabel("Wallet ID", { exact: true }).waitFor();
    assert.equal(
      await w.getByLabel("Wallet ID", { exact: true }).inputValue(),
      selected,
    );
    assert.equal(await travel.count(), 0);
    assert(
      (
        await w.evaluate(() =>
          window.vault.duplicateWallet({ name: "blocked" }),
        )
      ).error,
    );
    await fill("Master password", pass);
    await click("Unlock");
    await w.getByRole("button", { name: "Travel copy", exact: true }).waitFor();
    await click("Wallets");
    await click("Lock and import backup");
    await w.getByRole("button", { name: "Verify backup only" }).waitFor();
    await click("Unlock existing");
    await w.getByLabel("Wallet ID", { exact: true }).selectOption(selected);
    await fill("Master password", pass);
    await click("Unlock");
    await click("Wallets");
    await click("Lock and create wallet");
    await w.getByPlaceholder("Wallet name").waitFor();
    await click("Unlock existing");
    await w
      .getByLabel("Wallet ID", { exact: true })
      .selectOption(ids[0].slice(0, -9));
    await fill("Master password", pass);
    await click("Unlock");
    await travel.waitFor();
    fs.renameSync(media, media + "-removed");
    await w.getByText(/Storage unavailable/).waitFor();
    assert.equal(await travel.count(), 0);
    await click("Retry storage");
    await w.getByRole("alert").waitFor();
    fs.renameSync(media + "-removed", media);
    await click("Retry storage");
    await w.getByLabel("Wallet ID", { exact: true }).waitFor();
    assert.equal(await travel.count(), 0);
    await click("Use application data");
    await w.getByText("WALLET STORAGE", { exact: true }).waitFor();
    assert.deepEqual(failures, []);
    console.log("desktop passed");
  } finally {
    await app.close();
    fs.rmSync(files, { recursive: true, force: true });
    fs.rmSync(dir, { recursive: true, force: true });
  }
})().catch((e) => {
  console.error(e.message.slice(0, 600));
  process.exitCode = 1;
});
