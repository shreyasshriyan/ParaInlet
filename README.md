# ParaInlet 3

**Try it: https://para-inlet.streamlit.app**

By Shreyas Shriyan, Tanvi Terade and Shezan Ghamat.

A tool for supersonic inlets, in two pages:

- **Design.** Set the flight condition and ramp angles. It solves the shock system, draws the inlet to scale and reports recovery, captured air and what happens below the design speed.
- **Compare results.** Enter pressures and temperatures from CFD or tests and compare up to 10 inlets on recovery, efficiency and distortion, with CSV import and export.

```
pip install -r requirements.txt
streamlit run inlet.py
```

The Design page also works alone: open `index.html` in a browser. Or use the Python package:

```python
from parainlet.inlet import analyse, optimum_ramps

ramps = optimum_ramps(3.0, 3)                # 11.1, 13.1, 15.4 deg
analyse(3.0, ramps, "ramjet")["recovery"]    # 0.836
```

## How the Design page works

1. **Shocks.** Each ramp turns the flow through a weak oblique shock. A ramjet inlet ends in a normal shock at the cowl lip. A scramjet inlet ends in one cowl shock that turns the flow back to axial.
2. **Geometry.** Ramp corners are placed so that every ramp shock meets the lip at the design Mach number.
3. **Optimum.** Oswatitsch (1944) showed that the best ramps give shocks of equal strength. That leaves one unknown, found by a grid and a golden-section search.
4. **Off design.** Below the design Mach number the shocks move ahead of the lip. The capture streamline is traced back through them to find how much air is spilled.

## Verification

Ten requirements were written first. Each has a test, and the test run writes the record in [docs/verification.md](docs/verification.md). The strongest checks use two independent routes to one number:

- Throat height from geometry against throat height from mass conservation.
- Optimum ramps from equal-strength theory against a free search over every angle.
- Spilled air from streamline tracing against spilled air from mass flow at the cowl.

```
pip install -r requirements.txt pytest scipy
pytest && python tools/build_record.py
```

## Limits

Inviscid, perfect gas (γ = 1.4), two-dimensional. No boundary layer, bleed, duct loss or real-gas effects, so real recovery is lower.

## Changes in version 3

- New Design page. Versions 1 and 2 are kept as Compare results.
- Kinetic energy efficiency corrected. Earlier versions used 1/(γ−1) where the energy balance gives 2/(γ−1), which halved the loss and also raised compression efficiency. Requirement PI-07 guards it.
- Example inputs on Compare results are now physically consistent. Some had an exit temperature above the total temperature.

## References

- NACA Report 1135, *Equations, Tables, and Charts for Compressible Flow*, 1953.
- K. Oswatitsch, on pressure recovery in missiles with reaction propulsion at high supersonic speeds, 1944 (NACA TM 1140, 1947).
- A. Kantrowitz and C. Donaldson, *Preliminary Investigation of Supersonic Diffusers*, NACA ACR L5D20, 1945.
- MIL-E-5008B, engine inlet total pressure recovery.

Version 3 was developed with AI assistance (Claude). MIT licence.
