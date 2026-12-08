import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import {
  ecouterProgrammes, ecouterSeancesClient, commenterSeance, supprimerClient, programmeEnCours,
} from '../depots.js'
import { aujourdhuiIso, jourCourt, meilleuresCharges, noteeLe, regularite } from '../donnees/calculs.js'
import { dateCourte, dateLongue, evolutionCharges, exercicesDe, fr } from '../donnees/seances.js'
import { messageErreur } from '../erreurs.js'
import { nomBloc } from '../donnees/programme.js'
import { noterVisio } from '../depots.js'
import { dateSeance } from '../donnees/progression.js'
import { avancement } from '../donnees/progression.js'
import { effortMoyen, frNombre, meilleurProgres } from '../donnees/resume.js'
import { comparerSeance } from '../donnees/ecarts.js'
import EnteteCoache, { useCoache } from './EnteteCoache.jsx'
import { derniereVisite, noterVisite, nouvellesSeances } from './vus.js'

const NB_POINTS = 8 // dernières séances montrées par exercice
const STATUTS = { 'invité': 'Invité', actif: 'Actif', 'en pause': 'En pause' }
const Fleche = () => (
  <svg width="20" height="20" aria-hidden="true" viewBox="0 0 256 256" fill="none" stroke="currentColor" strokeWidth="12" strokeLinecap="round" strokeLinejoin="round"><path d="M216 128H40M112 56l-72 72 72 72" /></svg>
)

