// photo échangée avec celle d'Individuel (Marie, 10 novembre 2026)
import photoEnLigne from '../assets/service-individuel.jpg'
import PageService from '../components/PageService.jsx'
import useTitre from '../components/useTitre.js'

// Page En ligne : Coaching en ligne (nom du 17 novembre 2026), prix donné par Marie ; photo envoyée par Marie
export const PAGE = {
  titre: 'En ligne',
  image: photoEnLigne,
  cadrage: '50% 30%',
  note: 'TVA non applicable, art. 293\u00a0B du CGI.',
  // deux formules, textes et prix de Marie (3 décembre 2026) ; « Réglé au mois » sous le nom (comme Coaching régulier), plus de « Minimum 2 mois » ; la seconde mise en avant en noir, comme « Coaching régulier »
  cartes: [
    {
      nom: 'Programme en ligne',
      pourQui: 'Une personne qui s’entraîne de son côté, avec un programme adapté à son niveau et à son matériel.',
      titre: 'Programme en ligne',
      bouton: 'Commencer mon programme',
      picto: 'laptop',
      puce: 'haltere',
      surtitre: '100\u00a0% à distance',
      couleurSurtitre: 'vermillon',
      infos: 'Réglé au mois',
      couleurInfos: 'vermillon', // en rouge (Marie, 3 décembre 2026)
      tarifs: [{ montant: '45\u00a0€', apres: 'par mois' }],
      // trois puces de Marie, au « vous », comme les autres cartes (3 décembre 2026)
      points: ['Programme personnalisé mis à jour chaque mois', 'Bilan et ajustements chaque mois', 'Suivi sur votre espace personnel'],
    },
    {
      nom: 'Coaching en ligne',
      pourQui: 'Une personne qui veut s’entraîner à distance avec un vrai suivi : programme ajusté et bilan chaque semaine.',
      titre: 'Coaching en ligne',
      bouton: 'Commencer mon suivi',
      picto: 'laptop',
      puce: 'haltere',
      surtitre: '100\u00a0% à distance', // seulement ça, en jaune (Marie, 3 décembre 2026)
      accent: true,
      infos: 'Réglé au mois',
      couleurInfos: 'jaune', // en jaune (Marie, 3 décembre 2026)
      tarifs: [{ montant: '70\u00a0€', apres: 'par mois' }], // 70 € au lieu de 79 € (Marie, décembre 2026)
      points: ['Programme personnalisé ajusté chaque semaine', 'Bilan et retour détaillé chaque semaine', 'Suivi sur votre espace personnel'],
      sombre: true,
    },
  ],
}

export default function EnLigne() {
  useTitre('En ligne')
  return <PageService page={PAGE} />
}
