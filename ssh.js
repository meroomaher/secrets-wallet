const { promisify } = require("util"),
  crypto = require("crypto"),
  ssh = require("sshpk");
const { check } = require("./crypto"),
  r = require("./records");
module.exports = async function (d, a) {
  check(r.text(a.name).trim());
  let privateKey;
  if (a.pem) {
    privateKey = ssh.parsePrivateKey(r.text(a.pem, 65536), "auto", {
      passphrase: a.passphrase || undefined,
    });
  } else {
    check(["ed25519", "rsa3072", "rsa4096"].includes(a.algorithm));
    const generate = promisify(crypto.generateKeyPair);
    const { privateKey: key } =
      a.algorithm === "ed25519"
        ? await generate("ed25519", {})
        : await generate("rsa", {
            modulusLength: Number(a.algorithm.slice(3)),
          });
    privateKey = ssh.parsePrivateKey(
      key.export({ format: "pem", type: "pkcs8" }),
      "pkcs8",
    );
  }
  check(
    privateKey.type === "ed25519" ||
      (privateKey.type === "rsa" && privateKey.size >= 3072),
  );
  privateKey.comment = "auroras";
  const pub = privateKey.toPublic();
  const fields = [
    ["Public key", pub.toString("ssh")],
    ["SHA256", pub.fingerprint("sha256").toString()],
    ["Private key", privateKey.toString("openssh")],
  ];
  r.update(d, {
    title: a.name,
    category: "SSH key",
    favorite: false,
    description: "",
    tags: privateKey.type,
    collection: "",
    fields: fields.map(([key, value]) => ({ key, value })),
  });
};
