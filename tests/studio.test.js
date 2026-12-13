const test = require("node:test"),
  a = require("node:assert/strict"),
  r = require("../records"),
  studio = require("../studio"),
  env = require("../ui/env"),
  v = require("../crypto");
test("encrypted profile history is bounded, scoped and absent from rendered snapshots", async () => {
  const d = r.initialize({ name: "fiction", level: 2, demo: true });
  const record = d.records[0];
  for (let i = 0; i < 12; i++)
    r.update(d, {
      ...record,
      fields: [{ ...record.fields[0], value: "ZONE=fiction" + i }],
    });
  const rendered = r.view(r.validate(d));
  a.deepEqual(rendered.records[0].variables, ["ZONE"]);
  a.equal(rendered.records[0].versionList.length, 10);
  a(!JSON.stringify(rendered).includes("ZONE=fiction"));
  const password = "fictional studio test",
    bytes = v.encode(await v.create(d, password));
  a(!bytes.includes("ZONE=fiction"));
  const reopened = (await v.decode(bytes, password)).data;
  const version = rendered.records[0].versionList[0].id;
  a.equal(studio.readVersion(reopened, record.id, version), "ZONE=fiction10");
  a.throws(() => studio.readVersion(reopened, d.records[1].id, version));
  reopened.records[0].trash = true;
  a.throws(() => studio.readVersion(reopened, record.id, version));
});
test("required names, comment redaction and blank examples", () => {
  const doc = env.parseEnv("# private\r\nA=abc # private\r\nB='hello\nworld'");
  a.deepEqual(env.missingVariables(doc, env.requiredKeys("A, B C C")), ["C"]);
  a.throws(() => env.requiredKeys("ABC=unknown"));
  a.equal(env.exampleText(doc, false), "\r\nA=\r\nB=");
  a.equal(env.exampleText(doc, true), "# private\r\nA= # private\r\nB=");
});
test("visual structural edits preserve valid lines and refuse duplicate names", () => {
  let source = "# section\r\nexport A = a # A\r\nB='b=c'";
  source = env.editVariable(source, "up", "B");
  a.equal(source, "# section\r\nB='b=c'\r\nexport A = a # A\r\n");
  source = env.editVariable(source, "duplicate", "B", "C");
  source = env.editVariable(source, "rename", "A", "NEW");
  a(source.includes("export NEW = a # A"));
  a.throws(() => env.editVariable(source, "rename", "NEW", "C"));
  source = env.editVariable(source, "remove", "C");
  source = env.editVariable(source, "add", null, "D");
  a.deepEqual(
    env
      .parseEnv(source)
      .rows.filter((x) => x.key)
      .map((x) => x.key),
    ["B", "NEW", "D"],
  );
});
