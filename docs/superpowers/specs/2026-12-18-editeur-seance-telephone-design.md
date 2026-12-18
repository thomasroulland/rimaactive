# Éditeur de séance (coach) sur téléphone — conception

Date : 18 décembre 2026. Demande de Marie, maquette 1 choisie.

## Pourquoi
Sur téléphone, Marie programme mal : la séance commence après un écran entier d'en-tête, la barre
Brouillon / Publier cache un cinquième de l'écran, les 6 cases d'un exercice sont serrées avec les titres
loin au-dessus, et ajouter un exercice oblige à descendre jusqu'à la banque, en bas, puis à glisser.

## Objectifs
- Voir et remplir une séance au téléphone sans chercher quelle case est quoi.
- Ajouter des exercices sans faire défiler ni glisser.
- L'ordinateur et la tablette (plus de 720 px) ne changent pas.

## Hors sujet
- La grille des semaines, la page des modèles, le côté coaché.
- Aucune couleur, police ou taille hors de la charte Rimaactive.

## Approches envisagées
1. Cases en 2 lignes de 3, nom dans chaque case : **choisie** (Marie) — on remplit directement, rien de caché.
2. Ligne résumé qui s'ouvre au toucher : vue d'ensemble, mais un toucher de plus pour modifier.
3. Pastilles + pavé numérique : confortable au pouce, mais trop éloigné de l'existant.

## Ce qui change (téléphone, 720 px et moins)
1. **Exercice** : les 6 cases en 2 lignes de 3 (Séries, Reps, Charge kg / RPE, Tempo, Repos), le nom de la
   case écrit dedans ; les titres de colonnes au-dessus du bloc disparaissent. Circuits (EMOM, AMRAP, TABATA…)
   et échauffement : mêmes cases, seulement celles qui existent déjà pour ce format. « Répétitions ⌄ » et
   « Par côté » dessous, comme aujourd'hui.
2. **« + Ajouter un exercice »** à la fin de chaque bloc (et sous « Nouveau bloc »). Il ouvre une fenêtre
   plein écran comme « Remplacer » : bloc choisi en haut (A, B, C… ou + Nouveau), recherche, filtres
   Partie / Catégorie / Matériel, un + rond par exercice qui devient une coche, plusieurs ajouts d'affilée,
   « 2 ajoutés au bloc B » puis « Terminé ». La création d'un nouvel exercice reste dans cette fenêtre.
   La banque en bas de page et « Glissez un exercice ici » disparaissent sur téléphone.
3. **Haut de page dans une séance** : la carte du coaché (photo, nom, Réglages, onglets) est cachée ;
   reste « ‹ Bloc 2 · Semaine 1 » (retour à la grille, où tout est là) et « ‹ 1 / 3 › ».
   « Enregistrer comme modèle » devient un rond avec son picto à côté du pager. *(choix de Claude)*
4. **Infos de la séance** repliées sur une ligne « Renforcement · En salle · RPE visé 6 » + crayon ;
   le titre reste visible en grand. Un toucher déplie Titre, Type, Lieu, RPE visé, Objectif.
   *(choix de Claude : le titre reste hors du pli, il sert de repère)*
5. **Barre d'enregistrement** fine sur une ligne : point + « Brouillon » (ou « Publié »), « Enregistrer »,
   « Publier » ; le texte « Votre coaché ne le voit pas encore » disparaît sur téléphone.

## Contraintes
- Charte Rimaactive (couleurs, Hanken Grotesk, pictos Phosphor Light), vouvoiement dans les messages.
- Cibles tactiles d'au moins 44 px ; cases numériques avec le clavier chiffres.
- Rien ne se perd : mêmes données, mêmes règles d'enregistrement.

## Laissé au développeur
Découpage des composants, animation d'ouverture de la fenêtre, ordre exact des filtres.
