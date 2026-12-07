# Fiche d'un coaché, Vue d'ensemble : tout sur un écran (7 décembre 2026)

Maquette validée par Marie le 7 décembre 2026 (`maq-fiche.png`, `maq-fiche-reglages.png`).

## Pourquoi

La Vue d'ensemble empile sept encadrés et demande de descendre. Marie veut voir d'un coup d'œil ce qui compte : les séances (semaine passée / cette semaine bien distinguées), le calendrier à pastilles et les mesures. La longue colonne de droite (Objectif et 1RM, Rappels, « Ce que voit … ») ne lui plaît pas.

## Objectifs

- Sur un écran d'ordinateur (1440 × 900), tout tient sans descendre.
- Ligne 1 : « Semaine passée » (fond gris, discret, coches vertes) et « Cette semaine » (blanc, trait vermillon en haut) côte à côte, avec « x séances sur y » dans le titre de chaque semaine.
- Ligne 2 : calendrier à pastilles (environ 2/3) et Mesures (environ 1/3) avec un lien « Voir toutes les mesures » vers l'onglet Mesures et photos.
- Bouton « ⚙ Réglages » en haut de la fiche, à côté du nom : une fenêtre avec les Rappels et « Ce que voit … dans Ma progression ».
- Objectif et 1RM : déplacés dans l'onglet Statistiques.

## Hors sujet

- Les courses libres des coachés (projet suivant, à part). La pastille « Course libre » de la légende n'apparaîtra qu'avec ce projet.
- La page « Mes coachés » (liste) et les autres onglets.

## À ne pas faire

- Ne rien perdre : « Séances en cours » (remise à zéro) reste sur la Vue d'ensemble quand il y en a ; « Supprimer ce client et ses données » passe en bas de la fenêtre Réglages.
- Pas de nouveau texte inutile, la charte Rimaactive prime.

## Approches

1. **Réorganiser les morceaux existants (retenue).** On garde les composants actuels (`SemaineCartes`, `Calendrier3Semaines`, `CarteMesures`, `CarteRappels`, `ChoixChiffres`, `ProfilSportif`) et on change leur place et leur mise en page. Rapide, sans risque pour les données.
2. Un sixième onglet « Réglages » au lieu d'une fenêtre : écarté, Marie a choisi le bouton et la fenêtre.
3. Tout réécrire : écarté, aucun besoin, les morceaux fonctionnent.

## Décidé avec Marie

La maquette ci-dessus, telle quelle (hors pastille « Course libre »).

## Laissé au constructeur

- Tablette et téléphone : les deux lignes passent l'une sous l'autre, dans le même ordre.
- La fenêtre Réglages reprend la fenêtre déjà utilisée dans l'espace coach.
