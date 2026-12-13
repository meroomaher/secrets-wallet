const studio = require("./studio");
const { check } = require("./crypto");
const { randomUUID, randomInt, randomBytes } = require("crypto");
const privacy = require("./privacy");
const policies = privacy.defaults;
function text(x, max = 256) {
  check(typeof x === "string" && x.length <= max);
  return x;
}
function level(n) {
  check(Number.isInteger(n) && n >= 0 && n <= 4);
  return n;
}
function uuid(x) {
  check(/^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/.test(text(x)));
  return x;
}
function unique(list, max) {
  check(
    Array.isArray(list) &&
      list.length <= max &&
      new Set(list.map((x) => uuid(x.id))).size === list.length,
  );
}
function validate(d) {
  text(d.name);
  if (d.audit !== undefined) require("./audit").validate(d.audit);
  if (d.icon !== undefined) check(["◇", "◈", "⬡", "✦"].includes(d.icon));
  if (d.badge !== undefined)
    check(
      d.badge &&
        require("./ui/icons").includes(d.badge.name) &&
        Number.isInteger(d.badge.color) &&
        d.badge.color >= 0 &&
        d.badge.color < 8 &&
        Object.keys(d.badge).length === 2,
    );
  level(d.level);
  if (d.timers !== undefined) {
    check(d.timers && typeof d.timers === "object" && !Array.isArray(d.timers));
    for (const [key, timers] of Object.entries(d.timers)) {
      check(/^[1-4]$/.test(key));
      privacy.validate(Number(key), timers);
    }
  }
  if (d.retention !== undefined) check([0, 3, 10, 30].includes(d.retention));
  if (d.templates !== undefined) {
    unique(d.templates, 100);
    for (const t of d.templates) {
      check(
        text(t.name).trim() && Array.isArray(t.keys) && t.keys.length <= 500,
      );
      text(t.category);
      t.keys.forEach((k) => text(k));
    }
  }
  unique(d.records, 20000);
  for (const r of d.records) {
    for (const k of [
      "title",
      "category",
      "tags",
      "collection",
      "created",
      "updated",
    ])
      text(r[k]);
    check(
      r.title.trim() &&
        typeof r.favorite === "boolean" &&
        typeof r.trash === "boolean",
    );
    text(r.description, 4096);
    studio.validate(r);
    if (r.expires !== undefined && r.expires !== "") {
      check(
        /^\d{4}-\d{2}-\d{2}$/.test(text(r.expires)) &&
          new Date(r.expires).toISOString().slice(0, 10) === r.expires,
      );
    }
    unique(r.fields, 500);
    for (const f of r.fields) {
      text(f.key);
      text(f.value, 3000000);
      if (f.file !== undefined) {
        text(f.file);
        check(Buffer.from(f.value, "base64").toString("base64") === f.value);
      }
    }
  }
  return d;
}
function view(d) {
  return {
    ...d,
    records: d.records.map(({ versions, ...r }) => ({
      ...r,
      versionList: versions?.map(({ id, at }) => ({ id, at })),
      variables: studio.names(r),
      fields: r.fields.map(({ value, ...f }) =>
        d.level < 2 && !f.file ? { ...f, value } : f,
      ),
    })),
  };
}
function update(d, r) {
  const old = d.records.find((x) => x.id === r.id),
    now = new Date().toISOString();
  check(Array.isArray(r.fields) && r.fields.length <= 500);
  const fields = r.fields.map((f) => {
    const prior = old?.fields.find((x) => x.id === f.id);
    if (f.value === undefined) {
      check(prior);
      return { ...prior, key: f.key };
    }
    return { id: prior?.id || randomUUID(), key: f.key, value: f.value };
  });
  const entry = {
    id: old?.id || randomUUID(),
    created: old?.created || now,
    updated: now,
    title: r.title,
    category: r.category,
    description: r.description,
    expires: r.expires ?? old?.expires ?? "",
    tags: r.tags,
    collection: r.collection,
    favorite: r.favorite,
    trash: false,
    fields,
  };
  check(!r.id || old);
  if (r.required !== undefined) entry.required = r.required;
  studio.capture(old, entry);
  studio.validate(entry);
  if (old) Object.assign(old, entry);
  else d.records.unshift(entry);
  return entry;
}
function generate(kind, length) {
  check(Number.isInteger(length) && length >= 12 && length <= 128);
  if (kind === "UUID") return randomUUID();
  if (["hex", "base64", "base64url"].includes(kind))
    return randomBytes(length).toString(kind);
  check(kind === "password");
  const chars =
    "abcdefghijkmnopqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ23456789!?_#$%+-";
  return Array.from({ length }, () => chars[randomInt(chars.length)]).join("");
}
function initialize({
  name,
  icon = "◇",
  badge = undefined,
  level: privacy,
  retention = 0,
  demo = false,
}) {
  check(text(name).trim() && typeof demo === "boolean");
  const d = {
    name,
    icon,
    level: privacy,
    retention,
    records: [],
    ...(badge === undefined ? {} : { badge }),
  };
  if (demo) {
    for (const [title, category, key, value] of [
      ["Orion staging", "Linux server", "Hostname", "staging.example.test"],
      ["Nebula store", "Database", "Username", "fictional_reader"],
      [
        "Orion / development",
        "Environment",
        "dotenv",
        "REGION=north\nAPI_HOST=api.example.test",
      ],
    ]) {
      update(d, {
        title,
        category,
        tags: "fictional",
        collection: "Examples",
        description: "Fictional data",
        favorite: category === "Linux server",
        fields: [{ key, value }],
      });
    }
  }
  return validate(d);
}
function template(d, name, id) {
  const source = d.records.find((x) => x.id === id && !x.trash);
  check(source && text(name).trim());
  d.templates ??= [];
  check(
    !d.templates.some(
      (t) => t.name.toLowerCase() === name.trim().toLowerCase(),
    ),
  );
  d.templates.push({
    id: randomUUID(),
    name: name.trim(),
    category: source.category,
    keys: source.fields.filter((f) => !f.file).map((f) => f.key),
  });
}
function organize(d, { ids, kind, value }) {
  check(Array.isArray(ids) && ids.length > 0 && ids.length <= 20000);
  const selected = new Set(ids.map(uuid));
  check(selected.size === ids.length && ["tag", "collection"].includes(kind));
  const rows = d.records.filter((x) => selected.has(x.id) && !x.trash);
  check(rows.length === ids.length);
  const val = text(value).trim();
  check(kind === "collection" || (val && !val.includes(",")));
  const updates = rows.map((row) => {
    if (kind === "collection") return { collection: val };
    const tags = row.tags
      .split(",")
      .map((t) => t.trim())
      .filter(Boolean);
    if (!tags.includes(val)) tags.push(val);
    return { tags: text(tags.join(", ")) };
  });
  const updated = new Date().toISOString();
  rows.forEach((row, i) => Object.assign(row, updates[i], { updated }));
}
module.exports = {
  template,
  organize,
  initialize,
  validate,
  view,
  update,
  policies,
  level,
  text,
  uuid,
  generate,
};
