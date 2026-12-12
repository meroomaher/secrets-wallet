const { create, encode, decode } = require("../crypto"),
  { validate, view } = require("../records"),
  { randomUUID } = require("crypto");
(async () => {
  const password = "temporary fictional benchmark";
  for (const n of [100, 1000, 10000, "attachment"]) {
    const records = Array.from(
      { length: n === "attachment" ? 1 : n },
      (_, i) => ({
        id: randomUUID(),
        title: "sample " + i,
        description: "",
        category: "Server",
        created: new Date().toISOString(),
        updated: new Date().toISOString(),
        tags: "",
        collection: "",
        favorite: false,
        trash: false,
        fields: [
          {
            id: randomUUID(),
            key: "label",
            ...(n === "attachment"
              ? {
                  file: "test.bin",
                  value: Buffer.alloc(2097152, 12).toString("base64"),
                }
              : { value: "fiction" }),
          },
        ],
      }),
    );
    const s = await create({ name: "bench", level: 2, records }, password);
    const t = performance.now(),
      b = encode(s),
      u = performance.now(),
      opened = await decode(b, password),
      redacted = view(validate(opened.data)),
      end = performance.now();
    redacted.records.filter((x) =>
      [x.title, x.description, x.category, ...x.fields.map((f) => f.key)]
        .join(" ")
        .toLowerCase()
        .includes("sample"),
    );
    console.log(
      "|",
      n,
      "|",
      b.length,
      "|",
      (u - t).toFixed(1),
      "|",
      (end - u).toFixed(1),
      "|",
      (performance.now() - end).toFixed(1),
      "|",
    );
  }
})();
