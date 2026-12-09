import { useRef, useState } from 'react'
import Turnstile from '../components/Turnstile.jsx'
import { Link, useSearchParams } from 'react-router-dom'
import photoMarie from '../assets/portrait-contact.jpg'
import PresentationContact from '../components/AppelContact.jsx'
import useTitre from '../components/useTitre.js'
import Picto from '../components/Picto.jsx'
import { CONTACT } from '../components/liens.js'
import { PAGE as INDIVIDUEL } from './Particuliers.jsx'
import { PAGE as GROUPES } from './Groupes.jsx'
import { PAGE as ENTREPRISES } from './Entreprises.jsx'
import { PAGE as EN_LIGNE } from './EnLigne.jsx'

// Les quatre offres et leurs formules, reprises des pages (« Suivi mensuel · Individuel », « Suivi mensuel en ligne · En ligne »…) :
// la même écriture que celle envoyée par le bouton « Choisir » d'une carte
const OFFRES = [INDIVIDUEL, EN_LIGNE, GROUPES, ENTREPRISES].map((page) => ({
  nom: page.titre,
  formules: page.cartes.map((f) => `${f.nom} · ${f.mode ?? page.titre}`),
}))

// pictogramme de chaque offre dans le choix du formulaire
const PICTO_OFFRE = { Individuel: 'personne', 'En ligne': 'ecran', Groupes: 'users', Entreprises: 'mallette' }

