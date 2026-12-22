# Verification matrix

Written by `tools/build_record.py` from the last full test run.

| ID | Requirement | Method | Test | Result | Evidence |
|---|---|---|---|---|---|
| PI-01 | The tool shall compute Mach number, pressure, temperature and total pressure behind every shock for freestream Mach 1.5 to 8. | Test | `test_normal_shock_table`<br>`test_total_quantities_are_consistent` | Pass | Normal shock tables, Mach 1.5 to 5: largest difference 0.03%<br>Total temperature conserved at every station of 300 random inlets |
| PI-02 | Shock properties shall agree with NACA Report 1135 to within 0.1%. | Test | `test_normal_shock_table`<br>`test_oblique_shock_limits` | Pass | Normal shock tables, Mach 1.5 to 5: largest difference 0.03%<br>Oblique shock charts: largest difference 0.02% |
| PI-03 | Ambient conditions shall agree with the US Standard Atmosphere 1976 to within 0.1% from 0 to 47 km. | Test | `test_atmosphere` | Pass | Five layer boundaries: largest difference 0.003% |
| PI-04 | The tool shall place the ramp corners so that every ramp shock meets the cowl lip at the design Mach number. | Analysis | `test_every_shock_meets_the_lip` | Pass | 300 random inlets: every ramp shock passes through the lip |
| PI-05 | The drawn throat area shall satisfy mass conservation to within 0.01%. | Analysis | `test_throat_conserves_mass` | Pass | 300 random inlets: largest mass imbalance 6e-15 |
| PI-06 | The tool shall find ramp angles whose recovery is within 0.01% of a direct numerical optimum. | Analysis | `test_optimum_against_direct_search` | Pass | Free search over every ramp angle, 5 inlets: largest gap 2e-15 |
| PI-07 | Kinetic energy efficiency shall equal the energy left after isentropic expansion back to ambient pressure. | Test | `test_ke_efficiency_from_first_principles`<br>`test_perfect_inlet_has_no_loss` | Pass | 200 random inlets match a direct expansion to ambient pressure |
| PI-08 | The tool shall predict recovery and captured air of a fixed inlet below its design Mach number. | Analysis | `test_off_design_capture_conserves_mass` | Pass | 587 off-design points: streamline and mass-flow captures differ by 3e-15 |
| PI-09 | The tool shall refuse to give a number when a shock would detach, and say which limit was exceeded. | Test | `test_detached_shocks_are_refused` | Pass | Over-turned inlets raise an error that names the limit |
| PI-10 | The web version shall match the Python version to within one part in a million. | Test | `test_web_version_matches` | Pass | 200 inlets and 12 optimisations: largest difference 6e-15 |
| PI-11 | The comparison shall match the Python metrics for any gas and heat input, and leave a result empty when a value it needs is missing. | Test | `test_comparison_matches_python`<br>`test_missing_values_leave_results_empty` | Pass | 200 random results: largest difference 1e-14<br>Each of the 12 inputs removed in turn: only the results that need it go empty |
| PI-12 | Exported inputs shall import again without change, and files from version 2 shall still open. | Test | `test_csv_round_trip` | Pass | Names with commas, quotes and accents, and empty cells, survive export and import<br>A version 2 file opens, and a broken file is refused with the reason |
