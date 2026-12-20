# EMOM « Toutes les » — design court (validé par Marie le 20 décembre 2026)

## Pourquoi
Séance « C2 · Endurance » : 3 blocs de 10 min ; toutes les 2 min, la coachée enchaîne tous les exercices du bloc
(200 m d'ergo + 10 répétitions), puis repos jusqu'au départ suivant (5 tours) ; 2 min de pause entre les blocs.
L'EMOM actuel fait 1 exercice par minute, chacun son tour : impossible à écrire.

## Ce qui est voulu (Marie)
- Pendant le bloc, la coachée suit seulement le chrono, sans rien noter (15 tours, personne stressée).
- À la fin de chaque bloc, une seule réponse : le tour où elle n'a pas fini avant le top, ou « tous finis ».
  C'est sa référence pour le prochain WOD de ce type.
- Non-objectif : noter un temps à chaque tour.

## Approches
1. **Réglage « Toutes les » dans l'EMOM** (choisi) : même format, case vide = EMOM d'aujourd'hui.
2. Nouveau format dans la liste : écarté, la liste s'allonge pour presque la même chose.
3. Fractionné ou Tours chronométrés : écartés, ils donnent un temps à chaque exercice ou font noter chaque tour.

## Ce qui change
- **Éditeur** (tous les types où l'EMOM existe) : case « Toutes les » (indice 00:00) entre Durée et Repos après le bloc.
  Tours = Durée ÷ Toutes les (arrondi en dessous). Champ `bloc.toutesLes`.
- **Résumé** : « EMOM 10 min · toutes les 2 min ».
- **Chrono du coaché** : une étape par tour, de la durée « Toutes les » ; « Tour 2 sur 5 » ; tous les exercices restent à
  faire (aucun surligné) ; libellé « Avant le top » ; bip à chaque départ, comme aujourd'hui.
- **Fin du bloc** : « À quel tour n'avez-vous pas fini avant le top ? » avec des boutons Tous finis · Tour 1 … Tour N.
  Obligatoire (comme les tours complets de l'AMRAP). Enregistré dans `blocs[id].resultat` : `'tous'` ou le numéro.
- **Coach** (séance faite, écarts) : « Tous les tours finis » (comme prévu) ou « Pas fini au tour 4 » (en dessous).
- **Mes circuits** : « Tous finis » ou « Pas fini au tour 4 », et le progrès d'une fois à l'autre
  (« 1 tour de plus », « tous finis cette fois »).
- Version ordinateur du coaché (`BlocResultat`) : la même question, en liste.

## Laissé au constructeur
Textes d'aide exacts, styles des boutons (ceux de l'échelle RPE / pastilles existantes, charte inchangée).
