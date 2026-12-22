"""ParaInlet entry point. Run with: streamlit run inlet.py"""
import streamlit as st

st.set_page_config(page_title="ParaInlet", layout="wide")

# Streamlit forgets a page's inputs when you leave it. Writing them back keeps them.
for k in list(st.session_state):
    if k == "num_inlets" or k.rsplit("_", 1)[-1].isdigit():
        st.session_state[k] = st.session_state[k]

st.navigation([
    st.Page("views/design.py", title="Design", default=True),
    st.Page("views/compare.py", title="Compare results", url_path="compare"),
], position="top").run()
