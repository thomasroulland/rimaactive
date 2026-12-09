import { CONTACT } from '../components/liens.js'

const Email = () => <a href={`mailto:${CONTACT.email}`}>{CONTACT.email}</a>

export const SECTIONS_CONFIDENTIALITE = [
  {
    id: 'essentiel',
    titre: "L’essentiel",
    contenu: (
      <ul>
        <li><strong>Pas de cookie, pas de publicité, pas de mesure d'audience</strong> : vous n'êtes pas suivi sur ce site (hors stockage de connexion de l'espace client, voir « Cookies »).</li>
        <li><strong>Seules les données que vous m'envoyez</strong> (formulaire, e-mail, téléphone) ou que vous saisissez dans votre espace client sont utilisées, et uniquement pour vous répondre, organiser et suivre les séances.</li>
        <li><strong>Elles ne sont ni vendues, ni partagées</strong> à des fins commerciales.</li>
        <li><strong>Vous pouvez à tout moment</strong> les consulter, les corriger ou les faire supprimer en écrivant à <Email />.</li>
      </ul>
    ),
  },
  {
    id: 'responsable',
    titre: 'Responsable du traitement',
    contenu: (
      <p>
        Marie Sillas, Rimaactive, 26 rue d’Epernon, 78550 Houdan. Contact pour toute question sur vos données :{' '}
        <Email />.
      </p>
    ),
  },
  {
    id: 'donnees',
    titre: 'Données collectées et utilisation',
    contenu: (
      <>
        <div className="tableau-defilant">
          <table>
            <thead>
              <tr><th scope="col">Quoi</th><th scope="col">Pourquoi</th><th scope="col">Base légale</th></tr>
            </thead>
            <tbody>
              <tr>
                <td>Formulaire de contact : nom, e-mail ou téléphone, profil, structure, commune, besoin, disponibilités</td>
                <td>Répondre à votre demande, vous faire une proposition ou un devis</td>
                <td>Mesures précontractuelles prises à votre demande (art. 6.1.b du RGPD)</td>
              </tr>
              <tr>
                <td>Échanges par e-mail ou téléphone</td>
                <td>Organiser et suivre les séances</td>
                <td>Exécution du contrat (art. 6.1.b)</td>
              </tr>
              <tr>
                <td>Informations utiles à la pratique (niveau, éventuelles contre-indications que vous choisissez de partager)</td>
                <td>Adapter les exercices en sécurité</td>
                <td>Votre consentement explicite (art. 9.2.a), retirable à tout moment</td>
              </tr>
              <tr>
                <td>Espace client, compte : prénom, nom, adresse e-mail</td>
                <td>Créer votre accès personnel et vous identifier</td>
                <td>Exécution du contrat (art. 6.1.b)</td>
              </tr>
              <tr>
                <td>Espace client, programme et séances notées : charges, répétitions, effort, ressenti</td>
                <td>Vous donner votre programme et suivre votre progression</td>
                <td>Exécution du contrat (art. 6.1.b)</td>
              </tr>
              <tr>
                <td>Espace client, douleur signalée (endroit, remarque)</td>
                <td>Adapter les exercices en sécurité</td>
                <td>Votre consentement explicite (art. 9.2.a), recueilli à votre première connexion et retirable à tout moment</td>
              </tr>
              <tr>
                <td>Factures et coordonnées de facturation</td>
                <td>Obligations comptables et fiscales</td>
                <td>Obligation légale (art. 6.1.c)</td>
              </tr>
              <tr>
                <td>Journaux techniques de l'hébergeur (adresse IP, date, page demandée)</td>
                <td>Faire fonctionner le site et le protéger des abus</td>
                <td>Intérêt légitime (art. 6.1.f)</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p>
          Merci de ne pas envoyer d'informations de santé détaillées par le formulaire : on en parle de vive voix lors
          du premier échange.
        </p>
      </>
    ),
  },
  {
    id: 'destinataires',
    titre: 'Qui y a accès',
    contenu: (
      <>
        <p>Vos données sont lues uniquement par Marie Sillas. Elles transitent aussi par des prestataires techniques, qui n'ont pas le droit de les utiliser pour leur propre compte :</p>
        <ul>
          <li><strong>Vercel Inc.</strong> (hébergement du site), aux États-Unis ;</li>
          <li>
            <strong>Google Firebase</strong> (Google Ireland Limited, et Google LLC aux États-Unis), pour l'espace client :
            programmes, séances notées et photos d'exercices, hébergés dans l'Union européenne (région
            europe-west). Les comptes de connexion (adresse e-mail) sont gérés par Firebase Authentication, un service
            de Google qui peut les traiter hors de l'Union européenne, avec les garanties citées ci-dessous ;</li>
          {/* formulaire de contact et invitations branchés sur Resend (23 novembre 2026) */}
          <li><strong>Resend</strong> (Resend Inc.), aux États-Unis : envoi des e-mails du site (formulaire de contact et invitations à l'espace client) ;</li>
          {/* captcha du formulaire de contact (8 décembre 2026) */}
          <li><strong>Cloudflare Turnstile</strong> (Cloudflare Inc.), aux États-Unis : vérification anti-robots du formulaire de contact, sans cookie publicitaire ;</li>
          <li><strong>Microsoft Outlook</strong> (Microsoft Corporation), messagerie e-mail ;</li>
          {/* ajout de Marie (3 décembre 2026) */}
          <li><strong>Meta (Instagram, Facebook) et TikTok</strong> : si vous me contactez par message privé sur ces réseaux, vos messages sont traités par ces plateformes selon leurs propres politiques.</li>
        </ul>
        <p>
          Lorsque des données sont traitées hors de l'Union européenne, ce transfert est encadré par les garanties
          prévues par le RGPD (décision d'adéquation EU-US Data Privacy Framework ou clauses contractuelles types de la
          Commission européenne).
        </p>
      </>
    ),
  },
  {
    id: 'duree',
    titre: 'Durée de conservation',
    contenu: (
      <ul>
        <li><strong>Demande sans suite</strong> : 3 ans après notre dernier échange, puis suppression.</li>
        <li><strong>Client</strong> (dont le compte de l'espace client) : pendant toute la durée de l'accompagnement, puis 3 ans.</li>
        <li><strong>Informations liées à la pratique</strong> (dont séances notées, ressenti et douleur de l'espace client) : supprimées à la fin de l'accompagnement, ou dès que vous le demandez.</li>
        <li><strong>Factures</strong> : 10 ans, comme l'exige le Code de commerce.</li>
        <li><strong>Journaux techniques</strong> : selon la politique de l'hébergeur, en général quelques semaines.</li>
      </ul>
    ),
  },
  {
    id: 'cookies',
    titre: 'Cookies',
    contenu: (
      <>
        <p>
          Le site vitrine <strong>ne dépose aucun cookie</strong> et n'utilise aucun outil de mesure d'audience, de publicité
          ou de réseau social intégré. C'est pour cela qu'aucun bandeau de consentement ne s'affiche.
        </p>
        <p>
          Les polices de caractères sont hébergées sur le site lui-même : aucune requête n'est envoyée à Google ou à un
          autre service tiers pendant votre visite du site vitrine. Les liens vers Instagram, Facebook et TikTok sont de
          simples liens : ces réseaux ne reçoivent rien tant que vous ne cliquez pas.
        </p>
        <p>
          <strong>Espace client</strong> : l'espace connecté utilise Google Firebase (voir « Qui y a accès »). Une fois connecté, votre navigateur conserve sur votre appareil (stockage
          local et base du navigateur, sans cookie) votre session de connexion et une copie de votre programme et de vos
          séances (y compris vos notes de ressenti et de douleur), pour que l'espace fonctionne aussi sans réseau. Cette
          copie reste sur l'appareil tant que vous êtes connecté ; elle est effacée quand vous cliquez sur « Se
          déconnecter ». Sur un appareil partagé, pensez donc à vous déconnecter. Ce stockage est strictement nécessaire au fonctionnement de
          l'espace connecté. Il ne sert ni à la publicité, ni à la mesure d'audience, et il n'est utilisé que si vous
          vous connectez : la visite du site vitrine n'en dépose aucun.
        </p>
      </>
    ),
  },
  {
    id: 'droits',
    titre: 'Vos droits',
    contenu: (
      <>
        <p>Conformément au RGPD et à la loi Informatique et Libertés, vous pouvez :</p>
        <ul>
          <li>accéder à vos données et en obtenir une copie ;</li>
          <li>les faire corriger ou compléter ;</li>
          <li>les faire supprimer ;</li>
          <li>limiter leur utilisation ou vous y opposer ;</li>
          <li>les récupérer dans un format lisible (portabilité) ;</li>
          <li>retirer votre consentement à tout moment, quand il est la base du traitement ;</li>
          <li>donner des directives sur le sort de vos données après votre décès.</li>
        </ul>
        <p>
          Écrivez simplement à <Email />. Je réponds dans un délai d'un mois maximum. Une pièce d'identité peut vous
          être demandée en cas de doute sur votre identité.
        </p>
        <p>
          Si vous estimez que vos droits ne sont pas respectés, vous pouvez adresser une réclamation à la CNIL :{' '}
          <a href="https://www.cnil.fr/fr/plaintes" rel="noopener noreferrer">cnil.fr/fr/plaintes</a>, ou par courrier
          au 3 place de Fontenoy, TSA 80715, 75334 Paris Cedex 07.
        </p>
      </>
    ),
  },
  {
    id: 'securite',
    titre: 'Sécurité',
    contenu: (
      <p>
        Le site est servi en HTTPS : les informations que vous saisissez sont chiffrées pendant leur envoi. L'accès aux
        messages reçus est protégé par mot de passe et réservé à Marie Sillas.
      </p>
    ),
  },
  {
    id: 'modifications',
    titre: 'Modifications',
    contenu: (
      <p>
        Cette politique peut évoluer, par exemple si un nouvel outil est ajouté au site. La date de mise à jour en haut
        de page fait foi. Voir aussi les <a href="#mentions">mentions légales</a>.
      </p>
    ),
  },
]
