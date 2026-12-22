// Written by tools/build_record.py. Do not edit.
const RECORD = [
 {
  "id": "PI-01",
  "text": "The tool shall compute Mach number, pressure, temperature and total pressure behind every shock for freestream Mach 1.5 to 8.",
  "passed": true,
  "evidence": [
   "Normal shock tables, Mach 1.5 to 5: largest difference 0.03%",
   "Total temperature conserved at every station of 300 random inlets"
  ]
 },
 {
  "id": "PI-02",
  "text": "Shock properties shall agree with NACA Report 1135 to within 0.1%.",
  "passed": true,
  "evidence": [
   "Normal shock tables, Mach 1.5 to 5: largest difference 0.03%",
   "Oblique shock charts: largest difference 0.02%"
  ]
 },
 {
  "id": "PI-03",
  "text": "Ambient conditions shall agree with the US Standard Atmosphere 1976 to within 0.1% from 0 to 47 km.",
  "passed": true,
  "evidence": [
   "Five layer boundaries: largest difference 0.003%"
  ]
 },
 {
  "id": "PI-04",
  "text": "The tool shall place the ramp corners so that every ramp shock meets the cowl lip at the design Mach number.",
  "passed": true,
  "evidence": [
   "300 random inlets: every ramp shock passes through the lip"
  ]
 },
 {
  "id": "PI-05",
  "text": "The drawn throat area shall satisfy mass conservation to within 0.01%.",
  "passed": true,
  "evidence": [
   "300 random inlets: largest mass imbalance 6e-15"
  ]
 },
 {
  "id": "PI-06",
  "text": "The tool shall find ramp angles whose recovery is within 0.01% of a direct numerical optimum.",
  "passed": true,
  "evidence": [
   "Free search over every ramp angle, 5 inlets: largest gap 2e-15"
  ]
 },
 {
  "id": "PI-07",
  "text": "Kinetic energy efficiency shall equal the energy left after isentropic expansion back to ambient pressure.",
  "passed": true,
  "evidence": [
   "200 random inlets match a direct expansion to ambient pressure"
  ]
 },
 {
  "id": "PI-08",
  "text": "The tool shall predict recovery and captured air of a fixed inlet below its design Mach number.",
  "passed": true,
  "evidence": [
   "587 off-design points: streamline and mass-flow captures differ by 3e-15"
  ]
 },
 {
  "id": "PI-09",
  "text": "The tool shall refuse to give a number when a shock would detach, and say which limit was exceeded.",
  "passed": true,
  "evidence": [
   "Over-turned inlets raise an error that names the limit"
  ]
 },
 {
  "id": "PI-10",
  "text": "The web version shall match the Python version to within one part in a million.",
  "passed": true,
  "evidence": [
   "200 inlets and 12 optimisations: largest difference 6e-15"
  ]
 },
 {
  "id": "PI-11",
  "text": "The comparison shall match the Python metrics for any gas and heat input, and leave a result empty when a value it needs is missing.",
  "passed": true,
  "evidence": [
   "200 random results: largest difference 1e-14",
   "Each of the 12 inputs removed in turn: only the results that need it go empty"
  ]
 },
 {
  "id": "PI-12",
  "text": "Exported inputs shall import again without change, and files from version 2 shall still open.",
  "passed": true,
  "evidence": [
   "Names with commas, quotes and accents, and empty cells, survive export and import",
   "A version 2 file opens, and a broken file is refused with the reason"
  ]
 }
];
