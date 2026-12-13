import re
import streamlit as st
import pandas as pd
import plotly.express as px
from database import db, aggregation
from utils import nombre, graphique, VERT, BLEU

st.title("Avis et incidents")
st.caption("Satisfaction des usagers et suivi des incidents.")

notes = aggregation("avis", [
    {"$group": {
        "_id": "$note",
        "nombre": {"$sum": 1}
    }},
    {"$sort": {"_id": 1}}
])

incidents = aggregation("trajets", [
    {"$unwind": "$incidents"},
    {"$group": {
        "_id": "$incidents.type",
        "nombre": {"$sum": 1}
    }},
    {"$sort": {"nombre": -1}}
])

c1, c2, c3 = st.columns(3)
c1.metric("Avis", nombre(db.avis.count_documents({})), border=True)

if not notes.empty:
    moyenne = (notes["_id"] * notes.nombre).sum() / notes.nombre.sum()
    c2.metric("Note moyenne", f"{moyenne:.2f}/5", border=True)

c3.metric(
    "Incidents",
    nombre(int(incidents.nombre.sum())) if not incidents.empty else "0",
    border=True
)

c1, c2 = st.columns(2)
with c1:
    st.subheader("Répartition des notes")
    if not notes.empty:
        graphique(px.bar(
            notes, x="_id", y="nombre",
            color_discrete_sequence=[VERT],
            labels={"_id": "Note", "nombre": "Avis"}
        ))

with c2:
    st.subheader("Types d'incidents")
    if not incidents.empty:
        graphique(px.bar(
            incidents.sort_values("nombre"),
            x="nombre", y="_id",
            orientation="h",
            color_discrete_sequence=[BLEU],
            labels={"_id": "Incident", "nombre": "Nombre"}
        ))

st.subheader("Rechercher dans les avis")

c1, c2 = st.columns([3, 1])
texte = c1.text_input(
    "Mot-clé",
    placeholder="Freins, batterie, station..."
)

note = c2.selectbox("Note", ["Toutes", 1, 2, 3, 4, 5])
filtre = {}

if note != "Toutes":
    filtre["note"] = note

if texte:
    filtre["commentaire"] = {
        "$regex": re.escape(texte),
        "$options": "i"
    }

avis = pd.DataFrame(list(db.avis.find(
    filtre,
    {"_id": 0, "note": 1, "commentaire": 1, "date": 1}
).sort("date", -1).limit(100)))

st.caption(
    f"{db.avis.count_documents(filtre)} avis trouvés — "
    "100 résultats maximum affichés."
)

if not avis.empty:
    st.dataframe(avis, hide_index=True)
else:
    st.info("Aucun avis trouvé.")
