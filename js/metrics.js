/* Inlet metrics for the browser. Mirrors parainlet/metrics.py, and the tests check that both agree. */
const Metrics = (() => {
  const ttT = (M, g = 1.4) => 1 + (g - 1) / 2 * M * M; // total over static temperature
  const keEfficiency = (M0, pr, g = 1.4, Tt = 1) => 1 - 2 / ((g - 1) * M0 * M0) * (Tt * pr ** (-(g - 1) / g) - 1);
  const compressionEfficiency = (M0, pr, Tr, g = 1.4, Tt = 1) => 1 - (g - 1) / 2 * M0 * M0 * (1 - keEfficiency(M0, pr, g, Tt)) / (Tr - 1);
  const mil = M => M <= 1 ? 1 : M <= 5 ? 1 - 0.075 * (M - 1) ** 1.35 : 800 / (M ** 4 + 935);
  return { ttT, keEfficiency, compressionEfficiency, mil };
})();
if (typeof module !== 'undefined') module.exports = Metrics;
