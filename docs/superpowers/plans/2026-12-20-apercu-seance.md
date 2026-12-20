# Aperçu de la séance à chaque fois — plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** toucher une séance à faire ouvre l'aperçu, avec « Commencer la séance » une fois le programme commencé.
**Architecture:** le volet `ApercuSeance` existant reçoit un lien `commencer` (facultatif) ; deux fonctions pures dans `seances.js`
décident quand l'ouvrir et écrivent la dose ; `CetteSemaine` et `MonProgramme` s'en servent.
**Tech Stack:** React 19, react-router `Link`, vitest (tests/donnees, environnement node).
**Spec:** docs/superpowers/specs/2026-12-20-apercu-seance-design.md

## Global Constraints
- Vouvoiement, français simple ; libellés exacts : « Commencer la séance », « Fermer », « Vous pourrez la commencer {jour} ».
- Charte : bouton principal jaune-signal, texte encre ; Phosphor Light seulement si pictogramme.
- Aucune nouvelle dépendance.

## Review Focus
- Séance « En cours » (À reprendre) : s'ouvre directement, pas d'aperçu.
- Séance faite : s'ouvre directement (résultats).
- Programme pas commencé : pas de bouton « Commencer la séance ».
- Durée « 00:45 », « 30'' », « 45 » : « 45 s », « 30 s », « 45 s » dans l'aperçu.
- « Commencer la séance » depuis Mon programme garde `state={{ depuis: 'programme' }}` (retour vers Mon programme).

### Task 1: règles et dose (données)
**Files:** Modify `src/espace/donnees/seances.js` ; Test `tests/donnees/seances.test.js`
**Produces:** `avecApercu({ commence: boolean, statut: string }): boolean` (vrai si `!commence` ou `statut === 'À faire'`) ;
`doseApercu(el, bloc): string` (déplacée d'`ApercuSeance.jsx`, durée via `texteDuree(el.reps, el)`).
- [ ] Test : `avecApercu({commence:true,statut:'À faire'})` vrai ; `'En cours'` et `'Faite'` faux ; `commence:false` vrai.
- [ ] Test : `doseApercu({series:'3',reps:'00:45',mesure:'duree'},{format:'series'})` = `3 × 45 s` ; `reps:"30''"` = `3 × 30 s` ;
  `reps:'45'` = `3 × 45 s` ; distance `400` = `3 × 400 m` ; EMOM `{reps:'10'}` = `10` ; `parCote:true` ajoute « par côté ».
- [ ] Lancer `npx vitest run tests/donnees/seances.test.js` : échec ; écrire ; relancer : succès ; commit.

### Task 2: le volet et les deux listes
**Files:** Modify `src/espace/client/ApercuSeance.jsx`, `CetteSemaine.jsx`, `MonProgramme.jsx`, `src/espace/coache.css`
**Consumes:** `avecApercu`, `doseApercu`.
- [ ] `ApercuSeance({ seance, numero, debut, fermer, commencer })` : `commencer` = `{ to, state }` ou absent. Présent : pas de phrase
  « Vous pourrez… », un `Link` « Commencer la séance » (classe bouton jaune) puis « Fermer » en bouton secondaire.
- [ ] Listes : `onClick` ouvre l'aperçu quand `avecApercu(...)` ; programme commencé → `commencer` = le lien de la séance
  (avec `state` dans Mon programme). `aria-haspopup="dialog"` dans les mêmes cas.
- [ ] Vérifier au téléphone (390 px) et à l'ordinateur avec Playwright : séance à faire → aperçu → « Commencer » ouvre la séance ;
  séance faite → ouverture directe. `npx vitest run` vert ; commit.
