// Runs the browser code on a list of cases, for the Python tests.
const R = require('../js/results.js'), fs = require('fs');
const { calc = [], csv = [], trip = [] } = JSON.parse(fs.readFileSync(process.argv[2]));
console.log(JSON.stringify({
  calc: calc.map(d => ({ ...R.calculate(d), problems: R.validate(d).map(w => w[1]) })),
  csv: csv.map(t => { try { return R.parseCSV(t).inlets; } catch (e) { return e.message; } }),
  trip: R.inputsCSV(trip),
}));
