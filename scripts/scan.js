const { execFileSync } = require("node:child_process");
const fs = require("node:fs");
function suspicious(source) {
  // A quoted, isolated format marker used for parsing is not PEM content.
  const content = source.replace(
    /Buffer\.from\("-----BEGIN[ ]PRIVATE KEY-----"\)/g,
    "",
  );
  return /-----BEGIN (?:[A-Z0-9-]+ )*PRIVATE KEY-----|gh[pousr]_[a-zA-Z0-9]{36}|github_pat_[a-zA-Z0-9_]{60,}|AKIA[0-9A-Z]{16}/.test(
    content,
  );
}
// GitHub source archives have no .git directory. Check local source and assets
// without descending into installed packages, build artifacts or symlinks.
function sourceFiles(dir) {
  const files = [];
  for (const item of fs.readdirSync(dir, { withFileTypes: true })) {
    if ([".git", "node_modules", "dist"].includes(item.name)) continue;
    const name = require("node:path").join(dir, item.name);
    if (item.isSymbolicLink()) throw Error("Unexpected source symlink");
    if (item.isDirectory()) files.push(...sourceFiles(name));
    else if (item.isFile()) files.push(name);
  }
  return files;
}
if (require.main === module) {
  const files = process.argv.includes("--source")
    ? sourceFiles(".")
    : execFileSync("git", ["ls-files", "-z"], { encoding: "utf8" })
        .split("\0")
        .filter(Boolean);
  for (const file of files) {
    if (suspicious(fs.readFileSync(file, "latin1"))) {
      console.error("Potential secret in tracked file", JSON.stringify(file));
      process.exitCode = 1;
    }
  }
}
module.exports = { suspicious, sourceFiles };
