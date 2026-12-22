# Verification matrix

Written by `tools/build_record.py` from the last full test run.

| ID | Requirement | Method | Test | Result | Evidence |
|---|---|---|---|---|---|
| PI-01 | Kinetic energy efficiency shall equal the energy left after isentropic expansion back to ambient pressure. | Test | `test_ke_efficiency_from_first_principles`<br>`test_perfect_inlet_has_no_loss` | Pass | 200 random inlets against the energy balance: largest difference 4e-16 |
| PI-02 | The page shall match the Python metrics for any gas and heat input. | Test | `test_comparison_matches_python` | Pass | 200 random results: largest difference 1e-14 |
| PI-03 | A result shall be empty when a value it needs is missing. | Test | `test_missing_values_leave_results_empty` | Pass | Each of the 12 inputs removed in turn: only the results that need it go empty |
| PI-04 | Exported inputs shall import again without change, and files from version 2 shall still open. | Test | `test_csv_round_trip` | Pass | Names with commas, quotes and accents, and empty cells, survive export and import<br>A version 2 file opens, and a broken file is refused with the reason |
