let e = new Engine(corpus),
  $ = (id) => document.getElementById(id);
$("count").textContent = e.docs.length;
$("vocab").textContent = e.df.size;
function run() {
  let q = $("q").value,
    mode = $("mode").value,
    n = $("norm").checked,
    t = performance.now(),
    rows = e.search(q, mode, n);
  $("time").textContent = (performance.now() - t).toFixed(2) + " ms";
  $("summary").textContent = rows.length + " eşleşme · ilk 10 sonuç";
  $("results").replaceChildren();
  for (const d of rows.slice(0, 10)) {
    let a = document.createElement("article"),
      tag = document.createElement("div"),
      h = document.createElement("h3"),
      p = document.createElement("p"),
      score = document.createElement("strong"),
      bar = document.createElement("div"),
      i = document.createElement("i");
    tag.className = "tag";
    tag.textContent = d.category + " · #" + d.id;
    h.textContent = d.title;
    p.textContent = d.text.length > 300 ? d.text.slice(0, 300) + "…" : d.text;
    if (d.text.length > 300) {
      const toggle = document.createElement("button");
      toggle.type = "button";
      toggle.className = "expand";
      toggle.textContent = "Tam metni göster";
      toggle.setAttribute("aria-expanded", "false");
      const snippet = p.textContent;
      const content = document.createElement("span");
      content.textContent = snippet;
      p.replaceChildren(content, toggle);
      toggle.onclick = () => {
        const open = toggle.getAttribute("aria-expanded") === "true";
        content.textContent = open ? snippet : d.text;
        toggle.textContent = open ? "Tam metni göster" : "Metni kısalt";
        toggle.setAttribute("aria-expanded", String(!open));
      };
    }
    score.textContent = "Skor: " + d.score.toFixed(4);
    bar.className = "bar";
    i.style.width = (100 * d.score) / rows[0].score + "%";
    bar.append(i);
    a.append(tag, h, p, score, bar);
    if (!document.getElementById("results").childElementCount) {
      const detail = document.createElement("details"),
        label = document.createElement("summary");
      label.textContent = "Bu skor nasıl hesaplandı?";
      detail.append(label);
      const [docScheme, queryScheme] =
        mode === "basic" ? ["ntc", "ntc"] : mode.split(".");
      const query = e.vector(counts(q, e.language), queryScheme, n);
      const vector = e.vector(
        e.raw[e.docs.findIndex((item) => item.id === d.id)],
        docScheme,
        n,
      );
      const equation = document.createElement("p");
      equation.textContent =
        [...query]
          .filter(([term]) => vector.has(term))
          .map(
            ([term, w]) =>
              term +
              " (" +
              w.toFixed(4) +
              " × " +
              vector.get(term).toFixed(4) +
              ")",
          )
          .join(" + ") +
        " ≈ " +
        d.score.toFixed(4);
      detail.append(equation);
      a.append(detail);
    }
    $("results").append(a);
  }
  if (!rows.length) $("results").textContent = "Eşleşen belge bulunamadı.";
  let table = document.createElement("table");
  for (const row of [
    ["Model", "İlk sonuç", "Skor"],
    ...["ltc.ntc", "nnc.atc", "basic"].map((m) => {
      let r = e.search(q, m, n)[0];
      return [
        m === "basic" ? "ntc.ntc" : m,
        r?.title || "—",
        r?.score.toFixed(4) || "—",
      ];
    }),
  ]) {
    let tr = table.insertRow();
    for (const s of row) tr.insertCell().textContent = s;
  }
  $("compare").replaceChildren(table);
}
$("form").addEventListener("submit", (ev) => {
  ev.preventDefault();
  run();
});
$("mode").onchange = run;
$("norm").onchange = run;
run();
let real = null,
  generation = 0;
$("dataset").onchange = async () => {
  const g = ++generation,
    lang = $("dataset").value;
  $("summary").textContent = "Veri yükleniyor…";
  try {
    if (lang === "en" && !real)
      real = (
        await Promise.all(
          Array.from({ length: 7 }, (_, i) =>
            fetch("cranfield/documents-" + (i + 1) + ".json").then((r) => {
              if (!r.ok) throw Error("Veri yüklenemedi");
              return r.json();
            }),
          ),
        )
      ).flat();
    if (g !== generation) return;
    e = new Engine(lang === "en" ? real : corpus, lang);
    $("q").value = lang === "en" ? "wing aerodynamics" : "arama motoru";
    $("count").textContent = e.docs.length;
    $("vocab").textContent = e.df.size;
    run();
  } catch (err) {
    if (g === generation) {
      $("dataset").value = "tr";
      e = new Engine(corpus);
      $("count").textContent = e.docs.length;
      $("vocab").textContent = e.df.size;
      run();
      $("summary").textContent =
        "Cranfield yüklenemedi; Türkçe demo gösteriliyor.";
    }
  }
};
