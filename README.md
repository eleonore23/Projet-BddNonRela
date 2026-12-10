# Projet VéloCité – DATA-IA-EXE705 (Télécom Paris 2026-2027)

Groupe : Sara, Philippe, Mihary, Eleonore.

## Prérequis

- MongoDB 5.0 ou plus récent (vérifier : `mongosh --eval "db.version()"`)
- mongosh dans le PATH, MongoDB Compass
- Python 3 avec pymongo, pandas, scikit-learn, matplotlib (partie 6)

## Rejouer le projet, dans l'ordre

Toutes les commandes se lancent dans un terminal ouvert dans ce dossier, pas dans mongosh.

```
mongosh --file generer_velocite.js   # 1. génère la base (fichier fourni, ne pas modifier)
mongosh --file nettoyage.js          # 2. corrige les défauts de qualité
mongosh --file partie1.js            # 3. puis les parties dans l'ordre
mongosh --file partie2.js
mongosh --file partie3.js
mongosh --file partie4.js
mongosh --file partie5.js            # contient aussi des commandes shell en commentaire
mongosh --file partie6.js            # crée ml_trajets ; export CSV en commentaire
jupyter notebook ml_velocite.ipynb   # 6.2
mongosh --file partie7.js            # R2 et R4 demandent le replica set de la partie 5
```

## Qui fait quoi

| Fichier | Responsable |
| --- | --- |
| nettoyage.js, partie1.js, partie2.js | Sara |
| partie3.js | Philippe |
| partie4.js, partie6.js, ml_velocite.ipynb | Mihary |
| partie5.js, dépôt Git | Eleonore |
| partie7.js | R1 Sara, R2 et R4 Eleonore, R3 Philippe |

## Règles de l'équipe

- On travaille tous sur `main`. Chacun ne modifie que ses fichiers ; dans `partie7.js`, chacun reste dans son bloc.
- `pull` avant de commencer, `commit` + `push` dès qu'une question marche.
- Message de commit : numéro de la question, ex. `3.1 b top 5 stations`.
- Un commentaire par question avec son numéro du sujet, pour retrouver les requêtes dans le rapport.
- Pas de données dans Git (dump, CSV) : elles se régénèrent. Le dump de la base nettoyée se partage par Drive.
- Les captures vont dans `captures/partieN/`.
