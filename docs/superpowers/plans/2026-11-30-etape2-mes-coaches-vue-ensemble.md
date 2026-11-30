# Étape 2 : « Mes coachés » et la Vue d'ensemble — plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans. Steps use checkbox (`- [ ]`) syntax.

**Goal:** Une page « Mes coachés » rangée en ligne / présentiel, centrée sur la semaine en cours, et une Vue d'ensemble qui tient sur un écran.

**Architecture:** Nouveaux calculs purs dans `src/espace/donnees/semaineCoache.js` (semaine en cours, alerte unique, rangement, point jaune) ; deux lectures légères dans `depots.js` (dernière mesure / photo) ; réécriture de l'affichage de `MesCoaches.jsx`, de `Ensemble` et `Calendrier3Semaines` dans `OngletsCoache.jsx`, pastille En ligne / Présentiel dans `EnteteCoache.jsx`.

**Tech Stack:** React 19, Firestore, Vitest, Playwright.

**Spec:** `docs/superpowers/specs/2026-11-30-etape2-mes-coaches-vue-ensemble-design.md`

## Global Constraints

- Aucune règle Firestore modifiée ; champ `formule` écrit par le coach via `majProfilSportif` (règle existante).
- Charte Rimaactive, vouvoiement, pas de texte superflu ; pas de défilement horizontal à 390 px.
- Commits signés Marie Sillas ; aucune mise en ligne sans « publie ».

## Review Focus

- Programme pas encore commencé (semaine 0) : « Commence le … », pas d'alerte.
- Programme terminé sans suite : alerte « Programme terminé : prévoyez la suite ».
- Semaine sans RPE visé ou avec « 7-8 » : alerte d'effort seulement au-dessus de la borne haute.
- Lundi à mercredi sans séance : pas d'alerte « aucune séance » ; jeudi : alerte.
- Coaché invité / en pause, sans programme : carte lisible, rangée dans sa formule.

---

### Task 1: Calculs de la semaine (`src/espace/donnees/semaineCoache.js`, tests `tests/donnees/semaineCoache.test.js`)

**Produces:**
- `formuleDe(client) → 'en-ligne' | 'presentiel'` (défaut 'en-ligne')
- `semaineCoache({ programme, seances, aujourdhui, suite }) → null | { semaine, nbSemaines, prevues, faites, cases: boolean[], restantes: {id, titre}[], rpeVise: string, alerte: string|null, fini: boolean }`
  - alerte, une seule, dans cet ordre : programme fini et pas de suite → « Programme terminé : prévoyez la suite » ; dernière semaine et pas de suite → « Dernière semaine : prévoyez le bloc suivant » ; effort moyen de la semaine > borne haute du RPE visé → « Effort de la semaine : X pour Y prévu » ; aucune séance cette semaine et jour ≥ jeudi → « Aucune séance enregistrée cette semaine ».
- `nouveauDepuis(dates: number[], vu: string|null) → boolean`
- [ ] Tests rouges → implémentation → verts → commit.

### Task 2: Lectures (`src/espace/depots.js`)

- `derniersAjouts(uid) → Promise<{ mesure: number, photo: number }>` (ms de `creeLe` le plus récent, 0 sinon ; `limit(1)` trié par `creeLe` décroissant).
- `changerFormule(uid, formule)` = `majProfilSportif(uid, { formule })`.
- [ ] Suite verte → commit.

### Task 3: « Mes coachés » (`src/espace/coach/MesCoaches.jsx`, `espace.css`)

- Retirer bandeau, filtres, phrase de résumé ; recherche par nom ; sections « En ligne · N » et « Présentiel · N » ; cartes selon la spec (point jaune via `derniersAjouts` + `derniereVisite`).
- [ ] Navigateur ordinateur + téléphone (émulateurs) → commit.

### Task 4: Vue d'ensemble (`OngletsCoache.jsx`, `EnteteCoache.jsx`, `espace.css`)

- Pastille En ligne / Présentiel cliquable dans l'en-tête.
- Retirer « Tout va bien / À surveiller », « Progression », « Prochaine séance ».
- Calendrier : semaine en cours encadrée (« Cette semaine · N séances sur M », séances restantes, alerte), RPE sous chaque séance faite, mesures et photos en jaune.
- Colonne de droite : Objectif et 1RM, Mesures (poids, taille : valeur + écart depuis le début ; photos), Ma progression, séances en cours.
- [ ] Navigateur ordinateur + téléphone → commit.

### Task 5: Relecture complète, corrections, images avant / après.
