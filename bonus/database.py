import os
import streamlit as st
import pandas as pd
from pymongo import MongoClient

@st.cache_resource
def connexion():
    return MongoClient(
        os.getenv("MONGODB_URI", "mongodb://localhost:27017/"),
        serverSelectionTimeoutMS=5000
    )

client = connexion()
db = client["velocite"]

@st.cache_data(ttl=60)
def aggregation(collection, pipeline):
    return pd.DataFrame(list(db[collection].aggregate(pipeline)))

@st.cache_data(ttl=60)
def recherche(collection, filtre, projection):
    return pd.DataFrame(list(db[collection].find(filtre, projection)))
