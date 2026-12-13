const base = db.getSiblingDB("velocite");

// capcité sous format string ==> conversion 
const capaciteString = {capacite: {$type: "string"}};
print("\n1. Capacites en String");
print("Avant :", base.stations.countDocuments(capaciteString));

base.stations.updateMany(
    capaciteString,
    [{$set: {capacite: {$toInt: "$capacite"}}}]
);
print("Apres :", base.stations.countDocuments(capaciteString));


// age sous format string ==> conversion 
const ageString = {age: {$type: "string"}};
print("\n2. Ages en String");
print("Avant :", base.usagers.countDocuments(ageString));

base.usagers.updateMany(
    ageString,
    [{$set: {age: {$toInt: "$age"}}}]
);
print("Apres :", base.usagers.countDocuments(ageString));


// age manquant => on conserve pour ne pas modifier et avori un biais
const ageManquant = {age: {$exists: false}};

print("\n3. Ages manquants");
print("Avant :", base.usagers.countDocuments(ageManquant));
print("Decision : conservation des documents");
print("Apres :", base.usagers.countDocuments(ageManquant));


// ville non uniformisées ==> normalisation de l'ecriture 
const villeIncorrecte = {
    ville: {$regex: /^\s*lyon\s*$/i, $ne: "Lyon"}
};

print("\n4. Villes non uniformisees");
print("Avant :", base.usagers.countDocuments(villeIncorrecte));
base.usagers.updateMany(
    villeIncorrecte,
    {$set: {ville: "Lyon"}}
);
print("Apres :", base.usagers.countDocuments(villeIncorrecte));

// durée négatives ==> on recalcule la durée
const dureeNegative = {duree_min: {$lt: 0}};

print("\n5. Durees negatives");
print("Avant :", base.trajets.countDocuments(dureeNegative));

base.trajets.updateMany(
    dureeNegative,
    [{$set: {
        duree_min: {$toInt: {
            $divide: [
                {$subtract: ["$arrivee.date", "$depart.date"]},
                60000
            ]
        }}
    }}]
);

print("Apres :", base.trajets.countDocuments(dureeNegative));


// distance negative ou null ==> on supprime les trajets, on ne vas pas introduire un biais 
const distanceIncorrecte = {distance_km: {$lte: 0}};

print("\n6. Distances nulles ou negatives");
print("Avant :", base.trajets.countDocuments(distanceIncorrecte));
base.trajets.deleteMany(distanceIncorrecte);
print("Apres :", base.trajets.countDocuments(distanceIncorrecte));

// email dupliqués ==> le premier usager conserve son email.
// Les autres recoivent une adresse technique fictive.

function emailsDupliques() {
    return base.usagers.aggregate([
        {$sort: {_id: 1}},
        {$group: {
            _id: "$email",
            ids: {$push: "$_id"},
            n: {$sum: 1}
        }},
        {$match: {n: {$gt: 1}}}
    ]).toArray();
}

print("\n7. Emails dupliques");
const doublons = emailsDupliques();
print("Avant :", doublons.reduce((total, d) => total + d.n, 0));
for (const groupe of doublons) {
    const ids = groupe.ids.slice(1);
    base.usagers.updateMany(
        {_id: {$in: ids}},
        [{$set: {
            email: {$concat: ["$_id", "@email-invalide.invalid"]}
        }}]
    );
}

print("Apres :", emailsDupliques()
    .reduce((total, d) => total + d.n, 0));

// Des stations d'arrivée inexistantes (supprimer les trajets dont on ne trouve pas le lieu 
const stationsExistantes = base.stations.distinct("_id");
const stationInexistante = {
    "arrivee.station_id": {$nin: stationsExistantes}
};

print("\n8. Stations d'arrivee inexistantes");
print("Avant :", base.trajets.countDocuments(stationInexistante));
base.trajets.deleteMany(stationInexistante);
print("Apres :", base.trajets.countDocuments(stationInexistante));

// coordonnée (inverse long et lat )
const coordonneesInversees = {
    _id: "ST117",
    "position.coordinates.0": 45.77405,
    "position.coordinates.1": 4.80264
};

print("\n9. Coordonnees inversees");
print("Avant :", base.stations.countDocuments(coordonneesInversees));

base.stations.updateMany(
    coordonneesInversees,
    {$set: {
        "position.coordinates": [4.80264, 45.77405]
    }}
);
print("Apres :", base.stations.countDocuments(coordonneesInversees));


print("\n BILAN DU NETTOYAGE");
print("Stations :", base.stations.countDocuments({}));
print("Usagers :", base.usagers.countDocuments({}));
print("Trajets :", base.trajets.countDocuments({}));
print("Avis :", base.avis.countDocuments({}));

print("\nNettoyage termine.");
