const base = db.getSiblingDB("velocite_brute");

print("Capacites (type string) :", base.stations.countDocuments({capacite: {$type: "string"}}));
print("Ages (type string) :", base.usagers.countDocuments({age: {$type: "string"}}));
print("Ages manquants :", base.usagers.countDocuments({age: {$exists: false}}));
printjson(base.usagers.distinct("ville"));
print("Villes non uniformisees :", base.usagers.countDocuments({
    ville: {$regex: /^\s*lyon\s*$/i, $ne: "Lyon"}}));
print("Durees negatives :", base.trajets.countDocuments({duree_min: {$lt: 0}}));
print("Distances nulles ou negatives :", base.trajets.countDocuments({distance_km: {$lte: 0}}));
print("Emails dupliques :");

printjson(base.usagers.aggregate([
    {$group: {_id: "$email", n: {$sum: 1}}},
    {$match: {n: {$gt: 1}}},
    {$group: {
        _id: null,
        emails_dupliques: {$sum: 1},
        documents_concernes: {$sum: "$n"},
        doublons_excedentaires: {$sum: {$subtract: ["$n", 1]}}
    }}
]).toArray());

print("Stations d'arrivee inexistantes :");
printjson(base.trajets.aggregate([
    {$lookup: {
        from: "stations",
        localField: "arrivee.station_id",
        foreignField: "_id",
        as: "station"
    }},
    {$match: {station: {$size: 0}}},
    {$count: "nombre"}
]).toArray());

// Coordonnees hors de la zone lyonnaise
const filtreGeo = {
    $or: [
        {"position.coordinates.0": {$lt: 4.7}},
        {"position.coordinates.0": {$gt: 5.0}},
        {"position.coordinates.1": {$lt: 45.6}},
        {"position.coordinates.1": {$gt: 45.9}}
]};

print("Coordonnees incorrectes :", base.stations.countDocuments(filtreGeo));
printjson(base.stations.find(filtreGeo, {nom: 1, position: 1}).toArray());

// Comparaison entre la duree enregistree et la duree calculee
const filtreDuree = {
    $expr: {
        $ne: [
            "$duree_min",
            {$divide: [
                {$subtract: ["$arrivee.date", "$depart.date"]},
                60000
            ]}
        ]
    }
};

print("Durees incompatibles avec les dates :", base.trajets.countDocuments(filtreDuree));
print("Durees negatives et incompatibles :", base.trajets.countDocuments({duree_min: {$lt: 0}, ...filtreDuree}));

// Verifications supplementaires
print("Notes invalides :", base.avis.countDocuments({$or: [{note: {$lt: 1}}, {note: {$gt: 5}}]}));
print("Prix negatifs :", base.trajets.countDocuments({prix: {$lt: 0}}));
print("Capacites non positives :", base.stations.countDocuments({capacite: {$lte: 0}}));
print("Ages negatifs :", base.usagers.countDocuments({age: {$lt: 0}}));
print("Emails invalides :", base.usagers.countDocuments({email: {$not: /^[^\s@]+@[^\s@]+\.[^\s@]+$/}}));
print("Arrivees avant le depart :", base.trajets.countDocuments({$expr: {$lt: ["$arrivee.date", "$depart.date"]}}));