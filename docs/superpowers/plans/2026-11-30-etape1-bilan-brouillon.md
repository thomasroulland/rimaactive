# Étape 1 : bilan d'une séance complet et brouillon des programmes — plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Le coach voit tout ce que le coaché a noté dans le bilan d'une séance, et ses retouches d'un programme publié restent en brouillon jusqu'à « Envoyer ».

**Architecture:** Le brouillon d'un programme publié est un document `modeles/brouillon_{programmeId}` (`genre: 'brouillon'`), collection déjà réservée au coach par les règles : aucune règle ne change. Des fonctions pures (`src/espace/donnees/brouillon.js`) comparent brouillon et version envoyée ; `EditeurProgramme.jsx` charge / enregistre le brouillon et propose « Envoyer à {prénom} » et « Annuler mes changements ». Le bilan (`SeanceFaiteCoach.jsx`) montre le détail des séries ouvert, avec RPE et note par exercice.

**Tech Stack:** React 19 + Vite, Firebase Firestore (SDK web, émulateurs), Vitest, Playwright (Chromium préinstallé).

**Spec:** `docs/superpowers/specs/2026-11-30-etape1-bilan-brouillon-design.md`

## Global Constraints

- Rien de visible par le coaché ne change tant que Marie n'a pas touché « Envoyer ».
- Aucune règle Firestore ne change (`firestore.rules` intact) ; aucune donnée de séance faite modifiée.
- Une seule notification « modifié » par envoi (`notifierModification(id)` appelée uniquement par « Envoyer »).
- Programmes jamais publiés et modèles : comportement inchangé.
- Textes en français, vouvoiement, charte Rimaactive (`PASSATION.md` § 2-3), pas de texte superflu.
- Commits signés `git -c user.name="Marie Sillas" -c user.email="marie.sillas@gmail.com"` ; jamais de push sans « publie » de Marie.

## Review Focus

- Brouillon resté ouvert pendant que le coaché termine une séance : à l'envoi, la séance faite garde la version du serveur (`garderSeancesFaites`) — test dans la tâche 3 (navigateur).
- Brouillon identique à la version envoyée (après retouche annulée à la main) : pas de pastille « N changements », « Envoyer » désactivé — test `nbChangements` = 0 (tâche 1).
- Programme dépublié ou supprimé alors qu'un brouillon existe : le brouillon est supprimé avec lui ou ignoré (pas de brouillon fantôme listé comme modèle) — test `sansBrouillons` (tâche 1) + suppression dans la tâche 3.
- Séance faite sans RPE ni note : le bilan n'affiche ni « RPE » vide ni bulle de commentaire vide — test `detailSeries` (tâche 4).
- Deux onglets ouverts sur le même programme : l'enregistrement automatique du brouillon écrase avec la dernière version locale, sans toucher au programme publié — vérifié dans la tâche 3.

---

### Task 1: Fonctions pures du brouillon

**Files:**
- Create: `src/espace/donnees/brouillon.js`
- Test: `tests/donnees/brouillon.test.js`

**Interfaces:**
- Produces:
  - `idBrouillon(programmeId: string): string` → `'brouillon_' + programmeId`
  - `estBrouillon(modele: object): boolean` → `modele?.genre === 'brouillon'`
  - `sansBrouillons(liste: object[]): object[]` → liste sans les brouillons
  - `nbChangements(brouillon: {semaines}, envoye: {semaines}): number` → nombre de séances (par id) ajoutées, retirées ou différentes (comparaison `JSON.stringify` des séances), plus 1 par semaine ajoutée ou retirée ; 0 si identiques
  - `versBrouillon(programme: object): object` → `{ genre: 'brouillon', programme: programme.id, nom, debut, semaines }` (sans `id`, `statut`, `majLe`)

