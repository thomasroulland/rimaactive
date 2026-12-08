# Choisir le jour d'une séance notée après coup (8 décembre 2026)

**Pourquoi** : Julie note ses séances après les avoir faites ; la séance était datée du jour de saisie
(calendrier, « Cette semaine », courbes faussés).

**Validé par Marie** (maquette téléphone) :
- « Fin de séance » : carte « J'ai fait cette séance » : Aujourd'hui (par défaut) · Un autre jour (calendrier) ; « Hier » retiré à la demande de Marie.
  Jamais dans le futur, jamais avant le début du programme ; pas de carte si le programme commence aujourd'hui.
- Correction d'une séance faite (« Modifier ») : carte « Jour de la séance » sous le bandeau.
- Espace coach : seulement le jour où la séance a été faite (Marie : pas de « notée le … »). Quand elle a été
  saisie un autre jour, l'heure d'enregistrement n'est plus affichée (elle serait trompeuse) : `noteeLe()` depuis `majLe`.

**Approches écartées** : demander le jour au début de la séance (inutile pour celles qui notent en direct) ;
laisser le coach corriger la date (Marie n'a pas à le faire).

**Technique** : `jourFait()` (seances.js) valide le jour ; `contenuFin` et `contenuCorrection` l'appliquent
(aussi pour « Noter en présentiel », via l'API) ; règles : `date` (AAAA-MM-JJ) modifiable sur une séance terminée.
