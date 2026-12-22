# ParaInlet 3

2D supersonic inlet tool with two pages: Design (`index.html`, served by `views/design.py`) and Compare results (`views/compare.py`). `inlet.py` is the Streamlit entry point and must keep its name, because the live app points to it.

- `parainlet/` holds the physics. `js/physics.js` mirrors it function by function. Change both together.
- `docs/requirements.json` comes first. A new feature starts with a requirement, then a test marked `@pytest.mark.req("PI-xx")`.
- After any change run `pytest`, then `python tools/build_record.py`. Both must finish before a commit.
- The tool must refuse to answer rather than extrapolate past an attached shock.
- Use public references only. No employer or internship data, geometry or code.
- The author is learning through this project. For the three additions in `docs/learn.md`, guide and review. Do not write them unless asked.
