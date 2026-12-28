const fs = require("node:fs");
const path = require("node:path");
const { Engine } = require("../docs/engine");
const { evaluate } = require("./metrics");
const root = path.join(__dirname, "../docs/cranfield");
const read = (file) =>
  JSON.parse(fs.readFileSync(path.join(root, file), "utf8"));
const docs = Array.from({ length: 7 }, (_, i) =>
  read("documents-" + (i + 1) + ".json"),
).flat();
const queries = read("queries.json");
const engine = new Engine(docs, "en");
const lengths = new Map(
  docs.map((d, i) => [
    d.id,
    [...engine.raw[i].values()].reduce((a, b) => a + b, 0),
  ]),
);
const mean = (values) => values.reduce((a, b) => a + b, 0) / values.length;
const results = [],
  details = [];
for (const mode of ["ltc.ntc", "nnc.atc", "basic"]) {
  for (const norm of [true, false]) {
    const samples = queries.map((q) => {
      const top = engine.search(q.q, mode, norm).slice(0, 10);
      const metrics = evaluate(top, new Set(q.relevant));
      const sample = {
        query: q.id,
        mode,
        norm,
        ...metrics,
        tokens: mean(top.map((d) => lengths.get(d.id))),
        ids: top.map((d) => d.id).join(" "),
      };
      details.push(sample);
      return sample;
    });
    const avg = (field) => mean(samples.map((row) => row[field]));
    results.push({
      mode,
      norm,
      precision10: avg("precision"),
      recall10: avg("recall"),
      map10: avg("ap"),
      mrr10: avg("rr"),
    });
  }
}
console.table(results);
// Paired comparisons keep query difficulty constant. Ties allow for float noise.
function compare(mode, other, otherNorm) {
  const subset = (m, n) => details.filter((d) => d.mode === m && d.norm === n);
  const a = subset(mode, true),
    b = subset(other, otherNorm);
  const differences = a.map((row, i) => row.ap - b[i].ap);
  const wins = differences.filter((x) => x > 1e-12).length;
  const losses = differences.filter((x) => x < -1e-12).length;
  return {
    mode,
    other,
    otherNorm,
    wins,
    ties: a.length - wins - losses,
    losses,
    delta: mean(differences),
    tokensA: mean(a.map((x) => x.tokens)),
    tokensB: mean(b.map((x) => x.tokens)),
  };
}
const comparisons = ["ltc.ntc", "nnc.atc", "basic"].map((m) =>
  compare(m, m, false),
);
comparisons.push(compare("basic", "ltc.ntc", true));
console.table(comparisons);
if (process.argv.includes("--save")) {
  const write = (name, value) =>
    fs.writeFileSync(
      path.join(root, name),
      JSON.stringify(value, null, 2) + "\n",
    );
  write("results.json", {
    documents: docs.length,
    queries: queries.length,
    vocabulary: engine.df.size,
    results,
  });
  write("comparisons.json", comparisons);
  const fields = Object.keys(details[0]);
  fs.writeFileSync(
    path.join(root, "per-query.csv"),
    [
      fields.join(","),
      ...details.map((row) => fields.map((k) => row[k]).join(",")),
    ].join("\n") + "\n",
  );
}