// Fiche d'un coaché : programme en cours, séances faites, courbes de charges, suppression.
export default function FicheClient() {
  const { uid } = useParams()
  const navigate = useNavigate()
  const { client, majClient } = useCoache()
  const [programmes, setProgrammes] = useState(null)
  const [seances, setSeances] = useState(null)
  const [erreur, setErreur] = useState('')
  const [suppression, setSuppression] = useState(false)
  const [tout, setTout] = useState(false) // toutes les séances, pas seulement les 8 dernières

  useEffect(() => ecouterProgrammes(uid, setProgrammes, () => setErreur('Impossible de charger les programmes. Vérifiez votre connexion.')), [uid])
  useEffect(() => ecouterSeancesClient(uid, setSeances, () => setErreur('Impossible de charger les séances. Vérifiez votre connexion.')), [uid])

  // dernière visite : lue une fois à l'arrivée (repères « Nouveau »), puis remplacée par maintenant
  const [vuAvant] = useState(() => derniereVisite(uid))
  useEffect(() => { if (seances) noterVisite(uid) }, [uid, seances])

  const retour = <Link to="/espace/coach" className="espace-retour"><Fleche /> Mes coachés</Link>

  if (client === undefined) {
    return <section className="section"><div className="conteneur espace-coach">{retour}<p className="espace-texte" role="status">Chargement…</p></div></section>
  }
  if (client === null) {
    return (
      <section className="section"><div className="conteneur espace-coach">
        {retour}
        <p className="espace-texte">Ce coaché n’existe pas.</p>
        <p className="espace-message espace-message--erreur" role="alert">{erreur}</p>
      </div></section>
    )
  }

  const enCours = programmes ? programmeEnCours(programmes, aujourdhuiIso()) : null
  const progEnCours = enCours ? programmes.find((p) => p.id === enCours.id) : null
  const terminees = (seances ?? []).filter((s) => s.statut === 'terminée')
  const faites = new Set(terminees.filter((s) => enCours && s.programme === enCours.id).map((s) => s.seance))
  const { exoIdParElement, noms } = exercicesDe(programmes ?? [])
  const courbes = [...noms.entries()]
    .map(([exoId, nom]) => ({ exoId, nom, points: meilleuresCharges(seances ?? [], exoIdParElement, exoId) }))
    .filter((c) => c.points.length > 0)
    .sort((a, b) => a.nom.localeCompare(b.nom, 'fr'))

  const av = progEnCours ? avancement(progEnCours, faites) : null
  const effort = effortMoyen(terminees)
  const progres = meilleurProgres(programmes ?? [], seances ?? [])
  const nouvelles = new Set(nouvellesSeances(seances, vuAvant).map((s) => s.id))

  return (
    <section className="section">
      <div className="conteneur espace-coach fiche-client">
        <EnteteCoache client={client} uid={uid} nouveautes={nouvelles.size}
          actions={<Link to={`/espace/coach/clients/${uid}/programme`} className="bouton bouton--principal">{programmes?.length ? 'Modifier le programme' : 'Créer un programme'}</Link>} />
        <p className="espace-message espace-message--erreur" role="alert">{erreur}</p>

        <ul className="chiffres-coache" aria-label="Chiffres clés">
          <li className="espace-carte chiffre-coache">
            {enCours
              ? <><span className="chiffre-coache__val">{enCours.semaine === 0 ? '—' : enCours.semaine}<small>sur {enCours.nbSemaines}</small></span>
                <span className="chiffre-coache__lib">{enCours.semaine === 0 ? `Commence le ${dateLongue(enCours.debut)}` : 'Semaine en cours'} · {enCours.nom}</span>
                <span className="chiffre-coache__barre" aria-hidden="true"><span style={{ width: `${Math.round((Math.max(0, enCours.semaine) / Math.max(1, enCours.nbSemaines)) * 100)}%` }} /></span></>
              : <><span className="chiffre-coache__val chiffre-coache__val--vide">—</span><span className="chiffre-coache__lib">Pas de programme publié</span></>}
          </li>
          <li className="espace-carte chiffre-coache">
            <span className="chiffre-coache__val">{av ? av.faites : terminees.length}<small>{av ? `sur ${av.prevues}` : 'séances'}</small></span>
            <span className="chiffre-coache__lib">{av ? 'séances faites dans ce programme' : 'séances faites'}</span>
            {av && av.prevues > 0 && <span className="chiffre-coache__barre" aria-hidden="true"><span style={{ width: `${Math.round((av.faites / av.prevues) * 100)}%` }} /></span>}
          </li>
          <li className="espace-carte chiffre-coache">
            {effort !== null
              ? <><span className="chiffre-coache__val">{frNombre(effort)}<small>/ 10</small></span><span className="chiffre-coache__lib">effort moyen des 3 dernières séances</span></>
              : <><span className="chiffre-coache__val chiffre-coache__val--vide">—</span><span className="chiffre-coache__lib">effort moyen, dès les premières séances</span></>}
          </li>
          <li className="espace-carte chiffre-coache">
            {progres
              ? <><span className="chiffre-coache__val">{frNombre(progres.ecart, true)}<small>kg</small></span><span className="chiffre-coache__lib">au {progres.nom.toLowerCase()} depuis le début</span></>
              : <><span className="chiffre-coache__val chiffre-coache__val--vide">—</span><span className="chiffre-coache__lib">progrès de charge, dès deux séances notées</span></>}
          </li>
        </ul>

        <div className="suivi-colonnes">
          <section className="espace-carte suivi-seances" aria-labelledby="fiche-seances">
            <div className="suivi-titre">
              <h2 id="fiche-seances" className="espace-sous-titre">Dernières séances</h2>
              <span className="espace-aide">Les plus récentes en premier</span>
            </div>
            {seances === null ? <p className="espace-texte" role="status">Chargement…</p>
              : seances.length === 0 ? <p className="espace-texte">{client.prenom} n’a pas encore enregistré de séance.</p> : (
                <>
                <ul className="fiche-liste">
                  {seances.slice(0, tout ? seances.length : 8).map((s) => (
                    <SeanceFaite key={s.id} sf={s} seance={trouverSeance(programmes, s)} prenom={client.prenom} nouvelle={nouvelles.has(s.id)} />
                  ))}
                </ul>
                {seances.length > 8 && !tout && (
                  <button type="button" className="bouton bouton--secondaire bouton--compact suivi-plus" onClick={() => setTout(true)}>
                    Voir les {seances.length - 8} séances plus anciennes
                  </button>
                )}
                </>
              )}
          </section>

          <div className="suivi-cote">
            <Visio uid={uid} client={client} majClient={majClient} semaine={enCours?.semaine ?? 0} />
            {progEnCours && (
              <section className="espace-carte" aria-labelledby="fiche-reg">
                <h2 id="fiche-reg" className="espace-sous-titre">Régularité</h2>
                <Regularite semaines={regularite(progEnCours, faites)} />
              </section>
            )}
            {courbes.length > 0 && (
              <section aria-labelledby="fiche-charges" className="suivi-courbes">
                <h2 id="fiche-charges" className="sr-only">Charges (meilleure série)</h2>
                <ul className="fiche-liste fiche-courbes">
                  {courbes.map((c) => <Courbe key={c.exoId} nom={c.nom} points={c.points.slice(-NB_POINTS)} />)}
                </ul>
              </section>
            )}
            <section className="fiche-bloc fiche-danger" aria-labelledby="fiche-supp">
              <h2 id="fiche-supp" className="espace-sous-titre">Supprimer ce client</h2>
              <p className="espace-texte">Le compte, les programmes, les séances et les photos de {client.prenom} sont effacés définitivement.</p>
              <button type="button" className="bouton bouton--secondaire" onClick={() => setSuppression(true)}>Supprimer ce client et ses données</button>
            </section>
          </div>
        </div>
      </div>
      {suppression && (
        <DialogueSuppression client={client} uid={uid} fermer={() => setSuppression(false)} fini={() => navigate('/espace/coach', { replace: true })} />
      )}
    </section>
  )
}

