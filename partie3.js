// partie3.js – Projet VéloCité – Agrégation, géospatial et texte
// Responsable : Philippe
// Lancement : mongosh --file partie3.js   (sur la base nettoyée)
// Rappel : les dates sont en UTC, $hour renvoie l'heure UTC sauf si on précise timezone.

db = db.getSiblingDB("velocite");

// ===== 3.1 Pipelines d'agrégation =====
print("=== 3.1 a – trajets et durée moyenne par type de vélo et météo ===");
// TODO

print("=== 3.1 b – 5 stations de départ les plus fréquentées (nom, quartier) ===");
// TODO

print("=== 3.1 c – répartition par heure de départ ===");
// TODO

print("=== 3.1 d – chiffre d'affaires par mois de 2025 ===");
// TODO

print("=== 3.1 e – 3 types d'incidents les plus fréquents ===");
// TODO

print("=== 3.1 f – par formule : usagers, âge moyen, trajets par usager ===");
// Attention : $lookup lent sans index, voir le sens de la jointure avec Mihary.
// TODO

print("=== 3.1 g – note moyenne des avis par quartier ===");
// TODO

print("=== 3.1 h – trajets dont la station d'arrivée n'existe pas ===");
// TODO

print("=== 3.1 i – statistiques par station -> collection stats_stations ===");
// TODO

// ===== 3.2 Géospatial =====
print("=== 3.2 – index sur stations.position ===");
// TODO

print("=== 3.2 a – toutes les stations sont-elles à Lyon ? ===");
// TODO (correction à reporter dans nettoyage.js)

print("=== 3.2 b – 5 stations les plus proches de Bellecour (4.8320, 45.7578) ===");
// TODO

print("=== 3.2 c – stations à moins d'1 km de Part-Dieu (4.8590, 45.7605) ===");
// TODO

// ===== 3.3 Texte =====
print("=== 3.3 – index texte français sur avis.commentaire ===");
// TODO

print("=== 3.3 – avis qui parlent de batterie ===");
// TODO

print("=== 3.3 – avis qui parlent de station mais pas d'application ===");
// TODO
