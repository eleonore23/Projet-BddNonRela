# Projet VéloCité – DATA-IA-EXE705

Télécom Paris – 2026-2027

## Groupe

- Sara Felgines
- Philippe Marzin
- Mihary Ramanana-rahary
- Eléonore Tran

## Présentation

Conception, exploitation et administration d'une base MongoDB pour un réseau fictif de vélos en libre-service à Lyon.

## Architecture du projet

```text
projet_nosql/
├── originaux/
├── scripts/
│   ├── generer_velocite.js
│   ├── Partie2/
│   │   ├── partie2_1.js
│   │   ├── partie2_2.js
│   │   └── partie2_4.js
│   ├── nettoyage.js
│   ├── partie3.js
│   ├── partie4.js
│   ├── partie5.js
│   ├── partie6.js
│   └── partie7.js
├── machine_learning/
├── rapport/
├── resultats/
├── sauvegardes/
├── bonus/
├── sujet_projet.pdf
└── README.md
```

## Prérequis

```bash
python -m pip install pandas scikit-learn matplotlib jupyter
```

## Exécution du projet

### Partie 1 – Génération et exploration

Attention : le générateur supprime la base `velocite` existante.

```bash
mongosh --file scripts/generer_velocite.js
```

L'exploration des collections avec MongoDB Compass et le schéma de la base sont présentés dans le rapport.

### Partie 2 – CRUD et qualité des données

Sauvegarde et restauration de la base brute dans une base séparée et vide :

```bash
mkdir -p sauvegardes
mongodump --db=velocite --gzip --archive=sauvegardes/velocite_brute.gz
mongorestore --gzip --archive=sauvegardes/velocite_brute.gz --nsFrom="velocite.*" --nsTo="velocite_brute.*"
```

Recherche, audit et nettoyage :

```bash
mongosh --file scripts/Partie2/partie2_1.js
mongosh --file scripts/Partie2/partie2_2.js
mongosh --file scripts/nettoyage.js
```

Sauvegarde de la base nettoyée et mises à jour métier :

```bash
mongodump --db=velocite --gzip --archive=sauvegardes/velocite_propre.gz
mongosh --file scripts/Partie2/partie2_4.js
```

Attention : le crédit de 5 € ne doit être exécuté qu'une seule fois sur la même base.

### Partie 3 – Agrégation et géospatial

```bash
mongosh --file scripts/partie3.js
```

### Partie 4 – Modélisation et indexation

Supprimer les index secondaires avant les mesures, uniquement sur la base dédiée au projet :

```bash
mongosh velocite --eval 'db.trajets.dropIndexes(); db.usagers.dropIndexes(); db.avis.dropIndexes();'
mongosh --file scripts/partie4.js
```

Restaurer les index utiles de la partie 3 :

```bash
mongosh velocite --eval 'db.trajets.createIndex({usager_id:1}); db.avis.createIndex({commentaire:"text"},{default_language:"french"});'
```

### Partie 5 – Administration et réplication

Suivre les instructions de `scripts/partie5.js` en adaptant les chemins au système d'exploitation.

Le replica set `velociteRS` utilise les ports 27021, 27022 et 27023.

### Partie 6 – Machine Learning

```bash
mongosh --file scripts/partie6.js
```

Export des données :

```bash
mongoexport --db=velocite --collection=ml_trajets --type=csv --fields=heure,jour_semaine,mois,type_velo,meteo,distance_km,formule,age,quartier_depart,duree_min --out=machine_learning/ml_trajets.csv
```

Exécution du notebook :

```bash
cd machine_learning
jupyter notebook ml_velocite.ipynb
```

### Partie 7 – Recherche personnelle

Exécuter séparément les sections de `scripts/partie7.js`.

- R1 et R3 : instance MongoDB classique.
- R2 et R4 : replica set de la partie 5.

## Bonus – Interface Streamlit

Application connectée à MongoDB permettant de visualiser les données à travers quatre pages :

- Vue d'ensemble et indicateurs clés.
- Carte et recherche des stations.
- Analyse des trajets.
- Analyse des avis et incidents.

Depuis la racine du projet, avec la base nettoyée disponible :

```bash
cd bonus
python -m pip install -r requirements.txt
python -m streamlit run app.py
```

Adresse : http://localhost:8501

## Répartition du travail

| Membre | Parties |
|---|---|
| Philippe | P3, R3 et rapport |
| Mihary | P4, P6 et rapport |
| Eléonore | P5, R2, R4, rapport et GitHub |
| Sara | P1, P2, R1, rapport et bonus Streamlit |

## Organisation GitHub

- Travail sur la branche `main`.
- Un commentaire par question dans les scripts.
- Les sauvegardes et le fichier CSV ne sont pas déposés : ils peuvent être régénérés.
- Les environnements virtuels Python et les fichiers temporaires sont exclus du dépôt.
