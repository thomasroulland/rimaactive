import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  ajouterBilan, ajouterNoteCoach, ecouterBilans, ecouterMesMesures, ecouterMesPhotos, ecouterNotesCoach,
  majProfilSportif, supprimerBilan, supprimerNoteCoach, urlPdf, ecouterExercices, commenterSeance, effacerSeanceEnCours,
} from '../depots.js'
import SeanceFaiteCoach from './SeanceFaiteCoach.jsx'
import { ajoutJours, aujourdhuiIso, listeSeances, noteeLe, lundiDe, regularite, tonnage, tonnages } from '../donnees/calculs.js'
import { comparerMesures, dateComplete, dateSeance, LIGNES_MESURES } from '../donnees/progression.js'
import { exercicesDe } from '../donnees/seances.js'
import { effortParSemaine } from '../donnees/alertes.js'
import { nouveauDepuis, semaineCoache } from '../donnees/semaineCoache.js'
import { arrondi25, chargesMax } from '../donnees/chargesMax.js'
import { JOURS_RAPPEL, RYTHMES, TYPES_RAPPEL, prochainRappel, reglerPremier } from '../donnees/rappels.js'
import { aUneSuite } from '../donnees/programme.js'
import { frNombre } from '../donnees/resume.js'
import { records } from '../donnees/records.js'
import { messageErreur } from '../erreurs.js'
import { useCoache } from './EnteteCoache.jsx'
import SemaineCartes from './SemaineCartes.jsx'
import { Courbe, Ecarts, SeanceFaite, trouverSeance } from './FicheClient.jsx'
import { comparerSeance } from '../donnees/ecarts.js'
import PhotoStockee from './PhotoStockee.jsx'
import MesSorties from '../client/MesSorties.jsx'
import MesCircuits from '../client/MesCircuits.jsx'

// Onglets de la fiche d'un coaché, d'après la maquette coach de Marie (13 novembre 2026).
// Les données communes (coaché, programmes, séances) viennent de la page commune (useCoache).

const Carte = ({ titre, id, children, classe = '' }) => (
  <section className={`espace-carte fiche-carte ${classe}`} aria-labelledby={id}>
    <h2 id={id} className="fiche-carte__titre">{titre}</h2>
    {children}
  </section>
)

// ---------- Vue d'ensemble ----------
// Refonte du 30 novembre 2026 (maquette validée par Marie) : le calendrier avec la semaine en cours encadrée (séances faites,
// restantes, alerte) ; à côté l'objectif, les mesures et « Ma progression ». Tient sur un écran d'ordinateur.
export function Ensemble() {
  const { client, uid, programmes, seances, progEnCours, erreur, vuAvant } = useCoache()
  const [mesures, setMesures] = useState([])
  const [photos, setPhotos] = useState([])
  useEffect(() => ecouterMesMesures(uid, setMesures, () => setMesures([])), [uid])
  useEffect(() => ecouterMesPhotos(uid, setPhotos, () => setPhotos([])), [uid])
  const aujourdhui = aujourdhuiIso()
  const semaine = semaineCoache({ programme: progEnCours, seances, aujourdhui, suite: aUneSuite(progEnCours, programmes), actif: client.statut === 'actif' })

  // tout sur un écran (maquette du 7 décembre 2026) : semaines, puis calendrier + mesures ;
  // objectif et 1RM dans Statistiques, rappels et « Ce que voit … » dans « Réglages » (en-tête)
  return (
    <div className="onglet-pile ens">
      <p className="espace-message espace-message--erreur" role="alert">{erreur}</p>
      <Calendrier3Semaines programme={progEnCours} semaine={semaine} mesures={mesures} photos={photos}
        cote={<CarteMesures mesures={mesures} photos={photos} vu={vuAvant} lien={`/espace/coach/clients/${uid}/photos`} />} />
      <SeancesEnCours prenom={client.prenom} programmes={programmes} seances={seances} />
    </div>
  )
}

// Mesures : valeur actuelle et écart depuis le début ; photos ajoutées depuis la dernière visite (30 novembre 2026)
function CarteMesures({ mesures, photos, vu, lien }) {
  const ligne = (champ, nom, unite) => {
    const vals = [...mesures].filter((m) => typeof m[champ] === 'number').sort((a, b) => (a.date < b.date ? -1 : a.date > b.date ? 1 : 0))
    if (!vals.length) return null
    const der = vals[vals.length - 1][champ]
    const ecart = vals.length > 1 ? Math.round((der - vals[0][champ]) * 10) / 10 : null
    return (
      <div key={champ} className="ens-mes__ligne"><span>{nom}</span><b>{frNombre(der)} {unite}</b>
        {ecart !== null && ecart !== 0 && <small>{ecart > 0 ? '+' : '−'}{frNombre(Math.abs(ecart))} {unite}</small>}</div>
    )
  }
  const nouvelles = photos.filter((p) => nouveauDepuis([p.creeLe?.toMillis?.() ?? 0], vu)).length
  const lignes = [ligne('poids', 'Poids', 'kg'), ligne('taille', 'Taille', 'cm')].filter(Boolean)
  return (
    <Carte titre="Mesures" id="t-mesures">
      {lignes.length || photos.length ? (
        <div className="ens-mes">
          {lignes}
          {photos.length > 0 && <div className="ens-mes__ligne"><span>Photos</span><b>{nouvelles ? `${nouvelles} nouvelle${nouvelles > 1 ? 's' : ''}` : photos.length}</b></div>}
          {lignes.length > 0 && <p className="ens-mes__aide">Écart depuis la première mesure</p>}
        </div>
      ) : <p className="espace-aide">Pas encore de mesure.</p>}
      {lien && <Link to={lien} className="lien-souligne ens-mes__lien">Voir toutes les mesures</Link>}
    </Carte>
  )
}

