const test = require("node:test");
const assert = require("node:assert/strict");
const { evaluate } = require("../experiments/metrics");
const docs = ["a", "b", "c", "d"].map((id) => ({ id }));
test("partial ranking and first relevant rank", () => {
  assert.deepEqual(evaluate(docs, new Set(["b", "d"])), {
    precision: 0.2,
    recall: 1,
    ap: 0.5,
    rr: 0.5,
  });
});
test("cutoff excludes late hits and caps AP denominator", () => {
  assert.deepEqual(evaluate(docs, new Set(["a", "b", "d"]), 2), {
    precision: 1,
    recall: 2 / 3,
    ap: 1,
    rr: 1,
  });
});
test("no matches score zero", () => {
  assert.deepEqual(evaluate([], new Set(["a"])), {
    precision: 0,
    recall: 0,
    ap: 0,
    rr: 0,
  });
});
test("undefined recall must not silently corrupt the mean", () =>
  assert.throws(() => evaluate(docs, new Set()), RangeError));
