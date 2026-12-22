# ParaInlet 3

Group project by Shreyas Shriyan, Tanvi Terade and Shezan Ghamat. A static page on GitHub Pages that compares supersonic inlet results.

- `index.html`, `js/compare.js` (page), `js/results.js` (metrics, checks, CSV), `js/metrics.js` (formulas, mirrors `parainlet/metrics.py`; change both together).
- `inlet.py` only points visitors of the old Streamlit address to the site. It must keep its name.
- A new feature starts with a requirement in `docs/requirements.json`, then a test marked `@pytest.mark.req("PI-xx")`.
- After any change run `pytest`, then `python tools/build_record.py`.
- Inlet design tools belong in the separate Mostly Subsonic repository, not here.
