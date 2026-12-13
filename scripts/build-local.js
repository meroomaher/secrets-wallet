const fs = require("node:fs");
const path = require("node:path");
const { execFileSync } = require("node:child_process");
const { createHash } = require("node:crypto");
const root = path.resolve(__dirname, "..");
const dist = path.join(root, "dist");
const windowsFiles = [
  "AurorasVault-Setup-x64.exe",
  "AurorasVault-Portable-x64.exe",
];

function checksums(dir, names) {
  const lines = names.map((name) => {
    const file = path.join(dir, name);
    if (!fs.lstatSync(file).isFile() || !fs.statSync(file).size)
      throw Error("Missing or empty output: " + name);
    return (
      createHash("sha256").update(fs.readFileSync(file)).digest("hex") +
      "  " +
      name
    );
  });
  fs.writeFileSync(path.join(dir, "SHA256SUMS.txt"), lines.join("\n") + "\n");
}
function build() {
  const windows = process.platform === "win32";
  if (!windows && process.platform !== "linux")
    throw Error("Use Windows x64 or Linux");
  if (windows && process.arch !== "x64") throw Error("Install x64 Node.js");
  const npm = process.env.npm_execpath;
  if (!npm) throw Error("Use npm run build:local");
  const run = (args, cwd = root) =>
    execFileSync(process.execPath, args, { cwd, stdio: "inherit" });
  fs.mkdirSync(dist, { recursive: true });
  const screenshots = fs.mkdtempSync(path.join(dist, "desktop-test-"));
  for (const task of ["lint", "check", "test"]) run([npm, "run", task]);
  run(["scripts/scan.js", "--source"]);
  run([path.join(root, "tests", "desktop.js")], screenshots);
  if (windows) {
    run([npm, "run", "pack:win", "--", "--publish", "never"]);
    checksums(dist, windowsFiles);
  } else {
    run([
      "node_modules/electron-builder/cli.js",
      "--linux",
      "dir",
      "-c.electronDist=node_modules/electron/dist",
      "--publish",
      "never",
    ]);
  }
  console.log("Local build complete in", dist);
}
if (require.main === module) build();
module.exports = { checksums };