export function trouverSeance(programmes, sf) {
  const p = (programmes ?? []).find((x) => x.id === sf.programme)
  for (const sem of p?.semaines ?? []) {
    const s = (sem.seances ?? []).find((x) => x.id === sf.seance)
    if (s) return s
  }
  return null
}

export function Regularite({ semaines }) {
  return (
    <ul className="fiche-reg" aria-label="Régularité">
      {semaines.map((s) => (
        <li key={s.semaine} className="fiche-reg__ligne">
          <span className="fiche-reg__sem">S{s.semaine}</span>
          <span className="fiche-reg__points" role="img" aria-label={`Semaine ${s.semaine} : ${s.faites} séance${s.faites > 1 ? 's' : ''} faite${s.faites > 1 ? 's' : ''} sur ${s.prevues}`}>
            {Array.from({ length: s.prevues }, (_, i) => <span key={i} className={`fiche-reg__point${i < s.faites ? ' fiche-reg__point--fait' : ''}`} />)}
          </span>
          <span className="fiche-reg__txt">{s.faites} sur {s.prevues}</span>
        </li>
      ))}
    </ul>
  )
}

export function SeanceFaite({ sf, seance, prenom, nouvelle, ouvrirSiEcart = false, nu = false }) {
  const [texte, setTexte] = useState(sf.commentaireCoach ?? '')
  const [message, setMessage] = useState('')
  const [erreur, setErreur] = useState('')
  const enregistre = sf.commentaireCoach ?? ''
  const modifie = texte.trim() !== enregistre.trim()
  const id = `com-${sf.id}`
  const douleur = sf.douleur?.oui ? sf.douleur : null
  // prévu / fait (15 novembre 2026) : un verdict sur la ligne, les écarts en l'ouvrant
  const cmp = comparerSeance(seance, sf)
  const alerte = cmp.aRegarder > 0 || !!douleur
  const [ouvert, setOuvert] = useState(ouvrirSiEcart && alerte)
  // Notes écrites par le client sous chaque exercice pendant la séance (champ « notes », une par exercice)
  // téléphone (22 novembre 2026) : une note par bloc pour un biset ou un triset, et une note de bloc pour un EMOM, AMRAP…
  const nomsElements = new Map((seance?.blocs ?? []).flatMap((bl) => [[bl.id, nomBloc(bl)], ...(bl.elements ?? []).map((e) => [e.id, e.nom])]))
  const notesExos = [
    ...Object.entries(sf.notes ?? {}),
    ...Object.entries(sf.blocs ?? {}).map(([id, b]) => [id, b?.note]),
  ]
    .filter(([, t]) => String(t ?? '').trim())
    .map(([id, t]) => ({ id, nom: nomsElements.get(id) ?? 'Exercice retiré du programme', texte: String(t).trim() }))
  const terminee = sf.statut === 'terminée'
  const titre = seance ? seance.titre || 'Séance' : 'Séance retirée du programme'
  const meta = [
    `${dateLongue(sf.date)}${noteeLe(sf) ? ` · notée le ${jourCourt(noteeLe(sf))}` : terminee && heure(sf.majLe) ? ` · ${heure(sf.majLe)}` : ''}`,
    terminee && Number.isInteger(sf.effort) ? `effort ${sf.effort} sur 10` : '',
    sf.commentaire ? 'a laissé un commentaire' : '',
  ].filter(Boolean).join(' · ')
  const verdict = [cmp.verdict, douleur ? 'douleur signalée' : ''].filter(Boolean).join(' · ')

  // Optimiste, comme côté client : hors ligne la promesse ne se résout qu'au retour du réseau (le cache garde l'écriture).
  // On n'attend donc pas ; un vrai refus (permission, etc.) arrive par le catch.
  function enregistrer(e) {
    e.preventDefault()
    setErreur('')
    setMessage(navigator.onLine === false
      ? 'Commentaire enregistré sur cet appareil, envoyé au retour du réseau.'
      : 'Commentaire enregistré.')
    commenterSeance(sf.id, texte).catch((err) => { setMessage(''); setErreur(messageErreur(err.code)) })
  }

  const corps = (
    <>
      {!nu && terminee && (sf.ressenti || sf.distance || sf.temps || sf.fc) && (
        <p className="fiche-seance__bilan">
          {sf.ressenti && <span>Ressenti : {sf.ressenti}</span>}
          {sf.distance && <span>Distance : {sf.distance}</span>}
          {sf.temps && <span>Temps : {sf.temps}</span>}
          {sf.fc && <span>Fréquence cardiaque : {sf.fc}</span>}
        </p>
      )}
      {!nu && <Ecarts cmp={cmp} />}
      {sf.commentaire && (
        <p className="espace-verrou espace-verrou--fort fiche-douleur fiche-commentaire">
          Commentaire du client : {sf.commentaire}
        </p>
      )}
      {notesExos.length > 0 && (
        <div className="fiche-notes">
          <p className="fiche-notes__titre">Notes du client sur les exercices</p>
          <ul className="fiche-notes__liste">
            {notesExos.map((n, i) => <li key={`${n.id}-${i}`}><strong>{n.nom}</strong> : {n.texte}</li>)}
          </ul>
        </div>
      )}
      {nu && terminee && sf.fc && <p className="fiche-seance__bilan"><span>Fréquence cardiaque : {sf.fc}</span></p>}
      {douleur && (
        <p className="espace-verrou espace-verrou--fort fiche-douleur">
          Douleur signalée{douleur.endroit ? ` : ${douleur.endroit}` : ''}.{douleur.note ? ` ${douleur.note}` : ''}
        </p>
      )}
      <form className="fiche-commentaire" onSubmit={enregistrer}>
        <label htmlFor={id} className="sr-only">Votre réponse à {prenom}</label>
        <div className="fiche-repondre">
          <textarea id={id} className="champ" rows={1} placeholder={`Répondre à ${prenom}…`} value={texte}
            onChange={(e) => { setTexte(e.target.value); setMessage('') }} />
          <button type="submit" className="bouton bouton--principal bouton--compact" disabled={!modifie}>{enregistre ? 'Mettre à jour' : 'Envoyer'}</button>
        </div>
        <p className="espace-message" role="status">{message}</p>
        <p className="espace-message espace-message--erreur" role="alert">{erreur}</p>
      </form>
    </>
  )
  // dans la fenêtre du calendrier : pas de ligne à ouvrir, le titre et les écarts sont déjà au-dessus
  if (nu) return <li className="espace-carte fiche-seance">{corps}</li>

  return (
    <li className={`espace-carte fiche-seance seance-ligne${ouvert ? ' seance-ligne--ouverte' : ''}`}>
      <h3 className="seance-ligne__h">
        <button type="button" className="seance-ligne__bouton" aria-expanded={ouvert} aria-controls={`corps-${sf.id}`} onClick={() => setOuvert((o) => !o)}>
          <span className={`seance-ligne__rond seance-ligne__rond--${alerte ? 'voir' : terminee ? 'ok' : 'cours'}`} aria-hidden="true">
            {alerte ? (cmp.aRegarder || '!')
              : terminee ? <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5" /></svg>
                : '…'}
          </span>
          <span className="seance-ligne__texte">
            <span className="espace-element__titre">{titre}{nouvelle && <span className="repere-nouveau">Nouveau</span>}</span>
            <span className="fiche-seance__date">{meta}</span>
          </span>
          {verdict && <span className={`seance-ligne__verdict${alerte ? ' seance-ligne__verdict--voir' : ''}`}>{verdict}</span>}
          <svg className="seance-ligne__chevron" viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M6 9l6 6 6-6" /></svg>
        </button>
      </h3>
      {ouvert && <div id={`corps-${sf.id}`} className="seance-ligne__corps">{corps}</div>}
    </li>
  )
}

