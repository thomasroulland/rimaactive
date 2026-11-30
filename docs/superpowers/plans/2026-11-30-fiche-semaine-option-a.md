# Fiche du coaché : la semaine en cartes — plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans. Steps use checkbox (`- [ ]`) syntax.

**Goal:** Remplacer l'encadré « Cette semaine » du calendrier par deux cartes (semaine en cours, semaine passée) et un calendrier compact à points.
**Architecture:** calcul pur ajouté à `semaineCoache.js` ; nouveau composant `src/espace/coach/SemaineCartes.jsx` ; `Calendrier3Semaines` simplifié (points, plus d'encadré) ; CSS dans `espace.css`.
**Tech Stack:** React 19, Vitest, Playwright.
**Spec:** `docs/superpowers/specs/2026-11-30-fiche-semaine-option-a-design.md`

## Global Constraints
- Aucune donnée ni règle Firestore modifiée ; charte Rimaactive ; vouvoiement ; pas de défilement horizontal à 390 px.
- Commits signés Marie Sillas ; aucune mise en ligne sans « publie ».

## Review Focus
- Séance faite deux fois la même semaine : une seule case, la date la plus récente.
- Séance faite sans RPE : « Lun. 23 » sans pastille.
- RPE visé vide : RPE en vert (pas de comparaison).
- Semaine 1 : pas de carte « Semaine passée ».
- Programme terminé : la carte « Semaine passée » montre la dernière semaine du programme.

### Task 1: calcul `seancesDeSemaine(programme, seances, n) → null | { n, lundi, dimanche, rpeVise, liste: { id, titre, date: string|null, effort: number|null, sfId: string|null }[] }`
- `n` : numéro de semaine du programme (1…M) ; `lundi` = debut + 7(n−1) ; `dimanche` = lundi + 6 ; `null` si n hors limites.
- Tests : semaine 1 (une faite avec RPE, une non faite), double réalisation (la plus récente), sans RPE, n = 0 → null.
- [ ] tests rouges → code → verts → commit.

### Task 2: `SemaineCartes({ programme, seances, semaine })` + calendrier compact
- Carte « Cette semaine · semaine N sur M » (ou « Commence le … », ou carte de fin) avec alerte ; carte « Semaine passée » si N ≥ 2 (si fini : dernière semaine).
- Case faite : noir, « Lun. 23 · RPE 8 » (vert ≤ borne haute du RPE visé, vermillon au-dessus), lien vers `/espace/coach/clients/{uid}/programme/seance/{sfId}` (même lien que le calendrier actuel). Case non faite : pointillé, « À faire » / « Pas faite ».
- Calendrier : points (séance noir, mesures contour jaune, bilan jaune) ; plus d'encadré ni de RPE sous les séances.
- [ ] navigateur ordinateur + 390 px → commit.

### Task 3: relecture, images avant / après à Marie.
