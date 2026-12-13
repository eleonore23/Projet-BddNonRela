import streamlit as st
import plotly.express as px
from database import db, aggregation
from utils import nombre, graphique, VERT, COULEURS

st.title("Analyse des trajets")
st.caption("Comprendre les habitudes de déplacement.")

types = {
    "Tous les vélos": None,
    "Mécanique": "mecanique",
    "Électrique": "electrique"
}

c1, c2 = st.columns(2)

velo = c1.selectbox("Type de vélo", list(types))
meteo = c2.selectbox(
    "Météo",
    ["Toutes"] + sorted(db.trajets.distinct("meteo"))
)

filtre = {}

if types[velo]:
    filtre["velo.type"] = types[velo]

if meteo != "Toutes":
    filtre["meteo"] = meteo

stats = aggregation("trajets", [
    {"$match": filtre},
    {"$group": {
        "_id": None,
        "nombre": {"$sum": 1},
        "duree": {"$avg": "$duree_min"},
        "distance": {"$avg": "$distance_km"}
    }}
])

if stats.empty:
    st.info("Aucun trajet trouvé.")
    st.stop()

s = stats.iloc[0]
c1, c2, c3 = st.columns(3)
c1.metric("Trajets", nombre(int(s.nombre)), border=True)
c2.metric("Durée moyenne", f"{s.duree:.1f} min", border=True)
c3.metric("Distance moyenne", f"{s.distance:.2f} km", border=True)

types_velos = aggregation("trajets", [
    {"$match": filtre},
    {"$group": {
        "_id": "$velo.type",
        "nombre": {"$sum": 1}
    }}
])

heures = aggregation("trajets", [
    {"$match": filtre},
    {"$match": {"depart.date": {"$type": "date"}}},
    {"$group": {
        "_id": {"$hour": {
            "date": "$depart.date",
            "timezone": "Europe/Paris"
        }},
        "nombre": {"$sum": 1}
    }},
    {"$sort": {"_id": 1}}
])

c1, c2 = st.columns(2)

# Répartition des trajets par type de vélo
with c1:
    st.subheader("Types de vélos")
    if not types_velos.empty:
        types_velos["_id"] = types_velos["_id"].map({
            "mecanique": "Mécanique",
            "electrique": "Électrique"
        })

        graphique(px.pie(
            types_velos, names="_id", values="nombre",
            hole=0.55,
            color_discrete_sequence=COULEURS
        ))

with c2:
    st.subheader("Heures de pointe")
    if not heures.empty:
        graphique(px.bar(
            heures, x="_id", y="nombre",
            color_discrete_sequence=[VERT],
            labels={"_id": "Heure locale", "nombre": "Trajets"}
        ))

st.subheader("Top 10 des stations de départ")

classement = aggregation("trajets", [
    {"$match": filtre},
    {"$group": {
        "_id": "$depart.station_id",
        "nombre": {"$sum": 1}
    }},
    {"$sort": {"nombre": -1}},
    {"$limit": 10},
    {"$lookup": {
        "from": "stations",
        "localField": "_id",
        "foreignField": "_id",
        "as": "station"
    }},
    {"$unwind": "$station"},
    {"$project": {
        "_id": 0,
        "station": "$station.nom",
        "nombre": 1
    }}
])

if not classement.empty:
    graphique(px.bar(
        classement.sort_values("nombre"),
        x="nombre", y="station",
        orientation="h",
        color_discrete_sequence=[VERT],
        labels={"nombre": "Départs", "station": "Station"}
    ))
