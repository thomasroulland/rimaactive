// photo échangée avec celle d'En ligne (Marie, 10 novembre 2026)
import photoIndividuel from '../assets/service-en-ligne.jpg'
import PageService from '../components/PageService.jsx'
import useTitre from '../components/useTitre.js'

// Page Individuel : formules et prix donnés par Marie (mis à jour le 17 novembre 2026 : « Séance ponctuelle » et « Coaching régulier »)
export const PAGE = {
  titre: 'Individuel',
  image: photoIndividuel,
  cadrage: '50% 45%',
  liste: ['Matériel fourni : tapis, kettlebells, slam balls, etc.', 'Déplacements compris jusqu’à 20\u00a0km autour de Houdan'],
  // à domicile ou en salle partenaire, même prix (Marie, 7 décembre 2026)
  note: 'TVA non applicable, art. 293\u00a0B du CGI.',
  // textes de Marie (17 novembre 2026) : « Séance ponctuelle » à la carte, « Coaching régulier »
  cartes: [
    {
      nom: 'Séance ponctuelle à domicile',
      // « Pour qui ? » repris des informations du site (provisoire : à remplacer par le texte de Marie)
      pourQui: 'Une personne, chez vous, quel que soit votre niveau.',
      titre: 'Séance ponctuelle',
      lieu: 'À domicile ou en salle',
      mention: 'En salle, l’accès à la salle reste à votre charge',
      bouton: 'Réserver une séance',
      picto: 'house',
      puce: 'kettlebell',
      surtitre: 'À la carte',
      couleurSurtitre: 'vermillon', // essai du 17 novembre 2026
      infos: '60\u00a0min • Sans engagement',
      tarifs: [{ montant: '65\u00a0€', apres: 'la séance' }],
      points: ['Séance personnalisée', 'Mobilité & renforcement musculaire', 'Accompagnement individuel'],
    },
    {
      nom: 'Coaching régulier à domicile',
      // « Pour qui ? » repris des informations du site (provisoire : à remplacer par le texte de Marie)
      pourQui: 'Une personne, chez vous, qui veut progresser durablement : une séance par semaine, deux mois au minimum.',
      titre: 'Coaching régulier',
      lieu: 'À domicile ou en salle',
      mention: 'En salle, l’accès à la salle reste à votre charge',
      bouton: 'Commencer mon suivi',
      picto: 'kettlebell',
      puce: 'kettlebell',
      surtitre: 'Sur la durée',
      accent: true, // surtitre et ligne sous le prix en jaune (Marie, 17 novembre 2026)
      infos: 'Réglé au mois', // au lieu de « Minimum 2 mois » (Marie, 3 décembre 2026)
      tarifs: [{ montant: '50\u00a0€', apres: 'la séance', detail: 'Réglé au mois selon le nombre de séances' }],
      points: ['1 séance individuelle par semaine', 'Programme d’entraînement sur mesure', 'Suivi sur votre espace personnel'],
      sombre: true,
    },
  ],
}

export default function Particuliers() {
  useTitre('Individuel')
  return <PageService page={PAGE} />
}
