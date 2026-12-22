# ParaInlet 3

**Try it: https://shreyasshriyan.github.io/ParaInlet/**

By Shreyas Shriyan, Tanvi Terade and Shezan Ghamat.

A browser tool for supersonic inlets, in two pages:

- **Design.** Set the flight condition and ramp angles. It solves the shock system, draws the inlet to scale and reports recovery, captured air and what happens below the design speed.
- **Compare results.** Type, paste or import pressures and temperatures from CFD or tests. It ranks up to 10 inlets on recovery, efficiency, distortion and an overall score.

There is nothing to install. Download the repository and open `index.html`, or use the Python package:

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

Each of the 12 requirements has a test, and the test run writes the record in [docs/verification.md](docs/verification.md). The strongest checks use two independent routes to one number:

- Throat height from geometry against throat height from mass conservation.
- Optimum ramps from equal-strength theory against a free search over every angle.
- Spilled air from streamline tracing against spilled air from mass flow at the cowl.

```
pip install pytest scipy
pytest && python tools/build_record.py
```

## Limits

Inviscid, perfect gas (γ = 1.4), two-dimensional. No boundary layer, bleed, duct loss or real-gas effects, so real recovery is lower.

## Changes

Version 3 adds the Design page, rebuilds the comparison and corrects the efficiency values from versions 1 and 2. See [CHANGELOG.md](CHANGELOG.md).

## References

- NACA Report 1135, *Equations, Tables, and Charts for Compressible Flow*, 1953.
- K. Oswatitsch, on pressure recovery in missiles with reaction propulsion at high supersonic speeds, 1944 (NACA TM 1140, 1947).
- A. Kantrowitz and C. Donaldson, *Preliminary Investigation of Supersonic Diffusers*, NACA ACR L5D20, 1945.
- MIL-E-5008B, engine inlet total pressure recovery.

Version 3 was developed with AI assistance (Claude). MIT licence.
