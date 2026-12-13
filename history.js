const fs = require("node:fs"),
  path = require("node:path");
const { randomUUID } = require("node:crypto");
const { atomic, read, check } = require("./crypto");
const { uuid } = require("./records");
function directory(root, id) {
  const parent = path.join(root, "revisions");
  const dir = path.join(parent, uuid(id));
  for (const candidate of [parent, dir]) {
    const stat = fs.lstatSync(candidate, { throwIfNoEntry: false });
    if (stat) check(stat.isDirectory() && !stat.isSymbolicLink());
  }
  return dir;
}
function list(root, id) {
  const dir = directory(root, id);
  if (!fs.existsSync(dir)) return [];
  check(!fs.lstatSync(dir).isSymbolicLink());
  return fs
    .readdirSync(dir, { withFileTypes: true })
    .filter(
      (x) => x.isFile() && /^\d{13}-[a-f0-9-]{36}\.aurvault$/.test(x.name),
    )
    .map((x) => x.name)
    .sort()
    .reverse();
}
function snapshot(root, id, bytes, count) {
  check([3, 10, 30].includes(count));
  const dir = directory(root, id);
  fs.mkdirSync(dir, { recursive: true, mode: 0o700 });
  check(!fs.lstatSync(dir).isSymbolicLink());
  const filename = path.join(
    dir,
    Date.now() + "-" + randomUUID() + ".aurvault",
  );
  atomic(filename, bytes);
  check(read(filename).equals(bytes));
  for (const expired of list(root, id).slice(count))
    fs.unlinkSync(path.join(dir, expired));
}
function inventory(root, id) {
  try {
    const names = list(root, id);
    return {
      count: names.length,
      dates: names.slice(0, 30).map((x) => Number(x.slice(0, 13))),
    };
  } catch {
    return null;
  }
}
module.exports = { snapshot, list, directory, inventory };
