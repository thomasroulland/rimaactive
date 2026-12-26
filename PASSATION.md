# Passation — site Rimaactive

Document de reprise pour une nouvelle discussion avec Claude. À lire en entier avant de toucher au site.
Mis à jour le 31 octobre 2026 (pages de formules et page M'écrire refaites, mises en ligne).

## 1. Qui, quoi

- **Marie Sillas**, coach sportive indépendante autour de Houdan (78). Activité : **Rimaactive**.
- Marie écrit en français : **toujours lui répondre en français**, simplement, sans jargon technique.
- Site vitrine en **React 19 + Vite + react-router-dom**, dépôt GitHub `thomasroulland/rimaactive`, branche `main`.
  Une CI GitHub Actions vérifie le build à chaque push (`gh run list -R thomasroulland/rimaactive -L 1`).
- **Design system** (la référence de l'identité) : artefact « Design System » Rimaactive,
  https://claude.ai/artifact/4svx69gTGF2WhNCJc2r5eP (charte validée le 29 octobre 2026).
  Le lire avant tout changement visuel : `project/README.md` et `project/tokens.json`.

## 2. Règles à ne jamais enfreindre

- **Aucun numéro de téléphone** de Marie sur le site.
- E-mail : **marie.sillas.coaching@outlook.com**. Réseaux : **Instagram, Facebook et TikTok, tous @rimaactive** (4 novembre 2026 ; LinkedIn retiré à la demande de Marie ; adresses Facebook et TikTok à confirmer par Marie).
- **Vouvoiement** partout sur le site.
- **Ne rien inventer** : ni prix, ni témoignage, ni chiffre, ni diplôme. Les textes écrits par Claude sont signalés à Marie pour validation.
- Une majuscule au début des titres, c'est tout (pas de titres tout en capitales). Pas d'émoji.
- Respecter la charte : Marie a refusé des maquettes qui changeaient couleurs ou polices.
  On peut proposer des **mises en page** différentes, jamais une autre identité.

## 3. Identité (résumé du design system)

- Couleurs : craie `#F4F3EF` (fond), blanc, craie-foncé `#E8E5DE`, encre `#161514` (texte),
  vermillon `#FF4A1C` (signature : logo, bandeau d'infos, grands numéros), jaune signal `#F2C230`
  (action : bouton principal, survol des cartes, page active), gris chaud `#57534E` (texte secondaire),
  filet `#DCD9D2`, gris contrôle `#88837B` (bordure des champs).
- Jaune jamais en texte sur fond clair. Sur vermillon, texte **encre** (pas blanc).
- Polices (auto-hébergées dans `public/fonts/`) : **Hanken Grotesk Black** pour les titres,
  **Hanken Grotesk** pour le texte, **Hanken Grotesk italique** pour l'accroche
  « Un corps fort et mobile grâce à une pratique fonctionnelle ». (Fraunces a été retirée.)
- Tailles : texte courant **16 px / 26 px** partout (Marie trouve 17-18 px trop gros) ;
  titres de rubrique 55/54 ; titres de cartes 32/32 ; surtitres 12 px capitales espacées ; boutons 15 px.
- Pictogrammes **Phosphor Light** (`src/components/Picto.jsx`), plus une kettlebell dessinée sur la même grille.
- Arrondis : 16 px cartes et photos, 8 px champs ; boutons en pilule.

## 4. Contraintes de mise en page

- **Chaque rubrique tient sur un écran** à 100 % : vérifier à 1536 × 692 (écran de Marie, zoom 125 %)
  et 1280 × 620 (petit portable), puis sur téléphone (390 × 844, les rubriques s'empilent).
- `index.html` contient un script de mise à l'échelle (variables `--ecran`, `--vw`, `--largeur`) ;
  `.section.ecran-plein` fait tenir une rubrique dans l'écran.
- Barre de menu : **45 px** (56 px sur téléphone).

## 5. État actuel du site (branche `main`, en ligne)

**Barre de menu** (`src/components/Entete.jsx`) : logo « rimaactive » (craie sur la photo, encre sinon ;
plus de logo rouge), bulles Accueil / Entreprises / Duo et groupes / Individuel (typo des surtitres,
page en cours cernée d'encre, toutes les bulles restent claires), bouton « M'écrire » à droite.
En haut de l'accueil, la barre est transparente sur la photo ; dès qu'on défile (et sur les autres pages)
elle passe en craie. « M'écrire » reste toujours jaune. Seules les couleurs changent. Téléphone : bouton « Menu ».

**Accueil** (`src/pages/Accueil.jsx`), dans l'ordre :
1. Haut de page (choisi par Marie, novembre 2026) : sur craie, « COACH SPORTIVE DIPLÔMÉE · HOUDAN (78) & ALENTOURS »
   en gris, « Coach / Marie » en grand (Marie souligné vermillon), accroche en italique, boutons « Qui suis-je »
   (contour encre, vers #approche) et « M'écrire » (jaune). À droite, la photo bras croisés (`portrait-contact.jpg`)
   dans un cadre arrondi, avec trois bulles blanches (Session de 60 min, Matériel fourni, Présentiel & en ligne)
   en bas à gauche ; sur téléphone, les bulles passent sous la photo. La barre de menu reste craie sur l'accueil.
   Le « M'écrire » de la barre est caché sur l'accueil jusqu'à la rubrique « Moi c'est Marie » ; « Accueil » ramène en haut.
2. « Moi c'est Marie » (ancre #approche, novembre 2026) : portrait entier (`portrait-marie.jpg`) et encadré arrondi de
   même hauteur sur fond craie foncé. Dans l'encadré : « Qui suis-je », « Moi c'est Marie » (« Marie » souligné vermillon,
   règle MotMisEnAvant de la charte), les 3 paragraphes écrits par Marie (karaté, six ans de salariat, méthode), avec ses sauts de ligne
   exacts sur grand écran (`<br className="saut" />`, masqués sous 1100 px),
   bouton jaune « Mes services » vers #accompagnement. Les pastilles Force/Endurance/Puissance/Mobilité sont retirées.
   Page À propos supprimée : c'est la seule présentation de Marie.
2 bis. « Ma méthode » (#methode, novembre 2026), fond blanc : « Ma méthode », « Pourquoi ça marche » (« marche » en
   vermillon), 4 principes numérotés en vermillon, puis « Vos objectifs » en 4 bulles jaunes : Transformation &
   Silhouette, Performance & Force, Condition physique & Endurance, Mental & Discipline (donnés par Marie).
3. Mes services (#accompagnement), fond craie foncé : « Mes services » puis « Trois façons de s'entraîner avec moi » sur
   une ligne, repères (Session de 60 min, Matériel fourni, Présentiel & en ligne) ; 3 cartes en bulles
   blanches qui se soulèvent au survol : photo, titre, « 4 à 16 personnes » / « 2 à 8 personnes » / « Domicile · Salle ·
   En ligne », phrase, prix « à partir de » et flèche ronde. Sur téléphone et tablette, cartes compactes.
4. « Les questions qu'on me pose » (#questions), fond blanc : « Avant de vous lancer » puis le titre sur une ligne ;
   6 questions qui s'ouvrent au clic : questions et réponses écrites par Marie (5 novembre 2026), reprises telles quelles.
   Réponse 2 : « …avant un retour au calme. » (durée retirée à la demande de Marie).
   La rubrique « Ma boîte à outils » (carrousel) est supprimée (BoiteOutils.jsx retiré).

**Bloc du bas** (`Pied.jsx`), encre, discret (5 novembre 2026, demandé par Marie : plus minimaliste) : sur une ligne
le logo, l'e-mail (la phrase « Basée à Houdan… » retirée à la demande de Marie),
Instagram / Facebook / TikTok en petites bulles ; sous un filet, « © année Rimaactive » et le lien « Mentions légales et
politique de confidentialité ». Ni menu des pages, ni bouton « M'écrire », ni grand titre « Contactez-moi ».

**Mes services (accueil, 6 novembre 2026)** : plus de prix (choix de Marie, crédit d'impôt services à la personne envisagé) ;
chaque carte mène à sa page, « Me contacter » (vermillon, 19 px gras) mène au formulaire avec l'offre cochée
(`/contact?offre=Entreprises`). Les prix des pages Entreprises / Duo et groupes / Individuel sont aussi masqués (6 novembre 2026, avec la mention
« Tarifs valables jusqu'au 30 avril 2027. TVA non applicable… ») : ils restent dans le code (`tarifs` des cartes),
il suffit de remettre `AFFICHER_TARIFS = true` dans `PageService.jsx` (et la mention `note`) pour les réafficher.

**Informations légales** (`/mentions-legales`, `InformationsLegales.jsx`) : une seule page en trois parties, Mentions
légales (#mentions), Politique de confidentialité (#confidentialite), Conditions générales de vente (#cgv). Les textes
des deux premières sont dans `MentionsLegales.jsx` et `Confidentialite.jsx` ; `/confidentialite` redirige vers
`#confidentialite`. Les CGV sont une trame : paiement, annulation, rétractation, certificat médical… sont « À compléter »
par Marie (ne rien inventer).

**Icône « Mon espace »** (haut à droite) : ouvre un message « En construction / Pour l'instant, rien n'est accessible
ici. » au centre de l'écran. Plus de page `/espace`.

**Pages Entreprises / Duo et groupes / Individuel** (`/entreprises`, `/communes`, `/particuliers`, gabarit
`src/components/PageService.jsx`, données dans `src/pages/*.jsx`), refaites le 31 octobre 2026 (mélange des
maquettes de refonte 2 et 3, couleurs de la 4) :
- en haut, un **bandeau photo** (la photo de la carte de l'accueil, voile encre) avec le nom de la page en grand
  (plus de lieux en jaune) ; sur Individuel, les onglets Présentiel / En ligne sont posés sur la photo à droite ;
  la barre de menu est transparente dessus, comme sur l'accueil ;
- dessous, les **cartes en pleine largeur**, blanches et encre, de même hauteur d'une page et d'un onglet à l'autre ;
  un pictogramme de la charte par formule, choisi par Marie : Active 60 entreprise, Active Day lieu, Active Duo
  groupe, Active Group extérieur, Active Solo barre, Active Flex kettlebell (en ligne : Start durée, Progress barre,
  Plus groupe). Sous les cartes, **centrées** : la liste cochée (lieu, « Matériel fourni : tapis, kettlebells, slam
  balls, etc. », « Déplacement inclus jusqu'à 20 km autour de Houdan (78) ») et les mentions de tarifs. Marie veut garder **3 pages distinctes** (mieux pour Google) ; pas d'encart « En ligne » dans
  l'onglet Présentiel (le bouton Présentiel / En ligne suffit).
- Sur ordinateur, bandeau + formules **remplissent exactement l'écran** : le bloc noir du bas n'apparaît qu'en
  défilant (demande de Marie du 2 novembre 2026 ; vérifier aussi en 1900 × 867, son grand écran). Cartes resserrées, liste « Compris » d'Active Flex
  sur deux colonnes. Les min-height des cartes sont en px avant le zoom automatique du site (`index.html`).
- Active 60, Active Day, Active Duo et Active Group ont « Compris pour chaque session », sur une colonne :
  Mobilité & Activation : 7 à 10 min, Corps de séance : 40 à 50 min, Retour au calme : 3 à 5 min (Marie, 5 novembre 2026).
- Survol à la souris des cartes de formules : la carte se soulève avec une ombre, le pictogramme grossit, « Choisir »
  passe en jaune (en craie sur la carte encre). Textes alignés au pixel près d'une carte et d'une page à l'autre.
- Entreprises : « 60 min · Ponctuel ou hebdomadaire », « Sur devis · Ponctuel » ; prix « À partir de 110 € par session »
  (180 € pour Active Day) ; plus de « Par séance » au-dessus ni de « Selon le nombre de personnes » dessous.
- Entreprises : Active 60 et Active Day ont la même structure : « Par séance / À partir de 110 € » (ou 180 €) /
  « Selon le devis et le nombre de personnes » (les tarifs 110 € de 4 à 8 pers. et 150 € de 9 à 12 ne sont plus affichés).
- Duo et groupes : Active Duo 85 € la séance (42,50 € par personne), Active Group 14 € par personne.
- Individuel (2 novembre 2026) : **trois formules seulement**, toutes sur la page ; le bouton Présentiel / En ligne
  **grise** les formules de l'autre mode (pas de clic). Les anciens programmes en ligne Start 35 € et Progress 40 €,
  et l'offre Bilan postural seule, sont retirés.
  - Active Start (« Séance à l'unité », présentiel) : 65 € domicile / 55 € salle, « Compris pour chaque session ».
  - Active Progress (« Suivi mensuel », présentiel) : 220 € domicile / 180 € salle (prix global, pas de prix par séance) ;
    Compris : Bilan initial & postural, Programme 100 % personnalisé, 4 sessions de coaching privé, Suivi hebdomadaire
    sur WhatsApp, Bilan de progression mensuel.
  - Active Plus (« Suivi trimestriel », en ligne) : 12 semaines, 240 €, « 80 € par mois pendant 3 mois » ; Compris :
    Bilan initial, Programme 100 % personnalisé, Suivi hebdomadaire sur WhatsApp, Bilan de progression mensuel.
  - En mode En ligne, pas de liste cochée sous les cartes (seulement les mentions).
- Duo et groupes : « 60 min · À domicile ou en extérieur » / « 60 min · En extérieur » ; « 85 € par session » et
  « 14 € par personne et par session » (plus de « Par séance » ni de « 42,50 € par personne »).
- Tailles identiques sur les trois pages : prix 56 px (44 px sur petit portable), tout le texte des cartes en 14 px,
  liste cochée 16 px, noms des formules 32 px.
- Déplacement inclus jusqu'à 20 km autour de Houdan (78). Tarifs valables jusqu'au
  30 avril 2027. TVA non applicable, art. 293 B du CGI.

**Page M'écrire** (`/contact`) (maquette de refonte 2) : le portrait bras croisés de Marie (`portrait-contact.jpg`,
nouvelle version envoyée le 2 novembre 2026, 1121 × 1403, qualité 92) sur un peu moins de la moitié gauche (0.8fr / 1.2fr) ; à droite
« Besoin d'en savoir plus ? », « Contactez-moi » (« moi » souligné vermillon), la phrase sur les déplacements (plus
l'e-mail, retiré à la demande de Marie le 5 novembre 2026), puis le formulaire (message plus haut) ; le « M'écrire »
jaune de la barre est caché sur cette page
(5 novembre 2026, demandé par Marie) Prénom et nom / E-mail / Téléphone (obligatoires) / Nom de l'entreprise (seulement
si « Entreprises » est choisi) / « Vous êtes intéressé(e) par » Entreprises · Duo et groupes · Individuel (bulles) /
Formule (facultatif, liste des formules de l'offre choisie, prise dans les pages) / Votre message (facultatif) /
case d'accord / Envoyer. Venant du bouton « Choisir » d'une carte (`?formule=Active Progress · Présentiel`),
l'offre et la formule sont déjà remplies ;
en bas seulement la ligne des mentions. Tient sur un écran d'ordinateur.
⚠️ Le formulaire **n'envoie rien** pour l'instant (simple message de confirmation) : à brancher
(Formspree ou autre) si Marie le demande.

**Aperçu de partage** : image prête dans `public/apercu-partage.jpg` (photo, « Coach sportive diplômée ·
Houdan (78) », « Marie Sillas »), balises og:title / og:description dans `index.html`. **Manque** og:image
et og:url, qui demandent l'adresse complète du site : Marie doit d'abord acheter son nom de domaine.

**Description pour Google** (`index.html`) : « Marie Sillas, coach sportive diplômée basée à Houdan (78) : … ».

## 6. Travail en cours

Rien en attente de mise en ligne. Les branches de maquettes (`maquette-*`, `approche-maquette1`,
`accueil-refonte`…) sont toutes fusionnées ou abandonnées.

## 7. Questions ouvertes à reposer à Marie

1. **Nom de domaine** (Marie doit l'acheter) : ensuite ajouter og:image et og:url dans `index.html`.
2. Confirmer les adresses **Facebook** et **TikTok** @rimaactive (dans `RESEAUX`, `src/components/liens.js`).
3. Brancher l'envoi du formulaire de contact (Formspree ou autre) ?
4. Textes repris de sa maquette, à confirmer : phrase de la case d'accord du formulaire.
5. Courte présentation « qui je suis » : elle n'a pas encore donné de texte (diplôme, parcours).
6. Taille du texte courant : la charte dit 18 px (« site-texte ») et 16 px (« corps ») ; le site est en 16 px. Corriger la charte ?
7. Mentions légales : SIRET, carte professionnelle, assurance RC pro, médiateur à compléter.

## 8. Ce que Marie a déjà dit (préférences)

- Aime : formules en cartes sur fond clair, pages courtes qui tiennent sur un écran, bouton « Choisir »
  sur chaque formule, cartes toutes de la même taille, textes de même taille dans une rubrique,
  bulles jaunes sur une seule ligne.
- N'aime pas : le look « cartoon » (photos penchées) ; texte trop gros ; photos coupées (vérifier les cadrages) ;
  qu'on change l'emplacement d'une photo sans le dire ; qu'on sorte de la charte.
- Veut voir des **maquettes en images** (captures) avant la mise en ligne, et une **seule image** par maquette complète.

## 9. Façon de travailler qui a bien marché

- Une branche par sujet, captures Playwright (Chromium préinstallé) envoyées à Marie, puis fusion
  `--ff-only` dans `main` et push quand elle valide. Vérifier la CI après chaque push.
- Commits signés `git -c user.name="Marie Sillas" -c user.email="marie.sillas@gmail.com"`.
- Serveur d'aperçu : `npx vite build` puis `npx vite preview --port 4173` en arrière-plan
  (il s'arrête tout seul après un moment, le relancer si besoin).
- Les maquettes de refonte complète (4 directions, HTML statique) sont sur la branche `maquettes-refonte`,
  dossier `maquettes/refonte/`. Marie a écarté la 1 ; elle a retenu des morceaux des 2, 3 et 4.
- Ne jamais enregistrer de captures d'écran dans le dépôt (c'est arrivé une fois).

- Marie a refusé le bouton « M'écrire » fixe en bas de l'écran sur téléphone : ne pas le remettre.


## Réorganisation du 9 novembre 2026 (demandée par Marie)

- **Menu** : Accueil · Individuel (`/particuliers`) · Groupes (`/groupes`, ancien `/communes` redirigé) · Entreprises · En ligne (`/en-ligne`).
- **Accueil** : inchangé, sans prix ; « Mes services » a 4 tuiles (Entreprises, Groupes 2 à 8 personnes, Individuel « Domicile · Salle »,
  En ligne avec la photo `service-en-ligne.jpg` envoyée par Marie) ; titre « Quatre façons de s'entraîner avec moi ».
- **Pages de service avec prix** (`AFFICHER_TARIFS = true` dans `PageService.jsx`) :
  Individuel : À domicile 70 € la séance, Suivi mensuel 260 €/mois (4 séances à domicile, programme personnalisé, suivi inclus),
  En salle 60 € ; Groupes : 70 € la séance (2 à 8 pers.) ; Entreprises : à partir de 120 € la séance, devis gratuit sous 48 h
  (bouton « Demander un devis ») ; En ligne : Active Plus 240 € les 12 semaines ou 3 × 80 € (programme, suivi hebdo, bilans).
  Sous les cartes : déplacements compris jusqu'à 20 km autour de Houdan, au-delà sur devis ; TVA non applicable, art. 293 B du CGI.
- **Supprimés** : Active Day, Duo, Active Start, Active Flex, Active Progress et tous les anciens prix. Aucune mention de crédit d'impôt.
- **Bas de page** : « Mentions légales » (mentions + confidentialité) et « CGV » (`/cgv`, page vide « en cours de rédaction »).
- **Haut de l'accueil (publié le 9 novembre 2026)** : photo de Marie entière contre le bord gauche (sans bulles), texte posé dessus
  à gauche ; à droite les captures de son outil de suivi, une à la fois, qui glissent vers la gauche (`CAPTURES` dans `Accueil.jsx`,
  styles `.heros--v3`). Pour l'instant des emplacements gris : remplacer par les images de Marie quand elle les envoie.

- **Ordre de l’accueil (9 novembre 2026)** : haut de page, Pourquoi ça marche, Mes services (4 tuiles), Les questions, Qui suis-je (en dernier).
  « Me contacter » des tuiles en encre (plus de vermillon). Le « M’écrire » de la barre apparaît dès qu’on quitte le haut de page.

- **Détail des formules (10 novembre 2026)** : un clic sur une carte (ou « Voir le détail + ») ouvre la formule en grand, fond blanc
  (`dialog.detail` dans `PageService.jsx`). Pour ajouter des rubriques : `detail: [[titre, texte], …]` dans la carte.

- **Offres au 10 novembre 2026** : À domicile Séance à l’unité 70 € · Suivi mensuel 260 €/mois (soit 65 € la séance) ; En salle Séance à l’unité 60 € ·
  Suivi mensuel 220 €/mois (soit 55 € la séance) ; Groupes 70 € la séance ; Entreprises sur devis ; En ligne Suivi mensuel 150 € les 3 mois ou 3 × 50 €.

- **Page unique « Mes offres » (`/offres`, `Offres.jsx`, 10 novembre 2026)** : menu Accueil · Mes offres ; bulles collantes Individuel · Groupes ·
  Entreprises · En ligne ; Individuel garde les boutons À domicile / En salle (2 cartes) ; les autres rubriques : photo + carte.
  Les anciennes adresses (/particuliers, /groupes, /entreprises, /en-ligne, /communes) mènent à leur rubrique. Les formules restent
  dans Particuliers.jsx, Groupes.jsx, Entreprises.jsx, EnLigne.jsx (le formulaire de contact s’en sert aussi).

## Barre de menu et page M'écrire (10 novembre 2026, choisis par Marie en mode live)

- **Menu** (`Entete.jsx`, `.nav__lien`) : mots simples, 14 px, en petites pilules de 30 px ; la page en cours est une pilule
  encre, texte craie ; au survol, le jaune monte du bas et le mot « roule » vers le haut (son double, `data-texte`).
  Plus de soulignement vermillon dans le menu (Marie trouve qu'il y en a déjà beaucoup sur le site).
- **« M'écrire »** de la barre (`.entete__ecrire`) : pilule jaune 32 px, minuscules 14 px, la flèche dans une pastille encre
  qui tourne au survol.
- **Page M'écrire** (`Contact.jsx`) : l'offre d'abord (bulles), puis Formule | Prénom et nom, puis E-mail | Téléphone
  (+ Nom de l'entreprise sur la même ligne si « Entreprises » est coché : rien ne bouge). Champs plus doux : contour fin
  couleur filet, coins 10 px, intitulés en 600 ; bulles d'offre sans gros contour (la cochée en encre).
  La case d'accord et « Envoyer » sont sur la même ligne ; « Envoyer » : petite pilule jaune de largeur fixe (118 px),
  la flèche n'apparaît qu'au survol, sans rien décaler. Sur ordinateur, la photo descend jusqu'en bas et la page ne défile
  pas : la ligne des mentions est posée en bas, à droite de la photo (`.pied--mentions` en position fixe ≥ 900 px).
- Écart à la charte accepté par Marie : le contour des champs de M'écrire est en filet (plus clair que le gris contrôle).

## Règle de mise en ligne (10 novembre 2026)

Marie a demandé : **rien en ligne ni sur GitHub sans son accord écrit**, et une image avant / après avant toute modification
définitive. Cette règle remplace « Mise en ligne sans demander » de CLAUDE.md.
## Changements du 11 et 12 novembre 2026 (choisis par Marie en mode live)

- **Barre de menu** : fond encre sur toute la largeur, logo craie ; le menu (Accueil, Mes offres) est à droite ; page en cours
  en pilule craie, au survol le jaune monte et le mot roule. « M'écrire » est collé au menu, séparé par un trait fin, en texte
  craie avec la flèche dans une petite pastille jaune. Quand « M'écrire » est caché (haut de l'accueil, page M'écrire),
  il ne garde plus sa place : le menu se colle à droite, puis « M'écrire » se déplie en glissant et pousse le menu.
- **Haut de l'accueil** : « Marie Sillas » sur une ligne ; boutons « M'écrire » (jaune, flèche en pastille encre)
  puis « Qui suis-je » (contour craie, vers #approche).
- **Mes offres** : la fin de page (photo + « Vous hésitez entre deux formules ? ») est supprimée ; il ne reste que la mention
  « TVA non applicable, art. 293 B du CGI. », discrète.

- **Prix du 12 novembre 2026 (validés et publiés par Marie)** : Individuel (à domicile seulement, « En salle » retiré pour l'instant) :
  Séance à l'unité 70 € la séance, « soit 35 € après crédit d'impôt » ; Suivi mensuel « 60 € × 4 séances », « soit 30 € la séance après
  crédit d'impôt » (plus de total par mois). En ligne : 45 € par mois, « soit 135 € les 3 mois », « Engagement de 3 mois » sous le titre.
  Déplacements compris jusqu'à 20 km autour de Houdan (plus de « au-delà sur devis »). Sur les cartes de « Mes offres », seulement
  « Voir le détail » ; « Choisir cette formule » est dans le détail. Le crédit d'impôt est désormais affiché, à la demande de Marie.

- **Mentions légales complétées (12 novembre 2026, validé par Marie)** : adresse 26 rue d'Epernon 78550 Houdan, SIRET, TVA, diplôme
  (CQP Instructeur Fitness), carte pro en cours (SDJES des Yvelines, numéro à ajouter à réception), assurance Hiscox, messagerie Outlook.
  **Exception à la règle « pas de téléphone »** : le numéro de Marie figure uniquement dans les mentions légales, à sa demande.
  Restent à compléter : médiateur de la consommation ; service d'envoi du formulaire à ajouter dans la confidentialité quand il sera branché.
  La rubrique « Données personnelles » des mentions (doublon du lien vers la politique) est supprimée.

## Espace client (12 novembre 2026, sur la branche espace-client-spec, pas en ligne)

Espace connecté pour les clients (programme, séances, charges) et pour Marie (coachés, banque d'exercices, éditeur de
programme). **Rien n'est en ligne ni sur GitHub** : tout est sur la branche `espace-client-spec`, `main` n'est pas touché.
Conception : `docs/superpowers/specs/2026-11-12-espace-client-design.md` ; plan : `docs/superpowers/plans/2026-11-12-espace-client.md`.
Pour mettre en route (Firebase, Vercel, rôle coach) : **`docs/espace-mise-en-route.md`**.

- **Où sont les fichiers** : écrans dans `src/espace/` (`coach/` pour Marie, `client/` pour les clients, `donnees/` pour les calculs
  purs, `depots.js` pour Firestore / Storage / API, `espace.css` pour les styles). Routes `/espace/*` chargées à la demande
  (`lazy()` dans `src/App.jsx`) : le site vitrine ne charge **jamais** Firebase. API serveur dans `api/` (`inviter.js`,
  `supprimer-client.js`, `_admin.js`), règles dans `firestore.rules` et `storage.rules`, rôle coach avec
  `scripts/definir-coach.mjs`. Tests : `tests/donnees` (purs), `tests/regles` (émulateurs), `tests/api`.
- **Lancer en local** (Java 21 requis pour les émulateurs) : `npx firebase emulators:start --project demo-rimaactive --only firestore,storage,auth`
  puis, dans un autre terminal, `VITE_FIREBASE_EMULATEURS=1 npm run dev`. Aucune vraie clé n'est utilisée.
- **Vérifier** : `npm test`, `npm run test:fuseaux` (dates sous d'autres fuseaux), `npm run test:regles` (lance les émulateurs tout seul),
  `npm run build`. La CI (`.github/workflows/ci.yml`) fait la même chose, Java 21 compris.
- **Secrets** : seulement dans Vercel. `VITE_FIREBASE_*` (publiques) et `FIREBASE_SERVICE_ACCOUNT` (JSON secret) ; ajouter
  `FIREBASE_STORAGE_BUCKET` (obligatoire) avec le nom du bucket affiché dans la console (les projets récents finissent par
  `.firebasestorage.app`) : sans lui, la suppression d'un client s'arrête avant d'effacer quoi que ce soit (erreur 500
  `configuration`). Ne jamais coller une clé dans la discussion.
- **Sécurité** : les règles n'ouvrent rien à un compte sans rôle (`client` ou `coach`) ; l'inscription libre doit aussi être
  fermée dans la console (guide, étape 3). Suppression d'un client : photos, puis séances et programmes, puis compte, puis
  profil (relançable après une panne). Invitation : si l'écriture du rôle ou du profil échoue, le compte créé est supprimé.
- **Déconnexion** (`seDeconnecter()` dans `src/espace/firebase.js`) : efface la copie hors ligne (IndexedDB) et recharge.
- **Données** : dates de programme en jours locaux `AAAA-MM-JJ` (chaînes). Une séance faite a l'identifiant `programme_séance` :
  un double appui sur « Fin de séance » ne crée qu'une séance.
- **Confidentialité** : `src/pages/Confidentialite.jsx` contient un **brouillon** (Google Firebase comme prestataire, données de
  l'espace, stockage de session, durées). À relire par Marie. La date « mis à jour le » (`InformationsLegales.jsx`, `miseAJour`)
  n'a pas été changée : à régler le jour de la publication.
- **Textes écrits par Claude à faire valider par Marie** : textes de l'espace (écrans, messages d'erreur), modèle d'e-mail
  d'invitation du guide, accord santé, brouillon de confidentialité.

**Décisions qui restent à Marie avant toute mise en ligne**
1. **HDS** : le suivi de la douleur et du ressenti est une donnée de santé. Faire valider, avant d'inviter de vrais clients, si
   l'hébergement choisi suffit ou s'il faut un hébergeur certifié HDS. En attendant, comptes de test seulement.
2. **Vercel Pro** : le forfait gratuit (Hobby) est non commercial ; passer en Pro avant la mise en service.
3. Créer le projet Firebase (Blaze avec alerte de budget d'abord, puis Firestore et Storage en `europe-west`), renseigner les variables
   Vercel (`FIREBASE_SERVICE_ACCOUNT` en « Sensitive », donc non relisible), déployer les règles et les index, donner le rôle coach
   (tout est décrit dans le guide). Claude peut déployer les règles ; `definir-coach.mjs` est lancé par Marie elle-même sur son ordinateur
   (la clé ne passe jamais par la discussion). Firebase Authentication n'a pas de région réglable : le texte
   de confidentialité ne doit affirmer l'hébergement UE que pour Firestore et Storage, une fois la région réellement choisie.
4. Valider la confidentialité, puis donner son **accord écrit** après avoir vu les captures avant / après.

## Espace coaché (13 novembre 2026, sur la branche espace-client-spec, pas en ligne)

Les écrans du coaché ont été refaits d'après la **maquette de Marie** (`Main.dc.html`, dans son artefact de design) : mise en page,
textes, tailles et couleurs de la maquette font foi. **Rien n'est en ligne ni sur GitHub.** Conception :
`docs/superpowers/specs/2026-11-13-espace-coache-maquette-design.md` ; plan : `docs/superpowers/plans/2026-11-13-espace-coache-maquette.md`.

- **Coque** (`src/espace/coque/Coque.jsx`) : barre noire (logo, liens selon le rôle, rond du compte avec menu « Déconnexion ») et pied
  de l'espace. Elle remplace l'ancienne barre du bas.
- **Style adouci** : toutes les valeurs (champs 1 px, rayon 10 px, cases, notes d'effort, pastilles, titres repliables) sont des
  variables `--ec-*` dans **un seul fichier**, `src/espace/coache.css`. Pour changer le style, on change là, pas dans les écrans.
  La barre noire, la carte noire, le jaune, le vermillon et le focus 2 px encre n'ont pas bougé.
- **Écrans** (`src/espace/client/`) :
  - tableau de bord (`TableauDeBord.jsx`) : avatar, « Bonjour, », avancement « Séance n sur N », carte noire de la prochaine séance,
    onglets « Cette semaine » (`CetteSemaine.jsx`) et « Ma progression » (`MaProgression.jsx`, rubriques repliables : mes mesures,
    mes photos, mes charges, mes séances) ;
  - « Mon programme » (`MonProgramme.jsx`) : blocs (en cours, terminé, à venir) puis semaines et séances ;
  - séance (`Seance.jsx`, `BlocSeries.jsx`, `BlocResultat.jsx`) : force (séries, EMOM, Tabata, AMRAP) et course ; fenêtre « Consignes »
    (`Consignes.jsx`, photos et consignes de l'exercice) ; fin de séance (`FinDeSeance.jsx`, effort de 5 à 10, ressenti, commentaire).
  - Calculs purs dans `src/espace/donnees/progression.js` (avancement, bloc en cours = le plus récent publié dont la date de début est
    passée, semaine, mesures lues « à la française » : 72,5).
  - Retirés : `Accueil.jsx`, `Programme.jsx`, `MesCharges.jsx`, `ExerciceSeance.jsx` ; les anciennes règles `.client-*` de `espace.css`
    qui n'étaient plus utilisées ont été supprimées (les écrans du coach et du coaché sont restés identiques, image par image).
- **Nouvelles données** (règles Firestore et Storage mises à jour, testées) :
  - `utilisateurs/{uid}` : champ `avatar` (chemin Storage `clients/{uid}/profil/<fichier>`) ; sous-collections `mesures` (poids, tour de
    taille, etc., nombres ou vides) et `photos` (chemin Storage `clients/{uid}/…`). Photos réduites avant envoi ; les photos d'iPhone (HEIC)
    ou trop lourdes sont refusées avec les mêmes messages que la banque d'exercices.
  - `seancesFaites` : `notes` (note par exercice), `blocs` (résultat par bloc, `resultat` et, pour l'AMRAP, `reps`), `commentaire`,
    `effort` de 5 à 10 (facultatif), course : `fc` et `zones` (Z1 à Z5, en %). Le champ `douleur` n'est plus demandé (les anciennes
    séances le gardent). Une carte vide n'est jamais envoyée avec `merge`, pour ne pas effacer ce qui est déjà enregistré.
  - La suppression d'un client efface aussi mesures, photos et avatar.
  - Écriture hors ligne : l'enregistrement part tout de suite, le message dit « Enregistré sur votre téléphone, envoyé au retour du réseau. ».
- **Ce qui reste côté coach** (non refait, inchangé) : écrans de Marie (mes coachés, banque d'exercices, éditeur de programme, fiche
  client). Elle ne voit pas encore le commentaire ni les notes par exercice du coaché, ni les mesures et photos de progression. Les champs
  « Effort visé » de la course et « Matériel » n'existent pas dans le programme : leurs zones sont masquées côté coaché jusqu'à ce que
  l'éditeur les propose.
- **Rappel HDS** : le ressenti, le commentaire, l'effort, la fréquence cardiaque, les mesures du corps et les photos de progression sont
  des données de santé, plus nombreuses qu'avant. La question de l'hébergeur certifié HDS (voir ci-dessus) est donc plus pressante :
  comptes de test seulement tant qu'elle n'est pas tranchée, et la confidentialité doit citer ces nouvelles données.
- **Vérifié** : `npm test` (107), `npm run test:vercel`, `npm run test:fuseaux`, `npm run test:regles`, `npm run build` ; planches
  maquette / construit des sept écrans, à 1280 et à 390 px, aucun défilement horizontal.

**Décisions prises pendant le chantier** (à confirmer ou changer par Marie)
1. « Mes charges » vit dans « Ma progression » (plus d'écran séparé).
2. Quand la maquette et le plan se contredisent, la **maquette gagne** : message de mesures vides « Remplissez au moins une mesure. ».
3. Course : « FC moyenne » et « Temps passé par zone » sont à saisir, comme dans la maquette.
4. AMRAP : deux champs, « Tours complets » et « Reps en plus », comme dans la maquette.
5. L'effort n'est pas obligatoire pour enregistrer la séance (la maquette l'autorise).
6. Après « Enregistrer ma séance », la séance est **en lecture seule** (pas de « Mettre à jour ma séance » de la maquette), pour garder des
   données fiables côté coach. À rouvrir si Marie veut pouvoir corriger.
7. Style adouci conservé sur les titres de bloc et « Mon résultat » (Marie avait demandé moins de contraste).
8. Dates de « Mes séances » comme dans le code de la maquette (« Jeu. 12 nov. ») ; graphiques à 6 points pour tenir à 390 px.
9. « Mes séances » n'affiche pas le segment « RPE séries » de la maquette ; sans distance ni temps, une course n'affiche pas de bilan.

**Textes écrits par Claude, à faire valider par Marie** (les autres textes viennent de la maquette)
- Mesures : « Indiquez des nombres, par exemple 72,5. » ; « Ajoutez une deuxième mesure pour voir votre évolution. ».
- Progression : « Envoi en cours… » ; « Impossible de charger vos photos. Vérifiez votre connexion. » et « … vos mesures. … » ;
  « Enregistré sur votre téléphone, envoyé au retour du réseau. » ; « Pas de connexion internet. Vérifiez votre réseau. ».
- Mon programme : « 1 séance faite sur 12 » / « 0 séance faite sur 12 » (singulier, la maquette met toujours le pluriel) ;
  « Votre prochain bloc apparaîtra ici. » ; libellés pour lecteurs d'écran « Bloc n, En cours · … », « Semaine n, en cours »,
  « Séance n, titre, statut ».
- Séance : « Pas encore de photo pour cet exercice. » ; « Séance introuvable » et « Cette séance n'est plus dans votre programme… » ;
  « Marie n'a pas encore ajouté d'exercice à cette séance. » ; « Exercice retiré du programme » / « Marie a retiré cet exercice… » ;
  « Notes enregistrées sur votre téléphone… », « Séance enregistrée sur votre téléphone… », « Vos notes n'ont pas pu être envoyées… »,
  « Séance déjà enregistrée. » ; libellés pour lecteurs d'écran « Voir les photos et consignes : {nom} », « Fermer la fiche ».
- Coque : « Mon compte » et « Rimaactive, mon espace » (lecteurs d'écran seulement).

## Vitrine : tailles et finitions (13 novembre 2026, proposition sur espace-client-spec, pas en ligne)
- **Plus d'agrandissement automatique** (le script de `index.html` ne zoome plus) : les tailles de la charte partout ;
  le contenu prend la largeur de l'écran (1240 px au moins, sinon toute la largeur moins la marge, variable `--largeur` dans `styles.css`) ;
  titres de rubrique fluides de 36 (téléphone) à 44 px, titres de page de 36 à 55 px. Chaque rubrique tient toujours dans un écran
  (vérifié en 1280 × 620, 1536 × 692, 1900 × 867, 1920 × 1080). `window.__rimaZoom` reste (sans effet) pour l'espace, coach compris.
- **Finitions** (bloc « Tailles et finitions de la vitrine » à la fin de `styles.css`, apparitions dans `Layout.jsx`) : apparition
  en fondu des rubriques, sélection et curseur aux couleurs de la charte, appui sur les boutons, trait vermillon des onglets qui s'élargit,
  détail d'une formule qui monte au lieu de grossir. Rien n'est changé dans les textes, les photos ou l'ordre.
- Si Marie refuse : annuler ce seul commit (`git revert`).

## Une seule structure partout, espace coach refait (13 novembre 2026, propositions sur espace-client-spec, pas en ligne)
- **Mise à l'échelle** (`index.html`) : jusqu'à 1536 × 720 (l'écran de Marie), les tailles de la charte ; au-delà, tout grandit
  en proportion, 1,5 fois au plus (2 fois sur les écrans de 3000 px et plus, 4K à 100 %). Seulement sur le site vitrine : l'espace (connexion, coaché, coach) reste à ses tailles normales sur tous les écrans,
  pour une vue d'ensemble (demande du 13 novembre 2026). Largeur du contenu : 1240 px.
- **Une seule barre de menu** (`Entete.jsx`), utilisée aussi par l'espace (`Coque.jsx`, `Squelette.jsx`) : 64 px, logo 128 px, menu en 15 px.
  Dans l'espace coach, « Mes coachés » et « Banque d'exercices » sont dans la barre ; sur téléphone, l'espace garde ses pages sur une 2e ligne.
  Un seul pied de page (`Pied.jsx`) partout.
- **Espace coach refait** (`espace.css`, `MesCoaches.jsx`, `FicheClient.jsx`) : cartes de coachés (initiales, statut, barre d'avancement),
  fiche client en deux colonnes, style adouci (contours fins et clairs, « Actif » en pastille claire à point vermillon).

## Dimensions, dernière décision (13 novembre 2026, proposition sur espace-client-spec)
- **Plus aucun agrandissement automatique**, ni sur le site ni dans l'espace : les tailles de la charte sur tous les écrans
  (demande de Thomas : « les mêmes dimensions que l'espace »). Les règles « 1,5 fois / 2 fois » ci-dessus sont abandonnées.
- **Hauteur d'un écran limitée à 880 px** (`--ecran` dans `styles.css`) : jusqu'à 880 px de haut (l'écran de Marie compris),
  chaque rubrique remplit l'écran comme avant ; au-delà, les rubriques ne remplissent plus l'écran et s'enchaînent,
  sans aimantation au défilement. Écart à la règle « une rubrique = un écran » : à faire valider par Marie.

## Mise en ligne de l'espace client et coach (13 novembre 2026)

Thomas a confirmé l'accord écrit de Marie (« tout est bon ») : la branche `espace-client-spec` a été avancée dans `main`
(fusion `--ff-only`) et poussée. Avant la fusion : `npm test` (125), `npm run test:fuseaux`, `npm run test:vercel`,
`npm run test:regles` (88) et `npm run build` passent.
- **À faire dans la console Firebase si ce n'est pas déjà fait** : coller `firestore.rules` (bilans, notes privées, modèles).
- **E-mail d'invitation** : la console Firebase refuse de modifier les modèles d'e-mail sur ce projet. Le modèle aux couleurs
  du site est prêt (`docs/email-invitation.html`, logo blanc dans `public/email/`) ; piste : le faire envoyer par le site
  (service d'envoi + lien `generatePasswordResetLink`), pas encore fait.

## Animation d'ouverture sur toutes les pages (14 novembre 2026, branche `animations-pages`, pas en ligne)
- Les pages du coach (Mes coachés, Banque d'exercices, fiche d'exercice, Programmes, modèle, fiche d'un coaché) et « Compte non activé »
  arrivent comme celles du coaché : fondu et légère montée de 8 px (`.ec-main > .section` dans `coache.css`) ; fondu seul si
  l'appareil demande moins d'animations. Vérifié page par page : site vitrine (fondu), connexion, accord, coaché, coach, onglets
  d'un coaché, séance ouverte dans l'éditeur : toutes ont une animation d'ouverture.

## Logo à gauche, phrase du haut plus grande, site qui remplit les grands écrans (14 novembre 2026, branche `claude/intelligent-turing-ibefvz`, pas en ligne)
Demande de Marie (capture d'un écran de 1905 px de large) : logo « trop décalé », phrase « Coach sportive diplômée · Houdan (78) &
alentours » trop petite, bande beige sous le haut de page, « quitte à grossir un peu les typos ».
- **Barre de menu du site vitrine** : elle va d'un bord à l'autre (`.entete--site`, posé par `Entete.jsx` hors de `/espace`) ; le logo
  est aligné sur « Marie Sillas ». Dans l'espace, la barre reste alignée sur le contenu.
- **Phrase du haut de l'accueil** : 13 px sur l'écran de Marie au lieu de 11 (11 px gardés sur les petits ordinateurs, où la photo est
  plus étroite).
- **Agrandissement remis sur le site vitrine seulement** (script de `index.html`, comme avant le 13 novembre) : jusqu'à 1536 × 720 les
  tailles de la charte ; au-delà tout grandit en proportion, 1,5 fois au plus (la règle « 2 fois en 4K » n'est pas reprise).
  `--ecran` revient à la hauteur réelle de l'écran : la limite de 880 px est supprimée, chaque rubrique remplit de nouveau l'écran.
  L'espace (connexion, coaché, coach) garde ses tailles normales. Ceci remplace « Dimensions, dernière décision » ci-dessus.


## Individuel : bouton « À domicile » / « À la salle » remis, nouveaux prix, « Compris » partout (14 novembre 2026, pas en ligne)
Demande de Marie. Branche `claude/intelligent-turing-ibefvz`, en attente de son « ok ».
- **À domicile** : 70 € la séance (« soit 35 € après crédit d'impôt » gardé, à confirmer par Marie) ; suivi mensuel 200 € par mois, soit 50 € la séance.
- **À la salle** : 60 € la séance ; suivi mensuel 180 € par mois, soit 45 € la séance. Pas de crédit d'impôt affiché, et la ligne
  « Déplacements compris » ne s'affiche pas sur cet onglet. Les trois points « Compris » de la séance sont ceux de la séance à domicile.
- Sous le titre Individuel : « À domicile ou à la salle ». « Compris pour chaque séance » devient « Compris » sur toutes les cartes.
- Le formulaire M'écrire propose les quatre formules Individuel (il lit `page.cartes`).

## Tailles « comme avant », sans agrandissement (14 novembre 2026, pas en ligne, en attente du « ok » de Marie)
Marie, après la mise en ligne de l'agrandissement : « C'est un peu trop gros, réduis un peu les textes, le logo, etc. comme avant ».
- L'agrandissement automatique est de nouveau retiré (`index.html`) : tailles de la charte sur tous les écrans.
- Gardé : le logo à gauche (`.entete--site`), la phrase du haut à 13 px, et `--ecran: 100svh` sans limite de 880 px : chaque
  rubrique remplit l'écran en hauteur (pas de bande beige), le contenu reste à sa taille, centré dans la rubrique.
- Les offres Individuel (bouton « À domicile » / « À la salle », nouveaux prix, « Compris ») sont en ligne (accord de Marie).

## Décision finale de Marie sur les dimensions (14 novembre 2026) : « tout comme avant »
Après essai en ligne de l'agrandissement puis de la version sans agrandissement, Marie choisit de revenir à l'état du 13 novembre :
pas d'agrandissement, logo dans la largeur du contenu (1240 px centrés), hauteur d'un écran limitée à 880 px (bande craie sous le
haut de page sur les grands écrans : acceptée). **Seule la phrase du haut de l'accueil reste plus grande** (13 px au lieu de 11).
Les deux sections précédentes (barre d'un bord à l'autre, `--ecran: 100svh`, agrandissement) sont donc annulées. Ne pas les reproposer.

## Ma progression et « prévu / fait » du coach (15 novembre 2026, en ligne, accord écrit : « ok », « mets sur main »)
- **Ma progression** (coaché) : « Mes records » en carte blanche comme les chiffres clés (le fond jaune reste seulement sur l'écran de
  fin de séance) ; « Mes charges » utilise le graphique du coach (`Courbe` de `coach/FicheClient.jsx` : courbe, bulle au survol, au
  doigt et au clavier), 8 séances au plus. La donnée reste la **meilleure charge par séance** (pas le tonnage).
- **Coach, Vue d'ensemble d'un coaché** : liste « Dernières séances » (5, puis « Voir les séances plus anciennes »). Une ligne par
  séance (`SeanceFaite`) : rond noir coché ou rond vermillon avec le nombre d'exercices à regarder, verdict en une phrase ; en ouvrant,
  seulement les écarts (`Ecarts`), « Tout voir » pour chaque exercice, puis commentaire du coaché et réponse. La plus récente s'ouvre
  seule s'il y a un écart ou une douleur. Même verdict et mêmes écarts dans la fenêtre d'un jour du calendrier (« Historique »).
- **Calcul** : `src/espace/donnees/ecarts.js` (`comparerSeance`), tests `tests/donnees/ecarts.test.js`. « À regarder » = séries
  manquantes, répétitions en moins, charge plus basse, exercice pas fait ; plus lourd que prévu = bonne nouvelle. Répétitions en durée
  (« 45 s ») non comparées ; blocs EMOM / AMRAP / TABATA / HIIT : une ligne par bloc d'après « Mon résultat ».
- **Vérifié** : `npm test` (161), `npm run test:fuseaux`, `npm run test:vercel`, `npm run build`. Captures faites avec des données
  d'essai sur les vrais composants ; la fenêtre du calendrier et la page entière du coach n'ont pas été capturées avec un vrai compte.

## Retouches vitrine (15 novembre 2026, accord écrit : « Ok pousse »)
- **Accueil, écrans de l'espace** (`EcransEspace.jsx`) : ordre Tableau de bord, Mon programme, Séance, Ma progression, Messages ;
  les titres sont ceux des pages de l'espace (étiquette et vignettes).
- **Qui suis-je, ordinateur** : la photo prend exactement la hauteur de l'encadré (largeur fixée, photo recadrée, visage en haut).
- **M'écrire** : « Basée à Houdan… » sur une ligne à partir de 1280 px (taille calée sur la largeur de la colonne) ; en dessous, deux
  lignes équilibrées. Une offre qui n'a qu'une formule (Groupes, Entreprises, En ligne) la choisit d'office, y compris avec `?offre=`.
- **Vérifié** : `npm test` (161), `npm run build`, mesures à 1280, 1440 et 1905 px. Téléphone non revérifié (retouches d'ordinateur).

## Textes de Marie, accueil et Mes offres (16 novembre 2026, en ligne, accord écrit : « ok »)
Deux PDF de Marie (« Page d'accueil », « Page Mes offres »), appliqués tels quels.
- **Accueil** : « Votre espace », titre « Un suivi complet de votre programme et de vos entraînements sur ordinateur et mobile », tuile
  « Messages » retirée des écrans (`EcransEspace.jsx`) ; « Pourquoi ça fonctionne ? » et nouveaux principes ; Mes services dans l'ordre
  Individuel, En ligne, Groupes, Entreprises, « Découvrir », surtitre vermillon au-dessus du titre ; questions (réponse du déroulé,
  « que vous », nouvelle question sur le coaching en ligne) ; « questions » en vermillon sans trait ; nouveaux textes de « Moi c'est Marie ».
- **Mes offres** : même ordre, plus de sous-titre. Individuel : séance à l'unité 65 € (domicile) / 60 € (salle), « Suivi hebdomadaire »
  50 € / 45 € la séance (facturation mensuelle), bouton « À domicile » / « En salle ». En ligne : minimum 2 mois, 45 € par mois.
  Groupes : 15 € à 30 € par personne. Entreprises : fond noir, sur devis. Les puces de « Compris » sont le pictogramme de l'offre
  (`puce` : kettlebell, `barbell`, `haltere` dessiné dans `Picto.jsx`) ; `pointsCourts` : intitulé seul sur la carte, explication dans le détail.
- **À confirmer par Marie** : la mention du crédit d'impôt a disparu (absente du PDF) ; les textes « Pour qui ? » du suivi hebdomadaire
  et d'En ligne sont de Claude. Le logo qui bougeait vers « M'écrire » n'est plus reproductible (place réservée à la barre de défilement).

## Fond coloré et cartes sans dégradé (16 novembre 2026, en ligne, accord écrit : « ok »)
- **Fond** : les lumières jaune et rose du style verre (`body::before`, `src/verre.css`) étaient cachées. Deux causes : le fond foncé de
  `html` (place de la barre de défilement) faisait peindre la craie de `body` par-dessus → `body { isolation: isolate }` ; et dans
  l'espace connecté, `.ec-coque` avait un fond craie plein → rendu transparent. Ne pas retirer ces deux règles.
- **Cartes** : plus de dégradé chaud à l'intérieur (choix de Thomas : « ça fait beaucoup » avec le fond) ; le reflet blanc qui suit la
  souris reste, comme le vert des séances faites. Ne pas reproposer le dégradé dans les cartes.
- **Piège** : pour vérifier le fond, regarder une capture (ou chercher les éléments à fond plein) ; tester seulement que la règle CSS
  existe ne prouve pas qu'on la voit.
- **Outils d'essai** (machine temporaire, à refaire si elle est recréée) : `/tmp/claude-0/relance.sh` (émulateurs, données de démo,
  site sur le port 4202), `scratchpad/outils/semer.mjs`, `scratchpad/glass/tour.cjs` (15 pages) et `tout.cjs` (23 clics rejoués).

## Couleurs du fond plus fortes, survol jaune dans la barre (16 novembre 2026, en ligne, accord écrit : « ok »)
- **Fond** (`body::before`, `src/verre.css`), réglage final de Thomas après quatre essais le même jour : jaune du haut .30, jaune du bas .19,
  et à gauche un rouge orangé `rgba(255, 84, 40, .31)` plus large et plus haut (le rose pâle d'avant ne se voyait pas à côté du jaune ;
  les deux doivent se voir à égalité).
  Plus fort (.40 / .30) : « un peu fort ». Ne pas remonter sans demande.
- **Barre de menu, ordinateur** : au survol, la pilule du lien passe en jaune, texte encre (simple changement de couleur en 0,15 s, sans
  glissement ni texte qui défile : ces animations ont été retirées le matin même à la demande de Thomas). La page en cours garde sa pilule blanche.

## Mes offres : cartes d'Individuel alignées (16 novembre 2026, en ligne, accord écrit : « ok »)
Les deux cartes côte à côte partagent les mêmes rangées (`grid-template-rows: subgrid`, fin de `src/styles.css`) : nom, durée, prix,
trait, « Compris », liste et bouton à la même hauteur, même si une carte a une ligne de plus sous le prix. Le prix est calé en haut,
à la hauteur du nom. Mesuré à 1600, 1280 et 960 px sur les deux onglets. Navigateur sans sous-grille : affichage d'avant.

## Téléphone et Mes offres (16 novembre 2026, en ligne, accord écrit : « ok »)
- **Barre du bas (téléphone, espace)** : plus de transition sur les liens (`transition: none`). Avec une transition, le texte passait au
  noir avant l'arrivée de la pastille blanche : noir sur noir pendant un quart de seconde. Ne pas remettre de transition.
- **Fond sur téléphone et tablette** (≤ 960 px) : lumières plus petites et environ moitié moins fortes (« trop coloré »). Ordinateur inchangé.
- **Mes offres** (demandes de Marie) : le bouton des cartes est « Choisir cette formule » (`CarteOffre`, propriété `direct`), qui mène à
  `/contact?formule=…` avec l'offre et la formule cochées ; plus de « Voir le détail » ni de fenêtre de détail sur cette page
  (`DetailOffre` reste dans `PageService.jsx`, non utilisé par Mes offres). En salle : « Déplacements compris jusqu'à 20 km autour de
  Houdan » sous les cartes. Suivi hebdomadaire : « Minimum 2 mois » seul. Groupes : carte à gauche, photo à droite (`inverse`).
- **À confirmer par Marie** : les textes « Comment ça se passe ? » et « Pour qui ? » ne sont plus visibles ; « Déplacements compris » en salle.

## Fond adouci, calendrier de 3 semaines, modèles de séance (16 novembre 2026)
- **Fond, ordinateur** : un quart moins vif (« un peu trop vives ») : jaune .23 et .14, rouge orangé .24 (même équilibre). En ligne.
- **Vue d'ensemble d'un coaché** : « Dernières séances » remplacé par un calendrier de 3 semaines (`Calendrier3Semaines`,
  `src/espace/coach/OngletsCoache.jsx`) : semaine dernière, en cours, prochaine ; séances prévues du programme (faite ✓, à faire,
  pas faite ✕), séances faites et bilans jour par jour (un jour se touche pour le détail) ; flèches pour remonter le temps.
  **Onglet Historique retiré** (`/historique` ramène à la Vue d'ensemble). En ligne ; relief des jours renforcé ensuite (local).
- **Modèles de SÉANCE à la place des modèles de programme** (demande de Thomas, choix : anciens modèles supprimés, panneau à gauche,
  trois façons de créer) :
  - Rangés dans la collection `modeles` avec `genre: 'seance'` et `seance: {…}` (aucune règle Firestore à changer).
    Données : `src/espace/donnees/modelesSeance.js` (+ tests). Les anciens modèles de programme (sans `genre`) ne s'affichent plus ;
    la page Modèles propose « Les supprimer » (avec confirmation) s'il en reste.
  - **Page Modèles** : cartes de séances types (type, nom, exercices, durée, blocs), recherche, filtre par type, Modifier / Dupliquer /
    Supprimer, « ＋ Nouveau modèle de séance ». « Affecter un modèle de programme à un coaché » n'existe plus.
  - **Éditeur d'un modèle** (`/espace/coach/modeles/:id`, `EditeurModeleSeance.jsx`) : le même écran que la création de séance.
  - **Grille du programme** : panneau « Modèles de séance » à gauche (repliable, mémorisé), on glisse un modèle dans une semaine
    (ou ＋ pour choisir la semaine) : la séance ajoutée est une copie indépendante (Annuler possible). Glisser une séance de la grille
    sur le panneau l'enregistre comme modèle ; aussi « Enregistrer comme modèle » dans le menu ⋯ d'une séance et en haut d'une séance.
  - « Partir d'un modèle » / « Enregistrer ce programme comme modèle » sont retirés de la barre du programme.

## Messagerie retirée (16 novembre 2026, demande de Thomas : « on n'en a plus besoin »)
- Supprimés : la page Messages du coach (et `/messages/:uid`), l'onglet Messages de la fiche d'un coaché, la page Messages du coaché,
  les pastilles de non-lus dans les barres, `Discussion.jsx`, `Messagerie.jsx`, `MesMessages.jsx`, `donnees/messages.js` (+ test),
  les fonctions de discussion de `depots.js` et leurs styles. Les anciennes adresses ramènent à l'accueil de l'espace.
- **Gardé** : le commentaire du coach sur une séance faite (« Votre commentaire pour … ») : ce n'est pas la messagerie.
- Les anciens messages restent dans Firestore (`conversations/…`) : rien n'a été effacé ; les règles `firestore.rules` n'ont pas changé
  (la suppression d'un compte coaché efface toujours ses conversations).

## Séance du coaché : enchaînement, correction d'une séance faite, grandes photos (16 novembre 2026)
- **Téléphone** : plus de page « Bloc terminé » ; le dernier exercice d'un bloc mène directement au bloc suivant (ou à la fin de
  séance, seule page de bilan). « ← Exercice précédent / Bloc précédent » pour revenir corriger, « Passer → » pour avancer.
- **Corriger une séance déjà faite** : bouton « Modifier ma séance » sur une séance faite ; chaque changement est enregistré
  (`corrigerSeance`, `contenuCorrection`) sans toucher au statut, à la date ni à l'heure de fin ; « J'ai fini » referme.
  **Règle Firestore ajoutée** (`firestore.rules`, `seancesFaites` update) : le client peut changer `series`, `notes`, `blocs`,
  `distance`, `temps`, `fc`, `zones` d'une séance terminée à lui. **À recopier dans la console Firebase**, sinon la correction est refusée.
  Testé (`npm run test:regles`, 98 tests).
- **Ordinateur** : chaque exercice du bloc a sa grande photo à gauche dans sa carte (photos à faire défiler, clic = agrandir avec les
  consignes), consignes sous le nom, séries en grand ; séance sur toute la largeur (1320 px).
- **Séance sur ordinateur, version finale (mélange « Focus » + « Galerie »)** : les exercices du bloc côte à côte, chacun avec sa grande
  photo (à gauche dans la carte pour 1-2 exercices, en haut pour 3), et ses séries avec de vraies cases Répétitions / Charge
  (pré-remplies en gris avec le prévu ; taper ne coche plus la série). Barre en bas : où on en est + « Série faite ✓ ».
  Le rond de chaque série coche / décoche. « ＋ Effort ou note » par exercice.
- **Nouveau format de bloc « Superset (enchaîner) »** (menu du bloc côté coach) : biset / triset selon le nombre d'exercices.
  Le coaché avance **par tour** (A1 → A2 → A3, puis tour suivant), sur ordinateur comme sur téléphone. `estEnSeries` (seances.js)
  traite le superset comme des séries partout (écarts, bilans, séance faite côté coach).

## Mes offres, Individuel : « Séance ponctuelle » et « Coaching régulier » (17 novembre 2026, en ligne, accord écrit : « Publie »)
- À domicile et en salle, même structure (Thomas : « garde la même structure pour en salle avec les prix correspondants ») :
  - gauche : « À la carte », « Séance ponctuelle », 60 min • Sans engagement, 65 € / 60 € la séance, bouton « Réserver une séance » ;
  - droite : « Sur la durée » (jaune), « Coaching régulier », « Engagement minimum de 2 mois », 50 € / 45 € la séance,
    « 200 à 250 € / mois pour 4 à 5 séances » à domicile et « 180 à 225 € » en salle (en jaune), bouton « Commencer mon suivi ».
- Le mot « Compris » est retiré de toutes les cartes ; l'élément reste vide pour garder le trait et la rangée (`.offre__titre-points:empty`).
- Jaune : `accent: true` sur la carte (`.offre__accent`). Le formulaire M'écrire propose les nouveaux noms de formules.

## Mes offres : textes, couleurs et photos (17 novembre 2026, en ligne, accord écrit : « Parfait publie ! »)
- **En ligne** : « 100 % à distance » (jaune), « Coaching en ligne », Minimum 2 mois, 45 € par mois, « soit 90 € les 2 mois » (jaune),
  Programme personnalisé / Bilan et ajustements chaque semaine / Suivi sur votre espace personnel, bouton « Commencer mon suivi ».
- **Groupes** : « 2 à 8 personnes » (vermillon), « Coaching en petit groupe », « À partir de 15 € » puis « par personne » à la ligne (vermillon),
  Entraînement collectif / Exercices adaptés aux participants / Matériel fourni, bouton « Organiser une séance ».
- **Entreprises** : « Jusqu'à 16 personnes » (jaune), « Coaching en entreprise », Sur devis (sans « selon les besoins »), « Demander un devis ».
- **Individuel** : « À la carte » en vermillon ; Coaching régulier : « Minimum 2 mois ».
- **Titres au-dessus des cartes** retirés (gardés pour les lecteurs d'écran) ; bouton « À domicile / En salle » aligné à gauche sur les cartes.
- **Photos** : à droite pour En ligne et Entreprises, à gauche pour Groupes (`inverse` dans `Offres.jsx`). Sur téléphone, photo au-dessus.
- Couleurs par carte : `couleurSurtitre: 'vermillon' | 'jaune'` et, sur un tarif, `couleur` ou `accent` (`.offre__couleur--*`, `.offre__accent`).

## Mes offres : cartes uniformes sur ordinateur (17 novembre 2026, en ligne, accord écrit : « Ok »)
Dernier bloc de `src/styles.css` (≥ 900 px) : même structure dans les cinq cartes — nom puis durée à 12 px, prix calé en haut avec une
ligne réservée dessous (`min-height: 74px`), trait au même endroit, 24 px du trait à la liste, 6 px entre les lignes, 24 px de la liste au
bouton. Mesuré à 1440 et 1100 px : positions identiques à 1 px près (`scratchpad/glass/uniforme.cjs`). Téléphone inchangé (déjà uniforme).
Ces règles ont une précision renforcée (`.offres-page__rubrique.offres-page__rubrique …`) pour passer devant d'anciennes règles plus précises.

## M'écrire et dessous des offres (17 novembre 2026, en ligne, accord écrit : « Publie »)
- **M'écrire** : « Quel coaching vous intéresse ? » en quatre tuiles avec pictogramme (`choix-offre`, `PICTO_OFFRE` dans `Contact.jsx` ;
  pictos `personne`, `ecran`, `mallette` ajoutés à `Picto.jsx`), cochée d'office depuis une carte de Mes offres, libre sinon.
  Surtitre « Échangeons ensemble », « Contactez-moi » sans trait, localisation « Basée à Houdan, j'interviens dans le 78, le 28 et le 27. »
  avec un repère vermillon. Le titre est décalé de la moitié du retrait intérieur de l'encart (`--retrait-encart / 2`), choix de Thomas.
- **Sous les offres** : « Matériel inclus · Je m'occupe de tout. » et « Déplacement inclus · Dans un rayon de 20 km autour de Houdan. »,
  pictogrammes encre (`AVANTAGES` dans `Offres.jsx`, reconnus d'après les textes `liste` des pages). Centrés sous la carte pour
  Groupes et Entreprises (pas sous la photo), alignés à gauche pour Individuel.
- **Correctif (17 novembre 2026, accord écrit : « Publie »)** : photo et carte forcées sur la première rangée de la grille, avantages sur la
  seconde (`grid-row`). Sans cela, quand la photo est à droite (`inverse`), elle tombait sur la seconde rangée. Avantages d'Individuel
  centrés sous la première carte (« Séance ponctuelle »). Vérifié à 1440, 1100, 700 et 390 px (`scratchpad/glass/place.cjs`).

## Mes offres : « Matériel inclus » / « Déplacement inclus » retirés (18 novembre 2026, en ligne, accord écrit : « Ok »)
Thomas : « ça rend moche sur téléphone et sur un écran coupé en deux ». Le bloc et son espace sont retirés de `Offres.jsx` ; les textes
`liste` restent dans les fichiers des pages (non affichés). Les règles CSS `.offres-page__avantages` restent, sans effet. Ne pas remettre ce bloc sans demande.

## Connexion, M'écrire, accueil (20 novembre 2026, en ligne, accord écrit : « Publie tout ce qu'on a validé »)
- **Accueil** : titre des écrans de l'espace « Un suivi complet de votre programme et de vos entraînements ».
- **M'écrire** : « Quelle formule vous intéresse ? », « Choisissez une formule » ; sur téléphone, retour à la ligne après « dans le 78, »
  (`.saut-tel`) et bloc du titre resserré.
- **Connexion** (`Connexion.jsx`, fin de `coache.css`) : surtitre vermillon « Espace coaching · Rimaactive », « Bienvenue dans votre espace. »,
  « Retrouvez ici votre programme personnalisé. », lien d'aide petit et centré « Vous souhaitez commencer un accompagnement ? Contacter Marie ».
  Photo en pied envoyée par Marie (`src/assets/connexion-squat-entier.jpg`), calée sur l'ancien cadrage (barre et disques au même endroit),
  descendue pour que la tête soit entière ; plus de bandeau noir. « Vos objectifs. / Votre progression. » sur deux lignes, signature
  « Marie Sillas, coach sportive diplômée ». Dégradé noir sans flou, seulement derrière les écritures, à partir du logo
  (`.connexion__legende::before`). Champs remplis par le navigateur : fond blanc au lieu de bleu (non vérifiable ici).
- **Choix de Marie, à ne pas refaire** : aucun flou sur la photo, pas de fondu en haut, ne plus toucher au cadrage sans demande.

## Invitation : lien de 7 jours et bouton « Relancer l’invitation » (23 novembre 2026, en ligne, accord écrit : « ok c’est bon »)
Demande de Marie : le lien envoyé par e-mail doit durer au moins 24 heures, se relancer avec un bouton, et la création du mot de passe
doit mener directement dans l'espace. Le lien Firebase « Réinitialisation du mot de passe » ne dure qu'environ une heure (non réglable).
- **Serveur** : `api/_invitation.js` (jeton aléatoire, seule son empreinte est gardée dans `invitations/{empreinte}`, 7 jours ;
  envoi par Resend, `RESEND_API_KEY`) ; `api/inviter.js` crée le lien et envoie l'e-mail (`envoye` dans la réponse) ;
  `api/relancer-invitation.js` (coach, client « invité » seulement ; l'ancien lien est effacé) ; `api/activer-invitation.js`
  (sans connexion : vérifie le lien, puis pose le mot de passe et efface le lien). E-mail : `api/_email-invitation.js`.
- **Site** : page `/espace/invitation?t=…` (`src/espace/Invitation.jsx`, même carte que la connexion) : mot de passe (8 caractères
  minimum) et confirmation, puis connexion automatique → accord → tableau de bord. Lien expiré ou déjà utilisé : message clair.
  Bouton « Relancer l'invitation » sur la carte d'un coaché invité (`MesCoaches.jsx`).
- **Sans clé Resend** (ou si l'envoi échoue) : le navigateur du coach envoie l'ancien e-mail Firebase, rien ne casse.
- **Mise en route** : `docs/espace-mise-en-route.md` § 10 (domaine rimaactive.fr dans Resend, DNS, clé, variables Vercel).
- **Vérifié** : `npm test`, `npm run test:regles` (113, dont 6 sur l'invitation), `npm run build` ; parcours rejoué dans un navigateur
  avec les émulateurs (lien → mot de passe → espace ; lien réutilisé refusé ; relance depuis Mes coachés).
- **Maquettes de l'accueil** (deux cartes en haut, Mes services) : sur la branche locale `maquettes-accueil`, pas encore validées.
- **Resend** : domaine rimaactive.fr vérifié le 23 novembre 2026 (DNS chez OVH : DKIM `resend._domainkey`, CNAME `send` et `rsend`).
  `RESEND_API_KEY` (secrète) et `SITE_URL` posées par Thomas dans Vercel. DMARC (`_dmarc`) à ajouter chez OVH s'il manque.

## Formulaire de contact envoyé par Resend (23 novembre 2026, pas encore en ligne)

- `api/contact.js` : le formulaire « M'écrire » envoie un e-mail à Marie (`marie.sillas.coaching@outlook.com`) depuis
  `contact@rimaactive.fr`, avec la formule, le nom, l'e-mail, le téléphone, l'entreprise et le message. « Répondre » écrit
  directement à la personne. Même clé que les invitations (`RESEND_API_KEY`, domaine rimaactive.fr vérifié).
- Réglages facultatifs dans Vercel : `CONTACT_DESTINATAIRE` (autre adresse de réception), `CONTACT_EXPEDITEUR`.
- Champ piège invisible contre les robots ; si l'envoi échoue, la page propose d'écrire directement à l'adresse de Marie.
- Confirmation : « Votre demande est bien arrivée, je vous réponds très vite. » (texte de Claude, à relire par Marie).
- Resend ajouté aux prestataires de la politique de confidentialité. Tests : `tests/api/contact.test.js`.

## 8 décembre 2026 — Bilan du bloc, nouveau programme vide, séance notée après coup

- **Bilan du bloc** (onglet Programme → « Bilan du bloc ») : tout ce qui a été fait sur un programme, exercice par exercice et
  semaine par semaine (`bilanBloc.js`, `BilanBloc.jsx`). En ligne.
- **Nouveau programme** : 4 semaines vides, plus de séances « sans titre » créées d'avance. En ligne.
- **Séance notée après coup** : « J'ai fait cette séance : Aujourd'hui · Un autre jour » en fin de séance, et
  « Jour de la séance » quand on la corrige ; côté coach, seulement le jour où elle a été faite (pas de « notée le … »,
  et pas d'heure si elle a été saisie un autre jour) (`jourFait`, `noteeLe`).
- **Page blanche après une mise en ligne** : une page ouverte avant gardait l'ancien code, qui réclamait des fichiers disparus
  (le serveur renvoie la page HTML) : l'espace restait blanc. `src/components/nouvelleVersion.js` recharge alors une fois.
  **Règle Firestore modifiée** (`seancesFaites` update : `date` modifiable sur une séance terminée) : **à recopier dans la
  console Firebase**, sinon seule la correction du jour après coup est refusée (le choix en fin de séance marche sans).
- **Formulaire de contact, arnaques** : deux fausses demandes « Entreprises » avec un lien vers un faux site de partage. Tout
  message contenant un lien (http, www., « site.online/… ») n'est plus envoyé ; l'expéditeur voit « envoyé » (`contientLien`,
  `api/contact.js`), en plus du captcha Cloudflare Turnstile (voir ci-dessous).

## 8 décembre 2026 — Captcha Cloudflare Turnstile sur la page Contact

- `src/components/Turnstile.jsx` : case Cloudflare Turnstile (clé du site `0x4AAAAAAGmi3jv4RhK05Yop`, publique) juste avant
  « Envoyer » ; le jeton part avec le formulaire (`captcha`). Sans jeton : « Patientez un instant… » ; si Cloudflare ne se charge
  pas (bloqueur) : message avec l'adresse e-mail de Marie.
- `api/contact.js` (`captchaValide`) vérifie le jeton auprès de Cloudflare avec **`TURNSTILE_SECRET_KEY`** (variable Vercel,
  secrète, posée par Thomas) ; refusé → 403. **Sans cette variable, pas de vérification** (le formulaire marche comme avant).
- Cloudflare ajouté aux prestataires de la politique de confidentialité. Tests : `tests/api/contact.test.js` (4 de plus).
- En local : `VITE_TURNSTILE_SITE_KEY=1x00000000000000000000AA` (clé de test Cloudflare) ; challenges.cloudflare.com est bloqué
  dans l'environnement de Claude, les captures utilisent un faux Turnstile.
- Mise en page (demande de Thomas) : la case « Succès ! » reste visible, à gauche de « Envoyer », l'accord au-dessus ; sur
  ordinateur les 4 formules tiennent sur une ligne, pour que la page Contact ne défile pas.

## 11 décembre 2026 — Séance sur téléphone : photo de l'exercice en vignette, horloge rangée sur le fond beige

- `SeanceTelephone.jsx` (ListeExos) : la photo de l'exercice en vignette (56 px) à la place du pictogramme ; sans photo,
  le pictogramme sur fond jaune pâle. Un seul exercice dans le bloc : pas de code « A1 » (carte et tableau, classe `sans-code`).
- `coache.css` : textes de la carte et lignes du tableau un peu plus grands ; la petite horloge de repos est en `position: sticky`
  sous le tableau (plus jamais sur le pied de page noir, ni sur la dernière série). Validé par Thomas : « Je valide le après », « Publie ».

## 11 décembre 2026 — Création de séance, échauffement à part, onglets Allure et Circuits (en ligne, accord écrit : « Je valide »)

- **« + Séance »** (`AjoutSeance.jsx`) : la liste s'affiche au-dessus de toute la page (elle était coupée par la grille). On choisit seulement « Travail musculaire » ou « Travail cardio » (`FAMILLES` dans `reglages.js`). La séance est créée avec le type `musculaire` ou `cardio` (« type à choisir ») ; dans la séance, le champ Type (entouré en rouge) ne propose que les types de ce travail. « Circuit » s'appelle « Circuit Training ».
- **Échauffement à part** : encadré « Échauffement du programme » au-dessus des semaines (`GrilleProgramme.jsx`). Il reste rangé dans une semaine (le coaché le lit comme avant, onglet Échauffement), mais la grille ne le montre plus parmi les séances ; il n'est pas copié avec « Dupliquer la semaine » et une semaine supprimée le laisse dans une autre (`sauverEchauffement`). Plus d'« Échauffement » dans le choix du type.
- **Charges** : à charge égale, plus de répétitions = progression (« × 12 reps » sous la courbe, record « +2 reps »).
- **Onglet Allure** (`MesSorties.jsx`, `allure.js`) : course (min/km), rameur et SkiErg (/500 m), vélo et vélo elliptique (km/h). Sorties en continu ou en fractionné, trame proposée pour LIIT, LISS, Tempo, Seuil, HIIT, SIT (« Remplir avec cette trame »). Les séances cardio de Marie faites s'y ajoutent (« séance de Marie ») ; une séance en intervalles ne compte pas dans la courbe ni la meilleure allure. Collection Firestore `utilisateurs/{uid}/sorties` : **recopier `firestore.rules` dans la console Firebase**, sinon l'enregistrement échoue.
- **Onglet Circuits** (`MesCircuits.jsx`, `circuits.js`) : un circuit est comparé avec lui-même seulement : même nom de bloc (crayon dans l'éditeur, ex. « Circuit 1 »), ou sans nom même séance avec les mêmes exercices. Tours (AMRAP), temps total (Tours), charges, RPE, « +1 tour », coupe au meilleur résultat. Aussi dans Statistiques côté coach.
- Bandeau « Nouvelle version » : abandonné, remplacé par la cloche (ci-dessous).

## 11 décembre 2026 — Cloche des notifications du coaché (en ligne, accord écrit : « Tu peux publier »)

- **Cloche** (`Cloche.jsx`) dans la barre noire, à gauche du compte, avec un point rouge quand il y a du nouveau. Le panneau regroupe : nouveau programme, programme mis à jour (avec la séance et la semaine changées, ou l'échauffement), rappel du jour (pesée, photos, « Noter maintenant »), nouvelle version de l'appli (« Mettre à jour »). Le non-lu est en haut sur fond jaune clair ; le déjà lu reste en dessous (15 au plus). Ce qui est lu est gardé sur l'appareil.
- **Seul « Envoyer à … » (ou la publication) fait sonner la cloche** : champ `annonceLe` du programme, écrit par `publierProgramme` et `notifierModification` (`depots.js`). « Enregistrer » ne le change pas (`enregistrerProgramme` ne le réécrit jamais) : le coaché voit la nouvelle version sans être prévenu. Programmes envoyés avant : `notifieLe` / `notifModifLe`.
- **Commentaires de séance** : pas dans la cloche (Marie les fait en dehors de l'appli pour l'instant). Le code reste dans `nouveautes.js`, filtré dans `Cloche.jsx`.
- L'accueil n'a plus les cartes « Notifications » et « Rappel » (supprimées : `Nouveautes.jsx`, `CarteRappel.jsx`). « Activer les notifications » et « Installer l'application » restent, seulement quand c'est utile.
- **Mise à jour de l'appli** : `registerType: 'prompt'` (`vite.config.js`) et `src/components/miseAJour.js` ; une nouvelle version attend le clic sur « Mettre à jour » dans la cloche (vérifiée toutes les heures). Après cette mise en ligne, il faut fermer complètement l'appli une fois.

## 15 décembre 2026 — Séance sur téléphone : horloge, vraie photo, RPE visé par séance, supersets en couleurs, correction des séries (en ligne, accord écrit : « Publie »)

- **Horloge de repos comme le 10 décembre** : la petite toujours en bas à droite ; la grande monte du bas après chaque série cochée
  (− 15 s, + 15 s, Passer). Plus d'horloge sous le tableau (annule cette partie du 11 décembre).
- **Vignette** : la vraie photo de l'exercice, tenue dans son carré, avec la bulle jaune sur le coin ; sans photo, le pictogramme
  sur jaune clair (#fbedbf). Écran un peu plus grand sur les grands téléphones (≥ 400 px, iPhone 16 Pro Max de Marie).
- **RPE visé par séance** : case « RPE visé » dans l'éditeur de séance du coach (entre Lieu et En présentiel), champ `rpe` de la
  séance. Marie : RPE par séance pour les intermédiaires et avancés, par semaine pour les débutants. Côté coaché (« Ma semaine »
  et Mon programme) : la bande « Effort visé cette semaine » si le RPE de la semaine est rempli ; une pastille « RPE x » sur la
  ligne d'une séance seulement si son RPE à elle est rempli ; rien dans la séance elle-même. Rien de rempli = rien d'affiché.
  À la relecture coach, comparaison avec ce RPE.
- **Supersets** (palette validée par Marie après essais corail puis noirs) : carrés blancs bordés de vermillon (A1), jaune (A2),
  gris contrôle (A3), chiffre encre ; au-delà, les couleurs reprennent. Même couleur dans la carte du haut et sur chaque ligne du tableau. Pas de code « A1 » quand le
  bloc n'a qu'un exercice.
- **Corriger une série faite** : toute la ligne (ou la coche verte) se touche, même quand toutes les séries sont faites ; on change
  les chiffres et le rond jaune garde la série faite. Possible tant que la séance n'est pas enregistrée. Avant, seul le petit
  numéro de série rouvrait les cases, et la coche « décochait » la série.
- **Accueil** : la carte noire dit « Séance 1 · semaine 4 » (séance d'abord). Dans Mon programme, l'écart entre la bande de la
  semaine et la première séance est le même que sur l'accueil.
- **Circuits (AMRAP, EMOM, TABATA, Fractionné)** mis en page comme le Renforcement : encart noir sur une ligne (le format dans une
  pastille jaune, la phrase en gris clair, sans deux-points), la carte des exercices `ListeExos` (codes bordés, vraie photo,
  bulle), le chrono dans sa carte, puis à la fin les charges dans une carte à part et « Tours complets ». Fractionné : l'exercice
  en cours a un trait vermillon à gauche. Continu et Intervalles gardent l'ancien écran.
- **« Tours chronométrés »** retiré de la liste des formats (Marie ne s'en sert pas) ; un bloc déjà créé ainsi marche toujours.
- **Fiche d'un exercice** (photo touchée, toutes séances) : seulement la photo, le nom, « Le mot de Marie » s'il existe et
  « Consignes ». Plus de matériel / séries / charge, de pastille RPE ni de muscles (Marie : on veut voir le mouvement).
- **Circuits, moins de jaune** (Marie a choisi un mélange des maquettes B et C) : le format écrit en jaune sans pastille sur
  l'encart noir, « Démarrer » noir, le cercle du chrono reste jaune, « Bloc fait » blanc tant que le chrono n'est pas fini puis
  noir, pictogrammes des exercices sans photo sur gris clair (circuits seulement ; le Renforcement ne change pas).
- **Circuits, poids à la fin du chrono** : pendant le chrono, les photos restent dans la carte des exercices ; à la fin, la case
  kg (même taille, « kg » écrit dedans) prend la place de la photo sur la même ligne. Plus de carte « charges » à part sous le
  chrono. Exercice sans charge : la photo reste. Circuit sans durée : pas de chrono, la case kg est là dès le début.
- **Circuits avec chrono (EMOM, TABATA, Fractionné)** : l'exercice en cours ressort comme la série en cours du Renforcement
  (fond rosé, traits vermillon dessus et dessous, nom en vermillon), et le surlignage suit le chrono. AMRAP : rien de coloré
  (circuit libre). Avant, seul un trait fin à gauche le signalait.
- **16 décembre 2026 — Fiche exercice** : plus de muscles ni de lien vidéo (le coaché ne les voyait pas ; ce qui était noté
  reste en base). À côté de « Se mesure en », pour les haltères ET les kettlebells : « À préciser », 1 ou 2 (« 2 … (poids par
  main) »). Même règle pour les deux, rien de deviné : la liste par défaut des haltères (26 novembre) est retirée, donc une
  fiche sur « À préciser » n'affiche ni le nombre ni « par main ». Chez le coaché : « 1 KB · 12 kg », « 2 KB · 12 kg par main »,
  « 2 haltères · 12 kg par main » ; case des circuits « kg/main » ; « par main » sous les kilos en renfo. Marie doit choisir
  1 ou 2 sur ses fiches haltères et KB.
- **16 décembre 2026 — Côté coach comme chez le coaché** : dans l'éditeur de séance, pas de code « A1 » quand l'exercice est
  seul dans son bloc, codes en carrés bordés (vermillon, jaune, gris) sinon, « 2 KB » / « 1 haltère » sous le nom, plus de
  muscles. Banque : recherche « Nom, catégorie, matériel… », bouton « Gérer les parties » (plus de liste de muscles).
- **16 décembre 2026 — Échelle RPE (feuille d'effort)** : en super set, le nom de l'exercice seul et en gros au-dessus de
  son échelle ; plus de « Facile / Maximal » ; sous les chiffres, le mot en gras puis, en dessous, les répétitions en réserve :
  0 à 5 « + que 5 répétitions en réserve », 6 « Plus que 4… », 7 « Plus que 3… », 8 « Plus que 2… », 9 « Plus qu'1 répétition
  en réserve », 10 « Plus aucune répétition en réserve ». Le RPE de fin de séance n'a pas changé.
- **16 décembre 2026 — Bilan du bloc** : l'exercice reste à gauche ; un exercice remplacé d'une semaine à l'autre (Gorilla row
  → Rowing) reste sur la même ligne (d'abord le même exercice, sinon celui qu'il remplace à la même place), le nom du dernier
  à gauche, l'ancien écrit en petit dans sa semaine ; le bilan compare « depuis la semaine X » où l'exercice actuel a commencé ;
  lignes dans l'ordre de la dernière séance. Circuits : ligne « Charge » avec le poids noté par exercice (« Swing 16 kg »,
  « Clean 12 kg/main »), seulement si un poids a été noté.
- **16 décembre 2026 — TABATA, HIIT, Fractionné (éditeur)** : plus de case « Reps / mesure » ni de « Se mesure en » (le bloc
  se fait en temps de travail).
- **16 décembre 2026 — Échauffement (éditeur)** : plus de Lieu, d'Objectif, de Charge, de RPE ni de Tempo (restent Séries,
  Reps, Repos). « Enregistrer comme modèle » de retour ; un modèle d'échauffement glissé dans le programme en devient
  l'échauffement (remplace l'ancien, annulable).
- **16 décembre 2026 — RPE et Tempo dans les circuits** : EMOM, AMRAP, TABATA, HIIT et Fractionné ont les colonnes RPE et
  Tempo par exercice dans l'éditeur ; le coaché les voit en étiquettes sous le nom (« Tempo 2-0-1 », « RPE 7 »).
- **16 décembre 2026 — Éditeur de séance** : plus de case « En présentiel » (le bouton jaune « Noter en présentiel » reste) ;
  les séances déjà cochées gardent leur étiquette « Présentiel » sur la grille.
- **16 décembre 2026 — « Noter en présentiel »** : picto carnet et crayon (Phosphor Light « note-pencil ») devant le texte,
  comme le marque-page de « Enregistrer comme modèle ».
- **16 décembre 2026 — Circuits, repos** : pendant le repos (entre exercices ou entre tours), aucun exercice en couleur ;
  l'exercice se colore seulement pendant son effort.
- **17 décembre 2026 — Bilan du bloc, séances par lettre** : le bilan lit la lettre ou le numéro au début du titre
  (« A - Haut », « C », « Séance B », « B) Haut », « 2 · Course ») et compare A avec A, B avec B… ; une séance B absente une
  semaine ne décale plus la C. Sans lettre : rangement par place dans la semaine, comme avant (`lettreSeance` dans bilanBloc.js).
- **17 décembre 2026 — Rappels (Réglages du coaché)** : pour « Chaque semaine », « Toutes les 2 / 4 semaines », une date
  « Premier rappel le » remplace le menu du jour (le jour en vient, le rythme repart de cette date, rien avant) ; changer
  le rythme ne fait plus repartir le compte ; « Prochain rappel : … » sous chaque ligne. « Chaque mois » inchangé
  (`premier`, `reglerPremier`, `prochainRappel` dans rappels.js).
- **En attente** : squat de la séance C toujours absent du bilan chez Marie (le cas test marche) ; captures demandées
  (bilan + séance de la semaine dernière ouverte). Pistes : ancienne version en cache, titre sans lettre au début,
  squat dans un circuit.
- **18 décembre 2026, publié (séance de Julie)** : côté coach, « Bilan de la séance » n'a plus qu'une ligne
  « RPE moyen de la séance : 7,9 / 7 » (moyenne des RPE des exercices, RPE des circuits compris / RPE visé ; rouge
  au-dessus ; anciennes séances : l'effort noté à la fin). Renfo : plus d'« Effort global » à la fin, `effort` est
  enregistré tout seul = moyenne des RPE des exercices au dixième (Seance.jsx `terminer`, `contenuFin` accepte 1 à 10
  au dixième ; partout `Number.isFinite` au lieu de `isInteger`, virgule à l'affichage). Course : question gardée.
  « Mon ressenti » (Très bien / Bien / Moyen / Difficile) gardé. « Par côté » coché : `parCote(el, texte)` dans
  seances.js, écrit dans la prescription (« 3 × 20 m par côté »), l'aperçu de séance, la vue coach « Programmé », et en
  tête du tableau des séries (« Reps / Distance par côté » ; super set mélangé : « 10 /côté »).
- **18 décembre 2026, publié** : fin de séance, « Mon ressenti » devient « Comment je me sens à la fin de cette
  séance ? » (écran au « je ») avec `RESSENTIS` = Frais, En forme, Satisfait, Fatigué, Épuisé (au masculin, comme
  Marie les a écrits). Obligatoire : sans choix, « Enregistrer ma séance » n'envoie rien, carte entourée et message
  « Choisissez comment vous vous sentez pour enregistrer la séance. » Course comprise (même écran). Anciennes séances :
  l'ancien mot reste affiché.
- **18 décembre 2026, publié : éditeur de séance au téléphone (≤ 720 px, maquette 1 choisie par Marie)**.
  Conception et plan : `docs/superpowers/specs/2026-12-18-editeur-seance-telephone-design.md`,
  `docs/superpowers/plans/2026-12-18-editeur-seance-telephone.md`. Cases d'un exercice en 2 lignes de 3 avec leur nom
  dedans (`.es2-case` / `.es2-case__lab`, `display: contents` sur ordinateur) ; « + Ajouter un exercice » au bout de
  chaque bloc → `DialogueAjout` plein écran (pastilles de blocs + « Nouveau », `ChoixExercice` avec `ajoutes` : rond +
  qui devient coche, « N ajoutés au bloc X », « Terminé ») ; banque du bas et « Glissez » cachés au téléphone. Haut de
  page : carte du coaché et onglets cachés (`.ec-main:has(.page-seance)`), « ‹ Semaine N », titre visible, boutons
  ronds, « 1 / 3 ». Infos de la séance repliées (`.es2-infos`). Barre : une ligne, deux s'il y a des changements à
  envoyer ; « Annuler » / « Enregistrer » courts. Ordinateur vérifié identique (captures). Non capturé : la barre
  d'un programme en brouillon au téléphone.
- 19 décembre 2026 (publié) : éditeur de séance. Au téléphone, une ligne de 5 cases par exercice (Séries, Reps, Charge, RPE, Tempo), puis Repos, Se mesure en, Par côté ; le nom de la case écrit dedans, les photos d'exercice cachées pour gagner de la place. Tailles de texte ramenées à 7 (22, 17, 16 pour toutes les saisies, 15, 14, 12,5, 10,5). Partout : plus d'unité dans les titres, l'unité en gris clair dans la case (« kg », « m », « 00:00 » pour toutes les durées et tous les repos) ; « par main » dans la case de la charge. Les durées se lisent aussi en 01:30, 1', 30'' (apostrophes de l'iPhone comprises) : `normaliserTemps`, `secondesSaisie`, `texteSaisie` dans `seances.js` ; un nombre seul garde son ancienne unité (EMOM en minutes, TABATA en secondes, repos ≤ 15 en minutes).
- 20 décembre 2026 (publié) : aperçu de la séance à chaque fois. Une séance à faire touchée dans « Ma semaine » ou « Mon programme » ouvre l'aperçu (blocs, exercices, séries × reps), avec « Commencer la séance » (jaune, toujours visible en bas) et « Fermer » ; séance en cours ou faite : ouverture directe ; avant le début du programme : comme avant. `avecApercu`, `doseApercu` dans `seances.js` ; spec et plan dans `docs/superpowers/`.
- 20 décembre 2026 (publié) : une seule échelle de tailles de texte dans tout l'outil (coach et coaché, ordinateur et téléphone), validée par Marie : titre de page 32 (24 au téléphone), titre de carte 22 (18), texte et saisies 16, boutons 15, petites infos 14, étiquettes 12, grands chiffres 32, chrono 56. Tout vient de `src/espace/tailles.css` (variables `--t-*`) ; `tests/donnees/tailles.test.js` refuse toute taille en px dans `espace.css` et `coache.css`. Titres du site repris dans l'outil : classes `titre--outil` / `titre--outil-carte`. Site vitrine inchangé. Tour des 18 écrans (téléphone et ordinateur, 20 décembre 2026) : toutes les tailles dans l'échelle (sauf les initiales des ronds photo, proportionnelles), rien de coupé ; titres du site dans l'outil forcés (`.titre--outil` répété, `!important`) car le site impose 36 px au téléphone.
- 20 décembre 2026 (publié) : « Tours chronométrés » de nouveau proposé dans les formats du Circuit Training (retiré le 15 décembre) pour écrire le WOD « 3 × (500 m course + 6' SkiErg), 3' de repos » : Tours 3, Repos entre les tours 03:00, course en Distance (chrono qui monte), SkiErg en Durée (compte à rebours, puis les mètres notés). `FORMATS_PAR_TYPE.circuit` dans `reglages.js`. En réflexion : un réglage « Toutes les » dans l'EMOM (ex. toutes les 2', tout le bloc, repos jusqu'au départ suivant) pour la séance « C2 · Endurance » ; Marie doit dire si la personne note son temps ou suit seulement le chrono.
- 20 décembre 2026 (publié) : EMOM « Toutes les » (séance « C2 · Endurance »). Case « Toutes les » dans l'éditeur (`bloc.toutesLes`) : toutes les 2 min, tous les exercices du bloc, puis repos jusqu'au top ; tours = durée ÷ toutes les (arrondi en dessous) ; vide = EMOM d'avant (1 exercice par minute). Coachée : chrono « Tour 2 sur 5 », « Avant le top », rien à noter pendant ; à la fin, une question obligatoire « À quel tour n'avez-vous pas fini avant le top ? » (Tous finis, Tour 1…N) dans `blocs[id].resultat` (`'tous'` ou le numéro). Coach : « Tous les tours finis » / « Pas fini au tour 4 » ; « Mes circuits » : progrès (« 1 tour de plus avant de lâcher », « Tous finis cette fois »). `toursEmom`, `texteTop` dans `seances.js` ; spec et plan dans `docs/superpowers/` ; tests `tests/donnees/emom-toutes-les.test.js`.
- 20 décembre 2026 (publié) : circuits (EMOM, AMRAP, TABATA, HIIT, Fractionné), plus de case « kg » pour un exercice dont le matériel est « Ergomètre » ou « Poids du corps », en distance comme en durée ou en répétitions, sauf si une charge est prévue (`avecChargeSeule`, `SANS_CHARGE` dans `seances.js`). Autres matériels et Renforcement inchangés ; « 0 » en charge cache toujours la case.
- 21 décembre 2026 (publié) : mensurations bras et cuisse en droite / gauche (`brasDroit`, `brasGauche`, `cuisseDroite`, `cuisseGauche`), côte à côte dans le formulaire (`.ec-mesures-paires`) ; anciennes mesures `bras`, `cuisse` gardées et affichées seules ; tableaux coaché et coach « Bras D / G » « 59 / 57 » (`celluleMesure`, `COLONNES_MESURES` dans `progression.js`) ; évolution et comparaison côté par côté ; une valeur au-dessus de 300 est refusée. **`firestore.rules` modifié : à recopier dans la console Firebase**, sinon l'enregistrement des nouvelles cases est refusé. Marie doit supprimer sa mesure « 5957 » du 21 décembre et la ressaisir.
## Accueil : écrans « Tableau de bord » et « Mon programme » à jour (23 décembre 2026, accord écrit : « Publie »)
- Images téléphone et ordinateur remplacées par les captures de Marie (bloc 2, semaine 1 sur 4, RPE), barre de l'iPhone retirée,
  mêmes formats qu'avant (540 × 1169 et 1200 × 650). « Ma séance » et « Ma progression » inchangées.
- 21 décembre 2026 (publié) : Google Images ne montre plus que les deux portraits de Marie (`portrait-contact`, `portrait-marie`). Retirés : photos d'illustration (`/assets/service-…`), captures de l'appli (`.webp`), squat en noir et blanc (`connexion-squat-entier`, `apercu-partage.jpg`) : en-tête `X-Robots-Tag: noindex, noimageindex` (`vercel.json`) et `Googlebot-Image` dans `public/robots.txt`. Les images restent sur le site ; l'aperçu de partage (WhatsApp…) ne change pas. Nouvelle image à cacher : l'ajouter aux deux fichiers.
## Finisher en Renforcement, TABATA retiré, modèles d'échauffement (23 décembre 2026, accord écrit : « Oui publie »)
- Formats (`reglages.js`) : Renforcement propose aussi AMRAP, Fractionné et Tours chronométrés (finisher) ; TABATA n'est plus
  proposé nulle part (c'est un Fractionné 20 s / 10 s × 8) ; en HIIT et SIT, remplacé par Fractionné. Les anciens blocs TABATA restent lisibles.
- Échauffement du programme (`GrilleProgramme.jsx`) : bouton « Modèles ▾ » dans l'encadré : « Enregistrer comme modèle » et
  « Remplacer par un modèle » (modèles de type échauffement). Il avait disparu quand l'échauffement est sorti de la grille.
## Circuits sur téléphone (23 décembre 2026, accord écrit : « Publie »)
- Fin du chrono (AMRAP, Fractionné, EMOM) : les cases encore vides (kg, tours complets) en jaune (`est-a-noter`), normales une fois remplies.
- Tours chronométrés (`ToursChrono`) : même présentation que les autres circuits (encart noir « 3 TOURS » + repos, `ListeExos`,
  chrono en cercle sur carte blanche ; le cercle fait un tour par minute quand le chrono monte).
- EMOM « Toutes les » : encart noir « À chaque top : A1 puis A2, puis repos jusqu'au top suivant » ; aucun exercice surligné (Marie).
## Cloche : retirer une notification (23 décembre 2026, accord écrit : « Publie »)
- `Cloche.jsx` : une croix sur chaque notification (sauf « Nouvelle version », qui part avec « Mettre à jour ») ; retirées gardées
  sur l'appareil (`rimaactive-notifs-retirees-<uid>`, 100 dernières). Le rappel a pour clé sa date prévue : retiré, il ne revient pas
  les 2 jours suivants de sa fenêtre. Il n'y a plus d'encart de rappel sur l'accueil de l'espace (tout est dans la cloche).
## Tours chronométrés : exercices enchaînés (26 décembre 2026, accord écrit : « Publie »)
- `tours.js` (`groupesTours`, `tempsGroupe`) : les exercices chronométrés (distance, répétitions) qui se suivent forment un groupe,
  un seul chrono par tour, « Fini » à la fin du tour ; temps gardé sur le premier exercice du groupe (anciens résultats additionnés).
  Un exercice en durée garde son compte à rebours (WOD de Julie inchangé). Téléphone : aucun exercice en rouge, « Enchaînez A1 à A5,
  puis « Fini » » ; bilan coach : colonne « Temps du tour » ; « Mes circuits » : somme des groupes. Seuls les Tours sont concernés.
- Reste en attente de Marie : captures de l'espace coach, avis sur « Ma progression » en 4 onglets.
