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

function requiredKeys(value) {
  const keys = [...new Set(value.split(/[\s,]+/).filter(Boolean))];
  if (
    keys.length > 500 ||
    keys.some((k) => k.length > 256 || !/^[A-Za-z_][A-Za-z0-9_]*$/.test(k))
  )
    throw Error("Invalid required name");
  return keys;
}
function missingVariables(doc, required) {
  const present = new Set(doc.rows.map((x) => x.key));
  return required.filter((key) => !present.has(key));
}
function exampleText(doc, comments) {
  if (comments) return serializeEnv(doc, true);
  return (
    doc.bom +
    doc.rows
      .map((x) => {
        const end = (x.key ? x.suffix : x.raw).match(/\r?\n$/)?.[0] || "";
        return (x.key ? x.prefix : "") + end;
      })
      .join("")
  );
}
if (typeof module !== "undefined")
  Object.assign(module.exports, {
    requiredKeys,
    missingVariables,
    exampleText,
  });

// Apply structural edits against the latest raw text. Comments stay in their
// original slots, while inline comments move with the assignment.
function editVariable(source, op, key, name) {
  const doc = parseEnv(source),
    vars = doc.rows.filter((x) => x.key);
  const x = vars.find((row) => row.key === key);
  const ending = source.includes("\r\n") ? "\r\n" : "\n";
  if (op !== "add" && !x) throw Error("Unknown variable");
  if (["add", "duplicate", "rename"].includes(op)) {
    if (
      !/^[A-Za-z_][A-Za-z0-9_]*$/.test(name) ||
      vars.some((row) => row.key === name)
    )
      throw Error("Invalid variable name");
  }
  if (op === "add")
    doc.rows.push({ key: name, prefix: name + "=", value: "", suffix: ending });
  else if (op === "rename")
    x.prefix = x.prefix.replace(/([A-Za-z_][A-Za-z0-9_]*)(?=[ \t]*=)/, name);
  else if (op === "duplicate")
    doc.rows.splice(doc.rows.indexOf(x) + 1, 0, {
      value: x.value,
      key: name,
      prefix: name + "=",
      suffix: ending,
    });
  else if (op === "remove") doc.rows.splice(doc.rows.indexOf(x), 1);
  else if (op === "up") {
    const previous = vars[vars.indexOf(x) - 1];
    if (!previous) throw Error("Already first");
    const a = doc.rows.indexOf(previous),
      b = doc.rows.indexOf(x);
    doc.rows[a] = x;
    doc.rows[b] = previous;
  } else throw Error("Unknown operation");
  for (const row of doc.rows.slice(0, -1))
    if (row.key && !row.suffix.endsWith("\n")) row.suffix += ending;
  const result = serializeEnv(doc);
  parseEnv(result);
  return result;
}
if (typeof module !== "undefined") module.exports.editVariable = editVariable;
