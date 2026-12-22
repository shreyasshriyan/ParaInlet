# ParaInlet 3

**Try it: https://shreyasshriyan.github.io/ParaInlet/**

By Shreyas Shriyan, Tanvi Terade and Shezan Ghamat.

A browser tool that compares supersonic inlets. Type, paste or import pressures and temperatures from CFD or tests for up to 10 inlets. It ranks them on pressure recovery, kinetic energy, compression and shock efficiency, distortion and an overall score, and compares recovery with MIL-E-5008B.

There is nothing to install. Download the repository and open `index.html`, or use the Python functions:

```python
from parainlet.metrics import ke_efficiency

ke_efficiency(5.0, 0.2791)    # 0.912
```

## Verification

Each of the 4 requirements has a test, and the test run writes the record in [docs/verification.md](docs/verification.md).

```
pip install pytest
pytest && python tools/build_record.py
```

The tests also need Node.js, to run the browser code.

## Limits

Air is a perfect gas. The results are only as good as the averages you enter, so use mass-averaged values. The score weights are our choice, not a standard.

## Changes

Version 3 rebuilds the page and corrects the efficiency values from versions 1 and 2. See [CHANGELOG.md](CHANGELOG.md).

Version 3 was developed with AI assistance (Claude). MIT licence.
