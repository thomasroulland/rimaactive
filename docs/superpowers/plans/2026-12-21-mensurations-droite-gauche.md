# Mensurations droite / gauche — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: superpowers:executing-plans. Steps use `- [ ]`.

**Goal:** séparer bras et cuisse en droite / gauche. **Spec:** `docs/superpowers/specs/2026-12-21-mensurations-droite-gauche-design.md`
**Architecture:** calculs dans `progression.js` (`CHAMPS_MESURES`, `nettoyerMesures`, `evolutionMesures`, `LIGNES_MESURES`, nouveau `celluleMesure(m, champ)`), affichage dans `MesMesures.jsx` et `OngletsCoache.jsx`, `rappels.js`, `firestore.rules`.

## Review Focus
- Mesure ancienne `bras: 30` + nouvelle `brasDroit: 31` : pas comparées entre elles (test).
- Une seule des deux cases remplie : « 59 / – » (test).
- « 5957 » refusé (test).

### Task 1: calculs — tests puis code (`tests/donnees/mensurations.test.js`)
- [ ] `nettoyerMesures` : clés `['poids','taille','hanches','poitrine','brasDroit','brasGauche','cuisseDroite','cuisseGauche']` ; `{ brasDroit: '5957' }` → `{ ok:false, erreur:'Une mesure dépasse 300 : vérifiez-la (par exemple 59).' }`.
- [ ] `evolutionMesures` : « bras droit +1 cm » ; ancien `bras` toujours « bras ».
- [ ] `celluleMesure({brasDroit:59,brasGauche:57},'bras')` → « 59 / 57 » ; `{brasDroit:59}` → « 59 / – » ; `{bras:35}` → « 35 » ; rien → « – ».
- [ ] `comparerMesures` : lignes « Bras droit », « Bras gauche »… ; `derniersAjouts` compte `brasDroit`.
- [ ] Mettre à jour les anciens tests (clés), commit.
### Task 2: écrans et règles
- [ ] `MesMesures.jsx` : 4 cases, tableau via `celluleMesure` ; `OngletsCoache.jsx` : tableau via colonnes `COLONNES_MESURES`.
- [ ] `firestore.rules` : clés + `mesureOuNull`. Build, captures avant / après téléphone, commit.
