import PhotoCoache from './PhotoCoache.jsx'
import ReglagesCoache from './ReglagesCoache.jsx'
import { createContext, useContext, useEffect, useLayoutEffect, useMemo, useState } from 'react'
import { derniereVisite, noterVisite } from './vus.js'
import { createPortal } from 'react-dom'
import { Link, NavLink, Outlet, useLocation, useParams } from 'react-router-dom'
import { changerFormule, ecouterProgrammes, ecouterSeancesClient, lireProfil, programmeEnCours } from '../depots.js'
import { formuleDe } from '../donnees/semaineCoache.js'
import { aujourdhuiIso } from '../donnees/calculs.js'
import useGlissiere from '../coque/useGlissiere.js'

const STATUTS = { 'invité': 'Invité', actif: 'Actif', 'en pause': 'En pause' }
const Contexte = createContext(null)

// Le coaché affiché par la page commune (chargé une seule fois pour tous les onglets)
export function useCoache() {
  return useContext(Contexte)
}

// Page commune à un coaché (13 novembre 2026) : le coaché est chargé une fois ; le fil d'Ariane, l'en-tête et les onglets
// restent en place ; seul le contenu de l'onglet change (fondu), et le trait vermillon glisse d'un onglet à l'autre.
export function PageCoache() {
  const { uid } = useParams()
  const { pathname } = useLocation()
  const [client, setClient] = useState(undefined)
  const [entete, setEntete] = useState({ chemin: [], infos: null, nouveautes: 0 })
  const [emplacement, setEmplacement] = useState(null) // où les onglets placent leurs boutons
  const [programmes, setProgrammes] = useState(null)
  const [seances, setSeances] = useState(null)
  const [erreur, setErreur] = useState('')
  // dernière visite lue à l'arrivée sur la fiche (photos « nouvelles »), puis remplacée : le point jaune de « Mes coachés » s'éteint, quel que soit l'onglet
  const vuAvant = useMemo(() => derniereVisite(uid), [uid])
  useEffect(() => { noterVisite(uid) }, [uid])
  useEffect(() => ecouterProgrammes(uid, setProgrammes, () => setErreur('Impossible de charger les programmes. Vérifiez votre connexion.')), [uid])
  useEffect(() => ecouterSeancesClient(uid, setSeances, () => setErreur('Impossible de charger les séances. Vérifiez votre connexion.')), [uid])
  const enCours = programmes ? programmeEnCours(programmes, aujourdhuiIso()) : null
  const progEnCours = enCours ? programmes.find((p) => p.id === enCours.id) ?? null : null

  useLayoutEffect(() => {
    let actif = true
    setClient(undefined)
    lireProfil(uid).then((c) => { if (actif) setClient(c) }).catch(() => { if (actif) setClient(null) })
    return () => { actif = false }
  }, [uid])

  const onglet = ONGLETS.find(([id]) => id && new RegExp(`/${id}(/|$)`).test(pathname))?.[0] ?? ''

  if (client === undefined) return <section className="section"><div className="conteneur espace-coach"><p className="espace-texte" role="status">Chargement…</p></div></section>
  if (client === null) {
    return (
      <section className="section"><div className="conteneur espace-coach">
        <Link to="/espace/coach" className="espace-retour">← Mes coachés</Link>
        <p className="espace-texte">Ce coaché n’existe pas, ou la connexion a échoué.</p>
      </div></section>
    )
  }
  return (
    <Contexte.Provider value={{ client, uid, setEntete, emplacement, programmes, seances, enCours, progEnCours, erreur, vuAvant, majClient: (maj) => setClient((c) => ({ ...c, ...maj })) }}>
      <section className="section">
        <div className="conteneur espace-coach">
          <Tete client={client} uid={uid} {...entete} onglet={onglet} enCours={enCours} emplacement={setEmplacement} majClient={(maj) => setClient((c) => ({ ...c, ...maj }))} />
          <div key={onglet} className="onglet-contenu">
            <Outlet />
          </div>
        </div>
      </section>
    </Contexte.Provider>
  )
}

