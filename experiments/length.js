// Controlled comparison: identical query words repeated in a longer document,
// plus off-topic words. Compare ranks within each model and L2 setting.
const { Engine } = require("../docs/engine");
const engine = new Engine([
  { id: "1", title: "A", text: "robot sensör" },
  {
    id: "2",
    title: "B",
    text: "robot sensör ".repeat(30) + "ek bilgi ".repeat(20),
  },
  { id: "3", title: "C", text: "veritabanı sql" },
]);
const rows = [];
for (const model of ["ltc.ntc", "nnc.atc", "basic"]) {
  for (const normalize of [false, true]) {
    const ranking = engine.search("robot sensör", model, normalize);
    const short = ranking.find((d) => d.id === "1").score;
    const long = ranking.find((d) => d.id === "2").score;
    rows.push({
      model,
      L2: normalize,
      short,
      long,
      ratio: long / short,
      first: ranking[0].title,
    });
  }
}
console.table(rows);