// Écarts d'une séance : seulement ce qui s'éloigne du prévu ; « Tout voir » montre chaque exercice, prévu et fait.
export function Ecarts({ cmp }) {
  const [tout, setTout] = useState(false)
  if (!cmp.lignes.length) return null
  const aVoir = cmp.lignes.filter((l) => l.statut === 'moins' || l.statut === 'pas-fait')
  const autres = cmp.lignes.length - aVoir.length
  const montrees = tout ? cmp.lignes : aVoir
  const maj = (t) => t.charAt(0).toUpperCase() + t.slice(1)
  const reste = aVoir.length
    ? (autres > 1 ? `Les ${autres} autres exercices sont faits comme prévu ou mieux.` : 'L’autre exercice est fait comme prévu ou mieux.')
    : (autres > 1 ? `Les ${autres} exercices sont faits comme prévu ou mieux.` : 'L’exercice est fait comme prévu ou mieux.')
  return (
    <div className="ecarts">
      {montrees.length > 0 && (
        <ul className="ecarts__liste">
          {montrees.map((l) => (
            <li key={l.cle} className={`ecarts__ligne ecarts__ligne--${l.statut}`}>
              <strong>{l.nom}</strong>
              {l.ecart && <em>{l.ecart}</em>}
              <span>{maj([l.prevu && `prévu ${l.prevu}`, l.fait && `fait ${l.fait}`].filter(Boolean).join(' · '))}</span>
            </li>
          ))}
        </ul>
      )}
      {autres > 0 && (
        <p className="ecarts__reste">
          {!tout && `${reste} `}
          <button type="button" className="ecarts__tout" aria-expanded={tout} onClick={() => setTout((t) => !t)}>{tout ? (aVoir.length ? 'Voir seulement les écarts' : 'Replier') : 'Tout voir'}</button>
        </p>
      )}
    </div>
  )
}


