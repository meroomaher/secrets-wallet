const fs = require("node:fs");
const path = require("node:path");
const { randomUUID } = require("node:crypto");
const { check, read } = require("./crypto");
const { uuid } = require("./records");
const marker = ".auroras-location";
const directory = "Auroras Wallets";

function contains(parent, child) {
  const relative = path.relative(parent, child);
  return (
    relative === "" ||
    (!relative.startsWith(".." + path.sep) &&
      relative !== ".." &&
      !path.isAbsolute(relative))
  );
}
function folder(pathname) {
  const stat = fs.lstatSync(pathname);
  check(stat.isDirectory() && !stat.isSymbolicLink());
  return fs.realpathSync.native(pathname);
}
function markerId(root) {
  const file = path.join(root, marker);
  check(fs.lstatSync(file).isFile());
  return uuid(read(file, 36).toString("utf8"));
}
function select(parent, managed) {
  check(path.isAbsolute(parent) && !parent.startsWith("\\\\"));
  const base = folder(parent);
  const root =
    path.basename(base) === directory ? base : path.join(base, directory);
  const local = folder(managed);
  check(!contains(local, root) && !contains(root, local));
  if (!fs.existsSync(root)) {
    fs.mkdirSync(root, { mode: 0o700 });
    fs.writeFileSync(path.join(root, marker), randomUUID(), {
      flag: "wx",
      mode: 0o600,
      flush: true,
    });
  }
  check(folder(root) === root);
  return { root, id: markerId(root) };
}
function verify(location) {
  check(
    folder(location.root) === location.root &&
      markerId(location.root) === location.id,
  );
  return location.root;
}
function wallets(root) {
  return fs
    .readdirSync(root, { withFileTypes: true })
    .filter(
      (x) =>
        x.isFile() &&
        /^[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}\.aurvault$/.test(x.name),
    )
    .map((x) => x.name.slice(0, -9))
    .sort();
}
module.exports = { select, verify, wallets, contains };
