# Étape 1 de la refonte de l'espace coach : bilan d'une séance complet et brouillon des programmes

Date : 30 novembre 2026. Validé dans la conversation avec Marie (entretien de découverte, puis choix de l'option A).

## Pourquoi

- Marie ne voit pas, dans le bilan d'une séance faite, le RPE de chaque exercice, le commentaire de chaque exercice,
  ni les charges série par série. Ce sont ses indicateurs indispensables pour programmer la suite.
- Chaque « Enregistrer les modifications » d'un programme déjà envoyé est vu tout de suite par le coaché et lui envoie
  une notification (au plus une par heure). Marie fait beaucoup de petites retouches : le coaché reçoit trop de
  notifications et voit un programme à moitié modifié.

## Objectifs

1. **Bilan d'une séance** (vue du coach, onglet Programme et calendrier) :
   - pour chaque exercice en séries : chaque série, sans clic, avec « reps × charge » et le RPE de la série,
     puis le commentaire de l'exercice s'il y en a un ;
   - en haut du bilan, bien visibles : le RPE de la séance (ressenti, avec le visé de la semaine) et le commentaire
     de la séance ;
   - les blocs Circuit gardent leur ligne actuelle (résultat et charges notées).
2. **Brouillon des modifications** (option A, choisie par Marie) :
   - toute modification d'un programme déjà envoyé reste dans un brouillon que seule Marie voit ;
   - le coaché continue de voir la version envoyée et peut faire ses séances ;
   - une pastille « Brouillon : N changements » ; un bouton « Envoyer à {prénom} » qui publie tout d'un coup avec
     **une seule** notification « Votre programme a été mis à jour ! » ; un bouton « Annuler mes changements » qui
     revient à la version envoyée ;
   - le brouillon s'enregistre tout seul (comme un programme jamais publié aujourd'hui) : Marie peut fermer
     la page et revenir plus tard.

## Hors périmètre (étapes suivantes)

« Mes coachés », Vue d'ensemble, ligne « semaine passée », « Préparer le bloc suivant », duplication en masse,
saisie en présentiel par Marie, charges max, rappels, bilans initial et de fin de bloc, statistiques.

## À ne pas faire (anti-objectifs)

- Rien de visible par le coaché ne change tant que Marie n'a pas touché « Envoyer ».
- Aucune donnée de séance faite n'est modifiée ni perdue ; les séances déjà faites restent verrouillées.
- Pas de nouvelle étape dans la console Firebase pour Marie (pas de changement de règles à recopier).
- Pas de texte en plus inutile (Marie ne veut pas être noyée d'informations).

## Approches considérées

- **A. Un brouillon par programme (choisie)** : une seule action « Envoyer », une seule notification, quel que
  soit le nombre de séances retouchées. Inconvénient : penser à envoyer après une correction urgente.
- B. Un envoi séance par séance : plus de clics et une notification par séance, ce que Marie veut éviter.

## Comment (décisions prises)

- **Où vit le brouillon** (décision de Claude) : un document à part dans la collection `modeles`, déjà réservée
  au coach par les règles Firestore (le coaché ne peut ni le lire ni l'écrire). Identifiant
  `brouillon_{idDuProgramme}`, champ `genre: 'brouillon'`, champ `programme` (id) et la copie des semaines.
  Les listes de modèles (séance et programme) l'ignorent. Ainsi aucune règle ne change.
  - Écarté : un champ « brouillon » dans le document du programme, car le coaché peut lire ce document en entier.
  - Écarté : une nouvelle collection, car il faudrait recopier les règles dans la console.
- **Ouverture d'un programme publié** : si un brouillon existe, l'éditeur l'affiche (avec la pastille) à la place
  de la version envoyée.
- **Envoyer** : écrit le programme (en gardant la version serveur des séances déjà faites, comme aujourd'hui avec
  `garderSeancesFaites`), supprime le brouillon, envoie la notification « modifié » (le serveur garde sa limite
  d'une par heure).
- **Programme jamais publié** : rien ne change (enregistrement automatique, bouton « Publier »).
- **Modèles de programme** : rien ne change.
- **Nombre de changements** affiché : nombre de séances différentes entre le brouillon et la version envoyée
  (plus semaines ajoutées ou retirées) ; à défaut, juste « Brouillon ».
- **Bilan d'une séance** : `SeanceFaiteCoach` affiche le détail série par série ouvert par défaut, y ajoute le RPE
  de chaque série et la note de l'exercice (`sf.notes[elementId]`) ; le bloc « Bilan » en haut met en avant
  « Effort ressenti » et le commentaire.

## Vérifications

- Tests unitaires : comptage des changements, choix brouillon / version envoyée, filtres des modèles,
  contenu du bilan (RPE et note par exercice).
- Navigateur (émulateurs) : modifier un programme publié → le coaché ne voit rien ; « Envoyer » → il voit la
  nouvelle version, une seule notification demandée ; « Annuler mes changements » → retour à la version envoyée ;
  séance faite d'Elisa avec RPE et commentaires → tout est visible dans le bilan.
- Images avant / après envoyées à Marie, mise en ligne seulement après son « publie ».

## Laissé au constructeur

Mise en page exacte du détail des séries (dans la charte Rimaactive, sans texte superflu), libellés des boutons
(« Envoyer à {prénom} », « Annuler mes changements »), message de confirmation après l'envoi.