// Courbe d'une valeur par séance (meilleure charge ou tonnage) : ligne encre, points vermillon, axes nommés. Pas de bibliothèque.
// Interactive (14 novembre 2026) : au survol, au doigt ou au clavier (flèches), une bulle donne la date, la valeur et l'écart
// avec la séance d'avant ; un trait vertical repère le point.
export function Courbe({ nom, points, libelle = 'meilleure charge par séance' }) {
  const [actif, setActif] = useState(null)
  const zone = useRef(null)
  const val = (p) => parseFloat(String(p.charge).replace(',', '.')) || 0
  const valeurs = points.map(val)
  const min = Math.min(...valeurs); const max = Math.max(...valeurs)
  // marge gauche à la taille de l'étiquette la plus longue (« 2 027 kg » ne doit pas être coupé)
  const L = 300; const H = 170; const g = Math.max(44, `${fr(max)} kg`.length * 7 + 8); const d = 14; const h = 18; const b = 32
  const n = points.length
  const x = (i) => (n === 1 ? g + (L - g - d) / 2 : g + (i * (L - g - d)) / (n - 1))
  const y = (v) => (max === min ? h + (H - h - b) / 2 : h + (1 - (v - min) / (max - min)) * (H - h - b))
  const etiquettes = [...new Set(n <= 4 ? points.map((_, i) => i) : [0, Math.round((n - 1) / 3), Math.round((2 * (n - 1)) / 3), n - 1])]
  const dernier = points[n - 1]
  const description = points.map((p) => `${dateCourte(p.date)}, ${fr(p.charge)} kg${p.reps ? ` pour ${p.reps} répétitions` : ''}`).join(' ; ')
  const ligne = points.map((p, i) => `${x(i)},${y(val(p))}`).join(' ')
  const aire = n > 1 ? `M${x(0)},${H - b} L${ligne.replaceAll(' ', ' L')} L${x(n - 1)},${H - b} Z` : ''
  const idDegrade = `degrade-${String(nom).replace(/[^a-z0-9]/gi, '')}-${n}`

  // point le plus proche du pointeur (coordonnées du viewBox)
  function survol(e) {
    const r = e.currentTarget.getBoundingClientRect()
    const vx = ((e.clientX - r.left) / r.width) * L
    let meilleur = 0
    for (let i = 1; i < n; i++) if (Math.abs(x(i) - vx) < Math.abs(x(meilleur) - vx)) meilleur = i
    setActif(meilleur)
  }
  function clavier(e) {
    const dernierIndex = n - 1
    const cible = { ArrowLeft: (actif ?? dernierIndex) - 1, ArrowRight: (actif ?? -1) + 1, Home: 0, End: dernierIndex }[e.key]
    if (cible === undefined) return
    e.preventDefault()
    setActif(Math.min(Math.max(cible, 0), dernierIndex))
  }
  const pa = actif === null ? null : points[actif]
  const ecart = actif > 0 ? val(points[actif]) - val(points[actif - 1]) : null
  const texteActif = pa ? `${dateCourte(pa.date)} : ${fr(pa.charge)} kg${pa.reps ? ` × ${pa.reps}` : ''}${ecart !== null && ecart !== 0 ? `, ${ecart > 0 ? '+' : '−'}${fr(Math.abs(Math.round(ecart * 10) / 10))} kg par rapport à la séance d’avant` : ''}` : ''
  // la bulle reste dans le cadre : collée à gauche / à droite pour les points du bord
  const cote = actif === null ? '' : x(actif) < L * 0.2 ? ' courbe-bulle--gauche' : x(actif) > L * 0.8 ? ' courbe-bulle--droite' : ''
  // point haut placé : la bulle passe en dessous pour ne pas couvrir le titre
  const dessous = pa ? y(val(pa)) < H * 0.4 : false

  return (
    <li className="espace-carte fiche-courbe">
      <div className="client-courbe__tete">
        <h3 className="espace-element__titre">{nom}</h3>
        <p className="client-courbe__derniere">{fr(dernier.charge)} kg{dernier.reps ? ` × ${dernier.reps}` : ''}</p>
      </div>
      <div className="courbe-zone" ref={zone} tabIndex={0} role="group"
        aria-label={`${nom}, ${libelle}. Flèches gauche et droite pour parcourir les séances.`}
        onKeyDown={clavier} onFocus={() => setActif((a) => a ?? n - 1)} onBlur={() => setActif(null)}>
        <svg className="fiche-svg" viewBox={`0 0 ${L} ${H}`} role="img" aria-label={`${nom}, ${libelle} : ${description}`}
          onPointerMove={survol} onPointerDown={survol} onPointerLeave={(e) => { if (e.pointerType === 'mouse') setActif(null) }}>
          <defs>
            <linearGradient id={idDegrade} x1="0" x2="0" y1="0" y2="1">
              <stop offset="0%" stopColor="var(--vermillon)" stopOpacity="0.14" />
              <stop offset="100%" stopColor="var(--vermillon)" stopOpacity="0" />
            </linearGradient>
          </defs>
          <line className="fiche-svg__axe" x1={g} x2={L - d} y1={h} y2={h} />
          <line className="fiche-svg__axe" x1={g} x2={L - d} y1={H - b} y2={H - b} />
          <text className="fiche-svg__txt" x={g - 8} y={h + 4} textAnchor="end">{fr(max)} kg</text>
          {max !== min && <text className="fiche-svg__txt" x={g - 8} y={H - b + 4} textAnchor="end">{fr(min)} kg</text>}
          {aire && <path d={aire} fill={`url(#${idDegrade})`} />}
          {n > 1 && <polyline className="fiche-svg__ligne" points={ligne} />}
          {actif !== null && <line className="fiche-svg__repere" x1={x(actif)} x2={x(actif)} y1={h - 6} y2={H - b} />}
          {points.map((p, i) => <circle key={i} className={`fiche-svg__point${i === actif ? ' fiche-svg__point--actif' : ''}`} cx={x(i)} cy={y(val(p))} r={i === actif ? 8 : 6} />)}
          {etiquettes.map((i) => (
            <text key={i} className="fiche-svg__txt" x={x(i)} y={H - 8} textAnchor={n === 1 ? 'middle' : i === 0 ? 'start' : i === n - 1 ? 'end' : 'middle'}>{dateCourte(points[i].date)}</text>
          ))}
        </svg>
        {pa && (
          <div className={`courbe-bulle${cote}${dessous ? ' courbe-bulle--dessous' : ''}`} aria-hidden="true"
            style={{ left: `${(x(actif) / L) * 100}%`, top: `${(y(val(pa)) / H) * 100}%` }}>
            <span className="courbe-bulle__date">{dateCourte(pa.date)}</span>
            <span className="courbe-bulle__valeur">{fr(pa.charge)} kg{pa.reps ? <small> × {pa.reps}</small> : null}</span>
            {ecart !== null && ecart !== 0 && <span className={`courbe-bulle__ecart${ecart > 0 ? ' courbe-bulle__ecart--plus' : ''}`}>{ecart > 0 ? '+' : '−'}{fr(Math.abs(Math.round(ecart * 10) / 10))} kg</span>}
          </div>
        )}
        <p className="sr-only" aria-live="polite">{texteActif}</p>
      </div>
      <p className="espace-aide">{evolutionCharges(points)}</p>
      <table className="sr-only">
        <caption>{nom} : {libelle}</caption>
        <thead><tr><th scope="col">Date</th><th scope="col">Valeur</th><th scope="col">Répétitions</th></tr></thead>
        <tbody>{points.map((p, i) => <tr key={i}><td>{dateCourte(p.date)}</td><td>{fr(p.charge)} kg</td><td>{p.reps}</td></tr>)}</tbody>
      </table>
    </li>
  )
}