- [ ] **Step 1: Write the failing tests** — `idBrouillon('P1') === 'brouillon_P1'` ; `sansBrouillons([{genre:'seance'},{genre:'brouillon'},{}])` garde 2 éléments ; `nbChangements(p, p) === 0` ; une charge modifiée dans 1 séance → 1 ; une séance ajoutée + une semaine ajoutée (vide) → 2 ; `versBrouillon({id:'P1',statut:'publié',nom:'X',debut:'2026-11-23',semaines:[]})` égale `{genre:'brouillon',programme:'P1',nom:'X',debut:'2026-11-23',semaines:[]}`.
- [ ] **Step 2: Run** `npx vitest run tests/donnees/brouillon.test.js` — Expected: FAIL (module absent).
- [ ] **Step 3: Implement** les 5 fonctions dans `src/espace/donnees/brouillon.js`.
- [ ] **Step 4: Run** `npx vitest run tests/donnees/brouillon.test.js` — Expected: PASS.
- [ ] **Step 5: Commit** `git add src/espace/donnees/brouillon.js tests/donnees/brouillon.test.js && git commit -m "Brouillon des programmes : fonctions de comparaison"`

### Task 2: Accès Firestore au brouillon

**Files:**
- Modify: `src/espace/depots.js` (près de `ecouterModeles`, l.631 ; `ecouterModelesProgramme`, l.652)

**Interfaces:**
- Consumes: `idBrouillon`, `versBrouillon`, `sansBrouillons` (tâche 1)
- Produces:
  - `ecouterBrouillon(programmeId: string, rappel: (b: object|null) => void, erreur): () => void` — `onSnapshot(doc(db,'modeles',idBrouillon(id)))`, rappel(null) si absent
  - `enregistrerBrouillon(programme: object): Promise<void>` — `setDoc(…, { ...versBrouillon(programme), majLe: serverTimestamp() })`
  - `supprimerBrouillon(programmeId: string): Promise<void>` — `deleteDoc`, sans erreur si absent
  - `ecouterModelesSeance` et `ecouterModelesProgramme` passent leur liste par `sansBrouillons`

