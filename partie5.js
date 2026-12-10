// partie5.js – Projet VéloCité – Administration et réplication
// Responsable : Eleonore
// Les commandes shell (mongodump, mongorestore, mongod) sont en commentaire :
// elles se lancent dans un terminal, pas dans mongosh.

db = db.getSiblingDB("velocite");

// ===== 5.1 Sauvegarde =====
// Terminal :
//   mongodump --db velocite --archive=velocite.gz --gzip
//   (suppression de la collection avis ci-dessous)
//   mongorestore --archive=velocite.gz --gzip --nsInclude="velocite.avis"
print("=== 5.1 – comptages avant / après ===");
// TODO

// ===== 5.2 Sécurité (sur une instance à part) =====
print("=== 5.2 – création des trois comptes ===");
// TODO : compte application, compte analyste, compte sauvegarde
// Puis activation de l'authentification et tests, captures dans captures/partie5/

// ===== 5.3 Réplication =====
// Terminal : trois mongod avec --replSet, ports et dossiers différents
// TODO : rs.initiate, restauration de la base, arrêt du primary pendant des insertions,
// observation de l'élection, retour de l'ancien primary en secondary.

// ===== 5.4 Passage à l'échelle =====
// Réflexion rédigée dans le rapport : clé de sharding choisie et une mauvaise clé.