// Séances commencées mais pas terminées : le coach peut les remettre à zéro (Marie, 22 novembre 2026)
function SeancesEnCours({ prenom, programmes, seances }) {
  const [confirme, setConfirme] = useState(null)
  const [erreur, setErreur] = useState('')
  const enCours = (seances ?? []).filter((x) => x.statut === 'en cours')
  if (!enCours.length) return null
  const titreDe = (sf) => {
    const p = (programmes ?? []).find((x) => x.id === sf.programme)
    const l = listeSeances(p)
    const x = l.find((y) => y.seance.id === sf.seance)
    if (!x) return 'Séance retirée du programme'
    const n = l.filter((y) => y.semaine === x.semaine).indexOf(x) + 1
    return `Séance ${n} · ${x.seance.titre || 'sans titre'}`
  }
  const nbSeries = (sf) => Object.values(sf.series ?? {}).flat().filter((l) => l?.fait).length
  return (
    <Carte titre="Séances en cours" id="t-encours">
      <p className="espace-aide">Commencées mais pas terminées</p>
      <ul className="ens-encours">
        {enCours.map((sf) => (
          <li key={sf.id}>
            <span><b>{titreDe(sf)}</b><small>Commencée le {dateSeance(sf.date)} · {nbSeries(sf)} série{nbSeries(sf) > 1 ? 's' : ''} notée{nbSeries(sf) > 1 ? 's' : ''}</small></span>
            {confirme === sf.id
              ? <span className="ens-encours__confirme" role="group" aria-label="Confirmer">
                <button type="button" className="ens-encours__oui" onClick={() => { setConfirme(null); effacerSeanceEnCours(sf.id).catch(() => setErreur('La séance n’a pas pu être remise à zéro. Réessayez.')) }}>Remettre à zéro</button>
                <button type="button" className="lien-souligne" onClick={() => setConfirme(null)}>Annuler</button>
              </span>
              : <button type="button" className="ens-encours__bouton" onClick={() => setConfirme(sf.id)}>Remettre à zéro</button>}
          </li>
        ))}
      </ul>
      {confirme && <p className="espace-aide">Les séries notées par {prenom} sur cette séance seront effacées ; elle pourra la recommencer.</p>}
      {erreur && <p className="espace-message espace-message--erreur" role="alert">{erreur}</p>}
    </Carte>
  )
}

// Rappels au coaché (3 décembre 2026) : pesée, mensurations, photos ; un rythme et un jour pour chacun, enregistrés tout de suite
export function CarteRappels({ client, uid, majClient }) {
  const [erreur, setErreur] = useState('')
  const rappels = client.rappels ?? {}
  const enregistrer = async (type, r) => {
    const maj = { rappels: { ...rappels, [type]: r } }
    majClient(maj); setErreur('')
    try { await majProfilSportif(uid, maj) } catch (e) { majClient({ rappels }); setErreur(messageErreur(e.code)) }
  }
  const auj = aujourdhuiIso()
  const changer = (type, cle, valeur) => {
    const avant = rappels[type] ?? { rythme: 'aucun', jour: 0 }
    // « Chaque mois » ou rythme sans date choisie : comme avant, le compte part de la semaine du réglage
    let r = { ...avant, [cle]: cle === 'jour' ? Number(valeur) : valeur }
    if (!(cle === 'rythme' && avant.premier && r.rythme !== 'mois')) r = { ...r, depuis: auj }
    // rythme à la semaine sans date : on fixe tout de suite la date du prochain rappel, que Marie peut changer
    if (cle === 'rythme' && !['aucun', 'mois'].includes(r.rythme) && !r.premier) r = reglerPremier(r, prochainRappel(r, auj) ?? auj)
    if (r.rythme === 'mois') delete r.premier
    enregistrer(type, r)
  }
  const dateLongue = (iso) => new Date(`${iso}T12:00:00`).toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' })
  return (
    <Carte titre={`Rappels à ${client.prenom ?? ''}`.trim()} id="t-rappels">
      <ul className="rappels-reglage">
        {TYPES_RAPPEL.map(([type, nom]) => {
          const r = rappels[type] ?? { rythme: 'aucun', jour: 0 }
          const semaine = !['aucun', 'mois'].includes(r.rythme)
          const prochain = prochainRappel(r, auj)
          return (
            <li key={type}>
              <span className="rappels-reglage__nom">{nom}</span>
              <label className="sr-only" htmlFor={`rap-${type}`}>{nom} : rythme</label>
              <select id={`rap-${type}`} className="champ" value={r.rythme} onChange={(e) => changer(type, 'rythme', e.target.value)}>
                {RYTHMES.map(([v, t]) => <option key={v} value={v}>{t}</option>)}
              </select>
              {/* date du premier rappel : elle donne le jour, et le rythme repart de là (Marie, 17 décembre 2026) */}
              {semaine && (
                <label className="rappels-reglage__date">
                  <span>Premier rappel le</span>
                  <input type="date" className="champ" value={r.premier ?? prochain ?? ''}
                    onChange={(e) => { if (e.target.value) enregistrer(type, reglerPremier(r, e.target.value)) }} />
                </label>
              )}
              {r.rythme === 'mois' && (
                <>
                  <label className="sr-only" htmlFor={`rap-${type}-jour`}>{nom} : jour</label>
                  <select id={`rap-${type}-jour`} className="champ" value={r.jour ?? 0} onChange={(e) => changer(type, 'jour', e.target.value)}>
                    {JOURS_RAPPEL.map((j, i) => <option key={j} value={i}>{`1er ${j.toLowerCase()}`}</option>)}
                  </select>
                </>
              )}
              {prochain && <p className="rappels-reglage__prochain">Prochain rappel : {dateLongue(prochain)}</p>}
            </li>
          )
        })}
      </ul>
      <p className="espace-aide">Notification le matin du jour prévu, et un encart sur son accueil jusqu’à ce que ce soit noté.</p>
      {erreur && <p className="espace-message espace-message--erreur" role="alert">{erreur}</p>}
    </Carte>
  )
}

