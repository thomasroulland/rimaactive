import { Link } from 'react-router-dom'
import PageJuridique, { Mediation } from '../components/PageJuridique.jsx'
import useTitre from '../components/useTitre.js'

// Conditions générales de vente : texte de Marie (27 novembre 2026, revu le 3 décembre 2026 : sans engagement, plus de salle), même style que les mentions légales.
// Une seule carte ; les 14 articles numérotés sont repris dans le sommaire.
const ARTICLES = [
  {
    id: 'qui-suis-je',
    titre: 'Qui suis-je',
    contenu: (
      <p>
        Marie Sillas, entrepreneuse individuelle (Rimaactive), 26 rue d’Epernon, 78550 Houdan. SIRET 132 567 819 00017.
        TVA non applicable, article 293 B du CGI. Contact : <a href="mailto:marie.sillas.coaching@outlook.com">marie.sillas.coaching@outlook.com</a> – 06 61 68 16 03.
      </p>
    ),
  },
  {
    id: 'champ',
    titre: 'Champ d’application',
    contenu: (
      <p>
        Ces CGV s’appliquent à toutes mes prestations de coaching sportif : séances individuelles à domicile, en extérieur ou en salle partenaire,
        coaching en ligne, séances en petit groupe et séances en entreprise. Toute réservation vaut acceptation des CGV.
      </p>
    ),
  },
  {
    id: 'prestations',
    titre: 'Prestations et tarifs',
    contenu: (
      <>
        <p>
          Les prestations et tarifs en vigueur sont indiqués sur le site rimaactive.fr. Une séance dure 60 minutes. Une séance individuelle coûte le même prix à domicile ou en salle partenaire. En salle, l’accès à la salle reste à la charge du client. Le matériel
          est fourni. Les déplacements sont compris jusqu’à 20 km autour de Houdan ; au-delà, un devis est établi. Pour les
          entreprises, voir l’article 14.
        </p>
        <p>
          Le tarif applicable est celui en vigueur au moment de la réservation. Je peux faire évoluer mes tarifs : pour un
          accompagnement en cours, tout changement vous est annoncé par écrit au moins un mois avant de s’appliquer, et vous
          pouvez alors arrêter l’accompagnement sans frais.
        </p>
        <p>Coaching en ligne, deux formules :</p>
        <ul>
          <li>Programme en ligne : programme personnalisé, mis à jour chaque mois, accès à l’espace personnel, réponse aux messages sous 48 h ouvrées.</li>
          <li>Coaching en ligne (suivi personnalisé) : programme ajusté chaque semaine, bilan hebdomadaire avec retour détaillé, réponse aux messages sous 24 h ouvrées.</li>
        </ul>
      </>
    ),
  },
  {
    id: 'reservation',
    titre: 'Réservation',
    contenu: (
      <p>
        La réservation se fait par e-mail, téléphone, formulaire de contact ou message privé sur les réseaux sociaux de
        Rimaactive (Instagram, Facebook, TikTok). Elle est confirmée par écrit (e-mail ou message).
      </p>
    ),
  },
  {
    id: 'paiement',
    titre: 'Paiement',
    contenu: (
      <>
        <ul>
          <li>Séance ponctuelle : à la réservation.</li>
          <li>Coaching régulier : en début de mois, pour les séances prévues dans le mois (4 ou 5 selon le mois, au tarif de la séance). Sans engagement de durée.</li>
          <li>Coaching en ligne : en début de mois. Sans engagement de durée.</li>
          <li>Groupes : à la réservation.</li>
          <li>Entreprises : voir l’article 14.</li>
        </ul>
        <p>
          Moyens acceptés : virement bancaire ou espèces. Un reçu ou une facture est remis pour chaque paiement. Une fois ma déclaration de services à la personne obtenue, seules les séances au domicile du client ouvriront droit au crédit d’impôt de 50 %.
        </p>
      </>
    ),
  },
  {
    id: 'annulation',
    titre: 'Annulation et report',
    contenu: (
      <ul>
        <li>Annulation plus de 24 h avant : la séance est reportée. Une séance reportée est à rattraper dans le mois qui suit ; au-delà, elle est perdue, sauf accord entre nous.</li>
        <li>Annulation moins de 24 h avant ou absence : la séance est due.</li>
        <li>Annulation de ma part (maladie, imprévu) : la séance est reportée à une date qui vous convient, ou remboursée si aucun report n’est possible.</li>
        <li>Séance en extérieur : en cas de météo défavorable, je préviens au plus tard 2 heures avant et la séance est reportée sans frais.</li>
        <li>Petit groupe : si moins de 2 participants sont inscrits, je peux annuler la séance au plus tard 24 h avant ; les sommes versées sont alors remboursées ou reportées.</li>
        <li>Coaching régulier et en ligne : sans engagement. Arrêt possible à tout moment en prévenant au moins 7 jours avant la fin du mois ; le mois commencé reste dû.</li>
      </ul>
    ),
  },
  {
    id: 'retractation',
    titre: 'Droit de rétractation (particuliers)',
    contenu: (
      <>
        <p>
          Pour une réservation faite à distance, vous disposez de 14 jours pour vous rétracter, sans avoir à vous justifier, en
          m’envoyant le formulaire ci-dessous ou toute déclaration écrite claire à{' '}
          <a href="mailto:marie.sillas.coaching@outlook.com">marie.sillas.coaching@outlook.com</a>. Si vous demandez expressément
          que la prestation commence avant la fin de ce délai, vous payez les séances déjà réalisées. Une prestation entièrement
          réalisée avec votre accord avant la fin du délai n’est plus rétractable. Le remboursement intervient sous 14 jours.
        </p>
        <p><strong>Modèle de formulaire de rétractation</strong></p>
        <blockquote className="juridique__citation">
          <p>
            À l’attention de Marie Sillas, Rimaactive, 26 rue d’Epernon, 78550 Houdan, marie.sillas.coaching@outlook.com :
            je vous notifie par la présente ma rétractation du contrat portant sur la prestation ci-dessous.
          </p>
          <p>Commandée le : … / Nom : … / Adresse : … / Date : … / Signature (si envoi papier) : …</p>
        </blockquote>
      </>
    ),
  },
  {
    id: 'sante',
    titre: 'Santé et sécurité',
    contenu: (
      <p>
        Un avis médical est recommandé en cas de douleur, de blessure, de grossesse ou de pathologie. Vous vous engagez à
        signaler tout problème de santé. Je peux adapter ou arrêter un exercice pour votre sécurité. Je ne donne aucun
        conseil en nutrition et ne promets aucun résultat. Pour un mineur, l’accord écrit d’un parent ou du représentant légal
        est nécessaire, et un adulte doit être présent pendant les séances à domicile.
      </p>
    ),
  },
  {
    id: 'responsabilite',
    titre: 'Responsabilité et assurance',
    contenu: (
      <p>
        Je suis assurée en responsabilité civile professionnelle. Pour les séances à domicile, vous mettez à disposition un
        espace dégagé et sûr.
      </p>
    ),
  },
  {
    id: 'en-ligne',
    titre: 'Coaching en ligne et espace personnel',
    contenu: (
      <p>
        Le programme et les contenus de l’espace personnel sont réservés à votre usage et ne peuvent pas être partagés. Les
        messages sont traités du lundi au vendredi, dans le délai prévu par votre formule (48 h ou 24 h ouvrées).
      </p>
    ),
  },
  {
    id: 'reclamation',
    titre: 'Réclamation et médiation',
    contenu: (
      <>
        <p>
          Toute réclamation est à adresser par e-mail à <a href="mailto:marie.sillas.coaching@outlook.com">marie.sillas.coaching@outlook.com</a>.
        </p>
        <Mediation />
      </>
    ),
  },
  {
    id: 'donnees',
    titre: 'Données personnelles',
    contenu: <p>Voir la <Link to="/mentions-legales#confidentialite">politique de confidentialité</Link>.</p>,
  },
  {
    id: 'droit',
    titre: 'Droit applicable',
    contenu: <p>Les présentes CGV sont soumises au droit français.</p>,
  },
  {
    // rubrique Entreprises (Marie, 10 décembre 2026) : prestations pour les clients professionnels
    id: 'entreprises',
    titre: 'Entreprises',
    contenu: (
      <>
        <p>
          Cette partie s’applique aux prestations réalisées pour les entreprises, associations et autres clients professionnels.
          La partie précédente reste applicable aux particuliers et aux groupes.
        </p>
        <p>
          <strong>Séances.</strong> Une séance dure 50 minutes, échauffement et retour au calme compris. Elle a lieu dans vos locaux
          ou en extérieur, pour 4 à 16 personnes. Le matériel est fourni et le déplacement est inclus dans un rayon de 20 km autour
          de Houdan. Au-delà, il est facturé sur devis.
        </p>
        <p>
          <strong>Devis.</strong> Un devis gratuit vous est envoyé sous 48 h. La prestation commence après la signature du devis avec
          la mention « Bon pour accord ». Les conditions particulières du devis prévalent sur ces conditions générales.
        </p>
        <p><strong>Formules.</strong></p>
        <ul>
          <li>Séance découverte : offerte, sans engagement.</li>
          <li>Séance à l’unité : 90 €.</li>
          <li>Trimestre : 1 séance par semaine pendant 3 mois, au même jour et à la même heure, soit 80 € la séance (320 € par mois). L’engagement vaut pour la durée du trimestre.</li>
          <li>Forfait annuel : 30 séances par an, 1 par semaine hors vacances scolaires, pour 2 400 €. L’engagement vaut pour l’année.</li>
        </ul>
        <p>
          <strong>Report.</strong> Une séance peut être reportée sans frais si vous prévenez au moins 48 h avant. Si vous prévenez
          moins de 48 h avant, ou en cas d’absence, la séance est due.
        </p>
        <p>
          <strong>Fermetures et congés.</strong> Les séances qui tombent pendant une fermeture de l’entreprise ou vos congés sont
          reportées sans frais, à des dates convenues ensemble.
        </p>
        <p>
          <strong>Facturation et paiement.</strong> Les séances sont facturées chaque mois, selon les séances réalisées dans le mois.
          Le paiement se fait par virement, à 30 jours à réception de la facture. Il n’y a pas d’escompte pour paiement anticipé.
        </p>
        <p>
          <strong>Retard de paiement.</strong> Tout retard entraîne des pénalités égales à trois fois le taux d’intérêt légal, ainsi
          qu’une indemnité forfaitaire de 40 € pour frais de recouvrement (articles L. 441-10 et D. 441-5 du Code de commerce).
        </p>
        <p><strong>TVA.</strong> TVA non applicable, article 293 B du CGI.</p>
      </>
    ),
  },
].map((a, i) => ({ ...a, titre: `${i + 1}. ${a.titre}` }))

export default function Cgv() {
  useTitre('CGV')
  return (
    <PageJuridique
      titre="Conditions générales de vente"
      ligne="Mis à jour le 10 décembre 2026"
      sommaire={ARTICLES}
      sections={[{
        id: 'cgv',
        titre: '',
        contenu: ARTICLES.map((a) => (
          <div key={a.id} id={a.id} className="juridique__sous-partie">
            <h2 className="juridique__article">{a.titre}</h2>
            {a.contenu}
          </div>
        )),
      }]}
    />
  )
}
