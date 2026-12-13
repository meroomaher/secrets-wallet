const { randomUUID } = require("node:crypto");
const { check } = require("./crypto");
const { parseEnv } = require("./ui/env");
function field(record) {
  return record?.category === "Environment"
    ? record.fields.find((f) => f.key === "dotenv" && !f.file)
    : undefined;
}
function names(record) {
  const f = field(record);
  if (!f) return [];
  try {
    return parseEnv(f.value)
      .rows.filter((x) => x.key)
      .map((x) => x.key);
  } catch {
    return [];
  }
}
function validate(record) {
  if (record.required !== undefined)
    check(
      Array.isArray(record.required) &&
        record.required.length <= 500 &&
        record.required.every(
          (k) =>
            typeof k === "string" &&
            k.length <= 256 &&
            /^[A-Za-z_][A-Za-z0-9_]*$/.test(k),
        ),
    );
  if (record.versions === undefined) return;
  check(Array.isArray(record.versions) && record.versions.length <= 10);
  for (const version of record.versions) {
    check(typeof version.id === "string" && /^[a-f0-9-]{36}$/.test(version.id));
    check(
      Number.isSafeInteger(version.at) &&
        version.at >= 0 &&
        version.at <= 8640000000000000,
    );
    check(
      typeof version.source === "string" && version.source.length <= 3000000,
    );
  }
}
function capture(old, entry) {
  const before = field(old),
    after = field(entry);
  if (!before || !after || before.value === after.value) return;
  entry.versions = [
    { id: randomUUID(), at: Date.now(), source: before.value },
    ...(old.versions || []),
  ].slice(0, 10);
}
function readVersion(wallet, id, version) {
  const record = wallet.records.find((x) => x.id === id && !x.trash);
  check(field(record));
  const prior = record.versions?.find((x) => x.id === version);
  check(prior);
  return prior.source;
}
module.exports = { field, names, validate, capture, readVersion };
