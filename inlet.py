"""Keeps the old Streamlit address working. The tool itself is index.html and compare.html."""
import streamlit as st

SITE = "https://shreyasshriyan.github.io/ParaInlet/"

st.set_page_config(page_title="ParaInlet")
st.title("ParaInlet has moved")
st.write("Version 3 opens faster, imports CSV files again and corrects the efficiency values.")
st.link_button("Open ParaInlet", SITE, type="primary")
