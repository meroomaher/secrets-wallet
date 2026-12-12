const { _electron } = require("playwright"),
  fs = require("fs"),
  path = require("path"),
  assert = require("assert/strict");
const dir = fs.mkdtempSync(path.join(require("os").tmpdir(), "av-test-"));
(async () => {
  const app = await _electron.launch({
    args: [
      "--user-data-dir=" + dir,
      ...(process.env.HEADLESS
        ? ["--ozone-platform=headless", "--disable-gpu"]
        : []),
      ".",
    ],
    timeout: 15000,
  });
  try {
    const w = await app.firstWindow();
    w.setDefaultTimeout(5000);
    w.on("pageerror", (e) => console.log(e.name));
    const click = (name) =>
      w.getByRole("button", { name, exact: true }).first().click();
    const fill = (name, value) =>
      w.getByPlaceholder(name, { exact: true }).first().fill(value);
    const pass = "fictional disposable fixture";
    await fill("Wallet name", "Northern Lab");
    await fill("Master password", pass);
    await fill("Confirm password", pass);
    await click("Create wallet");
    await click("New secret");
    await fill("Title", "Atlas staging");
    await fill("Value", "synthetic");
    await click("Save record");
    await click("Atlas staging");
    await click("Reveal");
    await w.getByText("synthetic", { exact: true }).waitFor();
    await click("Hide");
    await click("Copy");
    await w.getByText("Copied", { exact: true }).waitFor();
    assert.equal(
      await app.evaluate(({ clipboard }) => clipboard.readText()),
      "synthetic",
    );
    await fill("Search titles, tags and field names…", "Atlas");
    await click("Atlas staging");
    await click("Environment Studio");
    await click("New environment");
    await fill("Project / profile", "Atlas / development");
    await fill("Raw dotenv", "ZONE=north");
    await click("Save environment");
    await click("SSH keys");
    await click("Generate or import key");
    await fill("Key name", "Lab machine");
    await click("Save key pair");
    await w.getByText("Lab machine").waitFor();
    await click("Overview");
    await w.getByLabel("Theme").selectOption("dark");
    await w.screenshot({ path: "dashboard.png" });
    await click("Lock");
    await w.getByText("Unlock", { exact: true }).waitFor();
    assert(!(await w.locator("body").innerText()).includes("Atlas"));
    await fill("Master password", pass);
    await click("Unlock");
    await click("Atlas staging");
    await w.getByLabel("Privacy").selectOption({ index: 0 });
    await fill("Master password", pass);
    await click("Continue");
    await click("Atlas staging");
    await w.getByText("synthetic", { exact: true }).waitFor();
    await w.getByLabel("Theme").selectOption("light");
    await click("Settings");
    await click("Save settings");
    console.log("desktop passed");
  } finally {
    await app.close();
    fs.rmSync(dir, { recursive: true, force: true });
  }
})().catch((e) => {
  console.error(e.message.slice(0, 600));
  process.exitCode = 1;
});
