# Une seule échelle de tailles dans l'outil — plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** toutes les tailles de texte de l'espace (coach et coaché) passent par 8 variables, valeurs de la spec.
**Architecture:** `src/espace/tailles.css` définit les variables (et leurs valeurs au téléphone) ; `espace.css` et `coache.css`
l'importent ; un script remplace chaque taille écrite par la variable de son rôle ; retouches à la main là où le rôle diffère.
**Tech Stack:** CSS (Vite), vitest pour un garde-fou, Playwright pour les captures.
**Spec:** docs/superpowers/specs/2026-12-20-tailles-texte-outil-design.md

## Global Constraints
- Valeurs exactes : page 32/24, carte 22/18, texte 16, bouton 15, petit 14, étiquette 12, chiffre 32, chrono 56 ; téléphone ≤ 720 px.
- Saisies jamais sous 16 px (zoom de l'iPhone). Graisses inchangées. Site vitrine inchangé.

## Review Focus
- Grands chiffres et titres plus gros au téléphone (ex. 26 → 32) : rien ne doit déborder ni se couper.
- Petites infos 12,5 → 14 : listes et pastilles qui passent sur deux lignes.
- Étiquettes en capitales dans les cases du téléphone : doivent tenir (sinon sans capitales).
- Titres du site dans l'outil (`titre--section`, `titre--tuile`) : suivent l'échelle de l'outil seulement dans l'outil.
- Une taille en `em`, `%` ou `inherit` : laissée telle quelle.

### Task 1: variables et garde-fou
**Files:** Create `src/espace/tailles.css` ; Modify `src/espace/espace.css`, `src/espace/coache.css` (un `@import './tailles.css';`
en tête) ; Test `tests/donnees/tailles.test.js`.
**Produces:** variables `--t-page --t-carte --t-texte --t-bouton --t-petit --t-etiquette --t-chiffre --t-chrono`.
- [ ] Test `aucune taille en px hors de tailles.css` : lit `espace.css` et `coache.css` (fs), aucune `font-size: Npx` ni taille
  en px dans un raccourci `font:` (sauf 0). Lancer : échec.

### Task 2: conversion
**Files:** Modify `src/espace/espace.css`, `src/espace/coache.css` ; les `h1`/`h2` de l'espace qui portent `titre--section` ou
`titre--tuile` reçoivent `titre--outil` (h1) ou `titre--outil-carte` (h2), stylés dans `tailles.css`.
- [ ] Script (bloc de règles par bloc) selon les règles de conversion de la spec ; relancer le test : succès.
- [ ] Captures avant / après (téléphone 390 px, ordinateur 1440 px) : éditeur de séance, fiche coaché, séance du coaché, bilan ;
  puis tour des autres écrans. Corriger débordements. `npx vitest run` vert ; build ; commit local.
