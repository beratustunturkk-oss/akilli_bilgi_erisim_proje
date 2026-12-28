const cases = topics.map(([category, words]) => ({
  category,
  q: words.split(" ").slice(0, 3).join(" "),
}));
let rows = [];
function table(id, headers, data) {
  const t = document.createElement("table"),
    head = t.createTHead().insertRow();
  for (const s of headers) {
    const th = document.createElement("th");
    th.textContent = s;
    head.append(th);
  }
  const body = t.createTBody();
  for (const row of data) {
    const tr = body.insertRow();
    for (const s of row) tr.insertCell().textContent = s;
  }
  document.getElementById(id).replaceChildren(t);
}
function run() {
  rows = benchmark(new Engine(corpus), cases);
  const chart = document.getElementById("chart");
  chart.replaceChildren();
  for (const r of rows) {
    const a = document.createElement("article"),
      p = document.createElement("strong"),
      b = document.createElement("div"),
      i = document.createElement("i");
    p.textContent =
      (r.mode === "basic" ? "ntc.ntc" : r.mode) +
      " / L2 " +
      (r.norm ? "açık" : "kapalı") +
      " — " +
      r.map10.toFixed(3);
    b.className = "bar";
    i.style.width = 100 * r.map10 + "%";
    b.append(i);
    a.append(p, b);
    chart.append(a);
  }
  table(
    "metrics",
    ["Model", "L2", "P@10", "R@10", "MAP@10"],
    rows.map((r) => [
      r.mode === "basic" ? "ntc.ntc" : r.mode,
      r.norm ? "Açık" : "Kapalı",
      r.precision10.toFixed(3),
      r.recall10.toFixed(3),
      r.map10.toFixed(3),
    ]),
  );
  const e = new Engine([
    { id: "1", title: "A", text: "robot sensör" },
    {
      id: "2",
      title: "B",
      text: "robot sensör ".repeat(30) + "ek bilgi ".repeat(20),
    },
    { id: "3", title: "C", text: "veritabanı sql" },
  ]);
  table(
    "length",
    ["Model", "L2", "Kısa A", "Uzun B", "B/A", "İlk"],
    ["ltc.ntc", "nnc.atc", "basic"].flatMap((m) =>
      [false, true].map((n) => {
        const ranking = e.search("robot sensör", m, n),
          a = ranking.find((d) => d.id === "1").score,
          b = ranking.find((d) => d.id === "2").score;
        return [
          m === "basic" ? "ntc.ntc" : m,
          n ? "Açık" : "Kapalı",
          a.toFixed(4),
          b.toFixed(4),
          (b / a).toFixed(2),
          ranking[0].title,
        ];
      }),
    ),
  );
}
document.getElementById("go").onclick = run;
document.getElementById("download").onclick = () => {
  const csv = [
    "model,L2,precision10,recall10,map10",
    ...rows.map((r) =>
      [r.mode, r.norm, r.precision10, r.recall10, r.map10].join(","),
    ),
  ].join("\n");
  const u = URL.createObjectURL(new Blob([csv], { type: "text/csv" }));
  const a = document.createElement("a");
  a.href = u;
  a.download = "akademiksearch-deney.csv";
  a.click();
  URL.revokeObjectURL(u);
};
run();
fetch("cranfield/results.json")
  .then((r) => {
    if (!r.ok) throw Error("HTTP " + r.status);
    return r.json();
  })
  .then((x) => {
    document.getElementById("cranstatus").textContent =
      x.documents +
      " belge · " +
      x.queries +
      " sorgu · " +
      x.vocabulary +
      " terim · kaydedilmiş deney";
    const c = document.getElementById("cranchart");
    for (const r of x.results) {
      const a = document.createElement("article"),
        p = document.createElement("strong"),
        b = document.createElement("div"),
        i = document.createElement("i");
      p.textContent =
        (r.mode === "basic" ? "ntc.ntc" : r.mode) +
        " / L2 " +
        (r.norm ? "açık" : "kapalı") +
        " — MAP " +
        r.map10.toFixed(4);
      b.className = "bar";
      i.style.width = 100 * r.map10 + "%";
      b.append(i);
      a.append(p, b);
      c.append(a);
    }
    table(
      "cranmetrics",
      ["Model", "L2", "P@10", "R@10", "MAP@10", "MRR@10"],
      x.results.map((r) => [
        r.mode === "basic" ? "ntc.ntc" : r.mode,
        r.norm ? "Açık" : "Kapalı",
        r.precision10.toFixed(4),
        r.recall10.toFixed(4),
        r.map10.toFixed(4),
        r.mrr10.toFixed(4),
      ]),
    );
  })
  .catch(
    () =>
      (document.getElementById("cranstatus").textContent =
        "Kaydedilmiş sonuçlar yüklenemedi."),
  );

fetch("cranfield/comparisons.json")
  .then((r) => {
    if (!r.ok) throw Error("HTTP " + r.status);
    return r.json();
  })
  .then((rows) => {
    table(
      "paired",
      ["Şema", "İyileşen", "Eşit", "Gerileyen", "L2 kapalı", "L2 açık"],
      rows
        .slice(0, 3)
        .map((r) => [
          r.mode === "basic" ? "ntc.ntc" : r.mode,
          r.wins,
          r.ties,
          r.losses,
          r.tokensB.toFixed(1),
          r.tokensA.toFixed(1),
        ]),
    );
    const pair = rows[3];
    document.getElementById("difference").textContent =
      "L2 açıkken basit TF-IDF, ltc.ntc ile karşılaştırıldığında " +
      pair.wins +
      " sorguda daha yüksek, " +
      pair.losses +
      " sorguda daha düşük AP@10 verdi. " +
      pair.ties +
      " sorguda sonuç eşitti.";
  })
  .catch(
    () =>
      (document.getElementById("difference").textContent =
        "Sorgu karşılaştırması yüklenemedi."),
  );
