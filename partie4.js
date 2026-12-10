// partie4.js – Projet VéloCité – Modélisation et indexation
// Responsable : Mihary
// Lancement : mongosh --file partie4.js

db = db.getSiblingDB("velocite");

// 4.1 Critique du modèle : rédigée dans le rapport (pas de code)

// ===== 4.2 Index et preuve de leur effet (4 requêtes, dont une avec tri) =====
// Pour chacune : explain("executionStats") avant, création de l'index, explain après.
// Relever : stage, totalKeysExamined, totalDocsExamined, nReturned, executionTimeMillis.
print("=== 4.2 requête 1 ===");
// TODO
print("=== 4.2 requête 2 ===");
// TODO
print("=== 4.2 requête 3 ===");
// TODO
print("=== 4.2 requête 4 (avec tri) ===");
// TODO

// ===== 4.3 Règle ESR =====
print("=== 4.3 – trajets électriques d'un usager, du plus récent au plus ancien ===");
// Deux index composés aux ordres différents, comparés avec hint.
db.trajets.createIndex({
  "usager_id": 1,
  "velo.type": 1,
  "depart.date": -1
});

db.trajets.createIndex({
  "depart.date": -1,
  "usager_id": 1,
  "velo.type": 1
});

db.trajets.find({
  usager_id: "U00001",
  "velo.type": "electrique"
}).sort({
  "depart.date": -1
}).hint({
  "usager_id": 1,
  "velo.type": 1,
  "depart.date": -1
}).explain("executionStats");

db.trajets.find({
  usager_id: "U00001",
  "velo.type": "electrique"
}).sort({
  "depart.date": -1
}).hint({
  "depart.date": -1,
  "usager_id": 1,
  "velo.type": 1
}).explain("executionStats");

// ===== 4.4 Index particuliers =====
print("=== 4.4 – index unique sur usagers.email ===");
// À tester d'abord sur la base NON nettoyée, puis après nettoyage.
db.usagers.createIndex({ "email": 1 }, { unique: true });

print("=== 4.4 – index sur usagers.badges ===");
db.usagers.createIndex({ "badges": 1 });

// ===== 4.5 Coût =====
print("=== 4.5 – taille des index de trajets ===");
// TODO
