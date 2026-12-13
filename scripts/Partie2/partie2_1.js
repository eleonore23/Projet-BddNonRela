// ==========================================
// 2.1 - Requetes de recherche sur base brute
// ==========================================

const brute = db.getSiblingDB("velocite_brute");

// a. Stations de Confluence
print("\n2.1.a - Stations de Confluence");

printjson(brute.stations.find(
    {quartier: "Confluence"},
    {_id: 0, nom: 1, capacite: 1}
).sort({capacite: -1}).toArray());


// b. Usagers de moins de 25 ans, formule annuelle
print("\n2.1.b - Jeunes abonnes annuels");

printjson(brute.usagers.find(
    {age: {$lt: 25}, "abonnement.formule": "annuel"},
    {_id: 1, nom: 1, prenom: 1, age: 1, "abonnement.formule": 1}
).limit(5).toArray());


// c. Trajets electriques de plus de 30 min sous la pluie
print("\n2.1.c - Trajets electriques sous la pluie");

printjson(brute.trajets.find(
    {
        "velo.type": "electrique",
        duree_min: {$gt: 30},
        meteo: "pluie"
    },
    {_id: 0, "velo.type": 1, duree_min: 1, meteo: 1}
).limit(5).toArray());


// d. Usagers avec les deux badges
print("\n2.1.d - Badges");

printjson(brute.usagers.find(
    {badges: {$all: ["écolo", "lève-tôt"]}},
    {_id: 1, nom: 1, prenom: 1, badges: 1}
).limit(5).toArray());


// e. Stations avec borne electrique sans abri
print("\n2.1.e - Borne electrique sans abri");

printjson(brute.stations.find(
    {services: "borne_electrique", $nor: [{services: "abri"}]},
    {_id: 0, nom: 1, services: 1}
).toArray());


// f. Trajets avec incident de freins
print("\n2.1.f - Incidents de freins");

printjson(brute.trajets.find(
    {"incidents.type": "freins"},
    {_id: 1, "velo.id": 1, incidents: 1}
).limit(5).toArray());


// g. Les 10 plus longs trajets de janvier
print("\n2.1.g - Plus longs trajets de janvier");

printjson(brute.trajets.find(
    {
        "depart.date": {
            $gte: ISODate("2025-01-01T00:00:00Z"),
            $lt: ISODate("2025-02-01T00:00:00Z")
        }
    },
    {_id: 1, "depart.date": 1, distance_km: 1}
).sort({distance_km: -1, _id: 1}).limit(10).toArray());


// h. Troisieme page des avis a une etoile
print("\n2.1.h - Troisieme page des avis");

printjson(brute.avis.find(
    {note: 1},
    {_id: 1, note: 1, commentaire: 1, date: 1}
).sort({date: -1, _id: 1}).skip(40).limit(20).toArray());
