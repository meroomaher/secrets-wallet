const test = require("node:test"),
  assert = require("node:assert/strict");
const fs = require("node:fs"),
  path = require("node:path");
const { spawnSync } = require("node:child_process");
const storage = require("../storage"),
  v = require("../crypto");
function directory(t) {
  const root = fs.mkdtempSync(
    path.join(require("node:os").tmpdir(), "av-write-"),
  );
  t.after(() => fs.rmSync(root, { recursive: true, force: true }));
  return root;
}
test("another process excludes concurrent commits and exit releases the lock", (t) => {
  const root = directory(t);
  const script =
    "require(process.argv[1]).exclusively(process.argv[2],()=>process.exit(42))";
  const run = () =>
    spawnSync(
      process.execPath,
      ["-e", script, require.resolve("../storage"), root],
      { encoding: "utf8" },
    );
  storage.exclusively(root, () =>
    assert.match(run().stderr, /database is locked/),
  );
  assert.equal(run().status, 42);
  assert.equal(
    storage.exclusively(root, () => true),
    true,
  );
});
test("stale snapshots cannot overwrite data or rewrap a newer wallet", async (t) => {
  const root = directory(t),
    password = "fictional passphrase";
  const next = {
    ...(await v.create({ name: "fixture" }, password)),
    id: require("crypto").randomUUID(),
  };
  next.stamp = storage.save(root, next);
  const stale = { ...next };
  next.data = { name: "updated" };
  next.stamp = storage.save(root, next, 3);
  assert.throws(() => storage.save(root, stale));
  assert.throws(() => storage.save(root, stale, 0, true));
  const file = storage.walletPath(root, next.id),
    before = v.read(file);
  next.header = await v.wrap(next.key, password + "2");
  storage.save(root, next, 0, true);
  const after = v.read(file);
  assert.deepEqual(before.subarray(80), after.subarray(80));
  assert.deepEqual((await v.decode(after, password + "2")).data, next.data);
  assert.equal(fs.statSync(path.join(root, "writer.sqlite")).size, 0);
});
