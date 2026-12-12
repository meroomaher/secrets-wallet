const { test } = require("node:test"),
  assert = require("node:assert/strict"),
  v = require("../crypto"),
  r = require("../records");
test("attachment recovery, malformed snapshot rejection, rekey", async () => {
  const password = "fictional recovery fixture",
    d = { name: "data", records: [], level: 2 };
  const entry = r.update(d, {
    title: "test",
    favorite: false,
    category: "File",
    description: "",
    collection: "",
    tags: "",
    fields: [
      { key: "f", value: Buffer.from("file canary").toString("base64") },
    ],
  });
  entry.fields[0].file = "notes";
  const first = await v.create(d, password),
    backup = v.encode(first);
  assert(!backup.includes("notes"));
  const recovered = r.validate((await v.decode(backup, password)).data);
  assert.deepEqual(recovered, d);
  const fresh = await v.create(recovered, password);
  assert(!first.key.equals(fresh.key));
  await assert.rejects(v.decode(backup.subarray(0, 120), password));
  await assert.rejects(v.decode(Buffer.alloc(16777217), password));
  delete recovered.records[0].fields[0].value;
  assert.throws(() => r.validate(recovered));
});
test("rolling snapshots preserve exact ciphertext and cap history", async () => {
  const h = require("../history"),
    path = require("path"),
    fs = require("fs");
  const root = fs.mkdtempSync(path.join(require("os").tmpdir(), "av-history-")),
    id = require("crypto").randomUUID();
  try {
    const bytes = v.encode(
      await v.create({ name: "secret fixture" }, "test fixture password"),
    );
    for (let i = 0; i < 4; i++) h.snapshot(root, id, bytes, 3);
    assert.equal(h.list(root, id).length, 3);
    for (const file of h.list(root, id))
      assert.deepEqual(v.read(path.join(h.directory(root, id), file)), bytes);
    assert.throws(() => h.list(root, "../"));
  } finally {
    fs.rmSync(root, { recursive: true, force: true });
  }
});
