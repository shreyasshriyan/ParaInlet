/* ParaInlet compare page. The numbers come from results.js and physics.js. */
{
  const $ = id => document.getElementById(id), R = Results, KEY = 'parainlet-results', MAX = 10;
  const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt()};`), pc = (x, d = 1) => (x * 100).toFixed(d) + '%';
  const mk = (name, gamma, mach, pr_th, pt_i, pt_e, pt_max, pt_min, pt_avg, tt_i, tt_e, t_i, t_e) => ({ name, gamma, mach, pr_th, pt_i, pt_e, pt_max, pt_min, pt_avg, tt_i, tt_e, t_i, t_e });
  const EX = [
    mk('Mach 2 demo', 1.4, 2, .98, 101325, 95000, 98000, 92000, 95000, 300, 300, 166.7, 285.7),
    mk('Subsonic pitot', 1.4, .8, .995, 101325, 99800, 100500, 98800, 99800, 300, 300, 266, 288),
    mk('Normal shock', 1.4, 1.5, .93, 101325, 94200, 97000, 91000, 94200, 300, 300, 206.9, 285.7),
    mk('External compression', 1.4, 2.2, .95, 101325, 88000, 91000, 84500, 88000, 300, 300, 152.4, 285.7),
    mk('Mixed compression', 1.4, 3, .9, 101325, 84000, 87500, 80500, 84000, 300, 300, 107.1, 285.7)];
  const ROWS = [['Flow'], ['mach', 'Freestream Mach', ''], ['gamma', 'Gamma, γ', ''], ['pr_th', 'Theoretical recovery', 'ratio'],
    ['Total pressure'], ['pt_i', 'Freestream, Pt,i', 'Pa'], ['pt_e', 'Exit, Pt,e', 'Pa'], ['pt_max', 'Exit maximum', 'Pa'], ['pt_min', 'Exit minimum', 'Pa'], ['pt_avg', 'Exit average', 'Pa'],
    ['Temperature'], ['tt_i', 'Total, freestream', 'K'], ['tt_e', 'Total, exit', 'K'], ['t_i', 'Static, freestream', 'K'], ['t_e', 'Static, exit', 'K']];
  // key, label, format, lower is better, can be ranked
  const MET = [['score', 'Score', x => x.toFixed(1), 0, 1], ['recovery', 'Recovery', pc, 0, 1], ['ke', 'Kinetic energy efficiency', x => pc(x, 2), 0, 1], ['comp', 'Compression efficiency', x => pc(x, 2), 0, 1],
    ['shock', 'Shock efficiency', pc, 0, 1], ['distortion', 'Distortion', x => x.toFixed(4), 1, 1], ['loss', 'Total pressure loss', pc, 1], ['mil', 'MIL-E-5008B recovery', pc], ['delta', 'Recovery above MIL-E-5008B', x => (x > 0 ? '+' : '') + (x * 100).toFixed(1) + ' pts', 0],
    ['ttRatio', 'Total temperature ratio', x => x.toFixed(3)], ['tRatio', 'Static temperature ratio', x => x.toFixed(3)]];
  const by = Object.fromEntries(MET.map(m => [m[0], m])), copy = x => JSON.parse(JSON.stringify(x));

  let S = { list: copy(EX.slice(2)), sel: 0, metric: 'score', example: true }, hist = [], out = [];
  try { const o = JSON.parse(localStorage[KEY]); if (Array.isArray(o.list) && by[o.metric]) S = o; } catch { /* first visit */ }
  let designs = []; try { designs = JSON.parse(localStorage.parainlet2).kept || []; } catch { /* none kept */ }

  let base = JSON.stringify(S.list);
  const commit = () => { const s = JSON.stringify(S.list); if (s !== base) { hist.push(base); if (hist.length > 50) hist.shift(); base = s; } };
  const say = t => { $('note').textContent = t; };
  const change = (fn, msg = '') => { fn(); S.example = false; S.sel = Math.max(0, Math.min(S.sel, S.list.length - 1)); commit(); say(msg); grid(); render(); };
  const freeName = n => { let k = 2, t = n; while (S.list.some(d => d.name === t)) t = `${n} (${k++})`; return t; };
  const label = i => S.list[i].name || `Inlet ${i + 1}`;
  const ranked = key => out.map((r, i) => ({ i, v: r[key] })).filter(x => x.v != null).sort((a, b) => by[key][3] ? a.v - b.v : b.v - a.v);

  // ---------- input table ----------
  function grid() {
    const L = S.list, cols = L.map((_, i) => i);
    $('grid').innerHTML = !L.length ? '' : `<thead><tr><th>Name</th>${cols.map(i => `<td><input data-f="name" data-i="${i}" id="name-${i}" aria-label="Name of inlet ${i + 1}" value="${esc(L[i].name)}"></td>`).join('')}</tr></thead><tbody>`
      + ROWS.map(([f, t, u]) => t === undefined ? `<tr class="g"><th scope="rowgroup">${f}</th>${cols.map(() => '<td></td>').join('')}</tr>`
        : `<tr><th scope="row">${t} <small>${u}</small></th>${cols.map(i => `<td><input type="number" step="any" data-f="${f}" data-i="${i}" id="${f}-${i}" aria-label="${t}, inlet ${i + 1}" value="${L[i][f] ?? ''}"></td>`).join('')}</tr>`).join('')
      + `<tr><th></th>${cols.map(i => `<td><button data-del="${i}" aria-label="Remove inlet ${i + 1}">Remove</button></td>`).join('')}</tr></tbody>`;
  }

  // ---------- results ----------
  const ord = n => n + (n % 100 > 10 && n % 100 < 14 ? 'th' : ['th', 'st', 'nd', 'rd'][n % 10] || 'th');
  function render() {
    const L = S.list; out = L.map(R.calculate);
    const m = by[S.metric], rk = ranked(S.metric), top = Math.max(...rk.map(x => x.v), 1e-9), scale = S.metric === 'score' ? 100 : m[3] ? top * 1.05 : Math.max(1, top);
    $('find').textContent = !L.length ? 'Add an inlet to start' : !rk.length ? `No inlet has enough numbers for ${m[1].toLowerCase()}` : rk.length === 1 ? `${label(rk[0].i)}: ${m[1].toLowerCase()} ${m[2](rk[0].v)}` : `${label(rk[0].i)} has the ${m[3] ? 'lowest' : 'highest'} ${m[1].toLowerCase()}`;
    $('metric').innerHTML = MET.filter(x => x[4]).map(x => `<button data-m="${x[0]}" id="m-${x[0]}" aria-pressed="${x[0] === S.metric}">${x[1]}</button>`).join('');
    const none = L.map((_, i) => i).filter(i => out[i][S.metric] == null);
    $('bars').innerHTML = rk.map(({ i, v }) => `<button class="bar" data-s="${i}" id="b-${i}" aria-pressed="${i === S.sel}"><span>${esc(label(i))}</span><i style="--w:${Math.max(0, v / scale * 100)}%${S.metric === 'recovery' && out[i].mil != null ? `;--m:${out[i].mil / scale * 100}%` : ''}"></i><b>${m[2](v)}</b></button>`).join('')
      + none.map(i => `<button class="bar" data-s="${i}" id="b-${i}" aria-pressed="${i === S.sel}"><span>${esc(label(i))}</span><i style="--w:0%"></i><b>–</b></button>`).join('');
    const mach = new Set(L.map(d => d.mach).filter(x => x != null));
    $('rn').textContent = [S.example ? 'These are example inlets. Replace them with yours below.' : '', S.metric === 'recovery' ? 'The white mark is MIL-E-5008B at that inlet\'s Mach number.' : '', m[3] ? 'Lower is better.' : '', none.length && L.length ? 'A dash means a needed value is missing.' : '', mach.size > 1 && S.metric !== 'distortion' ? 'These inlets fly at different Mach numbers, so part of the gap is the Mach number.' : ''].filter(Boolean).join(' ');

    const o = out[S.sel], place = k => { const q = ranked(k), me = q.find(x => x.i === S.sel), p = me ? q.filter(x => by[k][3] ? x.v < me.v : x.v > me.v).length : -1; return p < 0 ? 'A needed value is missing' : q.length < 2 ? '' : p === 0 ? `Best of ${q.length}` : `${ord(p + 1)} of ${q.length}`; };
    const cell = (k, t, note) => `<div><dt>${t}</dt><dd class="n">${o[k] == null ? '–' : by[k][2](o[k])}</dd><dd>${note ?? place(k)}</dd></div>`;
    $('who').textContent = o ? label(S.sel) : '';
    $('out').innerHTML = o ? cell('score', 'Score out of 100') + cell('recovery', 'Pressure recovery', o.delta != null ? `${pc(Math.abs(o.delta))} ${o.delta >= 0 ? 'above' : 'below'} MIL-E-5008B`.replace('%', ' points') : undefined) + cell('ke', 'Kinetic energy efficiency') + cell('comp', 'Compression efficiency') + cell('distortion', 'Distortion') : '';

    const mark = new Set(); $('notes').innerHTML = L.flatMap((d, i) => R.validate(d).map(([f, t]) => { f.forEach(k => mark.add(`${k}-${i}`)); return `<li>${esc(label(i))}: ${esc(t)}.</li>`; })).join('');
    for (const e of $('grid').querySelectorAll('input')) { e.classList.toggle('bad', mark.has(e.id)); e.setAttribute('aria-invalid', mark.has(e.id)); e.parentNode.classList.toggle('on', +e.dataset.i === S.sel); }

    $('table').innerHTML = !L.length ? '' : `<thead><tr><th>Result</th>${L.map((_, i) => `<th class="${i === S.sel ? 'on' : ''}">${esc(label(i))}</th>`).join('')}</tr></thead><tbody>`
      + MET.map(([k, t, f, low]) => { const q = low === undefined ? [] : ranked(k), best = q.length > 1 ? q[0].v : null; return `<tr><td>${t}</td>${out.map(r => `<td class="${best != null && r[k] === best ? 'best' : ''}">${r[k] == null ? '–' : f(r[k])}</td>`).join('')}</tr>`; }).join('') + '</tbody>';
    $('add').disabled = $('pre').disabled = L.length >= MAX; $('undo').disabled = !hist.length; $('save').disabled = $('saver').disabled = $('clear').disabled = !L.length;
    $('bring').hidden = !designs.length; $('bring').textContent = `Bring in ${designs.length} design${designs.length > 1 ? 's' : ''}`; $('bring').disabled = L.length >= MAX;
    plots(); try { localStorage[KEY] = JSON.stringify(S); } catch { /* storage is optional */ }
  }

  // ---------- charts ----------
  let hit = {};
  const ticks = (a, b, n = 5) => { const raw = (b - a) / n, p = 10 ** Math.floor(Math.log10(raw)), s = [1, 2, 2.5, 5, 10].find(k => k * p >= raw) * p, t = []; for (let v = Math.ceil(a / s - 1e-9) * s; v <= b + s * 1e-6; v += s) t.push(+v.toFixed(8)); return t; };
  function plot(id, get, xr, fx, title, curve) {
    const el = $(id), W = el.clientWidth || 400, H = 340, l = 52, b = 48, t = 12, r = 12;
    const pts = out.map((o, i) => ({ i, x: get(o, S.list[i]), y: o.recovery })).filter(p => p.x != null && p.y != null);
    if (!pts.length) { el.innerHTML = `<text x="0" y="24">${S.list.length ? 'The inlets above are missing the numbers for this chart.' : 'Add an inlet to see this chart.'}</text>`; hit[id] = []; return; }
    const [x0, x1] = xr(pts.map(p => p.x)), ys = [...pts.map(p => p.y), ...(curve ? [curve(x0), curve(x1)] : [])];
    let y0 = Math.min(...ys), y1 = Math.max(...ys); const pad = Math.max(.02, (y1 - y0) * .12); y0 = Math.max(0, y0 - pad); y1 = y1 > 1 ? y1 + pad : Math.min(1, y1 + pad);
    const X = v => l + (v - x0) / (x1 - x0) * (W - l - r), Y = v => H - b - (v - y0) / (y1 - y0) * (H - b - t), yt = ticks(y0, y1), dec = yt.some(v => Math.abs(v * 100 - Math.round(v * 100)) > 1e-6) ? 1 : 0;
    let s = yt.map(v => `<line x1="${l}" x2="${W - r}" y1="${Y(v)}" y2="${Y(v)}" stroke="var(--rule)"/><text x="${l - 8}" y="${Y(v) + 5}" text-anchor="end">${pc(v, dec)}</text>`).join('')
      + ticks(x0, x1, W < 420 ? 4 : 6).map(v => `<text x="${X(v)}" y="${H - b + 20}" text-anchor="middle">${fx(v)}</text>`).join('') + `<text x="${(l + W - r) / 2}" y="${H - 6}" text-anchor="middle" style="fill:var(--soft)">${title}</text>`;
    const boxes = pts.map(p => [X(p.x) - 8, Y(p.y) - 8, X(p.x) + 8, Y(p.y) + 8]), free = q => q[0] >= l && q[2] <= W && q[1] >= 0 && q[3] <= H - b && !boxes.some(c => q[0] < c[2] && q[2] > c[0] && q[1] < c[3] && q[3] > c[1]);
    if (curve) {
      const c = Array.from({ length: 81 }, (_, i) => { const x = x0 + (x1 - x0) * i / 80; return [X(x), Y(curve(x))]; }).filter(q => q[1] <= H - b + .5);
      s += `<path d="M${c.map(q => q.map(v => v.toFixed(1)).join(' ')).join('L')}" fill="none" stroke="var(--soft)" stroke-width="2" stroke-dasharray="3 5"/>`;
      c.forEach(q => boxes.push([q[0] - 3, q[1] - 3, q[0] + 3, q[1] + 3]));
      const w = 96, spot = c.flatMap(q => [[q[0] + 6, q[1] - 24, q[0] + 6 + w, q[1] - 6], [q[0] - w - 6, q[1] + 6, q[0] - 6, q[1] + 24]]).find(free);
      if (spot) { boxes.push(spot); s += `<text x="${spot[0]}" y="${spot[3] - 4}" style="fill:var(--soft);font-weight:600">MIL-E-5008B</text>`; }
    }
    // The selected inlet is drawn last and named first
    const order = [...pts].sort((a, c) => (a.i === S.sel) - (c.i === S.sel)); let names = '';
    for (const p of [...order].reverse()) {
      const full = label(p.i), n = full.length > 24 ? full.slice(0, 23) + '…' : full, w = n.length * 7.7, x = X(p.x), y = Y(p.y);
      const q = [[x + 12, y - 9], [x - 12 - w, y - 9], [x - w / 2, y - 30], [x - w / 2, y + 12], [x + 8, y - 28], [x + 8, y + 10], [x - 8 - w, y - 28], [x - 8 - w, y + 10], [x - w + 8, y - 30], [x - w, y - 46], [x - w / 2, y + 28], [x - w - 8, y + 34]].map(([a, c]) => [a, c, a + w, c + 18]).find(free);
      if (q) { boxes.push(q); names += `<text x="${q[0]}" y="${q[3] - 4}" style="font-weight:${p.i === S.sel ? 700 : 500}">${esc(n)}</text>`; }
    }
    el.innerHTML = s + order.map(p => `<circle cx="${X(p.x)}" cy="${Y(p.y)}" r="7" fill="var(${p.i === S.sel ? '--hot' : '--ink'})" stroke="var(--bg)" stroke-width="2"/>`).join('') + names;
    hit[id] = pts.map(p => ({ i: p.i, x: X(p.x), y: Y(p.y) }));
  }
  function plots() {
    plot('pm', (o, d) => d.mach > 0 ? d.mach : null, v => [Math.max(0, Math.floor((Math.min(...v) - .3) * 2) / 2), Math.ceil((Math.max(...v) + .3) * 2) / 2], v => +v.toFixed(2), 'Freestream Mach number', Physics.mil);
    plot('pd', o => o.distortion, v => { const a = Math.min(...v), z = Math.max(...v), p = Math.max(.005, (z - a) * .2); return [Math.max(0, a - p), z + p]; }, v => +v.toFixed(3), 'Distortion (lower is better)');
  }
  const near = (id, e) => { const b = $(id).getBoundingClientRect(), x = e.clientX - b.left, y = e.clientY - b.top; return (hit[id] || []).map(p => ({ ...p, d: Math.hypot(p.x - x, p.y - y) })).sort((a, c) => a.d - c.d).find(p => p.d < 36); };
  for (const id of ['pm', 'pd']) {
    $(id).addEventListener('pointermove', e => { const p = near(id, e), t = $('tip'); t.hidden = !p; if (!p) return; const o = out[p.i];
      t.innerHTML = `<b>${esc(label(p.i))}</b><br>Mach ${S.list[p.i].mach ?? '–'}<br>Recovery ${pc(o.recovery)}<br>Distortion ${o.distortion == null ? '–' : o.distortion.toFixed(4)}`;
      t.style.left = Math.min(innerWidth - t.offsetWidth - 8, e.clientX + 14) + 'px'; t.style.top = Math.max(8, e.clientY - t.offsetHeight - 10) + 'px'; });
    $(id).addEventListener('pointerleave', () => { $('tip').hidden = true; });
    $(id).addEventListener('click', e => { const p = near(id, e); if (p) { S.sel = p.i; render(); } });
  }

  // ---------- events ----------
  const file = (name, text) => { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob(['\uFEFF' + text], { type: 'text/csv' })); a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000); };
  const room = n => Math.min(n, MAX - S.list.length);
  function bring() {
    const add = designs.map(k => { const g = 1.4, at = Physics.atmosphere(k.h * 1000), tt = Physics.ttT(k.M, g), end = Physics.march(k.M, k.ramps, k.mode).at(-1), pt = at.p * tt ** 3.5, r = (x, d) => +x.toFixed(d);
      return mk(k.name, g, k.M, r(end.pt, 5), r(pt, 1), r(pt * end.pt, 1), null, null, null, r(at.T * tt, 2), r(at.T * tt, 2), r(at.T, 2), r(at.T * end.T, 2)); });
    const same = (a, b) => R.FIELDS.every(f => a[f] === b[f]), list = S.example ? [] : S.list, fresh = add.filter(d => !list.some(x => same(x, d)));
    if (!fresh.length) return say('Those designs are already here.');
    change(() => { if (S.example) S.list = []; S.sel = S.list.length; const n = room(fresh.length); for (const d of fresh.slice(0, n)) { d.name = freeName(d.name); S.list.push(d); } if (S.metric === 'score' || S.metric === 'distortion') S.metric = 'recovery'; },
      'Added from the Design page. Replace the exit values with your CFD results to see how close the prediction was.');
  }
  $('metric').addEventListener('click', e => { if (e.target.dataset.m) { S.metric = e.target.dataset.m; render(); $('m-' + S.metric).focus(); } });
  $('bars').addEventListener('click', e => { const b = e.target.closest('[data-s]'); if (b) { S.sel = +b.dataset.s; render(); $('b-' + S.sel).focus({ preventScroll: true }); } });
  $('grid').addEventListener('input', e => { const { f, i } = e.target.dataset; if (!f) return; S.list[i][f] = f === 'name' ? e.target.value : R.num(e.target.value); S.example = false; render(); });
  $('grid').addEventListener('change', () => { commit(); render(); });
  $('grid').addEventListener('focusin', e => { const i = e.target.dataset.i; if (i != null && +i !== S.sel) { S.sel = +i; render(); } });
  $('grid').addEventListener('click', e => { const i = e.target.dataset.del; if (i != null) change(() => S.list.splice(+i, 1)); });
  $('grid').addEventListener('keydown', e => { if (e.key !== 'Enter' || !e.target.dataset.f) return; e.preventDefault(); const f = [...ROWS.filter(r => r[1]).map(r => r[0])], n = f[f.indexOf(e.target.dataset.f) + 1]; (n ? $(`${n}-${e.target.dataset.i}`) : e.target).focus(); });
  $('grid').addEventListener('paste', e => {
    const text = e.clipboardData.getData('text'), { f, i } = e.target.dataset; if (!f || !/[\t\n]/.test(text.trim())) return;
    e.preventDefault(); const cells = R.split(text.trim(), '\t'), order = ['name', ...ROWS.filter(r => r[1]).map(r => r[0])], y = order.indexOf(f);
    const values = cells.map((r, a) => r.map(c => order[y + a] === 'name' ? c.trim() : R.num(c.replace(/[,\s](?=\d{3}(\D|$))/g, ''))));
    if (values.some((r, a) => order[y + a] !== 'name' && order[y + a] && r.some(v => v !== null && !Number.isFinite(v)))) return say('Nothing was pasted, because some of those cells are not numbers.');
    const wide = Math.max(...cells.map(r => r.length)), lost = cells.length > order.length - y || +i + wide > MAX;
    change(() => values.forEach((r, a) => { const k = order[y + a]; if (k) r.forEach((v, c) => { const x = +i + c; if (x >= MAX) return; while (S.list.length <= x) S.list.push(mk(`Inlet ${S.list.length + 1}`, 1.4, ...Array(11).fill(null))); S.list[x][k] = v; }); }), lost ? 'Pasted. Some cells fell outside the table and were left out.' : 'Pasted.');
  });
  $('add').addEventListener('click', () => { change(() => { const l = S.list.at(-1); S.list.push({ ...(l || EX[0]), name: freeName(`Inlet ${S.list.length + 1}`) }); S.sel = S.list.length - 1; }, 'Added a copy of the last inlet. Change what is different.'); const e = $('name-' + S.sel); e.focus(); e.select(); });
  $('pre').innerHTML = '<option value="">Add an example…</option>' + EX.map((x, i) => `<option value="${i}">${x.name}, Mach ${x.mach}</option>`).join('');
  $('pre').addEventListener('change', e => { const x = EX[e.target.value]; e.target.value = ''; if (x) change(() => { S.list.push({ ...x, name: freeName(x.name) }); S.sel = S.list.length - 1; }); });
  $('bring').addEventListener('click', bring);
  $('file').addEventListener('change', async e => { const f = e.target.files[0]; e.target.value = ''; if (!f) return; try { const { inlets, dropped } = R.parseCSV(await f.text(), MAX); change(() => { S.list = inlets; S.sel = 0; }, `Imported ${inlets.length} inlet${inlets.length > 1 ? 's' : ''}.${dropped ? ` ${dropped} more did not fit, because the limit is ${MAX}.` : ''}`); } catch (x) { say(`Could not import that file. ${x.message}.`); } });
  $('save').addEventListener('click', () => file('parainlet_inputs.csv', R.inputsCSV(S.list)));
  $('saver').addEventListener('click', () => file('parainlet_results.csv', R.toCSV([['name', 'mach', ...MET.map(m => m[0])], ...out.map((o, i) => [label(i), S.list[i].mach, ...MET.map(m => o[m[0]] == null ? null : +o[m[0]].toFixed(6))])])));
  $('undo').addEventListener('click', () => { if (hist.length) { base = hist.pop(); S.list = JSON.parse(base); S.sel = Math.max(0, Math.min(S.sel, S.list.length - 1)); say(''); grid(); render(); } });
  $('clear').addEventListener('click', () => change(() => { S.list = []; }, 'Cleared. Undo brings them back.'));

  grid(); render(); if (location.hash === '#designs' && designs.length) { history.replaceState(null, '', location.pathname + location.search); bring(); }
  const ro = new ResizeObserver(plots); ro.observe($('pm'));
}
