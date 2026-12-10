// partie2.js – Projet VéloCité – Requêtes CRUD et qualité des données
// Responsable : Sara
// Lancement : mongosh --file partie2.js

db = db.getSiblingDB("velocite");

// ===== 2.1 Requêtes de recherche =====
print("=== 2.1 a – stations de Confluence, capacité décroissante ===");
// TODO

print("=== 2.1 b – usagers de moins de 25 ans, formule annuelle ===");
// TODO

print("=== 2.1 c – trajets électriques de plus de 30 min sous la pluie ===");
// TODO

print("=== 2.1 d – usagers avec les badges écolo ET lève-tôt ===");
// TODO

print("=== 2.1 e – stations avec borne électrique mais sans abri ===");
// TODO

print("=== 2.1 f – trajets avec un incident de type freins ===");
// TODO

print("=== 2.1 g – 10 trajets les plus longs (distance) de janvier 2025 ===");
// TODO

print("=== 2.1 h – 3e page de 20 avis à 1 étoile, du plus récent au plus ancien ===");
// TODO

// Traduction SQL de deux requêtes (en commentaire) :
// 2.1 ? :
// 2.1 ? :

// ===== 2.2 Audit de qualité =====
// Une requête de détection par défaut, avec le nombre de documents.
// Le tableau défaut / requête / nombre va dans le rapport.
print("=== 2.2 ===");
// TODO

// ===== 2.3 Nettoyage : voir nettoyage.js =====

// ===== 2.4 Mises à jour métier =====
print("=== 2.4 a – +5 € pour le badge 100_trajets ===");
// TODO

print("=== 2.4 b – badge fidèle aux inscrits avant 2023, sans doublon ===");
// TODO

print("=== 2.4 c – upsert de la station ST121, lancé deux fois ===");
// TODO
