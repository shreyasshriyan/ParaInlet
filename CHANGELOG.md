# Changelog

## 3.0.0 (December 2026)

### Results that change

**Kinetic energy efficiency was too high in versions 1 and 2.** The formula used 1/(γ−1) where the energy balance gives 2/(γ−1), so it showed half the real loss. Compression efficiency is worked out from it, so it was too high as well. The overall score also moves a little.

| Case | Recovery | KE efficiency, before | KE efficiency, now | Compression efficiency, before | Compression efficiency, now |
|---|---|---|---|---|---|
| Mach 2.0 example | 0.938 | 98.8% | 97.7% | 98.7% | 97.4% |
| Mach 2.2 example | 0.869 | 97.9% | 95.8% | 97.7% | 95.3% |
| Mach 3.0 example | 0.829 | 98.5% | 96.9% | 98.4% | 96.7% |

To correct an old value, double its distance from 100%. For example, 95.2% becomes 90.4%.

Pressure recovery, distortion, shock efficiency and the MIL-E-5008B comparison did not change.

### New

- **Design page.** Enter a flight condition and ramp angles, and it predicts the shocks, recovery and captured air. It covers design Mach 1.5 to 8 with one to five ramps, for ramjet and scramjet inlets.
- It finds the best ramp angles, and shows what happens when the inlet flies slower than its design Mach number.
- Every slider has a box to type an exact value.
- Up to 10 designs can be kept, reopened and sent to Compare results.
- Air properties follow the 1976 standard atmosphere.
- 12 requirements, each with a test. The record is in [docs/verification.md](docs/verification.md).

### Compare results, rebuilt

- All inlets are in one table, so they can be read and edited side by side. Cells can be pasted from Excel.
- One ranking chart replaces the separate bar charts. Choose score, recovery, kinetic energy, compression or shock efficiency, or distortion.
- Select an inlet to highlight it in every chart and table.
- The best value in each row is marked. This replaces the red and green scorecard.
- Undo, and inputs are remembered in the browser.
- More input checks, including freestream temperatures that don't match the Mach number.

### Fixed

- Importing a CSV crashed the app. It works now, and files exported from version 2 still open.
- Some example inlets had an exit static temperature above the total temperature, which is impossible.
- A missing value gave a result of 0. It now shows a dash and gets no score.

### Moved

- The tool now runs on GitHub Pages at https://shreyasshriyan.github.io/ParaInlet/. The old Streamlit address links to it.

## 2.0 (October 2026)

- Wide layout with a sidebar and live results.
- New charts: recovery against distortion, recovery against Mach with MIL-E-5008B, scorecard and grouped efficiencies.
- Pressure loss, MIL-E-5008B comparison, temperature ratios and overall score.
- Presets, CSV import and export, reset and input warnings.

## 1.0 (November 2025)

- First version: recovery, kinetic energy efficiency, compression efficiency and distortion for several inlets.