// Suppression : le coach doit retaper le prénom du client.
export function DialogueSuppression({ client, uid, fermer, fini }) {
  const ref = useRef(null)
  const [saisie, setSaisie] = useState('')
  const [envoi, setEnvoi] = useState(false)
  const [erreur, setErreur] = useState('')
  const norme = (t) => t.trim().normalize('NFC').toLocaleLowerCase('fr')
  const bon = norme(saisie) !== '' && norme(saisie) === norme(client.prenom ?? '')

  useEffect(() => { const d = ref.current; if (d && !d.open) d.showModal() }, [])

  async function supprimer(e) {
    e.preventDefault()
    if (!bon || envoi) return
    setEnvoi(true); setErreur('')
    try {
      await supprimerClient(uid)
      fini()
    } catch (err) {
      setErreur(messageErreur(err.code))
      setEnvoi(false)
    }
  }

  return (
    <dialog ref={ref} className="espace-dialogue" aria-labelledby="supp-titre" aria-describedby="supp-texte" onClose={fermer}
      onCancel={(e) => { if (envoi) e.preventDefault() }}
      onClick={(e) => { if (e.target === ref.current && !envoi) ref.current.close() }}>
      <form className="espace-formulaire" onSubmit={supprimer} noValidate>
        <h2 id="supp-titre" className="titre titre--tuile">Supprimer {client.prenom} {client.nom} ?</h2>
        <p id="supp-texte" className="espace-texte">
          Son compte, ses programmes, ses séances et ses photos seront effacés définitivement. Cette action ne peut pas être annulée.
        </p>
        <div className="champ-groupe">
          <label htmlFor="supp-prenom">Pour confirmer, tapez son prénom : {client.prenom}</label>
          <input id="supp-prenom" className="champ" autoComplete="off" autoFocus value={saisie}
            onChange={(e) => { setSaisie(e.target.value); setErreur('') }} />
        </div>
        <p className="espace-message espace-message--erreur" role="alert">{erreur}</p>
        <div className="espace-actions">
          <button type="submit" className="bouton bouton--principal" disabled={!bon || envoi}>{envoi ? 'Suppression…' : 'Supprimer définitivement'}</button>
          <button type="button" className="bouton bouton--secondaire" disabled={envoi} onClick={() => ref.current.close()}>Annuler</button>
        </div>
      </form>
    </dialog>
  )
}

