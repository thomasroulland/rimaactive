# Choisir le jour d'une séance notée après coup (8 décembre 2026)

**Pourquoi** : Julie note ses séances après les avoir faites ; la séance était datée du jour de saisie
(calendrier, « Cette semaine », courbes faussés).

**Validé par Marie** (maquette téléphone) :
- « Fin de séance » : carte « J'ai fait cette séance » : Aujourd'hui (par défaut) · Hier · Un autre jour (calendrier).
  Jamais dans le futur, jamais avant le début du programme ; pas de carte si le programme commence aujourd'hui.
- Correction d'une séance faite (« Modifier ») : carte « Jour de la séance » sous le bandeau.
- Espace coach : « notée le mardi 8 déc. » quand le jour d'enregistrement diffère du jour de la séance
  (fiche, calendrier, séance faite). Calculé depuis `majLe` : aucun nouveau champ.

**Approches écartées** : demander le jour au début de la séance (inutile pour celles qui notent en direct) ;
laisser le coach corriger la date (Marie n'a pas à le faire).

**Technique** : `jourFait()` (seances.js) valide le jour ; `contenuFin` et `contenuCorrection` l'appliquent
(aussi pour « Noter en présentiel », via l'API) ; règles : `date` (AAAA-MM-JJ) modifiable sur une séance terminée.
