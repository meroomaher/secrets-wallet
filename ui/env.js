function parseEnv(source) {
  const rows = [],
    seen = new Set();
  let i = source.startsWith("\uFEFF") ? 1 : 0;
  const newline = () => {
    const start = i;
    while (i < source.length && source[i] !== "\n") i++;
    if (i < source.length) i++;
    return source.slice(start, i);
  };
  while (i < source.length) {
    const start = i;
    const match =
      /^[ \t]*(?:export[ \t]+)?([A-Za-z_][A-Za-z0-9_]*)[ \t]*=[ \t]*/.exec(
        source.slice(i),
      );
    if (!match) {
      const raw = newline();
      if (!/^[ \t]*(?:#|\r?\n|$)/.test(raw)) throw Error("Invalid assignment");
      rows.push({ raw });
      continue;
    }
    const key = match[1];
    if (seen.has(key)) throw Error("Duplicate variable");
    seen.add(key);
    i += match[0].length;
    const at = i,
      q = source[i];
    let end;
    if (q === '"' || q === "'") {
      i++;
      while (i < source.length && source[i] !== q) {
        if (source[i] === "\\") i++;
        i++;
      }
      if (i >= source.length) throw Error("Unclosed quote");
      end = ++i;
      if (!/^[ \t]*(?:#|\r?\n|$)/.test(newline()))
        throw Error("Unexpected suffix");
    } else {
      const line = newline();
      end = at + line.split("#")[0].trimEnd().length;
    }
    rows.push({
      key,
      prefix: source.slice(start, at),
      value: source.slice(at, end),
      suffix: source.slice(end, i),
    });
  }
  return { bom: source.slice(0, 1) === "\uFEFF" ? "\uFEFF" : "", rows };
}
function serializeEnv(doc, example = false) {
  return (
    doc.bom +
    doc.rows
      .map((x) =>
        x.key ? x.prefix + (example ? "" : x.value) + x.suffix : x.raw,
      )
      .join("")
  );
}
function compareEnv(left, right) {
  const map = (s) =>
    new Map(
      parseEnv(s)
        .rows.filter((x) => x.key)
        .map((x) => [x.key, x.value]),
    );
  const a = map(left),
    b = map(right);
  return Array.from(new Set([...a.keys(), ...b.keys()]), (key) => ({
    key,
    status: !a.has(key)
      ? "Added"
      : !b.has(key)
        ? "Removed"
        : a.get(key) === b.get(key)
          ? "Unchanged"
          : "Changed",
    value: b.get(key),
  }));
}
if (typeof module !== "undefined")
  module.exports = { parseEnv, serializeEnv, compareEnv };
