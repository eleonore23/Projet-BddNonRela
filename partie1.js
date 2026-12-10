// partie1.js – Projet VéloCité – Mise en place et exploration
// Responsable : Sara
// Lancement : mongosh --file partie1.js

db = db.getSiblingDB("velocite");

// 1.1 Vérification de la base générée (capture dans captures/partie1/)
print("=== 1.1 ===");
printjson(db.getCollectionNames());
print("Trajets électriques :", db.trajets.countDocuments({ "velo.type": "electrique" }));
print("Avis à 5 étoiles :", db.avis.countDocuments({ note: 5 }));

// 1.2 Exploration Compass (onglet Schema) : noter ici les indices de qualité relevés
// - indice 1 :
// - indice 2 :
// - indice 3 :

// 1.3 Schéma de la base : image dans captures/partie1/
