# Bilan du bloc — plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Page coach « Bilan du bloc » : tout ce qu'un coaché a fait sur un programme, exercice par exercice, semaine par semaine.

**Architecture:** Un calcul pur `bilanBloc(programme, seancesFaites, toutesSeances)` dans `src/espace/donnees/bilanBloc.js`, affiché par `src/espace/coach/BilanBloc.jsx` (route `clients/:uid/bilan/:programmeId`), ouvert par un bouton dans l'onglet Programme.

**Tech Stack:** React 19, Vite, Vitest.

**Spec:** `docs/superpowers/specs/2026-12-08-bilan-du-bloc-design.md`

## Global Constraints
- Charte Rimaactive (craie, encre, vermillon #FF4A1C, jaune #F2C230, gris chaud #57534E, Hanken Grotesk).
- Rien de nouveau enregistré ; page visible du coach seulement.
- Ne rien mettre en ligne sans « publie » de Marie.

## Review Focus
- Programme sans aucune séance faite : page lisible (« Aucune séance faite pour l'instant »), pas d'erreur.
- Exercice absent certaines semaines : case « – », pas de colonne décalée.
- Séance non terminée (en cours) : ignorée.
- Exercice sans charge (poids du corps, durée) : pas de « 0 kg », pas de tonnage.
- Superset et séries classiques : chaque exercice a sa ligne.

---

### Task 1: Calcul `bilanBloc`
**Files:** Create `src/espace/donnees/bilanBloc.js`, Test `tests/donnees/bilanBloc.test.js`
**Produces:** `bilanBloc(programme, seancesFaites, toutes = seancesFaites)` →
`{ nbSemaines, resume: { faites, prevues, rpeMoyen, rpeVise: [premier, dernier], tonnage, evolution, records: [noms] }, lignes: [{ cle, nom, sousTitre, semaines: [[{ prevu, fait, manque, rpe, rpeVise, tonnage, autre }]], bilan: { charge, rpe } }], commentaires: [{ semaine, quoi, texte }] }`
- [ ] Tests : regroupement par `exoId` entre semaines, case vide une semaine, séance en cours ignorée, tonnage et « +7,5 kg », bloc EMOM en une ligne, commentaires.
- [ ] Implémenter, `npx vitest run tests/donnees/bilanBloc.test.js` passe.

### Task 2: Page et bouton
**Files:** Create `src/espace/coach/BilanBloc.jsx`; Modify `src/espace/coach/EspaceCoach.jsx` (route), `src/espace/coach/EditeurProgramme.jsx` (bouton « Bilan du bloc » à côté du choix du programme), `src/espace/espace.css`.
- [ ] Rendu de la maquette A ; tableau défilant sur téléphone avec la colonne exercice collante.
- [ ] Build émulateurs, captures 1440 et 390, avant / après pour Marie.
