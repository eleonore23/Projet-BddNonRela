import streamlit as st
from database import recherche
from utils import normaliser, SERVICES, VERT

st.title("Explorer les stations")
st.caption("Retrouvez facilement les stations et leurs services.")

stations = recherche("stations", {}, {
    "_id": 1,
    "nom": 1,
    "quartier": 1,
    "capacite": 1,
    "services": 1,
    "position": 1
})

if stations.empty:
    st.warning("Aucune station disponible.")
    st.stop()

stations["latitude"] = stations["position"].apply(
    lambda p: p["coordinates"][1]
)

stations["longitude"] = stations["position"].apply(
    lambda p: p["coordinates"][0]
)

stations["Services"] = stations["services"].apply(
    lambda s: ", ".join(SERVICES.get(v, v) for v in s)
    or "Aucun service"
)

texte = st.text_input(
    "Rechercher une station",
    placeholder="Nom, quartier, identifiant ou service..."
)

c1, c2 = st.columns(2)

quartier = c1.selectbox(
    "Quartier",
    ["Tous les quartiers"] + sorted(stations.quartier.unique())
)

service = c2.selectbox(
    "Service",
    ["Tous les services"] + list(SERVICES.values())
)

selection = stations.copy()

if texte:
    selection = selection[selection.apply(
        lambda s: all(
            mot in normaliser(
                f"{s['_id']} {s.nom} {s.quartier} {s.Services}"
            )
            for mot in normaliser(texte).split()
        ),
        axis=1
    )]

if quartier != "Tous les quartiers":
    selection = selection[selection.quartier == quartier]

if service != "Tous les services":
    code = next(k for k, v in SERVICES.items() if v == service)
    selection = selection[
        selection.services.apply(lambda s: code in s)
    ]

c1, c2, c3 = st.columns(3)

c1.metric("Stations trouvées", len(selection), border=True)
c2.metric("Capacité totale", int(selection.capacite.sum()), border=True)
c3.metric(
    "Bornes électriques",
    int(selection.services.apply(
        lambda s: "borne_electrique" in s
    ).sum()),
    border=True
)

if selection.empty:
    st.info("Aucune station ne correspond à votre recherche.")
    st.stop()

st.subheader("Carte des stations")

# carte géographique des stations
st.map(
    selection[["latitude", "longitude"]],
    color=VERT,
    zoom=12 if len(selection) > 1 else 14,
    height=450
)

st.subheader("Liste des stations")

tableau = selection[
    ["_id", "nom", "quartier", "capacite", "Services"]
].rename(columns={
    "_id": "Identifiant",
    "nom": "Station",
    "quartier": "Quartier",
    "capacite": "Capacité"
}).sort_values("Station")

st.dataframe(tableau, hide_index=True)

st.download_button(
    "Exporter en CSV",
    tableau.to_csv(index=False).encode("utf-8-sig"),
    "stations.csv",
    "text/csv"
)
