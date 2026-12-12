// Lossless line model. No expansion, Include resolution or process execution.
function configLines(source, hosts) {
  if (source.length > 1000000) throw Error("File too large");
  const lines = source.match(/[^\n]*\n|[^\n]+$/g) || [];
  if (lines.length > 10000) throw Error("Too many lines");
  return lines.map((raw) => {
    const end = raw.match(/\r?\n$/)?.[0] || "";
    const line = end ? raw.slice(0, -end.length) : raw;
    const match = (
      hosts
        ? /^(\s*)(#\s*)?([a-f0-9:.]+)(\s+)([^#]+?)(\s*(?:#.*)?)$/i
        : /^(\s*)()([a-z][a-z0-9]*)([ \t=]+)(.*)()$/i
    ).exec(line);
    if (!match || (hosts && !validAddress(match[3]))) return { raw };
    const [, indent, disabled, key, gap, value, comment] = match;
    return {
      raw,
      indent,
      disabled: disabled || "",
      key,
      gap,
      value,
      comment,
      end,
    };
  });
}
function validAddress(key) {
  if (key.includes(":")) {
    if (!/^[a-f0-9:.]+$/i.test(key)) return false;
    try {
      return new URL("http://[" + key + "]/").hostname.length > 2;
    } catch {
      return false;
    }
  }
  return (
    key.split(".").length === 4 &&
    key
      .split(".")
      .every((part) => /^(0|[1-9]\d{0,2})$/.test(part) && Number(part) < 256)
  );
}
function configText(lines) {
  return lines
    .map((x) =>
      x.key === undefined
        ? x.raw
        : x.indent + x.disabled + x.key + x.gap + x.value + x.comment + x.end,
    )
    .join("");
}
function conflicts(lines) {
  const names = new Map(),
    warnings = new Set();
  for (const x of lines.filter((x) => x.key && !x.disabled)) {
    if (!validAddress(x.key)) warnings.add("Invalid address " + x.key);
    for (const host of x.value.toLowerCase().split(/\s+/)) {
      if (names.has(host))
        warnings.add(
          (names.get(host) === x.key ? "Duplicate " : "Conflict ") + host,
        );
      names.set(host, x.key);
    }
  }
  return [...warnings];
}
if (typeof module !== "undefined")
  module.exports = { conflicts, configText, configLines };
