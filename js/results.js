/* Metrics, checks and CSV for the Compare results page. No page code here, so the tests can run it. */
const Results = (() => {
  const P = typeof Physics !== 'undefined' ? Physics : require('./physics.js');
  // Column names match the CSV files that version 2 exported
  const FIELDS = ['gamma', 'mach', 'pr_th', 'pt_i', 'pt_e', 'pt_max', 'pt_min', 'pt_avg', 'tt_i', 'tt_e', 't_i', 't_e'];
  const has = (...v) => v.every(x => Number.isFinite(x) && x > 0);
  const clamp = x => Math.max(0, Math.min(1, x));

  /* Every metric is null when a value it needs is missing. */
  function calculate(d) {
    const r = { recovery: null, loss: null, mil: null, delta: null, ke: null, comp: null, shock: null, distortion: null, ttRatio: null, tRatio: null, score: null };
    if (has(d.mach)) r.mil = P.mil(d.mach);
    if (has(d.pt_i, d.pt_e)) { r.recovery = d.pt_e / d.pt_i; r.loss = 1 - r.recovery; if (r.mil != null) r.delta = r.recovery - r.mil; }
    if (has(d.tt_i, d.tt_e)) r.ttRatio = d.tt_e / d.tt_i;
    if (has(d.t_i, d.t_e)) r.tRatio = d.t_e / d.t_i;
    if (r.recovery != null && has(d.mach, d.gamma - 1)) {
      const Tt = r.ttRatio ?? 1; // no heat exchanged unless the numbers say so
      r.ke = P.keEfficiency(d.mach, r.recovery, d.gamma, Tt);
      if (r.tRatio != null && r.tRatio !== 1) r.comp = P.compressionEfficiency(d.mach, r.recovery, r.tRatio, d.gamma, Tt);
    }
    if (r.recovery != null && has(d.pr_th)) r.shock = r.recovery / d.pr_th;
    if (has(d.pt_max, d.pt_min, d.pt_avg)) r.distortion = (d.pt_max - d.pt_min) / d.pt_avg;
    if (r.ke != null && r.distortion != null) r.score = 100 * (.4 * clamp(r.recovery) + .3 * clamp(r.ke) + .3 * (1 - clamp(r.distortion)));
    return r;
  }

  /* Problems with the inputs, as [fields to mark, message]. */
  function validate(d) {
    const w = [], bad = FIELDS.filter(f => Number.isFinite(d[f]) && d[f] <= 0), n = (...f) => f.every(k => Number.isFinite(d[k]) && d[k] > 0);
    if (bad.length) w.push([bad, 'values must be above zero']);
    if (n('gamma') && d.gamma <= 1) w.push([['gamma'], 'γ must be above 1']);
    if (n('pt_i', 'pt_e') && d.pt_e > d.pt_i) w.push([['pt_e'], 'exit total pressure is above freestream, which an inlet cannot do']);
    if (n('pt_max', 'pt_min') && d.pt_max < d.pt_min) w.push([['pt_max', 'pt_min'], 'maximum total pressure is below the minimum']);
    else if (n('pt_max', 'pt_min', 'pt_avg') && (d.pt_avg < d.pt_min || d.pt_avg > d.pt_max)) w.push([['pt_avg'], 'average total pressure is outside the minimum and maximum']);
    if (n('t_i', 'tt_i') && d.t_i > d.tt_i) w.push([['t_i'], 'freestream static temperature is above total temperature']);
    if (n('t_e', 'tt_e') && d.t_e > d.tt_e) w.push([['t_e'], 'exit static temperature is above total temperature']);
    if (n('tt_i', 'tt_e') && d.tt_e > d.tt_i * 1.001) w.push([['tt_e'], 'total temperature rises, which needs heat or work added']);
    if (n('mach', 'gamma', 'tt_i', 't_i') && d.gamma > 1 && d.t_i <= d.tt_i && Math.abs(d.tt_i / d.t_i / P.ttT(d.mach, d.gamma) - 1) > .02) w.push([['mach', 't_i'], `freestream temperatures don't match Mach ${d.mach}. Static should be about ${(d.tt_i / P.ttT(d.mach, d.gamma)).toFixed(1)} K`]);
    if (n('t_i', 't_e') && d.t_i === d.t_e) w.push([['t_e'], 'static temperatures are equal, so compression efficiency is undefined']);
    return w;
  }

  const num = s => { s = String(s ?? '').trim(); return s === '' ? null : Number(s); };
  /* Splits CSV or pasted spreadsheet text into rows of cells, honouring quotes. */
  function split(text, sep) {
    const rows = [[]]; let cell = '', q = false;
    text = text.replace(/^\uFEFF/, '').replace(/\r\n?/g, '\n').replace(/\n+$/, '');
    for (let i = 0; i < text.length; i++) {
      const c = text[i];
      if (q) { if (c !== '"') cell += c; else if (text[i + 1] === '"') { cell += c; i++; } else q = false; }
      else if (c === '"' && cell === '') q = true;
      else if (c === sep || c === '\n') { rows.at(-1).push(cell); cell = ''; if (c === '\n') rows.push([]); }
      else cell += c;
    }
    rows.at(-1).push(cell); return rows;
  }
  function parseCSV(text, most = 10) {
    const top = text.split('\n')[0], rows = split(text, [',', ';', '\t'].sort((a, b) => top.split(b).length - top.split(a).length)[0]);
    const head = rows.shift().map(h => h.trim().toLowerCase()), missing = FIELDS.filter(f => !head.includes(f));
    if (missing.length) throw new Error(`These columns are missing: ${missing.join(', ')}. Export your inputs first to get a file with the right columns`);
    const body = rows.filter(r => r.some(c => c.trim()));
    if (!body.length) throw new Error('The file has no inlets in it');
    return { dropped: Math.max(0, body.length - most), inlets: body.slice(0, most).map((r, i) => {
      const d = { name: head.includes('name') ? r[head.indexOf('name')]?.trim() || `Inlet ${i + 1}` : `Inlet ${i + 1}` };
      for (const f of FIELDS) { const c = r[head.indexOf(f)]; d[f] = num(c); if (d[f] !== null && !Number.isFinite(d[f])) throw new Error(`"${c.trim()}" for ${f} in "${d.name}" is not a number`); }
      return d;
    }) };
  }
  const toCSV = rows => rows.map(r => r.map(v => { const s = v == null ? '' : String(v); return /[",;\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s; }).join(',')).join('\r\n') + '\r\n';
  const inputsCSV = list => toCSV([['name', ...FIELDS], ...list.map(d => [d.name, ...FIELDS.map(f => d[f])])]);

  return { FIELDS, calculate, validate, split, parseCSV, toCSV, inputsCSV, num };
})();
if (typeof module !== 'undefined') module.exports = Results;
