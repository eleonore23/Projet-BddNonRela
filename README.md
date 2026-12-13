# Projet VéloCité – DATA-IA-EXE705
Télécom Paris 2026-2027

## Groupe

- Sara Felgines
- Philippe Marzin
- Mihary Ramanana-rahary
- Eléonore Tran

## Présentation du projet

Conception, exploitation et administration d'une base MongoDB
pour un réseau fictif de vélos en libre-service à Lyon.

## Architecture du projet

```text
projet_nosql/
├── originaux/
│   └── generer_velocite_original.js
│
├── scripts/
│   ├── generer_velocite.js
│   ├── partie1.js
│   ├── partie2_1.js
│   ├── partie2_2.js
│   ├── nettoyage.js
│   ├── partie2_4.js
│   ├── partie3.js
│   ├── partie4.js
│   ├── partie5.js
│   ├── partie6.js
│   └── partie7.js
│
├── machine_learning/
│   ├── ml_trajets.csv
│   └── ml_velocite.ipynb
│
├── rapport/
│   └── rapport_final.pdf
│
├── resultats/
│   └── captures/
│
├── sauvegardes/
│   ├── velocite_brute.gz
│   └── velocite_propre.gz
│
├── bonus/
│   ├── app.py
│   ├── database.py
│   ├── utils.py
│   ├── requirements.txt
│   ├── .streamlit/
│   │   └── config.toml
│   └── views/
│       ├── accueil.py
│       ├── stations.py
│       ├── trajets.py
│       └── avis.py
│
├── sujet_projet.pdf
└── README.md
```

Les sauvegardes et le fichier CSV sont disponibles localement
ou peuvent être régénérés. Ils ne sont pas déposés sur GitHub.

## Prérequis

- MongoDB 8.0
- MongoDB Shell (mongosh)
- MongoDB Compass
- MongoDB Database Tools
- Python 3
- Jupyter Notebook

Pour la partie Machine Learning :

```bash
python -m pip install pandas scikit-learn matplotlib jupyter
```

## Exécution du projet

Les commandes sont à lancer depuis la racine du projet,
dans un terminal.

### Partie 1 – Génération et exploration

Attention : le générateur supprime la base velocite existante.

```bash
mongosh --file scripts/generer_velocite.js
mongosh --file scripts/partie1.js
```

### Partie 2 – CRUD et qualité des données

Sauvegarde de la base brute :

```bash
mongodump --db=velocite --gzip --archive=sauvegardes/velocite_brute.gz
```

Restauration dans une base séparée :

```bash
mongorestore --gzip --archive=sauvegardes/velocite_brute.gz --nsFrom="velocite.*" --nsTo="velocite_brute.*"
```

Recherche et audit avant nettoyage :

```bash
mongosh --file scripts/partie2_1.js
mongosh --file scripts/partie2_2.js
```

Nettoyage :

```bash
mongosh --file scripts/nettoyage.js
```

Sauvegarde de la base nettoyée :

```bash
mongodump --db=velocite --gzip --archive=sauvegardes/velocite_propre.gz
```

Mises à jour métier :

```bash
mongosh --file scripts/partie2_4.js
```

Attention : le crédit de 5 euros ne doit être exécuté
qu'une seule fois sur la même base.

### Partie 3 – Agrégation et géospatial

```bash
mongosh --file scripts/partie3.js
```

### Partie 4 – Modélisation et indexation

```bash
mongosh --file scripts/partie4.js
```

Les mesures de performance nécessitent de contrôler les index
existants avant chaque comparaison.

### Partie 5 – Administration et réplication

Suivre les commandes et les étapes décrites dans
scripts/partie5.js.

Cette partie nécessite une configuration spécifique
du replica set et des comptes utilisateurs.

### Partie 6 – Machine Learning

```bash
mongosh --file scripts/partie6.js
```

Exporter la collection ml_trajets en CSV en suivant
la commande indiquée dans le script.

Placer le fichier ml_trajets.csv dans machine_learning.

```bash
cd machine_learning
jupyter notebook ml_velocite.ipynb
```

### Partie 7 – Recherche personnelle

Suivre les différentes sections de scripts/partie7.js.

Les questions R2 et R4 nécessitent le replica set
configuré dans la partie 5.

## Bonus – Interface Streamlit

L'application permet de visualiser les données de VéloCité :

- Vue d'ensemble et indicateurs clés
- Carte et recherche des stations
- Analyse des trajets
- Analyse des avis et incidents

MongoDB doit être démarré et la base velocite disponible.

Depuis la racine du projet :

```bash
cd bonus
python -m pip install -r requirements.txt
python -m streamlit run app.py
```

L'application est accessible sur :

http://localhost:8501

## Répartition du travail

| Membre | Parties |
|---|---|
| Philippe | P3 et R3, rapport|
| Mihary | P4 et P6,rapport |
| Eléonore | P5, R2, R4, rapport |
| Sara | P1, P2, R1, rapport et bonus  |

## Organisation GitHub

- Travail sur la branche main.
- Un commentaire par question dans les scripts.
- Chaque membre est responsable de ses parties.
- Les sauvegardes et données CSV sont conservées hors GitHub.
- Les environnements virtuels Python ne sont pas déposés.
