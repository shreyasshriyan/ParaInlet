"""Keeps the old Streamlit address working. The tool itself is index.html and compare.html."""
import streamlit as st

SITE = "https://shreyasshriyan.github.io/ParaInlet/"

st.set_page_config(page_title="ParaInlet")
st.title("ParaInlet has moved")
st.write("Version 3 opens faster and adds a design page. The tool for comparing results is there too.")
st.link_button("Open ParaInlet", SITE, type="primary")
