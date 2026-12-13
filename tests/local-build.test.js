const test = require("node:test"),
  assert = require("node:assert/strict");
const fs = require("node:fs"),
  path = require("node:path");
const { sourceFiles } = require("../scripts/scan");
const { checksums } = require("../scripts/build-local");
test("local build scans extracted sources and rejects incomplete artifacts", (t) => {
  const dir = fs.mkdtempSync(
    path.join(require("node:os").tmpdir(), "av build "),
  );
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  for (const folder of ["ui", "dist", "node_modules"]) {
    fs.mkdirSync(path.join(dir, folder));
    fs.writeFileSync(path.join(dir, folder, "data"), "abc");
  }
  assert.deepEqual(sourceFiles(dir), [path.join(dir, "ui", "data")]);
  const output = path.join(dir, "dist");
  assert.throws(() => checksums(output, ["data", "missing"]));
  assert(!fs.existsSync(path.join(output, "SHA256SUMS.txt")));
  checksums(output, ["data"]);
  assert.equal(
    fs.readFileSync(path.join(output, "SHA256SUMS.txt"), "utf8"),
    "ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad  data\n",
  );
});
