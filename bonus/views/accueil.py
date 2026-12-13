import streamlit as st
import plotly.express as px
from database import db, aggregation
from utils import nombre, graphique, VERT, BLEU

st.title("Vue d'ensemble")
st.caption("Les chiffres clés du réseau VéloCité")

colonnes = st.columns(4)

for col, titre, collection in zip(
    colonnes,
    ["Stations", "Usagers", "Trajets", "Avis"],
    ["stations", "usagers", "trajets", "avis"]
):
    col.metric(
        titre,
        nombre(db[collection].count_documents({})),
        border=True
    )

stats = aggregation("trajets", [
    {"$group": {
        "_id": None,
        "revenus": {"$sum": "$prix"},
        "duree": {"$avg": "$duree_min"},
        "distance": {"$avg": "$distance_km"}
    }}
])

if not stats.empty:
    s = stats.iloc[0]
    c1, c2, c3 = st.columns(3)
    c1.metric("Revenus des trajets", f"{s.revenus:,.0f} €".replace(",", " "), border=True)
    c2.metric("Durée moyenne", f"{s.duree:.1f} min", border=True)
    c3.metric("Distance moyenne", f"{s.distance:.2f} km", border=True)
st.divider()

mensuel = aggregation("trajets", [
    {"$match": {"depart.date": {"$type": "date"}}},
    {"$group": {
        "_id": {"$dateToString": {
            "format": "%Y-%m",
            "date": "$depart.date"
        }},
        "trajets": {"$sum": 1},
        "revenus": {"$sum": "$prix"}
    }},
    {"$sort": {"_id": 1}}
])

if not mensuel.empty:
    mensuel = mensuel.rename(columns={"_id": "Mois"})
    c1, c2 = st.columns(2)

    with c1:
        st.subheader("Fréquentation mensuelle")
        graphique(px.line(
            mensuel, x="Mois", y="trajets",
            markers=True,
            color_discrete_sequence=[VERT],
            labels={"trajets": "Nombre de trajets"}
        ))

    with c2:
        st.subheader("Revenus mensuels")
        graphique(px.bar(
            mensuel, x="Mois", y="revenus",
            color_discrete_sequence=[BLEU],
            labels={"revenus": "Revenus (€)"}
        ))