// Objectif et 1RM (1er décembre 2026) : les 1RM se calculent seuls d'après les séances (série de 1 à 5 répétitions,
// arrondi à 2,5 kg) ; Marie peut corriger une valeur, qui compte jusqu'à ce qu'une séance plus récente donne mieux.
function ProfilSportif({ client, uid }) {
  const { majClient, programmes, seances } = useCoache()
  const [edition, setEdition] = useState(false)
  const rms = [...chargesMax({ seances, programmes, manuel: client.chargesMax, ancien: client.rm }).entries()]
    .sort((a, b) => a[1].nom.localeCompare(b[1].nom, 'fr'))
  const [champs, setChamps] = useState(null)
  const [erreur, setErreur] = useState('')
  const ouvrir = () => { setChamps({ objectif: client.objectif ?? '', rm: Object.fromEntries(rms.map(([id, r]) => [id, frNombre(r.valeur)])), ajout: '', ajoutValeur: '' }); setErreur(''); setEdition(true) }
  const exosConnus = [...exercicesDe(programmes ?? []).noms.entries()].filter(([id]) => !rms.some(([x]) => x === id)).sort((a, b) => a[1].localeCompare(b[1], 'fr'))
  async function enregistrer(e) {
    e.preventDefault()
    const aujourdhui = aujourdhuiIso()
    const corrections = { ...(client.chargesMax ?? {}) }
    const lire = (v) => parseFloat(String(v ?? '').replace(',', '.'))
    for (const [id, r] of rms) {
      const v = lire(champs.rm[id])
      if (!Number.isNaN(v) && v > 0 && arrondi25(v) !== r.valeur) corrections[id] = { valeur: arrondi25(v), date: aujourdhui }
    }
    const va = lire(champs.ajoutValeur)
    if (champs.ajout && !Number.isNaN(va) && va > 0) corrections[champs.ajout] = { valeur: arrondi25(va), date: aujourdhui }
    const maj = { objectif: champs.objectif.trim(), chargesMax: corrections }
    try { await majProfilSportif(uid, maj); majClient(maj); setEdition(false) } catch (err) { setErreur(messageErreur(err.code)) }
  }
  if (!edition) {
    return (
      <>
        <h3 className="fiche-carte__sous">Objectif</h3>
        <p className="espace-aide">{client.objectif || 'Pas encore renseigné'}</p>
        <h3 className="fiche-carte__sous">1RM</h3>
        {rms.length
          ? <ul className="rm-liste">{rms.map(([id, r]) => <li key={id}><span>{r.nom}</span><b>{frNombre(r.valeur)} kg</b></li>)}</ul>
          : <p className="espace-aide">Ils se calculeront dès une série de 5 répétitions ou moins.</p>}
        <button type="button" className="lien-souligne fiche-carte__modifier" onClick={ouvrir}>Modifier l’objectif et les 1RM</button>
      </>
    )
  }
  return (
    <form className="profil-sportif" onSubmit={enregistrer}>
      <div className="champ-groupe"><label htmlFor="ps-obj">Objectif</label>
        <input id="ps-obj" className="champ" value={champs.objectif} onChange={(e) => setChamps({ ...champs, objectif: e.target.value })} placeholder="Ex. Reprendre la course sans douleur" /></div>
      <div className="profil-sportif__rm">
        {rms.map(([id, r]) => (
          <div key={id} className="champ-groupe"><label htmlFor={`ps-${id}`}>{r.nom} (kg)</label>
            <input id={`ps-${id}`} className="champ" inputMode="decimal" value={champs.rm[id] ?? ''} onChange={(e) => setChamps({ ...champs, rm: { ...champs.rm, [id]: e.target.value } })} /></div>
        ))}
        {exosConnus.length > 0 && (
          <>
            <div className="champ-groupe"><label htmlFor="ps-ajout">Ajouter un 1RM</label>
              <select id="ps-ajout" className="champ" value={champs.ajout} onChange={(e) => setChamps({ ...champs, ajout: e.target.value })}>
                <option value="">Choisir un exercice…</option>
                {exosConnus.map(([id, nom]) => <option key={id} value={id}>{nom}</option>)}
              </select></div>
            {champs.ajout && <div className="champ-groupe"><label htmlFor="ps-ajout-v">1RM (kg)</label>
              <input id="ps-ajout-v" className="champ" inputMode="decimal" value={champs.ajoutValeur} onChange={(e) => setChamps({ ...champs, ajoutValeur: e.target.value })} /></div>}
          </>
        )}
      </div>
      <p className="espace-aide">Arrondi à 2,5 kg. Une séance plus récente avec une meilleure série mettra le 1RM à jour.</p>
      <p className="espace-message espace-message--erreur" role="alert">{erreur}</p>
      <div className="espace-actions">
        <button type="submit" className="bouton bouton--principal bouton--compact">Enregistrer</button>
        <button type="button" className="bouton bouton--secondaire bouton--compact" onClick={() => setEdition(false)}>Annuler</button>
      </div>
    </form>
  )
}

// ---------- Calendrier de la Vue d'ensemble (16 novembre 2026, remplace l'onglet Historique) ----------
// Trois semaines (la dernière, celle en cours, la prochaine) : pour chaque semaine, les séances prévues au programme
// (faites, à faire, pas faites) et, jour par jour, les séances faites et les bilans. Les flèches font glisser les trois
// semaines d'une semaine ; un jour avec une activité se touche pour en voir le détail.
const MOIS_COURTS = ['janv.', 'févr.', 'mars', 'avr.', 'mai', 'juin', 'juil.', 'août', 'sept.', 'oct.', 'nov.', 'déc.']
const JOURS_COURTS = ['lun.', 'mar.', 'mer.', 'jeu.', 'ven.', 'sam.', 'dim.']
const jourMois = (iso) => `${Number(iso.slice(8))} ${MOIS_COURTS[Number(iso.slice(5, 7)) - 1]}`
const Fleche = ({ vers }) => (
  <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d={vers === 'gauche' ? 'M15 6l-6 6 6 6' : 'M9 6l6 6-6 6'} />
  </svg>
)

