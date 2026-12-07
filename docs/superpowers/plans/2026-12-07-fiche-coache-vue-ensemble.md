# Fiche coaché, Vue d'ensemble sur un écran — plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** La Vue d'ensemble tient sur un écran 1440 × 900 : semaines côte à côte, calendrier + mesures, réglages dans une fenêtre.

**Architecture:** On déplace des composants existants (`SemaineCartes`, `Calendrier3Semaines`, `CarteMesures`, `CarteRappels`, `ChoixChiffres`, `ProfilSportif`, `DialogueSuppression`). Aucune donnée ne change.

**Tech Stack:** React 19, Vite, CSS dans `src/espace/espace.css`.

**Spec:** `docs/superpowers/specs/2026-12-07-fiche-coache-vue-ensemble-design.md`

## Global Constraints

- Charte Rimaactive : craie #F4F3EF, craie foncé #E8E5DE, encre #161514, vermillon #FF4A1C, jaune #F2C230, gris chaud #57534E.
- Pas de texte inutile ; garder `scrollbar-gutter: stable`.
- Ne rien mettre en ligne sans « publie » de Marie.

## Review Focus

- Pas de programme en cours, ou programme pas commencé / terminé : `SemaineCartes` affiche une seule carte ; elle doit prendre toute la largeur.
- Semaine 1 (pas de semaine passée) : « Cette semaine » seule, pleine largeur.
- Tablette / téléphone (< 980 px) : tout l'un sous l'autre, sans débord horizontal.
- La fenêtre Réglages se ferme avec Échap et ✕ ; les rappels s'y enregistrent comme avant.
- « Séances en cours » visible seulement s'il y en a.

---

### Task 1: Semaines côte à côte

**Files:** Modify `src/espace/coach/SemaineCartes.jsx`, `src/espace/espace.css`

- [ ] Ordre : « Semaine passée » puis « Cette semaine » ; classes `sc--passee` (fond craie foncé, cases transparentes) et `sc--venir` (trait vermillon 4 px en haut, petit libellé « Cette semaine » vermillon).
- [ ] Titre : `Semaine n sur N · x séance(s) sur y` (x = séances avec date dans `semaine.liste`).
- [ ] `.sc-pile` : grille `2fr 3fr` quand il y a deux cartes, une colonne sinon et sous 980 px.

### Task 2: Vue d'ensemble

**Files:** Modify `src/espace/coach/OngletsCoache.jsx` (`Ensemble`, `Calendrier3Semaines`, `CarteMesures`, `Stats`), `src/espace/espace.css`

- [ ] `SemaineCartes` sort de `Calendrier3Semaines` et passe en tête d'`Ensemble`.
- [ ] Ligne 2 : `Calendrier3Semaines` (2fr) + `CarteMesures` (1fr) avec le lien « Voir toutes les mesures » vers `…/photos`.
- [ ] `SeancesEnCours` sous la ligne 2 ; « Objectif et 1RM » (`ProfilSportif`) en tête de `Stats`.

### Task 3: Bouton et fenêtre « Réglages »

**Files:** Create `src/espace/coach/ReglagesCoache.jsx`; Modify `src/espace/coach/EnteteCoache.jsx` (`Tete`), `src/espace/coach/OngletsCoache.jsx` (exporter `CarteRappels`)

- [ ] `ReglagesCoache()` : bouton « ⚙ Réglages » dans l'en-tête, `<dialog className="espace-dialogue">` avec `CarteRappels`, `ChoixChiffres` et le lien « Supprimer ce client et ses données » (`DialogueSuppression`).

### Vérification

- [ ] `npx vitest run` : tout passe. Build émulateurs, captures 1440 × 900 (hauteur de page ≤ 900), 820 et 390 sans débord, avant / après pour Marie.
