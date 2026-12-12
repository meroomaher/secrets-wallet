const { parseEnv, serializeEnv } = require("./ui/env");
const { check } = require("./crypto");
function resolve(wallet, source) {
  const doc = parseEnv(source);
  for (const line of doc.rows) {
    if (!line.key || !line.value.startsWith("@vault:")) continue;
    const parts = line.value.split(":");
    check(parts.length === 3);
    const record = wallet.records.find(
      (x) => x.id === parts[1] && !x.trash && x.category !== "Environment",
    );
    const field = record?.fields.find((x) => x.id === parts[2] && !x.file);
    check(field && !/[\0\r\n'$\\]/.test(field.value));
    line.value = "'" + field.value + "'";
  }
  return serializeEnv(doc);
}
module.exports = { resolve };
