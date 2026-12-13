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
test("onboarding validates options and isolates fictional records", () => {
  const opts = { name: "Example", level: 2, retention: 3 };
  a.equal(r.initialize(opts).records.length, 0);
  const sample = r.initialize({ ...opts, demo: true });
  a.equal(sample.records.length, 3);
  a(!JSON.stringify(r.view(sample)).includes("fictional_reader"));
  a.throws(() => r.initialize({ ...opts, icon: "unknown" }));
  a.throws(() => r.initialize({ ...opts, retention: 100 }));
});
test("templates omit values and bulk changes reject stale selections atomically", () => {
  const d = r.initialize({ name: "test", demo: true, level: 2 }),
    ids = d.records.map((x) => x.id);
  r.template(d, "Lab", ids[0]);
  a.deepEqual(d.templates[0].keys, ["dotenv"]);
  a(!JSON.stringify(d.templates).includes("REGION"));
  a.throws(() => r.template(d, "lab", ids[1]));
  r.organize(d, { ids, kind: "collection", value: "Lab/Orion" });
  r.organize(d, { ids, kind: "tag", value: "staging" });
  a(
    d.records.every(
      (x) => x.collection === "Lab/Orion" && x.tags === "fictional, staging",
    ),
  );
  d.records[1].trash = true;
  a.throws(() => r.organize(d, { ids, kind: "tag", value: "fail" }));
  a(!d.records[0].tags.includes("fail"));
  r.validate(d);
});
test("wallet icons accept only bundled paths and palette indexes", () => {
  const opts = { name: "fixture", level: 2 };
  const badge = { name: "folder", color: 7 };
  a.deepEqual(r.initialize({ ...opts, badge }).badge, badge);
  for (const invalid of [
    null,
    { ...badge, name: "../file" },
    { ...badge, color: 8 },
    { ...badge, color: "1" },
    { ...badge, url: "external" },
  ])
    a.throws(() => r.initialize({ ...opts, badge: invalid }));
});
