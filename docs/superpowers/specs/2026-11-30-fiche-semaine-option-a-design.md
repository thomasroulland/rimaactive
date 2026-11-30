# Fiche du coaché : la semaine en cartes (option A)

Date : 30 novembre 2026. Marie a choisi l'option A parmi trois maquettes (A cartes, B semaine jour par jour, C trois chiffres).

## Pourquoi
L'encadré « Cette semaine » posé dans le calendrier est peu lisible, surtout sur téléphone (des points minuscules).
Marie veut voir d'un coup d'œil ce qui est fait et ce qui reste, et l'effort ressenti.

## Ce qui change (Vue d'ensemble, colonne de gauche)
1. **Carte « Cette semaine · semaine N sur M »** (dates du lundi au dimanche, RPE visé) : une case par séance comptée
   de la semaine du programme. Faite : fond noir, « Lun. 23 · RPE 8 » (RPE en vert, en vermillon s'il dépasse le RPE
   visé) ; un clic ouvre son bilan (onglet Programme). À faire : contour pointillé, « À faire ». L'alerte unique
   (`semaineCoache`) est dans la carte.
2. **Carte « Semaine passée »** : même présentation pour la semaine précédente du programme ; « Pas faite » au lieu
   de « À faire ». Absente en semaine 1, avant le début ou sans programme.
3. **Calendrier en petit** dessous : 3 semaines, jours avec des points (noir séance faite, contour jaune mesures /
   photos, jaune plein bilan), flèches, aujourd'hui entouré ; un clic sur un jour garde le détail actuel.
4. Programme pas commencé : carte « Commence le … » ; terminé : carte avec l'alerte « Programme terminé ».
5. Téléphone : les cartes l'une sous l'autre, puis le calendrier.

Colonne de droite inchangée. « Ma progression » : à revoir à part (en attente des remarques de Marie).

## Approches
- **A (choisie)** : cartes semaine en cours + semaine passée, calendrier en petit.
- B : une seule semaine en grand, jour par jour — perd la semaine passée d'un coup d'œil.
- C : trois chiffres en haut — résume mais ne dit pas quelles séances restent.

## Contraintes
Aucune donnée ni règle modifiée ; calculs dans `semaineCoache.js` (ajout de la liste des séances faites avec date et
RPE, et de la semaine passée), testés ; charte Rimaactive ; pas de défilement horizontal à 390 px.
