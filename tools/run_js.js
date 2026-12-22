// Runs the browser physics on a list of cases, for the Python parity test.
const P = require('../js/physics.js'), fs = require('fs');
const R = require('../js/results.js');
const { jobs = [], opt = [], calc = [], csv = [], trip = [] } = JSON.parse(fs.readFileSync(process.argv[2]));
console.log(JSON.stringify({
  jobs: jobs.map(j => {
    const { recovery, M2, p, T, ke, comp, contraction, ...r } = P.analyse(j.M, j.ramps, j.mode);
    let capture = null;
    try { capture = P.offDesign(j.M * 0.95, r, j.ramps, j.mode).capture; } catch (e) { if (!(e instanceof P.Detached)) throw e; }
    return { recovery, M2, p, T, ke, comp, contraction, capture };
  }),
  opt: opt.map(o => P.optimumRamps(o.M, o.n)),
  calc: calc.map(d => ({ ...R.calculate(d), problems: R.validate(d).map(w => w[1]) })),
  csv: csv.map(t => { try { return R.parseCSV(t).inlets; } catch (e) { return e.message; } }),
  trip: R.inputsCSV(trip),
}));
