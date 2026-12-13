import unicodedata
import streamlit as st

VERT = "#087F68"
BLEU = "#244D61"
COULEURS = [VERT, BLEU, "#79C5AC", "#E6B566"]

SERVICES = {
    "borne_electrique": "Borne électrique",
    "abri": "Abri",
    "atelier_reparation": "Atelier de réparation",
    "totem_info": "Point d'information"
}

def nombre(valeur):
    return f"{valeur:,}".replace(",", " ")

def normaliser(texte):
    return "".join(
        c for c in unicodedata.normalize("NFD", str(texte))
        if unicodedata.category(c) != "Mn"
    ).lower()

def graphique(fig):
    fig.update_layout(
        font=dict(color="#173B35", size=13),
        margin=dict(l=20, r=20, t=30, b=20),
        paper_bgcolor="rgba(0,0,0,0)",
        plot_bgcolor="rgba(0,0,0,0)"
    )
    st.plotly_chart(fig, use_container_width=True)
