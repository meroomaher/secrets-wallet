const fs = require("node:fs");
const path = require("node:path");
const { DatabaseSync } = require("node:sqlite");
const { createHash } = require("node:crypto");
const { check, read, atomic, encode, replaceHeader } = require("./crypto");
const { uuid } = require("./records");
const history = require("./history");

function stamp(bytes) {
  return createHash("sha256").update(bytes).digest("hex");
}
function walletPath(root, id) {
  return path.join(root, uuid(id) + ".aurvault");
}

// SQLite provides an OS-released cross-process lock. No data is written to it.
// Keep this section synchronous so renderer events cannot interleave a commit.
function exclusively(root, work) {
  const file = path.join(root, "writer.sqlite");
  const stat = fs.lstatSync(file, { throwIfNoEntry: false });
  if (stat) check(stat.isFile() && stat.size === 0);
  for (const suffix of ["-journal", "-wal", "-shm"])
    check(!fs.lstatSync(file + suffix, { throwIfNoEntry: false }));
  const db = new DatabaseSync(file, { timeout: 0, allowExtension: false });
  try {
    db.exec("PRAGMA journal_mode=MEMORY; BEGIN IMMEDIATE");
    return work();
  } finally {
    db.close();
  } // rolls back the empty transaction, including on errors
}
function save(root, next, retention, rewrap = false) {
  const file = walletPath(root, next.id);
  const encoded = rewrap ? null : encode(next);
  return exclusively(root, () => {
    let bytes = encoded;
    if (next.stamp) {
      check(fs.lstatSync(file).isFile());
      const previous = read(file);
      check(stamp(previous) === next.stamp);
      if (rewrap) bytes = replaceHeader(previous, next.header);
      if (retention) history.snapshot(root, next.id, previous, retention);
    } else check(!rewrap && !fs.existsSync(file));
    atomic(file, bytes);
    return stamp(bytes);
  });
}
module.exports = { save, stamp, walletPath, exclusively };