function Calendrier3Semaines({ programme = null, semaine = null, mesures = [], photos = [], cote = null }) {
  const { client, uid, programmes, seances } = useCoache()
  const [bilans, setBilans] = useState([])
  useEffect(() => ecouterBilans(uid, setBilans, () => setBilans([])), [uid])
  const [decalage, setDecalage] = useState(0) // en semaines, par rapport à la semaine en cours
  const [choisi, setChoisi] = useState(null)
  if (seances === null) return <p className="espace-texte" role="status">Chargement…</p>

  const aujourdhui = aujourdhuiIso()
  const lundiCourant = lundiDe(aujourdhui)
  const faites = seances.filter((x) => x.statut === 'terminée')
  const commencees = seances.filter((x) => x.statut !== 'terminée' && x.date)
  const parJour = new Map()
  const ajouter = (date, x) => { if (!date) return; if (!parJour.has(date)) parJour.set(date, []); parJour.get(date).push(x) }
  faites.forEach((sf) => ajouter(sf.date, { genre: 'seance', sf }))
  ;(bilans ?? []).forEach((b) => ajouter(b.date, { genre: 'bilan', b }))
  // pesées, mensurations et photos en jaune (30 novembre 2026)
  // une seule étiquette par jour et par sorte (deux pesées le même jour : une « Pesée »)
  const vus = new Set()
  ;(mesures ?? []).forEach((m) => {
    const texte = typeof m.poids === 'number' && Object.keys(m).filter((k) => typeof m[k] === 'number').length === 1 ? 'Pesée' : 'Mesures'
    if (!m.date || vus.has(`${m.date}${texte}`)) return
    vus.add(`${m.date}${texte}`); ajouter(m.date, { genre: 'mesure', texte })
  })
  ;[...new Set((photos ?? []).map((p) => p.date).filter(Boolean))].forEach((d) => ajouter(d, { genre: 'mesure', texte: 'Photos' }))
  const titreSeance = (sf) => trouverSeance(programmes, sf)?.titre || (trouverSeance(programmes, sf) ? 'Séance' : 'Séance retirée')

  const semaines = [-1, 0, 1].map((k) => {
    const rel = k + decalage
    const lundi = ajoutJours(lundiCourant, rel * 7)
    const jours = Array.from({ length: 7 }, (_, i) => ajoutJours(lundi, i))
    // une semaine du programme va dans la semaine du calendrier qui contient son milieu (si le programme ne commence pas un lundi)
    return { rel, lundi, jours }
  })
  // le détail d'un jour montre les séances et les bilans (les mesures et photos ont leurs onglets)
  const detail = (d) => (parJour.get(d) ?? []).filter((e) => e.genre !== 'mesure')
  const joursDetail = [...parJour.keys()].filter((d) => detail(d).length).sort()
  const jourChoisi = choisi && detail(choisi).length ? choisi : null

  return (
    <div className="ens-gauche">
    <SemaineCartes programme={programme} seances={seances} semaine={semaine} ouvrir={setChoisi} uid={uid} prenom={client.prenom} />
    {/* calendrier et mesures sur la même ligne (7 décembre 2026) */}
    <div className="ens-ligne2">
    <section className="cal3 cal3--points" aria-labelledby="t-cal3">
      <div className="cal3__tete">
        <h2 id="t-cal3" className="espace-sous-titre">Calendrier</h2>
        <div className="cal3__nav">
          <button type="button" className="calendrier__fleche" aria-label="Une semaine plus tôt" onClick={() => setDecalage((d) => d - 1)}><Fleche vers="gauche" /></button>
          <button type="button" className="cal3__auj" disabled={decalage === 0} onClick={() => setDecalage(0)}>Aujourd’hui</button>
          <button type="button" className="calendrier__fleche" aria-label="Une semaine plus tard" onClick={() => setDecalage((d) => d + 1)}><Fleche vers="droite" /></button>
        </div>
      </div>

      {/* les 3 semaines regroupées en une seule grille : une ligne par semaine, seul aujourd'hui est en rouge (17 novembre 2026) */}
      <div className="cal3__grille" role="grid" aria-label={`Du ${jourMois(semaines[0].lundi)} au ${jourMois(semaines[2].jours[6])}`}>
        <div className="cal3__noms" role="row">
          {JOURS_COURTS.map((j) => <span key={j} role="columnheader" className="cal3__nom-jour">{j}</span>)}
        </div>
        {semaines.map((w) => {
          const rangee = (
          <ol key={w.lundi} className="cal3__jours" role="row">
            {w.jours.map((d, i) => {
              const evts = parJour.get(d) ?? []
              const enCours = commencees.filter((x) => x.date === d)
              const premierDuMois = d.endsWith('-01')
              const elements = [
                ...evts.map((e, k) => ({ el: (
                  <span key={`e${k}`} className="cal3__evt-bloc">
                    <span className={`cal3__evt cal3__evt--${e.genre}`}>{e.genre === 'seance' ? titreSeance(e.sf) : e.genre === 'mesure' ? e.texte : (e.b.titre || 'Bilan')}</span>
                  </span>
                ) })),
                ...enCours.map((x) => ({ el: <span key={x.id} className="cal3__evt cal3__evt--encours">En cours</span> })),
              ]
              const contenu = (
                <>
                  <span className="cal3__jour-tete"><span className="cal3__jour-num">{Number(d.slice(8))}</span>{(premierDuMois || d === semaines[0].lundi) && <span className="cal3__mois">{MOIS_COURTS[Number(d.slice(5, 7)) - 1]}</span>}</span>
                  {/* deux lignes au plus : au-delà, la première activité puis « +N » (18 novembre 2026), la case garde sa hauteur */}
                  <span className="cal3__evts">
                    {elements.map((x, k) => (elements.length > 2 && k > 0 ? <span key={`t${k}`} className="cal3__en-trop">{x.el}</span> : x.el))}
                    {elements.length > 2 && <span className="cal3__plus">+{elements.length - 1}</span>}
                  </span>
                </>
              )
              const classes = `cal3__jour${d === aujourdhui ? ' est-aujourdhui' : ''}${d < aujourdhui ? ' est-passe' : ''}${jourChoisi === d ? ' est-choisi' : ''}${evts.length ? ' a-des-evts' : ''}`
              const etiquette = `${JOURS_COURTS[i]} ${jourMois(d)}${evts.length ? `, ${evts.length} activité${evts.length > 1 ? 's' : ''}` : ''}`
              return (
                <li key={d} role="gridcell">
                  {detail(d).length
                    ? <button type="button" className={classes} aria-label={etiquette} aria-pressed={jourChoisi === d} onClick={() => setChoisi(d)}>{contenu}</button>
                    : <span className={classes} aria-label={etiquette}>{contenu}</span>}
                </li>
              )
            })}
          </ol>
          )
          return rangee
        })}
      </div>
      <p className="cal3__legende" aria-hidden="true">
        <span className="cal3__evt cal3__evt--seance">Séance faite</span>
        <span className="cal3__evt cal3__evt--bilan">Bilan</span>
        <span className="cal3__evt cal3__evt--mesure">Mesures, photos</span>
        <span className="cal3__legende-auj">Aujourd’hui</span>
      </p>

      {jourChoisi && (
        <JourCalendrier date={jourChoisi} evts={detail(jourChoisi)} programmes={programmes} prenom={client.prenom}
          jours={joursDetail} aller={setChoisi} fermer={() => setChoisi(null)} />
      )}
    </section>
    {cote}
    </div>
    </div>
  )
}

