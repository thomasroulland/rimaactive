import PhotoCoache from './PhotoCoache.jsx'
import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { derniersAjouts, inviterClient, renvoyerInvitation } from '../depots.js'
import { aujourdhuiIso } from '../donnees/calculs.js'
import { dateSeance } from '../donnees/progression.js'
import { formuleDe, nouveauDepuis, semaineCoache } from '../donnees/semaineCoache.js'
import { aUneSuite } from '../donnees/programme.js'
import { useDonneesCoach, useVisites } from './donneesCoach.js'
import { derniereVisite } from './vus.js'
import { messageErreur } from '../erreurs.js'
import Picto from '../../components/Picto.jsx'

const STATUTS = { 'invité': 'Invité', actif: 'Actif', 'en pause': 'En pause' }
const VIDE = { prenom: '', nom: '', email: '' }
const PARTIES = [['en-ligne', 'En ligne'], ['presentiel', 'Présentiel']]
const simple = (t) => (t || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()

// « Mes coachés », refonte du 30 novembre 2026 (maquette validée par Marie) : une recherche, puis les coachés en ligne et
// en présentiel. Chaque carte : la semaine en cours (séances faites cette semaine), au plus une alerte, et un point jaune
// quand une pesée, des mensurations ou des photos sont arrivées depuis la dernière visite de sa fiche.
export default function MesCoaches() {
  const { clients, programmes, seances, erreur: erreurDonnees } = useDonneesCoach()
  useVisites()
  const [dialogue, setDialogue] = useState(false)
  const [message, setMessage] = useState('')
  const [recherche, setRecherche] = useState('')
  const ajouts = useDerniersAjouts(clients)
  const aujourdhui = aujourdhuiIso()

  const fiches = (clients ?? []).map((c) => {
    const programme = c.programme ? (programmes ?? []).find((p) => p.id === c.programme.id) ?? null : null
    const siennes = (seances ?? []).filter((s) => s.client === c.uid)
    const semaine = semaineCoache({ programme, seances: siennes, aujourdhui, suite: aUneSuite(programme, programmes), actif: c.statut === 'actif' })
    const a = ajouts[c.uid]
    return { ...c, programmeComplet: programme, semaine, formule: formuleDe(c), nouveau: a ? nouveauDepuis([a.mesure, a.photo], derniereVisite(c.uid)) : false }
  }).sort((a, b) => `${a.prenom} ${a.nom}`.localeCompare(`${b.prenom} ${b.nom}`, 'fr'))
  const q = simple(recherche.trim())
  const visibles = fiches.filter((f) => !q || simple(`${f.prenom} ${f.nom}`).includes(q))
  const nb = fiches.length

  return (
    <section className="section">
      <div className="conteneur espace-coach mes-coaches mc">
        <header className="espace-coach__entete mes-coaches__tete">
          <h1 className="titre titre--section titre--outil">Mes coachés</h1>
          <button type="button" className="bouton bouton--principal bouton--compact espace-coach__action" onClick={() => { setMessage(''); setDialogue(true) }}>
            <Picto nom="users" taille={18} /> Inviter<span className="mes-coaches__suite"> un coaché</span>
          </button>
        </header>

        <p className="espace-message" role="status">{message}</p>
        <p className="espace-message espace-message--erreur" role="alert">{erreurDonnees}</p>

        {clients && nb === 0 && <p className="espace-texte">Aucun coaché pour l’instant. Invitez votre premier coaché.</p>}
        {clients && nb > 0 && (
          <div className="mc__recherche">
            <label htmlFor="mc-recherche" className="sr-only">Rechercher un coaché</label>
            <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" aria-hidden="true"><circle cx="11" cy="11" r="6.5" /><path d="m20 20-4.2-4.2" /></svg>
            <input id="mc-recherche" className="champ" type="search" autoComplete="off" placeholder="Rechercher un coaché…" value={recherche} onChange={(e) => setRecherche(e.target.value)} />
          </div>
        )}
        {clients && nb > 0 && visibles.length === 0 && <p className="espace-texte">Aucun coaché ne correspond à « {recherche.trim()} ».</p>}
        {clients && PARTIES.map(([id, titre]) => {
          const liste = visibles.filter((f) => f.formule === id)
          if (!liste.length) return null
          return (
            <section key={id} className="mc__partie" aria-labelledby={`mc-${id}`}>
              <h2 id={`mc-${id}`} className="mc__titre">{titre} · {liste.length}</h2>
              <ul className="mc__grille">
                {liste.map((c) => <CarteCoache key={c.uid} c={c} relancer={setMessage} />)}
              </ul>
            </section>
          )
        })}
      </div>
      {dialogue && (
        <DialogueInvitation
          fermer={() => setDialogue(false)}
          invite={(m) => { setDialogue(false); setMessage(m) }}
        />
      )}
    </section>
  )
}

// Une carte : toujours nom + pastille, programme + semaine, barre, séances de la semaine ; au plus une alerte
function CarteCoache({ c, relancer }) {
  const s = c.semaine
  const p = c.programmeComplet
  const part = s && s.nbSemaines ? Math.round(((s.fini ? s.nbSemaines : Math.max(0, s.semaine - 1) + (s.prevues ? s.faites / s.prevues : 0)) / s.nbSemaines) * 100) : 0
  const alerteJaune = s?.alerte && /prévoyez/.test(s.alerte)
  return (
    <li className={`mc__carte${s?.alerte ? ' a-une-alerte' : ''}`}>
      <div className="mc__l1">
        <PhotoCoache client={c} taille={40} />
        <h3 className="mc__nom">
          <Link to={`/espace/coach/clients/${c.uid}`} className="mc__lien">{c.prenom} {c.nom}</Link>
          {c.nouveau && <span className="mc__point" title="Nouvelles mesures ou photos"><span className="sr-only">, nouvelles mesures ou photos</span></span>}
        </h3>
        {c.statut === 'invité' && <BoutonRelancer client={c} fait={relancer} />}
        <span className={`mc__formule mc__formule--${c.formule}`}>{c.formule === 'presentiel' ? 'Présentiel' : 'En ligne'}</span>
      </div>
      {p && s ? (
        <>
          {c.statut === 'invité' && <p className="mc__vide">Invitation envoyée, compte pas encore activé</p>}
          <p className="mc__prog"><span>{p.nom || 'Programme sans nom'}</span><b>{s.semaine === 0 ? `Commence le ${dateSeance(p.debut)}` : s.fini ? 'Terminé' : `Semaine ${s.semaine} sur ${s.nbSemaines}`}</b></p>
          <span className="mc__barre" aria-hidden="true"><span style={{ width: `${part}%` }} /></span>
          {s.semaine > 0 && !s.fini && (
            <p className="mc__sem">
              <span>{s.faites} séance{s.faites > 1 ? 's' : ''} sur {s.prevues} cette semaine</span>
              <span className="mc__cases" role="img" aria-label={`${s.faites} sur ${s.prevues}`}>{s.cases.map((f, i) => <i key={i} className={f ? 'est-faite' : ''} />)}</span>
            </p>
          )}
          {s.alerte && <p className={`mc__alerte${alerteJaune ? ' est-jaune' : ''}`}>{s.alerte}</p>}
        </>
      ) : (
        <>
          <p className="mc__vide">{c.statut === 'invité' ? 'Invitation envoyée, compte pas encore activé' : 'Pas encore de programme'}</p>
          {c.statut !== 'invité' && <Link to={`/espace/coach/clients/${c.uid}/programme`} className="mc__creer">Créer son programme ›<span className="sr-only"> pour {c.prenom} {c.nom}</span></Link>}
        </>
      )}
      {c.statut === 'en pause' && <p className="mc__vide">En pause</p>}
    </li>
  )
}

// Dernières mesures et photos de chaque coaché, lues une fois à l'arrivée (point jaune)
function useDerniersAjouts(clients) {
  const [ajouts, setAjouts] = useState({})
  const cle = (clients ?? []).map((c) => c.uid).join(',')
  useEffect(() => {
    let actif = true
    for (const c of clients ?? []) {
      derniersAjouts(c.uid).then((a) => { if (actif) setAjouts((x) => ({ ...x, [c.uid]: a })) }).catch(() => {})
    }
    return () => { actif = false }
  }, [cle]) // eslint-disable-line react-hooks/exhaustive-deps
  return ajouts
}

function DialogueInvitation({ fermer, invite }) {
  const ref = useRef(null)
  const [champs, setChamps] = useState(VIDE)
  const [envoi, setEnvoi] = useState(false)
  const [erreur, setErreur] = useState('')
  const [dejaInvite, setDejaInvite] = useState(false)

  useEffect(() => {
    const d = ref.current
    if (d && !d.open) d.showModal()
  }, [])

  const maj = (cle) => (e) => { setChamps({ ...champs, [cle]: e.target.value }); setDejaInvite(false); setErreur('') }

  async function envoyer(event) {
    event.preventDefault()
    if (!champs.prenom.trim() || !champs.nom.trim() || !champs.email.trim()) { setErreur('Renseignez le prénom, le nom et l’adresse e-mail.'); return }
    setEnvoi(true); setErreur(''); setDejaInvite(false)
    try {
      const r = await inviterClient(champs)
      if (r.dejaInvite) { setDejaInvite(r.uid ?? true); setErreur('Ce client est déjà invité.') }
      else invite(`Invitation envoyée à ${champs.prenom.trim()} ${champs.nom.trim()}.`)
    } catch (e) {
      setErreur(messageErreur(e.code))
    }
    setEnvoi(false)
  }

  async function renvoyer() {
    setEnvoi(true); setErreur('')
    try {
      await renvoyerInvitation(dejaInvite, champs.email)
      invite(`Invitation renvoyée à ${champs.email.trim()}, avec un nouveau lien valable 7 jours.`)
    } catch (e) {
      setErreur(messageErreur(e.code))
    }
    setEnvoi(false)
  }

  return (
    <dialog ref={ref} className="espace-dialogue" aria-labelledby="espace-inviter-titre" onClose={fermer}
      onClick={(e) => { if (e.target === ref.current) ref.current.close() }}>
      <form className="espace-formulaire" onSubmit={envoyer} noValidate>
        <h2 id="espace-inviter-titre" className="titre titre--tuile titre--outil-carte">Inviter un client</h2>
        <p className="espace-texte">Votre client reçoit un e-mail pour choisir son mot de passe. Le lien est valable 7 jours.</p>
        <div className="champ-groupe">
          <label htmlFor="inv-prenom">Prénom</label>
          <input id="inv-prenom" className="champ" autoComplete="off" required value={champs.prenom} onChange={maj('prenom')} />
        </div>
        <div className="champ-groupe">
          <label htmlFor="inv-nom">Nom</label>
          <input id="inv-nom" className="champ" autoComplete="off" required value={champs.nom} onChange={maj('nom')} />
        </div>
        <div className="champ-groupe">
          <label htmlFor="inv-email">Adresse e-mail</label>
          <input id="inv-email" className="champ" type="email" inputMode="email" autoComplete="off" required
            aria-describedby="inv-erreur" aria-invalid={erreur ? true : undefined} value={champs.email} onChange={maj('email')} />
        </div>
        <p id="inv-erreur" className="espace-message espace-message--erreur" role="alert">{erreur}</p>
        <div className="espace-actions">
          {dejaInvite
            ? <button type="button" className="bouton bouton--principal" onClick={renvoyer} disabled={envoi}>Renvoyer l’invitation</button>
            : <button type="submit" className="bouton bouton--principal" disabled={envoi}>{envoi ? 'Envoi…' : 'Envoyer l’invitation'}</button>}
          <button type="button" className="bouton bouton--secondaire" onClick={() => ref.current.close()}>Annuler</button>
        </div>
      </form>
    </dialog>
  )
}

// « Relancer l'invitation » sur la carte d'un coaché qui n'a pas encore activé son compte (23 novembre 2026) :
// nouvel e-mail avec un nouveau lien de 7 jours ; l'ancien lien ne marche plus.
function BoutonRelancer({ client, fait }) {
  const [envoi, setEnvoi] = useState(false)
  async function relancer() {
    setEnvoi(true)
    try {
      await renvoyerInvitation(client.uid, client.email ?? '')
      fait(`Invitation relancée : ${client.prenom} a reçu un nouveau lien, valable 7 jours.`)
    } catch (e) {
      fait(messageErreur(e.code))
    }
    setEnvoi(false)
  }
  // petit bouton rond avec une enveloppe et une flèche ; l'infobulle « Relancer l'invitation » s'affiche au survol et au clavier
  return (
    <button type="button" className="relance" onClick={relancer} disabled={envoi} aria-label={`Relancer l’invitation de ${client.prenom} ${client.nom}`}>
      <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M21 12.5V7a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h8" /><path d="m3.5 6.5 8.5 6 8.5-6" /><path d="M16 19h6m-2.5-2.5L22 19l-2.5 2.5" />
      </svg>
      <span className="relance__bulle" aria-hidden="true">{envoi ? 'Envoi…' : 'Relancer l’invitation'}</span>
    </button>
  )
}
