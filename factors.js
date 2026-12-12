const { randomBytes, createHash, createHmac } = require("node:crypto");
const { check } = require("./crypto");
const magic = Buffer.from("AVK1");
const checksum = (bytes) =>
  createHash("sha256").update(bytes).digest().subarray(0, 8);
function generate() {
  const key = randomBytes(32);
  try {
    return Buffer.concat([magic, key, checksum(key)]);
  } finally {
    key.fill(0);
  }
}
function combine(mode, password, bytes) {
  check(mode === 1 || mode === 2);
  check(bytes.length === 44 && bytes.subarray(0, 4).equals(magic));
  const key = bytes.subarray(4, 36);
  check(checksum(key).equals(bytes.subarray(36)));
  if (mode === 2)
    check(
      typeof password === "string" &&
        password.isWellFormed() &&
        password.length >= 12 &&
        password.length <= 1024,
    );
  return createHmac("sha256", key)
    .update("Auroras Vault/AVK1/" + mode + "/")
    .update(mode === 2 ? password : "")
    .digest("base64");
}
module.exports = { generate, combine };
