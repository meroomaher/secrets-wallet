const test = require("node:test"),
  assert = require("node:assert/strict");
const fs = require("node:fs"),
  path = require("node:path");
const { duplicate } = require("../wallets"),
  v = require("../crypto"),
  r = require("../records"),
  store = require("../storage");
test("wallet duplicate uses independent keys and preserves internal IDs without prior audit events", async (t) => {
  const root = fs.mkdtempSync(
    path.join(require("node:os").tmpdir(), "av-copy-"),
  );
  t.after(() => fs.rmSync(root, { recursive: true, force: true }));
  const pass = "fictional test passphrase",
    source = r.initialize({ name: "Original", level: 2, demo: true });
  source.audit = [{ event: "save", at: 1 }];
  const original = structuredClone(source);
  const first = await v.create(source, pass);
  const id = await duplicate(
    source,
    " Second ",
    pass,
    () => {},
    () => root,
  );
  const bytes = v.read(store.walletPath(root, id));
  assert(!bytes.includes("Second"));
  const copy = await v.decode(bytes, pass);
  assert(!copy.key.equals(first.key));
  assert.deepEqual(source, original);
  assert.deepEqual(copy.data.records, original.records);
  assert.equal(copy.data.name, "Second");
  assert.deepEqual(
    copy.data.audit.map((x) => x.event),
    ["create"],
  );
  await assert.rejects(
    duplicate(
      source,
      "Third",
      pass,
      () => {
        throw Error("locked");
      },
      () => root,
    ),
    /locked/,
  );
  assert.deepEqual(
    fs.readdirSync(root).filter((x) => x.endsWith(".aurvault")),
    [id + ".aurvault"],
  );
});
test("duplicate rejects invalid names and maximum privacy before writing", async () => {
  for (const name of ["  ", "Original", false, "x".repeat(257)])
    await assert.rejects(duplicate({ name: "Original", level: 2 }, name));
  await assert.rejects(duplicate({ name: "Original", level: 4 }, "Second"));
});
