const test = require("node:test"),
  a = require("node:assert/strict");
const fs = require("node:fs"),
  path = require("node:path"),
  { randomUUID } = require("node:crypto");
const locations = require("../locations"),
  history = require("../history"),
  storage = require("../storage");
function fixture(t) {
  const dir = fs.mkdtempSync(
    path.join(require("node:os").tmpdir(), "av-location-"),
  );
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  const managed = path.join(dir, "app"),
    media = path.join(dir, "media");
  fs.mkdirSync(managed);
  fs.mkdirSync(media);
  return { managed, media };
}
test("external wallet selection survives reopen but rejects replacement media", (t) => {
  const { managed, media } = fixture(t),
    location = locations.select(media, managed);
  a.deepEqual(locations.select(location.root, managed), location);
  const id = randomUUID();
  fs.writeFileSync(storage.walletPath(location.root, id), "fixture");
  fs.writeFileSync(path.join(location.root, "bad.aurvault"), "fixture");
  a.deepEqual(locations.wallets(location.root), [id]);
  a.throws(() => locations.select(managed, managed));
  fs.renameSync(location.root, location.root + "-old");
  a.throws(() => locations.verify(location));
  locations.select(media, managed);
  a.throws(() => locations.verify(location));
});
test("unmarked folders and redirected backup parents are refused", (t) => {
  const { managed, media } = fixture(t);
  fs.mkdirSync(path.join(media, "Auroras Wallets"));
  a.throws(() => locations.select(media, managed));
  fs.symlinkSync(media, path.join(managed, "revisions"), "junction");
  a.throws(() =>
    history.snapshot(managed, randomUUID(), Buffer.from("synthetic"), 3),
  );
  a.deepEqual(fs.readdirSync(media), ["Auroras Wallets"]);
});
test("writer refuses unexpected database content and journal sidecars", (t) => {
  const { managed } = fixture(t);
  const file = path.join(managed, "writer.sqlite");
  for (const suffix of ["-wal", "-shm", "-journal", ""]) {
    const target = file + suffix;
    fs.writeFileSync(target, "fixture");
    let ran = false;
    a.throws(() =>
      storage.exclusively(managed, () => {
        ran = true;
      }),
    );
    a.equal(ran, false);
    a.equal(fs.readFileSync(target, "utf8"), "fixture");
    fs.unlinkSync(target);
  }
});
