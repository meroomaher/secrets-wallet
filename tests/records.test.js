const test = require("node:test"),
  a = require("assert/strict"),
  r = require("../records");
test("masked edits retain stable field identity", () => {
  const d = { name: "sample", level: 2, records: [] };
  const entry = r.update(d, {
    title: "alpha",
    category: "Server",
    tags: "",
    collection: "",
    description: "",
    favorite: false,
    fields: [{ key: "key", value: "canary" }],
  });
  const v = r.view(r.validate(d));
  a(!JSON.stringify(v).includes("canary"));
  v.records[0].fields[0].key = "renamed";
  r.update(d, v.records[0]);
  a.equal(entry.fields[0].value, "canary");
  d.level = 0;
  a.equal(r.view(d).records[0].fields[0].value, "canary");
  a.throws(() => r.uuid("../"));
  a.throws(() => r.level(5));
  a.throws(() => r.validate({ ...d, records: [entry, entry] }));
});
test("generator bounds", () => {
  a.equal(r.generate("hex", 32).length, 64);
  a.throws(() => r.generate("password", 1));
});
