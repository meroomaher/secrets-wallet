const { contextBridge, ipcRenderer } = require("electron");
const api = {};
for (const action of [
  "list",
  "accountEnroll",
  "accountUnlock",
  "newKeyFile",
  "newPrivateKey",
  "finishQuick",
  "unlock",
  "create",
  "restore",
  "revision",
  "revisions",
  "retention",
  "rename",
  "lock",
  "activity",
  "save",
  "attach",
  "trash",
  "restoreRecord",
  "purge",
  "duplicate",
  "copy",
  "reveal",
  "revealAll",
  "template",
  "removeTemplate",
  "organize",
  "exportFile",
  "backup",
  "exportEncrypted",
  "exportJSON",
  "password",
  "rotate",
  "profile",
  "timers",
  "inspect",
  "generate",
  "copyGenerated",
  "settings",
  "ssh",
]) {
  api[action] = (args = {}) => ipcRenderer.invoke("vault", action, args);
}
api.navigate = (callback) =>
  ipcRenderer.on("navigate", (_, name) => callback(name));
contextBridge.exposeInMainWorld("vault", api);
