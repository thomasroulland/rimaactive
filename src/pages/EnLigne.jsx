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
  // deux formules, textes et prix de Marie (3 décembre 2026) ; la seconde mise en avant en noir, comme « Coaching régulier »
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
      infos: 'Minimum 2\u00a0mois',
      tarifs: [{ montant: '45\u00a0€', apres: 'par mois', detail: 'soit 90\u00a0€ les 2\u00a0mois' }],
      points: [
        'Programme d’entraînement personnalisé selon ton niveau et ton matériel',
        'Programme mis à jour chaque mois',
        'Accès à ton espace personnel',
        'Réponse à tes questions par message sous 48\u00a0h',
      ],
    },
    {
      nom: 'Coaching en ligne',
      pourQui: 'Une personne qui veut s’entraîner à distance avec un vrai suivi : programme ajusté et bilan chaque semaine.',
      titre: 'Coaching en ligne',
      bouton: 'Commencer mon suivi',
      picto: 'laptop',
      puce: 'haltere',
      surtitre: '100\u00a0% à distance · Suivi personnalisé',
      accent: true,
      infos: 'Minimum 2\u00a0mois',
      tarifs: [{ montant: '79\u00a0€', apres: 'par mois', detail: 'soit 158\u00a0€ les 2\u00a0mois', accent: true }],
      points: [
        'Programme personnalisé, ajusté chaque semaine',
        'Bilan hebdomadaire avec retour détaillé sur tes séances',
        'Échanges par message avec moi, réponse sous 24\u00a0h',
        'Suivi de ta progression sur ton espace personnel',
      ],
      sombre: true,
    },
  ],
}

export default function EnLigne() {
  useTitre('En ligne')
  return <PageService page={PAGE} />
}