export default function Contact() {
  useTitre('Contact')
  const [envoye, setEnvoye] = useState(false)
  // Formule choisie depuis une carte des pages Individuel, Groupes, Entreprises ou En ligne (ex. « Suivi mensuel · Individuel ») :
  // l'offre et la formule sont alors déjà cochées
  const [parametres] = useSearchParams()
  const formuleVenue = parametres.get('formule') ?? ''
  const offreVenue = OFFRES.find((o) => o.formules.includes(formuleVenue))
  // depuis une carte de l'accueil (« Me contacter ») : seulement l'offre (?offre=Entreprises)
  const offreSeule = OFFRES.find((o) => o.nom === parametres.get('offre'))?.nom
  const [offre, setOffre] = useState(offreVenue?.nom ?? offreSeule ?? '')
  // une offre qui n'a qu'une formule (Groupes, Entreprises) : elle est choisie d'office
  const seuleFormule = (nom) => { const f = OFFRES.find((o) => o.nom === nom)?.formules ?? []; return f.length === 1 ? f[0] : '' }
  const [formule, setFormule] = useState(offreVenue ? formuleVenue : seuleFormule(offreSeule))
  const formulesOffre = OFFRES.find((o) => o.nom === offre)?.formules ?? []

  const [envoi, setEnvoi] = useState(false)
  const [erreur, setErreur] = useState('')
  // captcha Cloudflare Turnstile (8 décembre 2026) : le jeton part avec le formulaire, vérifié par /api/contact
  const [jeton, setJeton] = useState('')
  const captcha = useRef(null)
  const [erreurCaptcha, setErreurCaptcha] = useState(false)
  const [captchaBloque, setCaptchaBloque] = useState(false)

  // Envoi par le site (Resend, 23 novembre 2026) : un e-mail part chez Marie, « Répondre » écrit directement à la personne
  async function envoyer(event) {
    event.preventDefault()
    if (envoi) return
    const f = new FormData(event.currentTarget)
    const champ = (n) => String(f.get(n) ?? '')
    if (!jeton) { setErreurCaptcha(true); return }
    setErreurCaptcha(false)
    setErreur('')
    setEnvoi(true)
    try {
      const r = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          offre, formule, nom: champ('nom'), email: champ('email'), telephone: champ('telephone'), entreprise: champ('entreprise'),
          message: champ('message'), accord: f.get('accord') === 'on', site: champ('site'), captcha: jeton,
        }),
      })
      if (r.status === 403) { captcha.current?.reinitialiser(); setErreurCaptcha(true); setEnvoi(false); return }
      if (!r.ok) throw new Error(String(r.status))
      setEnvoye(true)
    } catch {
      captcha.current?.reinitialiser()
      setErreur('Le message n’a pas pu partir. Réessayez dans un instant, ou écrivez-moi directement à ')
      setEnvoi(false)
    }
  }

  return (
    // Page M'écrire (maquette 2) : la photo de Marie sur la moitié gauche ; à droite « Contactez-moi »,
    // la phrase, l'e-mail, puis le formulaire
    <section className="page-contact" aria-labelledby="contact-titre">
      <img className="page-contact__photo" src={photoMarie} alt="Marie Sillas, bras croisés" />
      {/* Le choix de l'offre vient en premier, puis la formule et les coordonnées (choix de Marie, novembre 2026) */}
      <div className="page-contact__droite">
        <PresentationContact titre="h1" />

        {envoye ? (
          <div role="status" className="confirmation">
            <p className="surtitre">Merci</p>
            <p className="titre titre--section">Message envoyé</p>
            <p className="texte">Votre demande est bien arrivée, je vous réponds très vite.</p>
          </div>
        ) : (
          <form className="formulaire" onSubmit={envoyer}>
            {/* champ piège invisible : une personne ne le voit pas et le laisse vide, un robot le remplit */}
            <div className="champ-piege" aria-hidden="true">
              <label htmlFor="site">Ne pas remplir</label>
              <input id="site" name="site" type="text" tabIndex={-1} autoComplete="off" />
            </div>
            <fieldset className="champ-groupe pleine">
              {/* quatre tuiles avec pictogramme (Thomas, 17 novembre 2026) ; déjà cochée quand on vient d'une carte de Mes offres */}
              <legend>Quelle formule vous intéresse ?</legend>
              <div className="choix-offre">
                {OFFRES.map((o) => (
                  <label key={o.nom} className="choix-offre__tuile">
                    <input type="radio" name="offre" value={o.nom} checked={offre === o.nom} required
                      onChange={() => { setOffre(o.nom); setFormule(seuleFormule(o.nom)) }} />
                    <span className="choix-offre__corps"><Picto nom={PICTO_OFFRE[o.nom]} taille={22} />{o.nom}</span>
                  </label>
                ))}
              </div>
            </fieldset>
            <div className="champ-groupe">
              <label htmlFor="formule">
                Formule <span className="optionnel">(facultatif)</span>
              </label>
              <select id="formule" name="formule" className="champ" value={formule} disabled={!offre}
                onChange={(e) => setFormule(e.target.value)}>
                <option value="">{offre ? 'Je ne sais pas encore' : 'Choisissez une formule'}</option>
                {formulesOffre.map((f) => <option key={f} value={f}>{f.replace(` · ${offre}`, '')}</option>)}
              </select>
            </div>
            <div className="champ-groupe">
              <label htmlFor="nom">Prénom et nom</label>
              <input id="nom" name="nom" className="champ" type="text" autoComplete="name" placeholder="Prénom et nom" required />
            </div>
            {/* E-mail et téléphone sur une ligne ; pour une entreprise, son nom vient se ranger à côté, sur la même ligne :
                le formulaire garde sa hauteur, rien ne bouge en cochant « Entreprises » */}
            <div className="coordonnees pleine">
              <div className="champ-groupe">
                <label htmlFor="email">E-mail</label>
                <input id="email" name="email" className="champ" type="email" autoComplete="email" placeholder="vous@exemple.fr" required />
              </div>
              <div className="champ-groupe">
                <label htmlFor="telephone">Téléphone</label>
                <input id="telephone" name="telephone" className="champ" type="tel" autoComplete="tel" placeholder="06 12 34 56 78" required />
              </div>
              {offre === 'Entreprises' && (
                <div className="champ-groupe">
                  <label htmlFor="entreprise">Nom de l’entreprise</label>
                  <input id="entreprise" name="entreprise" className="champ" type="text" autoComplete="organization" placeholder="Nom de l’entreprise" required />
                </div>
              )}
            </div>
            <div className="champ-groupe pleine">
              <label htmlFor="message">
                Votre message <span className="optionnel">(facultatif)</span>
              </label>
              <textarea id="message" name="message" className="champ" rows="3" placeholder="Vos objectifs, vos disponibilités…" />
            </div>
            {/* Fin du formulaire : l'accord, puis la vérification Cloudflare et « Envoyer » sur la même ligne
                (8 décembre 2026 : la case « Succès ! » reste visible sans faire défiler la page) */}
            <div className="formulaire__fin pleine">
              <label className="case">
                <input type="checkbox" name="accord" required />
                <span>
                  J’accepte d’être recontacté(e) au sujet de ma demande. Mes informations restent privées
                  (<Link to="/mentions-legales#confidentialite">politique de confidentialité</Link>).
                </span>
              </label>
              <div className="formulaire__valider">
                <div className="formulaire__captcha">
                  <Turnstile ref={captcha} changer={(j) => { setJeton(j); if (j) { setErreurCaptcha(false); setCaptchaBloque(false) } }} echec={() => setCaptchaBloque(true)} />
                </div>
                <button type="submit" className="bouton bouton--principal formulaire__envoyer" disabled={envoi}>
                  {envoi ? 'Envoi…' : 'Envoyer'}
                  <svg aria-hidden="true" viewBox="0 0 256 256" width="10" height="10" fill="none" stroke="currentColor" strokeWidth="20" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M72 184 184 72M88 72h96v96" />
                  </svg>
                </button>
              </div>
              {captchaBloque
                ? <p className="formulaire__erreur" role="alert">La vérification anti-robots ne s’affiche pas. Rechargez la page, ou écrivez-moi directement à <a href={`mailto:${CONTACT.email}`}>{CONTACT.email}</a>.</p>
                : erreurCaptcha && <p className="formulaire__erreur" role="alert">Patientez un instant : la vérification anti-robots n’est pas terminée.</p>}
            </div>
            {erreur && (
              <p className="formulaire__erreur pleine" role="alert">
                {erreur}<a href={`mailto:${CONTACT.email}`}>{CONTACT.email}</a>.
              </p>
            )}
          </form>
        )}
      </div>
    </section>
  )
}
