# Une seule échelle de tailles de texte dans tout l'outil (Marie, 20 décembre 2026)

## Intention
Marie veut que tout soit cohérent : chaque sorte de texte a la même taille partout dans l'espace coach et l'espace coaché,
sur ordinateur et au téléphone. L'outil utilisait une vingtaine de tailles (10 à 60 px). L'ergonomie passe avant la charte.

## Échelle validée par Marie
| Rôle | Ordinateur | Téléphone (≤ 720 px) | Variable |
| --- | --- | --- | --- |
| Titre de page | 32 | 24 | `--t-page` |
| Titre de carte ou de rubrique | 22 | 18 | `--t-carte` |
| Texte, saisies, menus, noms d'exercice | 16 | 16 | `--t-texte` |
| Boutons | 15 | 15 | `--t-bouton` |
| Petites infos | 14 | 14 | `--t-petit` |
| Étiquettes (cases, colonnes, A1, surtitres) | 12 | 12 | `--t-etiquette` |
| Grands chiffres | 32 | 32 | `--t-chiffre` |
| Chrono | 56 | 56 | `--t-chrono` |
Graisses inchangées. Dans les petites cases du téléphone, étiquettes sans capitales (« Séries »).

## Approches
1. **Retenue** : les tailles vivent dans un seul fichier (`src/espace/tailles.css`, variables ci-dessus) ; chaque taille écrite
   dans `espace.css` et `coache.css` est remplacée par la variable de son rôle (script de conversion, puis retouches à la main).
   Un seul endroit pour tout grossir ou réduire plus tard.
2. Remplacer les nombres par d'autres nombres : plus rapide, mais la cohérence se perdrait à la prochaine retouche.
3. Ne corriger que les tailles hors échelle : moins de risques, mais 12,5 et 26 (les plus fréquentes) resteraient.

## Règles de conversion
≤ 12 px et toute étiquette en capitales → étiquette ; 12,5 à 14 → petit ; 15 → bouton ; 16 à 18 → texte ; 20 à 22 → carte ;
26 → carte, ou grand chiffre pour un nombre ; 30 à 44 → grand chiffre, ou titre de page pour un titre ; 45 et plus → chrono.
Titres du site utilisés dans l'outil (`titre--section`, `titre--tuile`) : titre de page (h1) ou de carte (fenêtres).

## Hors champ
Le site vitrine (accueil, formules, contact) ne change pas.

## Vérification
Avant / après sur l'éditeur de séance, la fiche coaché, la séance du coaché, le bilan (ordinateur et téléphone), puis tour des
autres écrans : rien de coupé, rien qui déborde. Rien en ligne sans le « Publie » de Marie.
