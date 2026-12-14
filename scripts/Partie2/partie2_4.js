const base = db.getSiblingDB("velocite");

// Credit de 5 euros
printjson(base.usagers.updateMany(
    {badges: "100_trajets"},
    {$inc: {porte_monnaie: 5}}
));

// Ajout du badge fidele
printjson(base.usagers.updateMany(
    {inscription: {$lt: ISODate("2023-01-01")}},
    {$addToSet: {badges: "fidèle"}}
));

// Creation de ST121
const nouvelleStation = {
    nom: "Confluence - Nouvelle station",
    quartier: "Confluence",
    capacite: 30,
    position: {
        type: "Point",
        coordinates: [4.8180, 45.7420]
    },
    services: ["borne_electrique", "abri"],
    mise_en_service: ISODate("2026-12-10")
};

for (let i = 1; i <= 2; i++) {
    print("Upsert - Execution", i);

    printjson(base.stations.updateOne(
        {_id: "ST121"},
        {$set: nouvelleStation},
        {upsert: true}
    ));
}
