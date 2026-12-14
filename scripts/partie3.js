// partie3.js – Projet VéloCité – Agrégation, géospatial et texte
db = db.getSiblingDB("velocite");


// 3.1 - Pipeline d'aggrégation
// a. nombre de trajets et durée moyenne, par type de vélo et par météo ;
print("\n// Question 3.1.a - Trajets par type de vélo et météo");
printjson(db.trajets.aggregate([{$group:{_id:{type_velo:"$velo.type",meteo:"$meteo"},nombre_trajets:{$sum:1},duree_moyenne:{$avg:"$duree_min"}}}]).toArray())

// b. les 5 stations de départ les plus fréquentées, avec leur nom et leur quartier ;
print("\n// Question 3.1.b - Top 5 des stations de départ");
printjson(db.trajets.aggregate([{$group:{_id:"$depart.station_id",nombre_depart:{$sum:1}}},{$sort:{nombre_depart:-1}},{$limit:5},{$lookup:{from:"stations",localField:"_id",foreignField:"_id",as:"station"}},{$unwind:"$station"},{$project:{_id:0,nom:"$station.nom",quartier:"$station.quartier",nombre_depart:1}}]).toArray())

// c. la répartition des trajets selon l'heure de départ : retrouvez-vous des heures de pointe ?
print("\n// Question 3.1.c - Heures de pointe");
printjson(db.trajets.aggregate([{$group:{_id:{$hour:{date:"$depart.date",timezone:"Europe/Paris"}},nombre_trajets:{$sum:1}}},{$sort:{nombre_trajets:-1}}]).toArray())

// d. le chiffre d'affaires de chaque mois de 2025 ;
print("\n// Question 3.1.d - Chiffre d'affaires mensuel");
printjson(db.trajets.aggregate([{$match:{"depart.date":{$gte:ISODate("2025-01-01"),$lt:ISODate("2026-01-01")}}},{$group:{_id:{$month:"$depart.date"},chiffre_affaires:{$sum:"$prix"}}},{$sort:{_id:1}}]).toArray())

// e. les 3 types d'incidents les plus fréquents ;
print("\n// Question 3.1.e - Top 3 des incidents");
printjson(db.trajets.aggregate([{$unwind:"$incidents"},{$group:{_id:"$incidents.type",nombre_incidents:{$sum:1}}},{$sort:{nombre_incidents:-1}},{$limit:3}]).toArray())

// creation d'un index usager : 
print("\n// Question 3.1.f - Statistiques par abonnement");
printjson(db.trajets.createIndex({usager_id:1}))
// f. pour chaque formule d'abonnement : nombre d'usagers, âge moyen et nombre moyen de trajets par usager. Attention à la performance : un $lookup des usagers vers les 200 000 trajets, sans index, peut durer de longues minutes. Réfléchissez au sens de la jointure (ou à un index) ;
printjson(db.usagers.aggregate([{$lookup:{from:"trajets",localField:"_id",foreignField:"usager_id",as:"trajets_usager"}},{$group:{_id:"$abonnement.formule",nombre_usagers:{$sum:1},age_moyen:{$avg:"$age"},nombre_moyen_trajets:{$avg:{$size:"$trajets_usager"}}}}]).toArray())

// g. la note moyenne des avis par quartier ;
print("\n// Question 3.1.g - Note moyenne par quartier");
printjson(db.avis.aggregate([{$lookup:{from:"stations",localField:"station_id",foreignField:"_id",as:"station"}},{$unwind:"$station"},{$group:{_id:"$station.quartier",note_moyenne:{$avg:"$note"}}},{$sort:{note_moyenne:-1}}]).toArray())

// h. les trajets dont la station d'arrivée n'existe pas dans stations ;
print("\n// Question 3.1.h - Stations d'arrivée inexistantes");
printjson(db.trajets.aggregate([{$lookup:{from:"stations",localField:"arrivee.station_id",foreignField:"_id",as:"station"}},{$match:{station:{$size:0}}}]).toArray())

// i. des statistiques par station (départs, arrivées, durée moyenne), enregistrées dans une collection stats_stations.
print("\n// Question 3.1.i - Statistiques par station");
db.trajets.aggregate([{$group:{_id:"$depart.station_id",departs:{$sum:1},duree_moyenne:{$avg:"$duree_min"}}},{$unionWith:{coll:"trajets",pipeline:[{$group:{_id:"$arrivee.station_id",arrivees:{$sum:1}}}]}},{$group:{_id:"$_id",departs:{$sum:"$departs"},arrivees:{$sum:"$arrivees"},duree_moyenne:{$max:"$duree_moyenne"}}},{$lookup:{from:"stations",localField:"_id",foreignField:"_id",as:"station"}},{$unwind:"$station"},{$project:{departs:1,arrivees:1,duree_moyenne:1}},{$out:"stats_stations"}]).toArray()
// exemple de statistiques 
printjson(db.stats_stations.find().sort({departs:-1}).limit(5).toArray())


// 3.2 - Géospatial
print("\n// Question 3.2.a - Vérification géographique");
printjson(db.stations.createIndex({position: "2dsphere"}));

// a - vérification des stations à Lyon 
printjson(db.stations.updateOne({_id:"ST117"},{$set:{"position.coordinates":[4.80264,45.77405]}}));
// correction
printjson(db.stations.updateOne({_id:"ST117"},{$set:{"position.coordinates":[4.80264,45.77405]}}));

// b - 5 stations les plus proches de Bellecour
print("\n// Question 3.2.b - Stations proches de Bellecour");
printjson(db.stations.aggregate([{$geoNear:{near:{type:"Point",coordinates:[4.8320,45.7578]},distanceField:"distance",spherical:true}},{$limit:5},{$project:{_id:0,nom:1,distance:1}}]).toArray())

// c - nombre de stations à moins de 1 km de Part-Dieu
print("\n// Question 3.2.c - Stations proches de Part-Dieu");
printjson(db.stations.aggregate([{$geoNear:{near:{type:"Point",coordinates:[4.8590,45.7605]},distanceField:"distance",maxDistance:1000,spherical:true}},{$match:{distance:{$lt:1000}}},{$count:"nombre_stations"}]).toArray())


// 3.3 Texte
// Création de l'index
print("\n// Question 3.3.a - Avis parlant de batterie");
printjson(db.avis.createIndex({commentaire:"text"},{default_language:"french"}))

// Rechercher les avis qui parlent de batterie
printjson(db.avis.find({$text:{$search:"batterie"}}).toArray())

// Rechercher les avis qui parlent de station mais pas d'application
print("\n// Question 3.3.b - Station sans application");
printjson(db.avis.find({$text:{$search:"station -application"}}).toArray())