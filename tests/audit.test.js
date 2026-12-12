const test = require("node:test"),
  assert = require("node:assert/strict"),
  audit = require("../audit"),
  r = require("../records");
test("bounded change history and local findings contain no password material", () => {
  let data = r.initialize({ level: 2, name: "fixture", demo: true });
  data.records.forEach((item, i) => {
    item.fields[0].key = "Password";
    item.fields[0].value = "canary";
    item.trash = i === 2;
  });
  for (let i = 0; i < 110; i++) data = audit.record(data, "save");
  const result = audit.inspect(data);
  assert.equal(result.history.length, 100);
  assert.equal(result.reused.length, 2);
  assert.equal(result.short.length, 2);
  assert(!JSON.stringify(result).includes("canary"));
  assert.throws(() => audit.record(data, "not an event"));
  data.records[0].expires = "2026-02-31";
  assert.throws(() => r.validate(data));
  data.records[0].expires = "2028-02-29";
  r.validate(data);
});
