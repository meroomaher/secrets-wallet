const { randomUUID } = require("node:crypto");
const crypto = require("./crypto");
const records = require("./records");
const audit = require("./audit");
const storage = require("./storage");

// The caller authenticates the original factors before passing them here.
async function duplicate(source, name, secret, live, root) {
  crypto.check(source.level !== 4);
  const title = records.text(name).trim();
  crypto.check(title && title !== source.name);
  const data = records.validate(
    audit.record({ ...source, name: title, audit: [] }, "create"),
  );
  const copy = await crypto.create(data, secret);
  try {
    live();
    const id = randomUUID();
    storage.save(root(), { ...copy, id });
    return id;
  } finally {
    copy.key.fill(0);
  }
}
module.exports = { duplicate };
