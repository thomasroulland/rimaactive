# Charges max (1RM) automatiques — étape 4a

Date : 1er décembre 2026. Version simplifiée validée par Marie (« Oui ») après « c'est compliqué ».

## Pourquoi
Les charges max servent à Marie pour programmer en % du 1RM ; elle veut gagner du temps. Les coachés n'en ont pas besoin.

## Ce qui est fait
- **Calcul automatique** du 1RM de chaque exercice (fiche de la banque) à partir des séances faites : chaque série faite
  de 1 à 5 répétitions donne un 1RM estimé = charge ÷ (1 : 100 %, 2 : 95 %, 3 : 93 %, 4 : 90 %, 5 : 87 %) ; on garde le plus
  haut ; **arrondi à 2,5 kg** (les disques vont de 2,5 en 2,5).
- **Fiche du coaché** : carte « Objectif et 1RM », une ligne par exercice « Back squat · 77,5 kg ». Marie peut corriger
  une valeur à la main ; sa valeur compte jusqu'à ce qu'une séance plus récente donne mieux.
- **Éditeur de séance** : dans la case Charge, Marie tape « 75 % » → la charge se remplit (75 % du 1RM, arrondie à
  2,5 kg) ; le 1RM est rappelé sous le nom de l'exercice. Sans 1RM : la charge reste vide, un message le dit.
- Rien de nouveau pour le coaché.

## Données
`utilisateurs/{uid}.chargesMax = { [exoId]: { valeur, date } }` (corrections de Marie ; règle existante : le coach
modifie le profil). L'ancien `rm` (4 exercices par nom) est repris comme correction ancienne.

## Approches
A (saisie seule) écartée ; B (propositions à valider) jugée compliquée ; **automatique sans validation** retenue.
