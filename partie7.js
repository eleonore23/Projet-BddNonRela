// partie7.js – Projet VéloCité – Recherche personnelle
// Chacun reste dans son bloc pour éviter les conflits Git.
// R2 et R4 demandent le replica set de la partie 5.
// Pour chaque question : explication avec nos mots, application, sources (au moins une).

db = db.getSiblingDB("velocite");

// =====================================================================
// R1 Validation de schéma – Sara
// Sources :
// =====================================================================
print("=== R1 ===");
// TODO


// =====================================================================
// R2 Transactions multi-documents – Eleonore
// Source : https://www.mongodb.com/docs/manual/core/transactions/
// À exécuter sur le replica set velociteRS (partie 5.3), connecté au primary.
// =====================================================================
print("=== R2 ===");
db = db.getSiblingDB("velocite");

function transfert(de, vers, montant) {
  const session = db.getMongo().startSession();
  const usagers = session.getDatabase("velocite").usagers;
  session.startTransaction();
  try {
    usagers.updateOne({ _id: vers }, { $inc: { porte_monnaie: montant } });
    const donneur = usagers.findOne({ _id: de });
    if (donneur.porte_monnaie < montant) {
      throw new Error("solde insuffisant (" + donneur.porte_monnaie + " €)");
    }
    usagers.updateOne({ _id: de }, { $inc: { porte_monnaie: -montant } });
    session.commitTransaction();
    print("Transfert validé : " + montant + " € de " + de + " vers " + vers);
  } catch (e) {
    session.abortTransaction();
    print("Transaction annulée : " + e.message);
  } finally {
    session.endSession();
  }
}

// Cas 1 : transfert validé (U00001 : 16,55 € -> 6,55 € ; U00002 : 40,83 € -> 50,83 €)
transfert("U00001", "U00002", 10);
// Cas 2 : transfert annulé, solde insuffisant (U00015 : 5,17 €), soldes inchangés
transfert("U00015", "U00002", 10);

// =====================================================================
// R3 Fonctions de fenêtre – Philippe
// Sources :
// =====================================================================
print("=== R3 ===");
// TODO

// =====================================================================
// R4 (a) Change streams – Eleonore
// Source : https://www.mongodb.com/docs/manual/changeStreams/
// À exécuter sur le replica set velociteRS (partie 5.3).
// =====================================================================
print("=== R4 ===");
db = db.getSiblingDB("velocite");

// Écoute des nouveaux trajets qui signalent au moins un incident
const cs = db.trajets.watch([
  { $match: { operationType: "insert", "fullDocument.incidents.0": { $exists: true } } }
]);

// Deux trajets de test : un avec incident, un sans
db.trajets.insertOne({ usager_id: "U00001", velo: { id: "V0001", type: "electrique" },
  duree_min: 12, meteo: "soleil", incidents: [ { type: "freins", signale_a: new Date() } ], test_r4: true });
db.trajets.insertOne({ usager_id: "U00002", velo: { id: "V0002", type: "mecanique" },
  duree_min: 8, meteo: "pluie", test_r4: true });

printjson(cs.tryNext());   // attendu : l'insertion du trajet avec incident (freins)
printjson(cs.tryNext());   // attendu : null, le trajet sans incident est filtré

cs.close();
db.trajets.deleteMany({ test_r4: true });   // nettoyage : deletedCount 2
