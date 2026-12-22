# ParaInlet 3

2D supersonic inlet tool, a static site on GitHub Pages with two pages: Design (`index.html`, `js/app.js`) and Compare results (`compare.html`, `js/compare.js`, with its maths and CSV code in `js/results.js`). Both share `style.css`. `inlet.py` only points visitors of the old Streamlit address to the site.

- `parainlet/` holds the physics. `js/physics.js` mirrors it function by function. Change both together.
- `docs/requirements.json` comes first. A new feature starts with a requirement, then a test marked `@pytest.mark.req("PI-xx")`.
- After any change run `pytest`, then `python tools/build_record.py`. Both must finish before a commit.
- The tool must refuse to answer rather than extrapolate past an attached shock.
- Use public references only. No employer or internship data, geometry or code.
- The author is learning through this project. For the three additions in `docs/learn.md`, guide and review. Do not write them unless asked.
