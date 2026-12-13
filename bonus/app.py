import streamlit as st
from database import client

st.set_page_config(
    page_title="VéloCité",
    page_icon="🚲",
    layout="wide"
)

try:
    client.admin.command("ping")
except Exception:
    st.error("Connexion à MongoDB impossible.")
    st.stop()

st.sidebar.title("🚲 VéloCité")
st.sidebar.caption("Observatoire de la mobilité")

navigation = st.navigation([
    st.Page("views/accueil.py", title="Vue d'ensemble", icon=":material/dashboard:"),
    st.Page("views/stations.py", title="Stations", icon=":material/location_on:"),
    st.Page("views/trajets.py", title="Trajets", icon=":material/pedal_bike:"),
    st.Page("views/avis.py", title="Avis et incidents", icon=":material/star:")
])
st.sidebar.divider()

if st.sidebar.button("Actualiser les données"):
    st.cache_data.clear()
    st.rerun()
st.sidebar.success("MongoDB connecté")
st.sidebar.caption("Base de données : velocite")

navigation.run()

st.divider()
st.caption("VéloCité — Projet NoSQL | Télécom Paris")