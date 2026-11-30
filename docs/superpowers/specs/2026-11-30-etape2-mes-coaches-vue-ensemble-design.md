# Étape 2 de la refonte de l'espace coach : « Mes coachés » et la Vue d'ensemble

Date : 30 novembre 2026. D'après l'entretien avec Marie et les maquettes validées (versions allégées :
« Mes coachés » séparé en ligne / présentiel, Vue d'ensemble avec la semaine dans le calendrier).

## Pourquoi

Marie ouvre l'outil pour savoir où en est chaque coaché **cette semaine** et s'il faut bientôt renouveler son
programme. Aujourd'hui l'information est noyée (bandeau de 4 chiffres, « Aucun bilan noté », « Aucune alerte »,
avancement sur tout le programme) et la fiche oblige à défiler.

## Objectifs

**« Mes coachés »**
- Plus de bandeau noir de chiffres, plus de filtres « Tous / À regarder / Programme à faire / Invités / En pause ».
- Une recherche par nom, puis deux parties : **En ligne** et **Présentiel** (titre de partie + nombre).
- Chaque carte, toujours : nom + pastille En ligne / Présentiel ; programme + « Semaine N sur M » ; barre
  d'avancement ; « N séances sur M cette semaine » + cases ; au plus **une** alerte ; un **point jaune** à côté du nom
  quand une pesée, des mensurations ou des photos sont arrivées depuis la dernière visite de Marie sur sa fiche.
- Alertes, dans cet ordre, une seule affichée : dernière semaine du programme (« Dernière semaine : prévoyez le bloc
  suivant ») ; effort moyen de la semaine au-dessus du RPE visé ; aucune séance enregistrée cette semaine
  (seulement à partir du jeudi, pour ne pas alerter le lundi matin). Plus d'alerte « dernier bilan trop ancien ».
- Sans programme : « Pas encore de programme » et un lien « Créer son programme » (pas d'alerte rouge).
- Invité (pas encore connecté) ou en pause : petite mention sur la carte, dans sa partie.

**Fiche du coaché, onglet Vue d'ensemble** (tient sur un écran d'ordinateur, sans défiler)
- En-tête : nom, pastille En ligne / Présentiel **modifiable** (clic), programme et semaine.
- Calendrier du mois, avec la **semaine en cours encadrée** (« Cette semaine · 2 séances sur 3 », alerte de fin de
  bloc dans cet encadré) ; séances faites à leur date avec leur RPE ; séances restantes de la semaine en pointillé ;
  pesées, mensurations et photos en jaune ; clic sur une séance faite → son bilan (onglet Programme).
- À droite : Objectif (une ligne) et charges max actuelles ; Mesures (poids, taille : valeur + écart depuis le début ;
  photos : nombre de nouvelles) ; aperçu « Ma progression » (déjà existant, compacté).
- Retirés de la Vue d'ensemble : « Séances en cours » devient discret (lien), « Supprimer ce client » reste en bas.

## Hors périmètre (étapes suivantes)

Rappels au coaché, charges max 1RM/2RM/3RM avec historique, « Noter une séance » en présentiel, onglets Mesures et
photos / Statistiques / Bilan initial, suppression de l'onglet Notes privées, ligne « semaine passée »,
« Préparer le bloc suivant ».

## Anti-objectifs

- Aucune donnée existante modifiée ou perdue ; aucune règle Firestore à recopier dans la console.
- Pas de texte superflu (Marie ne veut pas être noyée d'informations).

## Approches

- **Choisie : réutiliser les calculs existants** (`suiviCoache`, `chiffresCoache`, `regularite`, `vus.js`) en les
  ajustant à « la semaine en cours », et refaire seulement l'affichage. Moins de risque, rien à migrer.
- Écartée : recalculer côté serveur des résumés par coaché — inutile à 25 coachés, et ajoute une API à maintenir.

## Décisions (de Claude, à corriger si besoin)

- **En ligne / Présentiel** : nouveau champ `formule: 'en-ligne' | 'presentiel'` sur `utilisateurs/{uid}`, écrit par
  le coach (la règle actuelle l'autorise déjà : le coach modifie le profil sauf le rôle). Tant qu'il n'est pas choisi,
  le coaché est rangé dans **En ligne** ; Marie le change d'un clic sur la pastille dans sa fiche.
- **Point jaune** : mesures et photos dont `creeLe` est plus récent que la dernière visite de la fiche (déjà mémorisée
  sur l'appareil par `vus.js`).
- **Semaine en cours** : celle du programme en cours d'après sa date de début (`semaineCourante`).

## Vérifications

Tests unitaires des calculs (alertes de la semaine, ordre, seuil du jeudi, point jaune, rangement en ligne /
présentiel) ; navigateur (émulateurs) sur ordinateur et téléphone ; images avant / après à Marie ; mise en ligne
seulement après son « publie ».
