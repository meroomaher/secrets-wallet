const test = require("node:test"),
  assert = require("node:assert/strict");
const fs = require("node:fs"),
  path = require("node:path");
const storage = require("../storage"),
  v = require("../crypto"),
  { support, accountStore } = require("../account");
test("Windows account support excludes portable and non-Windows builds", () => {
  assert(support("win32", undefined));
  assert(!support("win32", "D:\\portable"));
  assert(!support("linux", undefined));
});
test("account envelope binds wallet ID and header, fails closed on unavailable provider or lock", async (t) => {
  const root = fs.mkdtempSync(
    path.join(require("node:os").tmpdir(), "av-account-"),
  );
  t.after(() => fs.rmSync(root, { recursive: true, force: true }));
  // In-memory provider double tests orchestration only. No Windows claim.
  const entries = new Map(),
    provider = {
      async isAsyncEncryptionAvailable() {
        return true;
      },
      async encryptStringAsync(value) {
        const token = require("crypto").randomBytes(32);
        entries.set(token.toString("hex"), value);
        return token;
      },
      async decryptStringAsync(token) {
        return { result: entries.get(token.toString("hex")) };
      },
    };
  const accounts = accountStore(root, provider),
    live = () => {};
  const s = {
    ...(await v.create({ name: "fake" }, "fictional test pass")),
    method: 0,
    id: require("crypto").randomUUID(),
  };
  s.stamp = storage.save(root, s);
  await accounts.enroll(s, live);
  assert.deepEqual((await accounts.unlock(s.id, live)).data, s.data);
  const file = (id) => storage.walletPath(root, id) + ".account";
  const other = require("crypto").randomUUID();
  fs.copyFileSync(file(s.id), file(other));
  await assert.rejects(accounts.unlock(other, live));
  let count = 0;
  await assert.rejects(
    accounts.unlock(s.id, () => {
      if (++count === 2) throw Error("locked");
    }),
  );
  s.header = await v.wrap(s.key, "second test pass");
  s.stamp = storage.save(root, s, 0, true);
  await assert.rejects(accounts.unlock(s.id, live));
  provider.isAsyncEncryptionAvailable = async () => false;
  await assert.rejects(accounts.enroll(s, live));
  accounts.forget(s.id);
  assert(!accounts.exists(s.id));
});
