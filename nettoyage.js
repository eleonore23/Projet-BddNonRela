// nettoyage.js – Projet VéloCité – Partie 2.3
// Responsable : Sara
// Lancement : mongosh --file nettoyage.js   (après generer_velocite.js)
// Rejouable : chaque correction doit pouvoir être relancée sans casser la base.

db = db.getSiblingDB("velocite");

// Modèle à recopier pour chaque défaut trouvé en 2.2 :
//
// --- Défaut n : <description> ---
// Choix : corriger / supprimer / conserver, parce que <justification>
// print("Défaut n, avant :", db.<collection>.countDocuments({ <filtre> }));
// db.<collection>.updateMany({ <filtre> }, { <mise à jour> });
// print("Défaut n, après :", db.<collection>.countDocuments({ <filtre> }));

print("Nettoyage terminé.");
