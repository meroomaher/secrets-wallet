const { contextBridge, ipcRenderer } = require("electron");
const api = {
  version: process.argv
    .find((arg) => arg.startsWith("--auroras-version="))
    ?.slice("--auroras-version=".length),
};
for (const action of [
  "fitSetup",
  "list",
  "location",
  "accountEnroll",
  "accountUnlock",
  "newKeyFile",
  "newPrivateKey",
  "finishQuick",
  "unlock",
  "create",
  "restore",
  "verifyBackup",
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
  "duplicateWallet",
  "copy",
  "reveal",
  "revealAll",
  "environmentVersion",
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
