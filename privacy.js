const { check } = require("./crypto");
const defaults = [
  { idle: 0, clip: 0, reveal: 0 },
  { idle: 60, clip: 120, reveal: 0 },
  { idle: 10, clip: 30, reveal: 15 },
  { idle: 2, clip: 15, reveal: 15 },
  { idle: 1, clip: 5, reveal: 15 },
];
function validate(level, timers) {
  check(Number.isInteger(level) && level >= 0 && level < defaults.length);
  for (const [field, maximum] of Object.entries(defaults[level])) {
    const value = timers[field];
    check(
      Number.isInteger(value) &&
        (maximum === 0 ? value === 0 : value >= 1 && value <= maximum),
    );
  }
  return { idle: timers.idle, clip: timers.clip, reveal: timers.reveal };
}
function effective(s) {
  return s.temporary ? 0 : s.data.level;
}
function policy(s) {
  const level = effective(s);
  return s.data.timers?.[level] ?? defaults[level];
}
function temporary(duration, now) {
  check([5, 15, 60, "session"].includes(duration));
  return duration === "session"
    ? { duration }
    : { duration, until: now + duration * 60000 };
}
function expired(s, last, now) {
  const { idle } = policy(s);
  return Boolean(
    (s.temporary?.until && now >= s.temporary.until) ||
    (idle && now - last >= idle * 60000),
  );
}
module.exports = { defaults, validate, effective, policy, temporary, expired };
