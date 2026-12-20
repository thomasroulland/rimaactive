# Aperçu de la séance à chaque fois (Marie, 20 décembre 2026)

## Intention
Marie trouve superbe le volet « aperçu » (blocs, exercices, séries × reps) qui ne s'ouvrait qu'avant le début du programme.
Elle veut que la personne voie cet aperçu à chaque fois, avant de faire sa séance.

## Ce qui change
- Une séance **à faire** (pas commencée, pas faite) touchée dans « Ma semaine » (tableau de bord) ou « Mon programme »
  ouvre le volet d'aperçu, au lieu d'ouvrir la séance directement.
- Programme commencé : en bas, « Commencer la séance » (bouton jaune, ouvre la séance comme avant) et « Fermer ».
- Programme pas commencé : rien ne change (« Vous pourrez la commencer lundi 21 déc. » et « Fermer »).
- Séance **en cours** (« À reprendre ») ou **faite** : pas d'aperçu, elle s'ouvre directement, comme aujourd'hui.
- Correction : une durée « 00:45 » ou « 30'' » s'écrit « 45 s » / « 30 s » dans l'aperçu (plus de « 00:45 s »).

## Approches
1. **Retenue** : réutiliser le volet existant (`ApercuSeance`), lui ajouter le bouton « Commencer la séance » ; les deux listes
   l'ouvrent pour toute séance à faire. Un seul composant, même rendu partout.
2. Un écran d'accueil dans la page de séance elle-même : écarté, un écran de plus et un retour arrière moins clair.
3. Aperçu déplié dans la liste : écarté, la liste de la semaine deviendrait très longue au téléphone.

## Hors champ
Les tailles de texte de tout l'outil (chantier suivant, l'aperçu en profitera).