// Heure de fin d'une séance (horodatage du serveur) : « 18 h 42 »
function heure(ts) {
  const d = ts?.toDate?.()
  if (!d) return ''
  return `${d.getHours()} h ${String(d.getMinutes()).padStart(2, '0')}`
}

// Dernière visio avec le coaché (maquette PDF) : notée par Marie, affichée sur « Mes coachés »
function Visio({ uid, client, majClient, semaine }) {
  const [date, setDate] = useState(aujourdhuiIso())
  const [message, setMessage] = useState('')
  const [erreur, setErreur] = useState('')
  const [envoi, setEnvoi] = useState(false)
  const v = client.derniereVisio
  async function noter(e) {
    e.preventDefault()
    if (!date || date > aujourdhuiIso()) { setErreur('Choisissez une date passée ou aujourd’hui.'); return }
    setEnvoi(true); setErreur(''); setMessage('')
    const visio = { date, semaine: semaine || null }
    try {
      await noterVisio(uid, visio)
      majClient({ derniereVisio: visio })
      setMessage('Bilan noté.')
    } catch (err) { setErreur(messageErreur(err.code)) }
    setEnvoi(false)
  }
  return (
    <section className="espace-carte visio" aria-labelledby="fiche-visio">
      <h2 id="fiche-visio" className="espace-sous-titre">Dernier bilan</h2>
      <p className="espace-texte">{v?.date ? `Dernier bilan : ${v.semaine ? `S${v.semaine} · ` : ''}${dateSeance(v.date)}` : 'Aucun bilan noté.'}</p>
      <form className="visio__form" onSubmit={noter}>
        <div className="champ-groupe">
          <label htmlFor="visio-date">Date du bilan</label>
          <input id="visio-date" type="date" className="champ" value={date} max={aujourdhuiIso()} onChange={(e) => setDate(e.target.value)} />
        </div>
        <button type="submit" className="bouton bouton--secondaire bouton--compact" disabled={envoi}>{envoi ? 'Enregistrement…' : 'Noter la visio'}</button>
      </form>
      <p className="espace-message" role="status">{message}</p>
      <p className="espace-message espace-message--erreur" role="alert">{erreur}</p>
    </section>
  )
}