// Détail d'un jour du calendrier (refait le 16 novembre 2026) : grande fenêtre ; à gauche la liste des activités du jour
// (séances faites, bilans), à droite l'activité choisie, avec la même vue « séance faite » que dans le programme
// (bilan, prévu / fait / comparer, réponse au coaché). Flèches : jour précédent / suivant avec une activité.
function JourCalendrier({ date, evts, programmes, prenom, jours, aller, fermer }) {
  const ref = useRef(null)
  const [banque, setBanque] = useState(null)
  const [actif, setActif] = useState(0)
  useEffect(() => { const d = ref.current; if (d && !d.open) d.showModal() }, [])
  useEffect(() => ecouterExercices(setBanque, () => setBanque([])), [])
  useEffect(() => { setActif(0) }, [date])
  const i = jours.indexOf(date)
  const precedent = i > 0 ? jours[i - 1] : null
  const suivant = i >= 0 && i < jours.length - 1 ? jours[i + 1] : null
  const nbS = evts.filter((e) => e.genre === 'seance').length
  const nbB = evts.length - nbS
  const choisi = evts[Math.min(actif, evts.length - 1)]
  const infosSeance = (sf) => {
    const p = (programmes ?? []).find((x) => x.id === sf.programme)
    const w = p ? (p.semaines ?? []).findIndex((x) => (x.seances ?? []).some((y) => y.id === sf.seance)) : -1
    const se = w >= 0 ? p.semaines[w].seances.findIndex((y) => y.id === sf.seance) : -1
    return { p, w, se, seance: trouverSeance(programmes, sf) }
  }
  const heure = (sf) => { const d = sf.finLe?.toDate?.() ?? sf.majLe?.toDate?.(); return d ? d.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' }) : '' }

  return (
    <dialog ref={ref} className="espace-dialogue jour-cal jour2" aria-labelledby="jour-cal-titre" onClose={fermer}
      onClick={(e) => { if (e.target === ref.current) ref.current.close() }}>
      <header className="jour2__tete">
        <button type="button" className="calendrier__fleche" aria-label="Jour précédent avec une activité" disabled={!precedent} onClick={() => aller(precedent)}>
          <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M15 6l-6 6 6 6" /></svg>
        </button>
        <div className="jour2__titres">
          <h2 id="jour-cal-titre" className="jour2__date">{dateComplete(date)}</h2>
          <p className="jour2__resume">{[nbS ? `${nbS} séance${nbS > 1 ? 's' : ''} faite${nbS > 1 ? 's' : ''}` : '', nbB ? `${nbB} bilan${nbB > 1 ? 's' : ''}` : ''].filter(Boolean).join(' · ')}</p>
        </div>
        <button type="button" className="calendrier__fleche" aria-label="Jour suivant avec une activité" disabled={!suivant} onClick={() => aller(suivant)}>
          <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M9 6l6 6-6 6" /></svg>
        </button>
        <button type="button" className="jour2__fermer" aria-label="Fermer" onClick={() => ref.current.close()}>
          <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" /></svg>
        </button>
      </header>
      <div className={`jour2__corps${evts.length > 1 ? ' a-une-liste' : ''}`}>
        {evts.length > 1 && (
          <nav className="jour2__liste" aria-label="Activités du jour">
            {evts.map((e, k) => {
              const s = e.genre === 'seance' ? infosSeance(e.sf).seance : null
              return (
                <button key={k} type="button" className={`jour2__item${k === actif ? ' est-actif' : ''}`} aria-current={k === actif ? 'true' : undefined} onClick={() => setActif(k)}>
                  <span className={`jour2__pastille jour2__pastille--${e.genre}`}>{e.genre === 'seance' ? 'Séance' : 'Bilan'}</span>
                  <span className="jour2__item-nom">{e.genre === 'seance' ? (s ? s.titre || 'Séance' : 'Séance retirée') : (e.b.titre || 'Bilan')}</span>
                  {e.genre === 'seance' && <span className="jour2__item-infos">{[noteeLe(e.sf) ? '' : heure(e.sf), Number.isFinite(e.sf.effort) ? `effort ${frNombre(e.sf.effort)}/10` : ''].filter(Boolean).join(' · ')}</span>}
                </button>
              )
            })}
          </nav>
        )}
        <div className="jour2__detail" key={`${date}-${actif}`}>
          {choisi?.genre === 'seance' && (() => {
            const { p, w, se, seance } = infosSeance(choisi.sf)
            if (!seance) {
              return (
                <article className="jour2__retiree">
                  <p className="jour2__note">Cette séance a été retirée du programme : il ne reste que ce que {prenom} a noté.</p>
                  <SeanceDetail sf={choisi.sf} programmes={programmes} prenom={prenom} />
                </article>
              )
            }
            return (
              <>
                <div className="jour2__titre-seance">
                  <p className="jour2__surtitre">{p?.nom || 'Programme'} · Semaine {w + 1} · Séance {se + 1}</p>
                  <h3>{seance.titre || 'Séance'}</h3>
                </div>
                <SeanceFaiteCoach seance={seance} sf={choisi.sf} prenom={prenom} banque={banque} rpeVise={String(seance.rpe ?? '').trim() || p?.semaines?.[w]?.rpe} semaine={w + 1} numero={se + 1}
                  commenter={(texte) => commenterSeance(choisi.sf.id, texte)} />
              </>
            )
          })()}
          {choisi?.genre === 'bilan' && (
            <article className="jour2__bilan">
              <p className="jour2__pastille jour2__pastille--bilan">Bilan</p>
              <h3 className="bilan__titre">{choisi.b.titre || 'Bilan'}</h3>
              {choisi.b.semaine ? <p className="espace-aide">Semaine {choisi.b.semaine}</p> : null}
              {choisi.b.texte && <p className="fiche-carte__texte">{choisi.b.texte}</p>}
              {choisi.b.ajuster && <p className="espace-verrou"><strong>À ajuster :</strong> {choisi.b.ajuster}</p>}
              {choisi.b.pdf?.chemin && <LienPdf pdf={choisi.b.pdf} />}
            </article>
          )}
        </div>
      </div>
    </dialog>
  )
}

// Détail d'une séance faite (calendrier) : titre, semaine, effort, séries, commentaires
function SeanceDetail({ sf, programmes, prenom }) {
  const s = trouverSeance(programmes, sf)
  const p = (programmes ?? []).find((x) => x.id === sf.programme)
  const sem = p ? (p.semaines ?? []).findIndex((w) => (w.seances ?? []).some((x) => x.id === sf.seance)) + 1 : 0
  const t = tonnage(sf)
  const cmp = comparerSeance(s, sf)
  const infos = [sem ? `Semaine ${sem}` : '', Number.isFinite(sf.effort) ? `effort ${frNombre(sf.effort)}/10` : '', sf.ressenti, t > 0 ? `${frNombre(Math.round(t))} kg soulevés` : ''].filter(Boolean).join(' · ')
  return (
    <>
      <p className="calendrier__pastille calendrier__pastille--seance">Séance faite</p>
      <h3 className="bilan__titre">{s ? s.titre || 'Séance' : 'Séance retirée du programme'}</h3>
      {infos && <p className="espace-aide">{infos}</p>}
      {cmp.verdict && <p className={`seance-verdict${cmp.aRegarder ? ' seance-verdict--voir' : ''}`}>{cmp.verdict}</p>}
      <Ecarts cmp={cmp} />
      <ul className="fiche-liste historique__detail"><SeanceFaite sf={sf} seance={s} prenom={prenom} nu /></ul>
    </>
  )
}

// ---------- Bilans (en visio ou en présentiel) ----------
export function Bilans() {
  const { client, uid, enCours, progEnCours } = useCoache()
  const [bilans, setBilans] = useState(null)
  const [vi, setVi] = useState({ titre: '', date: aujourdhuiIso(), semaine: String(enCours?.semaine || 1), texte: '', ajuster: '' })
  const [pdf, setPdf] = useState(null)
  const [envoi, setEnvoi] = useState(false)
  const champPdf = useRef(null)
  const [message, setMessage] = useState('')
  const [erreur, setErreur] = useState('')
  const [aSupprimer, setASupprimer] = useState(null)
  useEffect(() => ecouterBilans(uid, setBilans, () => setErreur('Impossible de charger les bilans. Vérifiez votre connexion.')), [uid])
  const nbSem = progEnCours?.semaines?.length ?? 0
  const plusRecent = (liste) => liste.reduce((m, b) => (!m || b.date > m.date ? b : m), null)

  async function enregistrer(e) {
    e.preventDefault()
    if (!vi.titre.trim()) { setErreur('Donnez un titre au bilan.'); return }
    if (!vi.texte.trim() && !pdf) { setErreur('Écrivez le compte rendu ou joignez un PDF avant d’enregistrer.'); return }
    if (vi.date > aujourdhuiIso()) { setErreur('Choisissez une date passée ou aujourd’hui.'); return }
    setErreur(''); setMessage('')
    const bilan = { titre: vi.titre.trim(), date: vi.date, semaine: nbSem ? Number(vi.semaine) : null, texte: vi.texte.trim(), ajuster: vi.ajuster.trim() }
    const derniere = plusRecent([...(bilans ?? []), bilan])
    setEnvoi(true)
    try {
      await ajouterBilan(uid, bilan, { date: derniere.date, semaine: derniere.semaine ?? null }, pdf)
      setVi({ ...vi, titre: '', texte: '', ajuster: '' }); setPdf(null); if (champPdf.current) champPdf.current.value = ''
      setMessage('Bilan enregistré.')
    } catch (err) { setErreur(messageErreur(err.code)) } finally { setEnvoi(false) }
  }
  async function supprimer(b) {
    const restants = (bilans ?? []).filter((x) => x.id !== b.id)
    const d = plusRecent(restants)
    try { await supprimerBilan(uid, b.id, d ? { date: d.date, semaine: d.semaine ?? null } : null, b.pdf); setASupprimer(null); setMessage('Bilan supprimé.') } catch (err) { setErreur(messageErreur(err.code)) }
  }

  return (
    <div className="onglet-pile">
      <p className="espace-aide">Vos comptes rendus des bilans faits avec {client.prenom}. Visibles uniquement par vous.</p>
      <form className="espace-carte fiche-carte" onSubmit={enregistrer} aria-labelledby="t-visio">
        <h2 id="t-visio" className="fiche-carte__titre">Nouveau bilan</h2>
        <div className="formulaire-grille">
          <div className="champ-groupe formulaire-grille__large"><label htmlFor="vi-titre">Titre</label>
            <input id="vi-titre" className="champ" autoComplete="off" value={vi.titre} placeholder="Ex. Bilan de fin de mois, bilan postural…" onChange={(e) => setVi({ ...vi, titre: e.target.value })} /></div>
          <div className="champ-groupe"><label htmlFor="vi-date">Date du bilan</label>
            <input id="vi-date" type="date" className="champ" value={vi.date} max={aujourdhuiIso()} onChange={(e) => setVi({ ...vi, date: e.target.value })} /></div>
          {nbSem > 0 && (
            <div className="champ-groupe"><label htmlFor="vi-sem">Semaine du programme</label>
              <select id="vi-sem" className="champ" value={vi.semaine} onChange={(e) => setVi({ ...vi, semaine: e.target.value })}>
                {Array.from({ length: nbSem }, (_, i) => <option key={i} value={i + 1}>Semaine {i + 1}</option>)}
              </select></div>
          )}
          <div className="champ-groupe formulaire-grille__large"><label htmlFor="vi-texte">Compte rendu</label>
            <textarea id="vi-texte" className="champ" rows={5} value={vi.texte} placeholder="Forme, sommeil, motivation, douleurs, ressenti sur les séances…" onChange={(e) => setVi({ ...vi, texte: e.target.value })} /></div>
          <div className="champ-groupe formulaire-grille__large"><label htmlFor="vi-ajuster">À ajuster dans le programme (facultatif)</label>
            <textarea id="vi-ajuster" className="champ" rows={2} value={vi.ajuster} onChange={(e) => setVi({ ...vi, ajuster: e.target.value })} /></div>
          <div className="champ-groupe formulaire-grille__large">
            <span className="bilan-pdf__lib" id="vi-pdf-lib">PDF joint (facultatif)</span>
            <div className="bilan-pdf">
              <input ref={champPdf} id="vi-pdf" className="sr-only" type="file" accept="application/pdf" aria-labelledby="vi-pdf-lib"
                onChange={(e) => { setPdf(e.target.files?.[0] ?? null); setErreur('') }} />
              <label htmlFor="vi-pdf" className="lien-souligne bilan-pdf__choisir">{pdf ? 'Changer de PDF' : 'Joindre un PDF'}</label>
              {pdf && <span className="bilan-pdf__nom">{pdf.name}<button type="button" className="bilan-pdf__retirer" aria-label="Retirer le PDF" onClick={() => { setPdf(null); champPdf.current.value = '' }}>×</button></span>}
              <span className="espace-aide">10 Mo maximum. Visible par vous seule.</span>
            </div>
          </div>
        </div>
        <p className="espace-message" role="status">{message}</p>
        <p className="espace-message espace-message--erreur" role="alert">{erreur}</p>
        <button type="submit" className="bouton bouton--principal" disabled={envoi}>{envoi ? 'Enregistrement…' : 'Enregistrer le bilan'}</button>
      </form>
      {bilans !== null && bilans.length === 0 && <p className="espace-texte">Aucun bilan pour l’instant.</p>}
      {(bilans ?? []).map((b) => (
        <article key={b.id} className="espace-carte fiche-carte">
          <div className="fiche-carte__tete">
            <div>
              <h3 className="bilan__titre">{b.titre || 'Bilan'}</h3>
              <p className="espace-aide">{b.semaine ? `Semaine ${b.semaine} · ` : ''}{dateComplete(b.date)}</p>
            </div>
            {aSupprimer === b.id
              ? <span className="espace-actions"><button type="button" className="lien-souligne" onClick={() => supprimer(b)}>Confirmer la suppression</button><button type="button" className="espace-lien" onClick={() => setASupprimer(null)}>Annuler</button></span>
              : <button type="button" className="espace-lien" onClick={() => setASupprimer(b.id)}>Supprimer</button>}
          </div>
          {b.texte && <p className="fiche-carte__texte">{b.texte}</p>}
          {b.ajuster && <p className="espace-verrou"><strong>À ajuster :</strong> {b.ajuster}</p>}
          {b.pdf?.chemin && <LienPdf pdf={b.pdf} />}
        </article>
      ))}
    </div>
  )
}

// Lien vers le PDF d'un bilan (adresse demandée au moment du clic)
export function LienPdf({ pdf }) {
  const [erreur, setErreur] = useState('')
  async function ouvrir() {
    setErreur('')
    const fenetre = window.open('', '_blank')
    try { const url = await urlPdf(pdf.chemin); if (fenetre) fenetre.location = url; else window.location.href = url } catch { fenetre?.close(); setErreur('Impossible d’ouvrir le PDF. Réessayez.') }
  }
  return (
    <p className="bilan-pdf__lien">
      <button type="button" className="lien-souligne" onClick={ouvrir}>
        <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z" /><path d="M14 3v5h5" /></svg>
        {pdf.nom || 'PDF du bilan'}
      </button>
      {erreur && <span className="espace-message espace-message--erreur" role="alert">{erreur}</span>}
    </p>
  )
}

// ---------- Statistiques ----------
export function Stats() {
  const { client, uid, programmes, seances, progEnCours } = useCoache()
  const terminees = (seances ?? []).filter((s) => s.statut === 'terminée')
  const faites = new Set(terminees.filter((s) => progEnCours && s.programme === progEnCours.id).map((s) => s.seance))
  const reg = progEnCours ? regularite(progEnCours, faites) : []
  const efforts = effortParSemaine(progEnCours, seances)
  const { exoIdParElement, noms } = exercicesDe(programmes ?? [])
  // tonnage (charge × répétitions des séries faites) : par séance, puis exercice par exercice
  const parSeance = tonnages(seances ?? [])
  const total = parSeance.reduce((t, p) => t + p.charge, 0)
  const courbes = [...noms.entries()]
    .map(([exoId, nom]) => ({ exoId, nom, points: tonnages(seances ?? [], exoIdParElement, exoId) }))
    .filter((c) => c.points.length > 0).sort((a, b) => a.nom.localeCompare(b.nom, 'fr'))
  const recs = records(seances ?? [], exoIdParElement, noms)

  return (
    <div className="onglet-pile">
      {/* Objectif et 1RM, venus de la Vue d'ensemble (7 décembre 2026) */}
      <Carte titre="Objectif et 1RM" id="t-profil">
        <ProfilSportif client={client} uid={uid} />
      </Carte>
      <div className="fiche-grille">
        <Carte titre="Régularité" id="t-reg">
          {reg.length ? (
            <ul className="stats-liste">
              {reg.map((g) => (
                <li key={g.semaine}><span className="stats-liste__sem">S{g.semaine}</span>
                  <span className="carte-coache__semaines" role="img" aria-label={`Semaine ${g.semaine} : ${g.faites} sur ${g.prevues}`}>
                    {Array.from({ length: g.prevues }, (_, i) => <span key={i} className={`case-semaine ${i < g.faites ? 'case-semaine--faite' : ''}`} />)}
                  </span>
                  <span className="espace-aide">{g.faites} sur {g.prevues}</span></li>
              ))}
            </ul>
          ) : <p className="espace-aide">Pas de programme en cours.</p>}
        </Carte>
        <Carte titre="RPE visé et ressenti" id="t-eff">
          {efforts.length ? (
            <ul className="stats-liste">
              {efforts.map((f) => (
                <li key={f.semaine}><span className="stats-liste__sem">S{f.semaine}</span>
                  <span>Visé <strong>{f.vise ?? '–'}</strong> · ressenti <strong>{f.ressenti === null ? '–' : frNombre(f.ressenti)}</strong></span>
                  <span className={`espace-aide${f.ecart > 0 ? ' stats-liste__haut' : ''}`}>{f.ecart === null ? '' : f.ecart > 0 ? 'au-dessus du prévu' : f.ecart < 0 ? 'en dessous' : 'conforme'}</span></li>
              ))}
            </ul>
          ) : <p className="espace-aide">Pas de programme en cours.</p>}
        </Carte>
      </div>
      <section aria-labelledby="t-ch" className="onglet-pile">
        <div className="suivi-titre">
          <h2 id="t-ch" className="espace-sous-titre">Tonnage</h2>
          <span className="espace-aide">charge × répétitions des séries faites</span>
        </div>
        {parSeance.length === 0 ? <p className="espace-aide">Pas encore de séries avec charge et répétitions.</p> : (
          <>
            <dl className="tonnage-chiffres">
              <div className="espace-carte"><dt>Tonnage total</dt><dd>{frNombre(Math.round(total))} kg</dd></div>
              <div className="espace-carte"><dt>Moyenne par séance</dt><dd>{frNombre(Math.round(total / parSeance.length))} kg</dd></div>
              <div className="espace-carte"><dt>Dernière séance</dt><dd>{frNombre(Math.round(parSeance[parSeance.length - 1].charge))} kg</dd></div>
            </dl>
            <ul className="fiche-liste fiche-courbes stats-courbes">
              <Courbe nom="Toutes les séances" points={parSeance.slice(-10)} libelle="tonnage par séance" />
              {courbes.map((c) => <Courbe key={c.exoId} nom={c.nom} points={c.points.slice(-8)} libelle="tonnage par séance" />)}
            </ul>
          </>
        )}
      </section>
      <section aria-labelledby="t-rec" className="onglet-pile">
        <div className="suivi-titre">
          <h2 id="t-rec" className="espace-sous-titre">Records personnels</h2>
          <span className="espace-aide">meilleure charge par exercice</span>
        </div>
        {recs.length === 0 ? <p className="espace-aide">Pas encore de série avec une charge.</p> : (
          <ul className="records-coache">
            {recs.map((r) => (
              <li key={r.exoId} className="espace-carte">
                <span className="records-coache__nom">{r.nom}</span>
                <strong className="records-coache__val">{frNombre(r.charge)} kg <small>× {frNombre(r.reps)}</small></strong>
                <span className="espace-aide">le {dateComplete(r.date)}</span>
              </li>
            ))}
          </ul>
        )}
      </section>
      {/* Allure : les sorties notées par le coaché et ses séances de course (11 décembre 2026) */}
      <section aria-labelledby="t-allure" className="onglet-pile">
        <div className="suivi-titre">
          <h2 id="t-allure" className="espace-sous-titre">Allure</h2>
          <span className="espace-aide">course, rameur, SkiErg, vélo</span>
        </div>
        <MesSorties uid={uid} seances={seances ?? []} programmes={programmes ?? []} lecture />
      </section>
      {/* Circuits : chaque circuit comparé avec lui-même (même nom de bloc) (11 décembre 2026) */}
      <section aria-labelledby="t-circuits" className="onglet-pile">
        <div className="suivi-titre">
          <h2 id="t-circuits" className="espace-sous-titre">Circuits</h2>
          <span className="espace-aide">donnez le même nom au bloc pour comparer</span>
        </div>
        <MesCircuits seances={seances ?? []} programmes={programmes ?? []} lecture />
      </section>
    </div>
  )
}

// ---------- Mesures et photos ----------
// « +1,2 kg » / « −0,6 cm » / « = »
function ecartTexte(d, unite) {
  if (d === null) return '–'
  if (d === 0) return '='
  return `${d > 0 ? '+' : '\u2212'}${frNombre(Math.abs(d))} ${unite}`
}

function MesuresComparees({ mesures }) {
  const lignes = comparerMesures(mesures)
  return (
    <Carte titre="Poids et mensurations" id="t-mes" classe="mesures-coache">
      {mesures === null ? <p className="espace-aide" role="status">Chargement…</p> : lignes.length === 0 ? <p className="espace-aide">Pas encore de mesure saisie.</p> : (
        <>
          <ul className="mesures-cmp">
            {lignes.map((l) => (
              <li key={l.champ}>
                <span className="mesures-cmp__nom">{l.libelle}</span>
                <span className="mesures-cmp__val"><strong>{frNombre(l.dernier.valeur)} {l.unite}</strong><small>{dateComplete(l.dernier.date)}</small></span>
                {[['Depuis la précédente', l.vsPrecedent, l.precedent], ['Depuis le départ', l.vsDepart, l.depart]].map(([lib, d, ref]) => (
                  <span key={lib} className="mesures-cmp__ecart"><small>{lib}{ref ? ` (${dateComplete(ref.date)})` : ''}</small><strong>{ref ? ecartTexte(d, l.unite) : 'pas encore'}</strong></span>
                ))}
              </li>
            ))}
          </ul>
          <details className="mesures-historique">
            <summary>Voir toutes les mesures ({mesures.length})</summary>
            <div className="mesures-coache__defile"><table className="mesures-coache__table">
              <thead><tr><th scope="col">Date</th>{LIGNES_MESURES.map(([c, l, u]) => <th key={c} scope="col">{l} <small>({u})</small></th>)}</tr></thead>
              <tbody>{mesures.map((m) => <tr key={m.id}><td>{dateComplete(m.date)}</td>{LIGNES_MESURES.map(([c]) => <td key={c}>{typeof m[c] === 'number' ? frNombre(m[c]) : '–'}</td>)}</tr>)}</tbody>
            </table></div>
          </details>
        </>
      )}
    </Carte>
  )
}

export function Photos() {
  const { client, uid } = useCoache()
  const [mesures, setMesures] = useState(null)
  useEffect(() => ecouterMesMesures(uid, setMesures, () => setMesures([])), [uid])
  const [photos, setPhotos] = useState(null)
  const [avant, setAvant] = useState('')
  const [apres, setApres] = useState('')
  useEffect(() => ecouterMesPhotos(uid, setPhotos, () => setPhotos([])), [uid])
  if (photos === null) return <p className="espace-texte" role="status">Chargement…</p>
  const parId = (id) => photos.find((p) => p.id === id)
  const pAvant = parId(avant) ?? photos[0]
  const pApres = parId(apres) ?? photos[photos.length - 1]
  return (
    <div className="onglet-pile">
      <MesuresComparees mesures={mesures} />
      <p className="espace-aide">Photos importées par {client.prenom} depuis son espace. Privées : visibles uniquement par {client.prenom} et vous.</p>
      <Carte titre="Photos avant / après" id="t-cmp">
        {photos.length < 2 && (
          <p className="espace-aide">
            {photos.length === 0
              ? `Aucune photo pour l’instant. Dès que ${client.prenom} en importe depuis son espace, vous pourrez comparer deux dates ici.`
              : `Une seule photo pour l’instant : la comparaison sera possible dès la deuxième.`}
          </p>
        )}
        <div className="comparaison">
          {[['Avant', pAvant, setAvant], ['Après', photos.length >= 2 ? pApres : null, setApres]].map(([lib, p, choisir]) => (
            <div key={lib} className="comparaison__cote">
              <div className="champ-groupe"><label htmlFor={`cmp-${lib}`}>{lib}</label>
                <select id={`cmp-${lib}`} className="champ" value={p?.id ?? ''} disabled={!p} onChange={(e) => choisir(e.target.value)}>
                  {!p && <option value="">Pas encore de photo</option>}
                  {p && photos.map((x) => <option key={x.id} value={x.id}>{dateComplete(x.date)}</option>)}
                </select></div>
              {p
                ? <PhotoStockee chemin={p.chemin} alt={`${lib} : photo du ${dateComplete(p.date)}`} classe="comparaison__img" />
                : <div className="comparaison__img comparaison__vide" aria-hidden="true"><span>{lib === 'Avant' ? 'Première photo' : 'Photo la plus récente'}</span></div>}
            </div>
          ))}
        </div>
      </Carte>
      {photos.length > 0 && (
        <ul className="photos-coache">
          {[...photos].reverse().map((ph) => (
            <li key={ph.id}><PhotoStockee chemin={ph.chemin} alt={`Photo de progression du ${dateComplete(ph.date)}`} classe="photos-coache__img" /><span>{dateComplete(ph.date)}</span></li>
          ))}
        </ul>
      )}
    </div>
  )
}

// ---------- Notes privées ----------
export function Notes() {
  const { client, uid } = useCoache()
  const [notes, setNotes] = useState(null)
  const [texte, setTexte] = useState('')
  const [erreur, setErreur] = useState('')
  const [message, setMessage] = useState('')
  useEffect(() => ecouterNotesCoach(uid, setNotes, () => setErreur('Impossible de charger les notes. Vérifiez votre connexion.')), [uid])
  async function ajouter(e) {
    e.preventDefault()
    if (!texte.trim()) return
    setErreur(''); setMessage('')
    try { await ajouterNoteCoach(uid, texte.trim(), aujourdhuiIso()); setTexte(''); setMessage('Note ajoutée.') } catch (err) { setErreur(messageErreur(err.code)) }
  }
  return (
    <div className="onglet-pile">
      <p className="espace-aide">Visibles uniquement par vous. {client.prenom} ne les voit pas.</p>
      <form className="espace-carte fiche-carte" onSubmit={ajouter}>
        <label htmlFor="note-privee" className="fiche-carte__titre">Nouvelle note</label>
        <textarea id="note-privee" className="champ" rows={3} value={texte} onChange={(e) => setTexte(e.target.value)} />
        <p className="espace-message" role="status">{message}</p>
        <p className="espace-message espace-message--erreur" role="alert">{erreur}</p>
        <button type="submit" className="bouton bouton--principal" disabled={!texte.trim()}>Ajouter la note</button>
      </form>
      {(notes ?? []).map((n) => (
        <article key={n.id} className="espace-carte fiche-carte">
          <div className="fiche-carte__tete"><p className="espace-aide">{dateComplete(n.date)}</p>
            <button type="button" className="espace-lien" onClick={() => supprimerNoteCoach(uid, n.id).catch((err) => setErreur(messageErreur(err.code)))}>Supprimer</button></div>
          <p className="fiche-carte__texte">{n.texte}</p>
        </article>
      ))}
    </div>
  )
}

