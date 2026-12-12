const test = require("node:test"),
  assert = require("node:assert/strict"),
  v = require("../crypto"),
  fs = require("fs");
const password = "fictional testing only";
test("authenticated encrypted snapshots, independent nonces and password replacement", async () => {
  const s = await v.create({ name: "canary-private" }, password),
    b = v.encode(s);
  assert(!b.includes("canary-private"));
  assert(!b.equals(v.encode(s)));
  assert.deepEqual((await v.decode(b, password)).data, s.data);
  await assert.rejects(v.decode(b, password + "x"));
  for (const i of [0, 10, 40, 80, 100, b.length - 1]) {
    const t = Buffer.from(b);
    t[i] ^= 1;
    await assert.rejects(v.decode(t, password));
  }
  const changed = Buffer.concat([
    await v.wrap(s.key, password + "2"),
    b.subarray(80),
  ]);
  await assert.rejects(v.decode(changed, password));
  await v.verify(await v.decode(changed, password + "2"), password + "2");
});
test("atomic replacement and bounded reads", () => {
  const dir = fs.mkdtempSync(
      require("path").join(require("os").tmpdir(), "av-"),
    ),
    p = dir + "/test";
  try {
    v.atomic(p, "before");
    assert.throws(() => v.atomic(p, {}));
    assert.equal(v.read(p).toString(), "before");
    v.atomic(p, "after");
    assert.throws(() => v.read(p, 2));
    assert.deepEqual(fs.readdirSync(dir), ["test"]);
  } finally {
    fs.rmSync(dir, { recursive: true });
  }
});
test("worker matches Node Argon2id", async () => {
  const c = require("crypto"),
    s = await v.create({}, password);
  const key = c.argon2Sync("argon2id", {
    message: password,
    nonce: s.header.subarray(4, 20),
    memory: 65536,
    passes: 3,
    parallelism: 1,
    tagLength: 32,
  });
  const decipher = c.createDecipheriv(
    "aes-256-gcm",
    key,
    s.header.subarray(20, 32),
  );
  decipher.setAAD(s.header.subarray(0, 20));
  decipher.setAuthTag(s.header.subarray(-16));
  assert.deepEqual(
    Buffer.concat([
      decipher.update(s.header.subarray(32, -16)),
      decipher.final(),
    ]),
    s.key,
  );
});
test("dedicated and combined factors require correct material", async () => {
  const f = require("../factors"),
    file = f.generate(),
    second = f.generate();
  const combined = f.combine(2, password, file);
  const bytes = v.encode(await v.create({ records: [] }, combined));
  await v.decode(bytes, f.combine(2, password, file));
  for (const bad of [
    f.combine(1, "", file),
    f.combine(2, password, second),
    f.combine(2, password + "x", file),
    password,
  ])
    await assert.rejects(v.decode(bytes, bad));
  assert.throws(() => f.combine(2, "", file));
  file[5] ^= 1;
  assert.throws(() => f.combine(1, "", file));
});
test("RSA private unlock, rejection and bidirectional rewrap preserve payload", async () => {
  const rsa = require("../asymmetric"),
    { generateKeyPairSync } = require("crypto");
  const pem = await rsa.generate(),
    key = rsa.parse(pem);
  const original = await v.create({ name: "synthetic" }, password);
  const bytes = v.encode(original),
    header = await v.wrap(original.key, key),
    converted = v.replaceHeader(bytes, header);
  assert.deepEqual((await v.decode(converted, key)).data, original.data);
  assert.deepEqual(v.replaceHeader(converted, original.header), bytes);
  await assert.rejects(v.decode(converted, password));
  await assert.rejects(v.decode(converted, rsa.parse(await rsa.generate())));
  for (const offset of [0, 5, 8, converted.length - 1]) {
    const broken = Buffer.from(converted);
    broken[offset] ^= 1;
    await assert.rejects(v.decode(broken, key));
  }
  const signing = generateKeyPairSync("ed25519").privateKey;
  assert.throws(() =>
    rsa.parse(signing.export({ type: "pkcs8", format: "pem" })),
  );
  await assert.rejects(v.create({}, signing));
});
