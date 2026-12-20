# EMOM « Toutes les » Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** EMOM avec un réglage « Toutes les » : chaque tour = tous les exercices, un seul résultat à la fin (tour lâché ou tous finis).
**Architecture:** calculs purs dans `seances.js` (+ `ecarts.js`, `circuits.js`), puis écrans (éditeur, chrono coaché, résultat, Mes circuits).
**Tech Stack:** React 19, Vite, Vitest (node, `tests/**/*.test.js`).
**Spec:** `docs/superpowers/specs/2026-12-20-emom-toutes-les-design.md`

## Global Constraints
- Case « Toutes les » vide = EMOM d'aujourd'hui, à l'identique (étapes, résumé, rien à noter).
- Champ `bloc.toutesLes` ; résultat dans `blocs[id].resultat` : `'tous'` ou `'1'`…`'N'`.
- Textes : vouvoiement ; tailles via `var(--t-*)` ; couleurs de la charte.

## Review Focus
- « Toutes les » plus long que la Durée (ex. 02:00 pour 01:00) → 0 tour : pas de chrono, pas de question (test Task 1).
- Durée non multiple (10:00 / 03:00) → 3 tours, arrondi en dessous (test Task 1).
- Ancien EMOM sans `toutesLes` → étapes et `champsResultat` inchangés (test Task 1).
- Réponse « tous » vs numéro dans les écarts coach (test Task 2).
- Deux passages d'un même circuit : progrès lisible (test Task 2).

---

### Task 1: Calculs EMOM « Toutes les » (`src/espace/donnees/seances.js`)
**Interfaces — Produces:** `toursEmom(bloc) -> number|null` (null si `toutesLes` vide) ; `etapesChrono` EMOM avec `toutesLes` → `{ type:'effort', secondes:cycle, tour, exo:-1 }` × tours ; `resumeFormat` → « EMOM 10 min · toutes les 2 min » ; `champsResultat` → `[{ cle:'resultat', label:"À quel tour n'avez-vous pas fini avant le top ?", choix:['tous','1',…,'N'] }]` ; `texteTop(v) -> 'Tous les tours finis' | 'Pas fini au tour 4' | ''`.
- [ ] Tests dans `tests/donnees/seances.test.js` : 10:00/02:00 → 5 étapes de 120 s, exo −1 ; 10:00/03:00 → 3 ; 01:00/02:00 → 0 étape et `champsResultat` vide ; sans `toutesLes` → 10 étapes de 60 s ; résumé ; `champsResultat(...).choix` = `['tous','1','2','3','4','5']` ; `texteTop('tous')`, `texteTop('4')`.
- [ ] Lancer : échec. Coder. Lancer : succès. Commit.

### Task 2: Coach et progression (`ecarts.js`, `circuits.js`, `MesCircuits.jsx`)
**Consumes:** `toursEmom`, `texteTop`. **Produces:** passage `top: number|null` (N+1 si « tous », sinon numéro) ; `progres` → « 1 tour de plus » / « Tous finis cette fois ».
- [ ] Tests : `comparerSeance` → `fait: 'Tous les tours finis'`, statut `prevu` ; `'4'` → `fait: 'Pas fini au tour 4'`, statut `moins` ; `circuitsDuClient` deux passages ('3' puis 'tous') → progrès « Tous finis cette fois », mieux.
- [ ] Échec, code, succès, commit.

### Task 3: Écrans
- [ ] Éditeur : `Champ` « Toutes les » (indice 00:00) pour `emom`, entre Durée et Repos après le bloc.
- [ ] Chrono (`MinuteurFractionne`) : « Tour N sur T », libellé « Avant le top », aucun exercice surligné ; phrase noire « Tous les exercices, puis repos jusqu'au top ».
- [ ] Résultat téléphone : boutons radio pour `c.choix` ; obligatoire dans `blocFait` (message « Choisissez le tour où vous n'avez pas fini, ou « Tous finis ». »). `BlocResultat` (ordinateur) : `<select>` pour `c.choix`.
- [ ] `npx vitest run`, build, captures avant / après (éditeur + chrono + question), commit local.
