const fs = require("node:fs");
const { check, atomic, read, decodeWithKey, headerSize } = require("./crypto");
const { walletPath, stamp, exclusively } = require("./storage");

function support(platform, portable) {
  return platform === "win32" && !portable;
}
function accountStore(root, provider) {
  const file = (id) => walletPath(root, id) + ".account";
  const exists = (id) => fs.existsSync(file(id));
  async function enroll(session, live) {
    check(await provider.isAsyncEncryptionAvailable());
    live();
    const { id, key, header, method } = session;
    const blob = await provider.encryptStringAsync(
      JSON.stringify({
        version: 1,
        id,
        header: stamp(header),
        method,
        key: key.toString("base64"),
      }),
    );
    live();
    check(Buffer.isBuffer(blob) && blob.length > 0 && blob.length <= 16384);
    exclusively(root, () => {
      check(stamp(read(walletPath(root, id))) === session.stamp);
      atomic(file(id), blob);
    });
  }
  async function unlock(id, live) {
    check(await provider.isAsyncEncryptionAvailable());
    live();
    const { result } = await provider.decryptStringAsync(read(file(id), 16384));
    live();
    const payload = JSON.parse(result);
    check(
      payload.version === 1 &&
        payload.id === id &&
        [0, 1, 2, 3].includes(payload.method),
    );
    const bytes = read(walletPath(root, id));
    check(payload.header === stamp(bytes.subarray(0, headerSize(bytes))));
    const session = decodeWithKey(bytes, Buffer.from(payload.key, "base64"));
    return { ...session, id, method: payload.method, stamp: stamp(bytes) };
  }
  function forget(id) {
    fs.rmSync(file(id), { force: true });
  }
  return { exists, enroll, unlock, forget };
}
module.exports = { accountStore, support };
