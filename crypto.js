const rsa = require("./asymmetric");
const { KeyObject } = require("node:crypto");
const {
  randomBytes,
  createCipheriv,
  createDecipheriv,
  timingSafeEqual,
} = require("node:crypto");
const { Worker } = require("node:worker_threads");
const fs = require("node:fs");
const magic = Buffer.from("AUR1"),
  limit = 16 * 1024 * 1024;
function check(ok) {
  if (!ok) throw Error("Invalid input");
}
function derive(password, nonce) {
  check(
    typeof password === "string" &&
      password.length >= 12 &&
      password.length <= 1024 &&
      password.isWellFormed(),
  );
  return new Promise((resolve, reject) => {
    const worker = new Worker(require.resolve("./derive"), {
      workerData: { password, salt: nonce },
    });
    worker.once("message", (bytes) => resolve(Buffer.from(bytes)));
    worker.once("error", reject);
    worker.once("exit", () => reject(Error("Worker ended")));
  });
}
function seal(key, data, aad) {
  const iv = randomBytes(12),
    c = createCipheriv("aes-256-gcm", key, iv);
  c.setAAD(aad);
  return Buffer.concat([iv, c.update(data), c.final(), c.getAuthTag()]);
}
function open(key, data, aad) {
  const c = createDecipheriv("aes-256-gcm", key, data.subarray(0, 12));
  c.setAAD(aad);
  c.setAuthTag(data.subarray(-16));
  return Buffer.concat([c.update(data.subarray(12, -16)), c.final()]);
}
function headerSize(bytes) {
  return bytes.subarray(0, 4).equals(magic) ? 80 : rsa.size(bytes);
}
function replaceHeader(previous, header) {
  const payload = previous.subarray(headerSize(previous));
  check(payload.length > 28 && payload.length + header.length <= limit);
  return Buffer.concat([header, payload]);
}
async function wrap(key, password) {
  if (password instanceof KeyObject) return rsa.wrap(key, password);

  const salt = randomBytes(16),
    k = await derive(password, salt),
    prefix = Buffer.concat([magic, salt]);
  try {
    return Buffer.concat([prefix, seal(k, key, prefix)]);
  } finally {
    k.fill(0);
  }
}
async function unwrap(header, password) {
  if (password instanceof KeyObject) return rsa.unwrap(header, password);
  check(header.length === 80 && header.subarray(0, 4).equals(magic));
  const k = await derive(password, header.subarray(4, 20));
  try {
    return open(k, header.subarray(20), header.subarray(0, 20));
  } finally {
    k.fill(0);
  }
}
async function verify(session, password) {
  const key = await unwrap(session.header, password);
  try {
    check(timingSafeEqual(key, session.key));
  } finally {
    key.fill(0);
  }
}
async function create(data, password) {
  const key = randomBytes(32);
  try {
    return { key, header: await wrap(key, password), data };
  } catch (error) {
    key.fill(0);
    throw error;
  }
}
function encode({ key, header, data }) {
  const plain = Buffer.from(JSON.stringify(data));
  try {
    check(plain.length <= limit - header.length - 28);
    return Buffer.concat([header, seal(key, plain, magic)]);
  } finally {
    plain.fill(0);
  }
}
async function decode(bytes, password) {
  check(bytes.length > 108 && bytes.length <= limit);
  const end = headerSize(bytes);
  check(bytes.length > end + 28);
  const header = Buffer.from(bytes.subarray(0, end)),
    key = await unwrap(header, password);
  return decodeWithKey(bytes, key);
}
function decodeWithKey(bytes, key) {
  let plain;
  try {
    const end = headerSize(bytes);
    check(
      key.length === 32 && bytes.length > end + 28 && bytes.length <= limit,
    );
    const header = Buffer.from(bytes.subarray(0, end));
    plain = open(key, bytes.subarray(end), magic);
    return { key, header, data: JSON.parse(plain.toString()) };
  } catch (e) {
    key.fill(0);
    throw e;
  } finally {
    plain?.fill(0);
  }
}
function read(path, max = limit) {
  const fd = fs.openSync(path, "r");
  try {
    const s = fs.fstatSync(fd);
    check(s.isFile() && s.size <= max);
    const b = Buffer.alloc(s.size);
    check(fs.readSync(fd, b) === s.size);
    return b;
  } finally {
    fs.closeSync(fd);
  }
}
function atomic(path, bytes) {
  const temp = path + "." + randomBytes(16).toString("hex") + ".tmp";
  const fd = fs.openSync(temp, "wx", 0o600);
  try {
    try {
      fs.writeFileSync(fd, bytes);
      fs.fsyncSync(fd);
    } finally {
      fs.closeSync(fd);
    }
    fs.renameSync(temp, path);
  } finally {
    fs.rmSync(temp, { force: true });
  }
}
module.exports = {
  headerSize,
  decodeWithKey,
  replaceHeader,
  check,
  create,
  encode,
  decode,
  wrap,
  verify,
  read,
  atomic,
};
