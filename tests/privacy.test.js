const test = require("node:test"),
  a = require("node:assert/strict"),
  p = require("../privacy"),
  r = require("../records");
test("temporary trust expires without mutating saved policy", () => {
  const data = r.initialize({ name: "fixture", level: 4 });
  const session = { data, temporary: p.temporary(5, 10) };
  a.equal(p.effective(session), 0);
  a.equal(p.policy(session).clip, 0);
  a(!p.expired(session, 0, 300009));
  a(p.expired(session, 0, 300010));
  a.equal(data.level, 4);
  a.equal(p.effective({ data }), 4);
  a(!p.expired({ data, temporary: p.temporary("session", 0) }, 0, 1e10));
  a.throws(() => p.temporary(-1, 0));
});
test("wallet timer customization cannot disable privacy controls", () => {
  for (const [level, policy] of p.defaults.entries()) {
    a.deepEqual(p.validate(level, policy), policy);
    a.throws(() => p.validate(level, { ...policy, clip: policy.clip + 1 }));
    if (level) a.throws(() => p.validate(level, { ...policy, idle: 0 }));
  }
  const data = r.initialize({ name: "fixture", level: 2 });
  data.timers = { 2: { idle: 3, reveal: 4, clip: 5 } };
  r.validate(data);
  a.equal(p.policy({ data }).clip, 5);
  a(p.expired({ data }, 0, 180000));
  data.timers[2].reveal = 0;
  a.throws(() => r.validate(data));
});
