// partie5.js – Projet VéloCité – Administration et réplication
// Responsable : Eleonore
// Les commandes shell (mongodump, mongorestore, mongod) sont en commentaire :
// elles se lancent dans un terminal, pas dans mongosh.

db = db.getSiblingDB("velocite");

// ===== 5.1 Sauvegarde =====
// Outils : MongoDB Database Tools 100.20.1, rangés dans PROJET\outils\database-tools
// 1) Sauvegarde de la base nettoyée (PowerShell) :
//   & "...\outils\database-tools\bin\mongodump.exe" --uri="mongodb://localhost:27021,localhost:27022,localhost:27023/?replicaSet=velociteRS" --db velocite --archive="...\PROJET\sauvegardes\velocite_propre.gz" --gzip
//   -> 120 stations, 3000 avis, 5000 usagers, 199708 trajets
// 2) Suppression de avis (mongosh) :
//   db.avis.countDocuments()  -> 3000
//   db.avis.drop()            -> true
//   db.avis.countDocuments()  -> 0
// 3) Restauration de avis seule (PowerShell) :
//   & "...\outils\database-tools\bin\mongorestore.exe" --uri="mongodb://localhost:27021,localhost:27022,localhost:27023/?replicaSet=velociteRS" --archive="...\PROJET\sauvegardes\velocite_propre.gz" --gzip --nsInclude="velocite.avis"
//   -> 3000 document(s) restored successfully, 0 failed
//   db.avis.countDocuments()  -> 3000

// ===== 5.2 Sécurité (sur une instance à part) =====
print("=== 5.2 – création des trois comptes ===");
// Instance à part sur le port 27018 (dossier PROJET\data\auth).
// 1) Création des comptes AVANT d'activer l'authentification :
// use admin
// db.createUser({ user: "admin", pwd: "<mot de passe>", roles: [ { role: "userAdminAnyDatabase", db: "admin" } ] })
// db.createUser({ user: "sauvegarde", pwd: "<mot de passe>", roles: [ { role: "backup", db: "admin" } ] })
// use velocite
// db.createUser({ user: "app_velocite", pwd: "<mot de passe>", roles: [ { role: "readWrite", db: "velocite" } ] })
// db.createUser({ user: "analyste", pwd: "<mot de passe>", roles: [ { role: "read", db: "velocite" } ] })
//
// 2) Relance du serveur avec --auth :
// mongod.exe --port 27018 --dbpath "...\PROJET\data\auth" --auth
//
// 3) Tests (captures/partie5/5.2_*.png) :
// sans compte   : findOne refusé (requires authentication)
// analyste      : findOne OK, insertOne refusé (not authorized)
// app_velocite  : insertOne et deleteOne OK, createUser refusé
// sauvegarde    : lecture OK, insertOne refusé (connexion avec authSource=admin)

// ===== 5.3 Réplication =====
// Replica set local à 3 membres, nommé velociteRS.
// Les données sont rangées dans PROJET\data (hors du dépôt Git).
//
// 1) Création des dossiers de données (Invite de commandes) :
//   mkdir "C:\Users\eleon\Desktop\TELECOM\BDD NON RELATIONNELLES\PROJET\data\rs1" "C:\Users\eleon\Desktop\TELECOM\BDD NON RELATIONNELLES\PROJET\data\rs2" "C:\Users\eleon\Desktop\TELECOM\BDD NON RELATIONNELLES\PROJET\data\rs3"
//
// 2) Lancement des 3 membres, un par Invite de commandes :
//   "C:\Program Files\MongoDB\Server\9.0\bin\mongod.exe" --replSet velociteRS --port 27021 --dbpath "C:\Users\eleon\Desktop\TELECOM\BDD NON RELATIONNELLES\PROJET\data\rs1"
//   "C:\Program Files\MongoDB\Server\9.0\bin\mongod.exe" --replSet velociteRS --port 27022 --dbpath "C:\Users\eleon\Desktop\TELECOM\BDD NON RELATIONNELLES\PROJET\data\rs2"
//   "C:\Program Files\MongoDB\Server\9.0\bin\mongod.exe" --replSet velociteRS --port 27023 --dbpath "C:\Users\eleon\Desktop\TELECOM\BDD NON RELATIONNELLES\PROJET\data\rs3"
//
// 3) Initialisation, dans Compass connecté à mongodb://localhost:27021/?directConnection=true :
//   rs.initiate({
//     _id: "velociteRS",
//     members: [
//       { _id: 0, host: "localhost:27021" },
//       { _id: 1, host: "localhost:27022" },
//       { _id: 2, host: "localhost:27023" }
//     ]
//   })
//
// 4) Vérification : 1 PRIMARY et 2 SECONDARY (captures/partie5/5.3_rs_status.png)
//   rs.status().members.map(m => m.name + " : " + m.stateStr)
//
// 5) Chargement de la base : generer_velocite.js puis nettoyage.js (Sara), exécutés via
//    la connexion au replica set mongodb://localhost:27021,localhost:27022,localhost:27023/?replicaSet=velociteRS
//    -> 120 stations, 5000 usagers, 199708 trajets, 3000 avis
//
// 6) Test de panne :
//   boucle de 120 insertions (une par seconde, champ test_53: true)
//   arrêt du primary 27021 (Ctrl+C) pendant la boucle
//   -> nouveau primary élu, les insertions reprennent (db.hello().primary)
//   relance de 27021 -> il revient en SECONDARY (rs.status)
//   lecture directe sur 27021 (readPreference=secondaryPreferred) : 120 trajets de test -> rattrapage OK
//   nettoyage : db.trajets.deleteMany({ test_53: true }) -> 120 supprimés, 199708 trajets
// Remarque : pendant la panne, rs.status() renvoyait « Invalid UTF-8 string in BSON document »
// (message d'erreur Windows en français sur le membre arrêté) ; nous avons utilisé db.hello().
//
// ===== 5.4 Passage à l'échelle =====
// Clé choisie pour trajets : { ville: 1, usager_id: 1 } (ajout d'un champ ville).
//
// Comparaison selon les critères du cours :
//   depart.date        : cardinalité élevée, mais croissante -> point chaud. MAUVAISE CLÉ
//   _id (ObjectId)     : croissant aussi, jamais utilisé dans les requêtes. Mauvaise
//   ville seule        : 50 valeurs, une grande ville impossible à découper. Insuffisante
//   usager_id haché    : écritures bien réparties, mais requêtes par ville diffusées. Possible
//   { ville, usager_id }: ciblée par ville, cardinalité élevée, pas de point chaud. CHOIX
//
// Justification : la ville en premier cible les requêtes les plus fréquentes (statistiques
// d'une ville ou d'une station) ; usager_id en second apporte la cardinalité pour découper
// les grandes villes en plusieurs chunks sans point chaud.
// Limite : une requête sans ville (CA mensuel du réseau entier) interroge tous les shards,
// mais c'est un rapport ponctuel, acceptable d'après le cours.
