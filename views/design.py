"""Design page. All the work happens in index.html and js/, which also run without Streamlit."""
import re
from pathlib import Path

import streamlit as st

ROOT = Path(__file__).parents[1]

st.html("<style>.block-container{padding:3.75rem 0 0;max-width:none}</style>")
page = (ROOT / "index.html").read_text(encoding="utf-8")
page = re.sub(r'<script src="(js/\w+\.js)"></script>',
              lambda m: f"<script>{(ROOT / m[1]).read_text(encoding='utf-8')}</script>", page)
st.iframe(page, height="content", alt="ParaInlet supersonic inlet design tool")
