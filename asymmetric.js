const {
  constants,
  createPrivateKey,
  createPublicKey,
  generateKeyPair,
  privateDecrypt,
  publicEncrypt,
  KeyObject,
} = require("node:crypto");
const { promisify } = require("node:util");
const magic = Buffer.from("AVR1");
function validate(key) {
  if (
    !(key instanceof KeyObject) ||
    key.type !== "private" ||
    key.asymmetricKeyType !== "rsa" ||
    ![3072, 4096].includes(key.asymmetricKeyDetails.modulusLength)
  )
    throw Error("Unsupported private key");
  return key;
}
function parse(pem) {
  if (
    !Buffer.isBuffer(pem) ||
    pem.length > 16384 ||
    !pem.subarray(0, 27).equals(Buffer.from("-----BEGIN PRIVATE KEY-----"))
  )
    throw Error("Expected PKCS8");
  return validate(createPrivateKey(pem));
}
async function generate() {
  const pair = await promisify(generateKeyPair)("rsa", { modulusLength: 3072 });
  return Buffer.from(pair.privateKey.export({ type: "pkcs8", format: "pem" }));
}
function options(key, label) {
  return {
    key,
    oaepHash: "sha256",
    padding: constants.RSA_PKCS1_OAEP_PADDING,
    oaepLabel: label,
  };
}
function wrap(dataKey, privateKey) {
  const key = validate(privateKey);
  const length = key.asymmetricKeyDetails.modulusLength / 8;
  const prefix = Buffer.alloc(6);
  magic.copy(prefix);
  prefix.writeUInt16BE(length, 4);
  return Buffer.concat([
    prefix,
    publicEncrypt(options(createPublicKey(key), prefix), dataKey),
  ]);
}
function size(bytes) {
  if (bytes.length < 6 || !bytes.subarray(0, 4).equals(magic))
    throw Error("Invalid envelope");
  const length = bytes.readUInt16BE(4);
  if (![384, 512].includes(length)) throw Error("Invalid key size");
  return length + 6;
}
function unwrap(header, privateKey) {
  if (header.length !== size(header)) throw Error("Invalid envelope");
  const key = privateDecrypt(
    options(validate(privateKey), header.subarray(0, 6)),
    header.subarray(6),
  );
  if (key.length !== 32) {
    key.fill(0);
    throw Error("Invalid data key");
  }
  return key;
}
module.exports = { generate, parse, wrap, unwrap, size };
