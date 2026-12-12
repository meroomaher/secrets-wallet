const test = require("node:test"),
  a = require("node:assert/strict"),
  env = require("../ui/env"),
  ssh = require("../ssh");
test("dotenv preserves syntax and strips values without expansion", () => {
  const source =
    "\uFEFF# section\r\nexport A = \"one\n#=two\" # keep\r\nB=\nC='$(false)'\nD=a=b\n";
  const doc = env.parseEnv(source);
  a.equal(env.serializeEnv(doc), source);
  a.equal(
    env.serializeEnv(doc, true),
    "\uFEFF# section\r\nexport A =  # keep\r\nB=\nC=\nD=\n",
  );
  for (const invalid of ["bad", 'A="', "A=2\nA=3"])
    a.throws(() => env.parseEnv(invalid));
  a.deepEqual(
    env.compareEnv("A=x\nB=y", "B=z\nC=").map((x) => x.status),
    ["Removed", "Changed", "Added"],
  );
});
test("OpenSSH key import derives same public material", async () => {
  const d = { records: [] };
  await ssh(d, { name: "fiction", algorithm: "ed25519" });
  await ssh(d, { name: "again", pem: d.records[0].fields[2].value });
  a.equal(d.records[0].fields[1].value, d.records[1].fields[1].value);
});
test("linked export resolves current data and fails closed on trash or cycles", () => {
  const { resolve } = require("../links");
  const record = { id: "r", fields: [{ id: "f", value: "alpha#beta" }] };
  const d = { records: [record] },
    source = "A=@vault:r:f";
  a.equal(resolve(d, source), "A='alpha#beta'");
  record.fields[0].value = "new";
  a.equal(resolve(d, source), "A='new'");
  record.trash = true;
  a.throws(() => resolve(d, source));
  record.trash = false;
  record.category = "Environment";
  a.throws(() => resolve(d, source));
});
test("hosts editing preserves unrelated text and detects conflicting mappings", () => {
  const { configLines, configText, conflicts } = require("../ui/config");
  const original =
    "# lab\r\n::1 test other\r\n127.0.0.1 test # note\r\n# 10.0.0.1 disabled";
  const lines = configLines(original, true);
  a.equal(configText(lines), original);
  a.deepEqual(conflicts(lines), ["Conflict test"]);
  lines[2].disabled = "# ";
  a.deepEqual(conflicts(lines), []);
});
test("SSH configuration round trip keeps executable directives inert", () => {
  const { configLines, configText } = require("../ui/config");
  const original =
    "# lab\nHost a b\n  Unknown foo\n  ProxyCommand echo ignored\nInclude other\nMatch all";
  a.equal(configText(configLines(original, false)), original);
});
