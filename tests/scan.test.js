const test = require("node:test"),
  assert = require("node:assert/strict");
const { suspicious } = require("../scripts/scan");
test("parser delimiter alone is allowed but embedded key material and tokens fail", () => {
  const header = "-----BEGIN " + "PRIVATE KEY-----";
  const parser = 'Buffer.from("' + header + '")';
  assert(!suspicious(parser));
  for (const fixture of [
    header,
    header + "\\nfixture",
    header.replace("PRIVATE", "ENCRYPTED PRIVATE"),
    "ghp_" + "a".repeat(36),
    "AKIA" + "0".repeat(16),
  ])
    assert(suspicious(parser + "\n" + fixture));
});
