const { check } = require("./crypto");
const events = new Map(
  Object.entries({
    create: "Wallet created",
    restore: "Wallet restored",
    revision: "Version restored",
    profile: "Privacy changed",
    timers: "Timers changed",
    rotate: "Key rotated",
    password: "Authentication changed",
    save: "Record saved",
    attach: "File attached",
    duplicate: "Record duplicated",
    trash: "Record trashed",
    restoreRecord: "Record restored",
    purge: "Record removed",
    ssh: "SSH key saved",
    rename: "Wallet name or icon updated",
    template: "Template saved",
    removeTemplate: "Template removed",
    organize: "Records organized",
    retention: "Backup retention changed",
  }),
);
function validate(log) {
  check(Array.isArray(log) && log.length <= 100);
  for (const item of log)
    check(
      events.has(item.event) &&
        Number.isSafeInteger(item.at) &&
        item.at >= 0 &&
        item.at <= 8640000000000000 &&
        Object.keys(item).length === 2,
    );
}
function record(data, event) {
  const audit = [{ event, at: Date.now() }, ...(data.audit || [])].slice(
    0,
    100,
  );
  validate(audit);
  return { ...data, audit };
}
function inspect(data) {
  const seen = new Map(),
    short = new Set(),
    reused = new Set();
  for (const r of data.records) {
    if (r.trash) continue;
    for (const f of r.fields) {
      if (
        f.file ||
        !f.value ||
        !/(password|passphrase|passwd|pwd)/i.test(f.key)
      )
        continue;
      if (f.value.length < 12) short.add(r.id);
      if (seen.has(f.value)) {
        reused.add(r.id);
        reused.add(seen.get(f.value));
      } else seen.set(f.value, r.id);
    }
  }
  return {
    short: [...short],
    reused: [...reused],
    history: (data.audit || []).map((x) => ({
      at: x.at,
      label: events.get(x.event),
    })),
  };
}
module.exports = { record, inspect, validate };