- [ ] **Step 1:** Ajouter les trois fonctions et le filtre.
- [ ] **Step 2: Run** `npx vitest run` — Expected: tous les tests passent (226 + tâche 1).
- [ ] **Step 3: Run** `npm run test:regles` — Expected: PASS (règles inchangées ; le coach écrit `modeles/*`, le client n'y a pas accès — déjà couvert).
- [ ] **Step 4: Commit** `git commit -m "Brouillon des programmes : lecture, enregistrement, suppression"`

### Task 3: Éditeur de programme — brouillon d'un programme publié

**Files:**
- Modify: `src/espace/coach/EditeurProgramme.jsx` (auto-enregistrement l.133-139, `enregistrer` l.210-243, `barre` l.428-457, action « dépublier / supprimer » l.635)
- Modify: `src/espace/espace.css` (pastille brouillon dans `.espace-barre`)

**Interfaces:**
- Consumes: `ecouterBrouillon`, `enregistrerBrouillon`, `supprimerBrouillon` (tâche 2), `nbChangements` (tâche 1), `enregistrerProgramme`, `garderSeancesFaites`, `notifierModification` (existants)

Comportement :
- Programme publié + brouillon existant à l'ouverture → l'éditeur affiche le brouillon (semaines du brouillon sur le reste du programme).
- Programme publié modifié → enregistrement automatique (même délai 1,5 s que les brouillons actuels) via `enregistrerBrouillon` ; jamais `enregistrerProgramme`.
- Barre : pastille « Brouillon · N changement(s) » (`nbChangements(local, serveur)`) ; boutons « Annuler mes changements » (`supprimerBrouillon` puis reprise de la version serveur) et « Envoyer à {prénom} » (principal, désactivé si N = 0).
- « Envoyer » : `enregistrerProgramme(sansBlocsVides(rafraichirExercices(garderSeancesFaites(local, serveur, verrous), exercices)))`, puis `supprimerBrouillon`, puis `notifierModification(id)` ; message « Envoyé : {prénom} voit la nouvelle version. »
- Dépublier ou supprimer le programme → `supprimerBrouillon(id)`.
- Le bouton « Enregistrer les modifications » des programmes publiés disparaît.

- [ ] **Step 1:** Implémenter le comportement ci-dessus.
- [ ] **Step 2: Run** `npx vitest run` et `npm run build` — Expected: PASS, build sans erreur.
- [ ] **Step 3: Vérifier dans le navigateur (émulateurs)** avec un script Playwright : coach modifie la charge d'une séance de `prog-vitrine` → le document `programmes/prog-vitrine` est inchangé (lecture admin) et `modeles/brouillon_prog-vitrine` existe ; le coaché (vitrine@test.fr) voit toujours l'ancienne charge ; « Envoyer » → le coaché voit la nouvelle, le brouillon a disparu ; nouvelle retouche puis « Annuler mes changements » → retour à la version envoyée. Brouillon ouvert pendant que le coaché termine une séance → après « Envoyer », la séance faite garde sa version serveur.
- [ ] **Step 4: Commit** `git commit -m "Programme publié : retouches en brouillon, « Envoyer à … » avec une seule notification, « Annuler mes changements »"`

### Task 4: Bilan d'une séance complet

**Files:**
- Modify: `src/espace/donnees/ecarts.js` (`detailSeries`, l.140-155)
- Modify: `src/espace/coach/SeanceFaiteCoach.jsx` (`LigneSerie` l.22-61, bloc « Bilan » l.92-112)
- Modify: `src/espace/espace.css`
- Test: `tests/donnees/ecarts.test.js`

**Interfaces:**
- Produces: `detailSeries(el, lignes)` renvoie en plus `rpe: string` ('' si non noté) pour chaque série.

- [ ] **Step 1: Write the failing test** `detailSeries donne le RPE de chaque série` : lignes `[{reps:'8',charge:'60',rpe:'7',fait:true},{reps:'8',charge:'60',rpe:'',fait:true}]` → `[0].rpe === '7'`, `[1].rpe === ''`.
- [ ] **Step 2: Run** `npx vitest run tests/donnees/ecarts.test.js` — Expected: FAIL.
- [ ] **Step 3: Implement** `rpe` dans `detailSeries` ; dans `LigneSerie` : détail des séries toujours visible (plus de chevron), chaque série « Série n · reps × charge · RPE x » (RPE omis s'il est vide), le prévu en petit quand il diffère ; sous le détail, la note de l'exercice (`sf.notes?.[el.id]`) en bulle, seulement si non vide (passer `note` à `LigneSerie`). En haut du bilan : « Effort ressenti x / 10 » avec « prévu {rpeVise} » et le commentaire de la séance, mis en avant ; rien n'apparaît s'ils sont vides.
- [ ] **Step 4: Run** `npx vitest run` — Expected: PASS.
- [ ] **Step 5: Vérifier dans le navigateur** : séance faite avec RPE par série, une note d'exercice, effort et commentaire → tout est visible sans clic ; séance sans RPE ni note → aucune étiquette vide.
- [ ] **Step 6: Commit** `git commit -m "Bilan d'une séance : chaque série avec reps × charge et RPE, commentaire de l'exercice, effort et commentaire de la séance en haut"`

### Task 5: Vérification finale et images pour Marie

- [ ] **Step 1: Run** `npx vitest run`, `npm run test:regles`, `npm run build` — Expected: tout passe.
- [ ] **Step 2:** Captures avant / après (ordinateur 1440×900) : bilan d'une séance, barre de l'éditeur avec brouillon ; planche envoyée à Marie.
- [ ] **Step 3:** Attendre « publie » ; alors `git push origin HEAD:main` (fast-forward) puis vérifier la CI.
