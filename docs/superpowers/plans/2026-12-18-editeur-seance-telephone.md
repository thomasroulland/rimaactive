# Éditeur de séance sur téléphone — plan

> Exécution : par Claude dans la session (Marie a dit « Oui lance »). Cases à cocher pour le suivi.

**Objectif :** rendre l'éditeur de séance coach utilisable au téléphone (≤ 720 px) sans rien changer au-dessus.
**Architecture :** surtout du CSS en fin de `src/espace/espace.css` sous `@media (max-width: 720px)` ; dans le JSX,
des étiquettes de cases (cachées sur ordinateur), un bouton et une fenêtre « Ajouter un exercice », un pli des infos.
**Outils :** React 19, Vite, vitest + Testing Library, Playwright pour les images.
**Conception :** `docs/superpowers/specs/2026-12-18-editeur-seance-telephone-design.md`

## Contraintes
- Charte Rimaactive ; pictos Phosphor Light ; cibles ≥ 44 px ; vouvoiement.
- Au-dessus de 720 px : rendu identique (vérifié par capture avant / après à 1440 px).

## À surveiller
1. Ajouter dans « Nouveau » puis encore un : le 2ᵉ doit aller dans le bloc créé, pas en créer un autre.
2. Séance faite (verrou) : pas de bouton d'ajout, cases en lecture seule.
3. Circuits et échauffement : seulement les cases du format (pas de case vide en trop).
4. Séance de course : ni bouton d'ajout ni banque.
5. Le clavier du téléphone ne doit pas masquer la recherche dans la fenêtre.

### Tâche 1 — Cases étiquetées (EditeurSeance.jsx `LigneExo`)
- [ ] Chaque case est enveloppée dans `<label className="es2-case"><span className="es2-case__lab">Séries</span>…</label>`
      (Séries, Reps / Durée / Distance selon la mesure, Charge kg, RPE, Tempo, Repos) ; la charge garde son `span.es2-charge`
      avec l'étiquette dedans.
- [ ] CSS : ordinateur `.es2-case{display:contents}`, `.es2-case__lab{display:none}` ; téléphone : grille 3 colonnes,
      nom sur toute la largeur, « ⋯ » en haut à droite, `.es2-colonnes` caché, vignette cachée.
- [ ] Vérif (navigateur de test, pas de nouvelle dépendance) : étiquettes « Séries », « Charge kg », « Repos » visibles
      sur une ligne en séries ; en EMOM, pas de « Séries » ni « Repos ».

### Tâche 2 — Fenêtre « Ajouter un exercice »
- [ ] `ChoixExercice` : prop `ajoutes` (Set d'id) → le bouton devient un rond + / coche, prop `plein` (titre caché).
- [ ] `DialogueAjout({ blocs, prochaine, depart, exercices, ajouter, fermer })` dans EditeurSeance.jsx : pastilles
      de blocs (+ « Nouveau » = `prochaine`), compteur « N ajouté(s) au bloc X », « Terminé ».
- [ ] Bouton `.es2-ajout` « + Ajouter un exercice » en fin de bloc et sous « Nouveau bloc » (pas si `verrou`, pas en course) ;
      caché au-dessus de 720 px ; `.es2-ajouter`, `.es2__banque` et « ou glissez un exercice ici » cachés au téléphone.
- [ ] Vérif (navigateur de test) : ouvrir depuis le bloc B, toucher « + » sur un exercice → `ajouter('B', exo)` ; choisir « Nouveau » (C) puis
      deux ajouts → deux appels avec 'C'.

### Tâche 3 — Haut de page, infos repliées, barre fine
- [ ] Infos : bouton `.es2-infos` « Renforcement · En salle · RPE visé 6 » + crayon, qui ouvre/ferme
      `.espace-params--seance` (titre toujours visible au-dessus) ; au-dessus de 720 px le bouton est caché et les champs visibles.
- [ ] CSS : `.ec-main:has(.page-seance)` cache `.coache-tete2` et `.onglets-coache` ; « Enregistrer comme modèle » et
      « Noter en présentiel » en ronds (texte en `sr-only`).
- [ ] CSS barre : une ligne, texte d'aide caché, boutons compacts.
- [ ] Vérifier : `npx vitest run`, `npx vite build`, captures 390 px et 1440 px avant / après.
