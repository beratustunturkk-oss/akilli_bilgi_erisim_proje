const test = require("node:test");
const assert = require("node:assert/strict");
const { Engine, counts } = require("../docs/engine");

const e = new Engine(
  [
    { id: "a", title: "", text: "alpha alpha beta" },
    { id: "b", title: "", text: "beta gamma" },
  ],
  "en",
);
const near = (a, b) => assert.ok(Math.abs(a - b) < 1e-12, `${a} != ${b}`);

test("hand-calculated sparse TF-IDF and log TF", () => {
  const idf = Math.log10(2);
  const v = e.vector(e.raw[0], "ltc", false);
  near(v.get("alpha"), (1 + Math.log10(2)) * idf);
  assert.equal(v.has("beta"), false);
  near(e.vector(e.raw[0], "ntc", false).get("alpha"), 2 * idf);
});
test("augmented TF and no-IDF document weights", () => {
  const v = e.vector(counts("alpha alpha gamma", "en"), "atc", false);
  near(v.get("alpha"), Math.log10(2));
  near(v.get("gamma"), 0.75 * Math.log10(2));
  assert.equal(e.vector(e.raw[0], "nnc", false).get("beta"), 1);
});
test("L2 normalization and exact cosine", () => {
  const v = e.vector(e.raw[0], "ltc");
  near(
    [...v.values()].reduce((s, w) => s + w * w, 0),
    1,
  );
  near(e.search("alpha")[0].score, 1);
});
test("all-zero IDF and unknown query have no positive result", () => {
  assert.deepEqual(e.search("beta"), []);
  assert.deepEqual(e.search("unseen"), []);
});