// Onglets de la fiche (maquette coach) : [segment d'adresse, nom]
export const ONGLETS = [['', 'Vue d’ensemble'], ['programme', 'Programme'], ['bilans', 'Bilans'], ['stats', 'Statistiques'], ['photos', 'Mesures et photos']]

function Tete({ client, uid, onglet, enCours, emplacement, majClient }) {
  const formule = formuleDe(client)
  // En ligne / Présentiel (30 novembre 2026) : un clic sur la pastille change la formule (rangement de « Mes coachés »)
  const [envoi, setEnvoi] = useState(false)
  const [erreurFormule, setErreurFormule] = useState('')
  const basculer = () => {
    const autre = formule === 'presentiel' ? 'en-ligne' : 'presentiel'
    setEnvoi(true); setErreurFormule('')
    majClient({ formule: autre })
    changerFormule(uid, autre)
      .catch(() => { majClient({ formule }); setErreurFormule('Changement non enregistré. Vérifiez votre connexion.') })
      .finally(() => setEnvoi(false))
  }
  const nom = `${client.prenom ?? ''} ${client.nom ?? ''}`.trim()
  const base = `/espace/coach/clients/${uid}`
  const glisse = useGlissiere(onglet)
  return (
    <>
      {/* en-tête compact (maquette A de Thomas, 15 novembre 2026) : flèche, photo, nom, pastille du programme, boutons de l'onglet ; l'objectif est dans la Vue d'ensemble */}
      <header className="coache-tete2">
        <Link to="/espace/coach" className="coache-retour" aria-label="Retour à Mes coachés" title="Mes coachés">
          <svg width="20" height="20" aria-hidden="true" viewBox="0 0 256 256" fill="none" stroke="currentColor" strokeWidth="14" strokeLinecap="round" strokeLinejoin="round"><path d="M216 128H40M112 56l-72 72 72 72" /></svg>
        </Link>
        <PhotoCoache client={client} taille={44} classe="coache-tete__photo" />
        <h1 className="coache-tete2__nom">{nom}</h1>
        <button type="button" className={`mc__formule mc__formule--${formule} coache-formule`} onClick={basculer} disabled={envoi} title="Changer : en ligne ou présentiel"
          aria-label={`${formule === 'presentiel' ? 'Présentiel' : 'En ligne'} : changer`}>{formule === 'presentiel' ? 'Présentiel' : 'En ligne'}</button>
        {erreurFormule && <span className="espace-message espace-message--erreur" role="alert">{erreurFormule}</span>}
        <span className="coache-pastille">
          {enCours && <i aria-hidden="true" />}
          {enCours
            ? <><span className="coache-pastille__long">{enCours.nom} · </span>{enCours.semaine === 0 ? 'commence bientôt' : `S${enCours.semaine} sur ${enCours.nbSemaines}`}</>
            : 'Pas de programme en cours'}
        </span>
        {client.statut !== 'actif' && <span className="espace-statut espace-statut--autre">{STATUTS[client.statut] ?? client.statut}</span>}
        <div className="coache-tete__actions" ref={emplacement} />
        <ReglagesCoache />
      </header>
      <nav className="onglets-coache ec-glisse" aria-label={`Fiche de ${nom}`} ref={glisse}>
        {ONGLETS.map(([id, libelle]) => <NavLink key={id || 'ensemble'} to={id ? `${base}/${id}` : base} end={!id}>{libelle}</NavLink>)}
      </nav>
    </>
  )
}

// Utilisé par chaque onglet : décrit ce que l'en-tête commun doit montrer (morceaux du fil d'Ariane, texte sous le nom,
// nombre de nouveautés) et y place ses boutons. N'affiche rien à sa propre place.
export default function EnteteCoache({ chemin = [], infos = null, actions = null, nouveautes = 0 }) {
  const ctx = useContext(Contexte)
  const cle = JSON.stringify([chemin, infos, nouveautes])
  useLayoutEffect(() => {
    ctx?.setEntete({ chemin, infos, nouveautes })
  }, [cle]) // eslint-disable-line react-hooks/exhaustive-deps
  if (!ctx?.emplacement || !actions) return null
  return createPortal(actions, ctx.emplacement)
}
