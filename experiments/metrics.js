// AP@k uses the maximum possible number of hits in the first k positions.
function evaluate(ranking, relevant, k = 10) {
  if (!Number.isInteger(k) || k < 1 || !relevant.size)
    throw new RangeError("Invalid cutoff or empty judgments");
  let hits = 0,
    precisionSum = 0,
    rr = 0;
  for (const [i, doc] of ranking.slice(0, k).entries()) {
    if (!relevant.has(doc.id)) continue;
    hits++;
    precisionSum += hits / (i + 1);
    if (!rr) rr = 1 / (i + 1);
  }
  return {
    precision: hits / k,
    recall: hits / relevant.size,
    ap: precisionSum / Math.min(k, relevant.size),
    rr,
  };
}
module.exports = { evaluate };
