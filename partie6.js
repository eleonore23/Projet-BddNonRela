// partie6.js – Projet VéloCité – Préparation pour l'apprentissage automatique
// Responsable : Mihary
// Lancement : mongosh --file partie6.js   (sur la base nettoyée)

db = db.getSiblingDB("velocite");

// ===== 6.1 Collection ml_trajets =====
// Une ligne par trajet nettoyé : heure, jour de la semaine, mois, type de vélo, météo,
// distance, formule et âge de l'usager, quartier de départ, et duree_min (à prédire).
print("=== 6.1 – construction de ml_trajets ===");
db.trajets.aggregate([
  // 1. On récupère les informations de l'utilisateur
  {
    $lookup: {
      from: "usagers",
      localField: "usager_id",
      foreignField: "_id",
      as: "usager"
    }
  },
  { $unwind: "$usager" },

  // 2. On récupère la station de départ
  {
    $lookup: {
      from: "stations",
      localField: "depart.station_id",
      foreignField: "_id",
      as: "station"
    }
  },
  { $unwind: "$station" },

  //3. On construit les variables pour le Machine Learning
  {
    $project: {
      _id: 0,
      heure: {
        $hour: {
          date: "$depart.date",
          timezone: "Europe/Paris"
        }
      },

      jour_semaine: {
        $dayOfWeek: {
          date: "$depart.date",
          timezone: "Europe/Paris"
        }
      },

      mois: {
        $month: {
          date: "$depart.date",
          timezone: "Europe/Paris"
        }
      },

      type_velo: "$velo.type",
      meteo: 1,
      distance_km: 1,
      formule: "$usager.abonnement.formule",
      age: { $ifNull: ["$usager.age", null] },
      quartier_depart: "$station.quartier",

      // Variable à prédire
      duree_min: 1
    }
  },

  // 4. On crée la collection finale
  {
    $out: "ml_trajets"
  }
]);

// Export CSV, dans un terminal :
//   mongoexport --db=velocite --collection=ml_trajets --type=csv --fields=heure,jour_semaine,mois,type_velo,meteo,distance_km,formule,age,quartier_depart,duree_min --out=ml_trajets.csv

// 6.2 : voir ml_velocite.ipynb
