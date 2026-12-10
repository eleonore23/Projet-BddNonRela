// partie6.js – Projet VéloCité – Préparation pour l'apprentissage automatique
// Responsable : Mihary
// Lancement : mongosh --file partie6.js   (sur la base nettoyée)

db = db.getSiblingDB("velocite");

// ===== 6.1 Collection ml_trajets =====
// Une ligne par trajet nettoyé : heure, jour de la semaine, mois, type de vélo, météo,
// distance, formule et âge de l'usager, quartier de départ, et duree_min (à prédire).
print("=== 6.1 – construction de ml_trajets ===");
// TODO

// Export CSV, dans un terminal :
//   mongoexport --db velocite --collection ml_trajets --type=csv --fields <liste> --out ml_trajets.csv

// 6.2 : voir ml_velocite.ipynb
