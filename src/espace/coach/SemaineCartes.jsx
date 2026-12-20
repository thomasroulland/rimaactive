// Fiche du coaché, option A (30 novembre 2026, choix de Marie) : « Cette semaine » et « Semaine passée » en cartes.
// Une case par séance : faite (noir, jour et RPE ; clic : son détail) ou à faire (pointillé).
import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { enregistrerProgramme, nouvelIdProgramme } from '../depots.js'
import { ecartJours, lundiDe } from '../donnees/calculs.js'
import { creerBlocSuivant, proposerBlocSuivant } from '../donnees/programme.js'
import { messageErreur } from '../erreurs.js'
import { lundisAutour } from './GestionProgramme.jsx'
import { libelleLundi } from './CreationProgramme.jsx'
import { dateSeance } from '../donnees/progression.js'
import { rpeTropHaut, seancesDeSemaine } from '../donnees/semaineCoache.js'

const MOIS = ['janv.', 'févr.', 'mars', 'avr.', 'mai', 'juin', 'juil.', 'août', 'sept.', 'oct.', 'nov.', 'déc.']
const JOURS = ['Lun.', 'Mar.', 'Mer.', 'Jeu.', 'Ven.', 'Sam.', 'Dim.']
const jourMois = (iso) => `${Number(iso.slice(8))} ${MOIS[Number(iso.slice(5, 7)) - 1]}`
const jourCourt = (iso) => `${JOURS[ecartJours(lundiDe(iso), iso)]} ${Number(iso.slice(8))}`

function Cases({ semaine, passee, ouvrir }) {
  return (
    <ul className="sc__cases">
      {semaine.liste.map((s) => (
        <li key={s.id}>
          {/* même case pour tous les états (« uniformise », Marie, 30 novembre 2026) : une pastille et une ligne d'état */}
          {s.date ? (
            <button type="button" className="sc__case est-faite" onClick={() => ouvrir(s.date)}>
              <i className="sc__etat" aria-hidden="true">✓</i>
              <b>{s.titre}</b>
              <span>{jourCourt(s.date)}{s.effort !== null && <> · <em className={rpeTropHaut(s.effort, semaine.rpeVise) ? 'est-haut' : ''}>RPE {String(s.effort).replace(".", ",")}</em></>}</span>
            </button>
          ) : (
            <span className={`sc__case${passee ? ' est-manquee' : ''}`}>
              <i className="sc__etat" aria-hidden="true" />
              <b>{s.titre}</b>
              <span>{passee ? 'Pas faite' : 'À faire'}</span>
            </span>
          )}
        </li>
      ))}
    </ul>
  )
}

function Carte({ titre, semaine, children, genre = '', lab = '' }) {
  return (
    <section className={`sc${genre ? ` sc--${genre}` : ''}`}>
      <div className="sc__tete">
        {lab && <p className="sc__lab">{lab}</p>}
        <h2 className="sc__titre">{titre}</h2>
        {semaine && <p className="sc__info">{jourMois(semaine.lundi)} – {jourMois(semaine.dimanche)}{semaine.rpeVise && ` · RPE visé ${semaine.rpeVise}`}</p>}
      </div>
      {children}
    </section>
  )
}

// « Préparer le bloc suivant » (étape 3, 30 novembre 2026) : une seule semaine, la dernière du bloc, recopiée ; en brouillon
function PreparerBloc({ programme, uid, prenom, fermer }) {
  const ref = useRef(null)
  const navigate = useNavigate()
  const [champs, setChamps] = useState(() => proposerBlocSuivant(programme))
  const [envoi, setEnvoi] = useState(false)
  const [erreur, setErreur] = useState('')
  useEffect(() => { const d = ref.current; if (d && !d.open) d.showModal() }, [])
  const creer = async () => {
    setEnvoi(true); setErreur('')
    try {
      const id = nouvelIdProgramme()
      await enregistrerProgramme({ id, ...creerBlocSuivant(programme, { nom: champs.nom.trim(), debut: champs.debut }) }, { creation: true })
      navigate(`/espace/coach/clients/${uid}/programme?programme=${id}`)
    } catch (e) { setErreur(messageErreur(e.code)); setEnvoi(false) }
  }
  return (
    <dialog ref={ref} className="espace-dialogue sc-bloc" aria-labelledby="bloc-titre" onClose={fermer}>
      <div className="espace-formulaire">
        <h2 id="bloc-titre" className="titre titre--tuile titre--outil-carte">Préparer le bloc suivant{prenom ? ` ${/^[aeiouyhàâéèêëîïôûü]/i.test(prenom) ? 'd’' : 'de '}${prenom}` : ''}</h2>
        <p className="espace-aide">Le bloc commence avec une semaine : la dernière de ce bloc, recopiée. Vous l’ajustez, puis vous dupliquez semaine après semaine. {prenom || 'La personne'} ne le voit qu’une fois envoyé.</p>
        <div className="champ-groupe">
          <label htmlFor="bloc-nom">Nom</label>
          <input id="bloc-nom" className="champ" value={champs.nom} onChange={(e) => setChamps({ ...champs, nom: e.target.value })} />
        </div>
        <div className="champ-groupe">
          <label htmlFor="bloc-debut">Début (un lundi)</label>
          <select id="bloc-debut" className="champ" value={champs.debut} onChange={(e) => setChamps({ ...champs, debut: e.target.value })}>
            {lundisAutour(champs.debut).map((l) => <option key={l} value={l}>{libelleLundi(l)}</option>)}
          </select>
        </div>
        <p className="espace-message espace-message--erreur" role="alert">{erreur}</p>
        <div className="espace-actions">
          <button type="button" className="bouton bouton--principal" disabled={envoi || !champs.nom.trim()} onClick={creer}>{envoi ? 'Création…' : 'Créer le bloc'}</button>
          <button type="button" className="bouton bouton--secondaire" onClick={() => ref.current?.close()}>Annuler</button>
        </div>
      </div>
    </dialog>
  )
}

export default function SemaineCartes({ programme, seances, semaine, ouvrir, uid, prenom }) {
  const [bloc, setBloc] = useState(false)
  if (!programme || !semaine) return null
  const aPrevoir = /prévoyez/.test(semaine.alerte ?? '')
  const alerte = semaine.alerte && (
    <div className={`sc__alerte${aPrevoir ? ' est-jaune' : ''}`}>
      <span>{semaine.alerte}</span>
      {aPrevoir && uid && <button type="button" className="sc__bloc" onClick={() => setBloc(true)}>Préparer le bloc suivant</button>}
      {bloc && <PreparerBloc programme={programme} uid={uid} prenom={prenom} fermer={() => setBloc(false)} />}
    </div>
  )
  const enCours = semaine.semaine >= 1 && !semaine.fini ? seancesDeSemaine(programme, seances, semaine.semaine) : null
  const nPassee = semaine.fini ? semaine.nbSemaines : semaine.semaine - 1
  const passee = nPassee >= 1 ? seancesDeSemaine(programme, seances, nPassee) : null
  // « x séances sur y » dans le titre de chaque semaine (maquette du 7 décembre 2026)
  const compte = (w) => { const x = w.liste.filter((s) => s.date).length; return `${x} séance${x > 1 ? 's' : ''} sur ${w.liste.length}` }
  // semaine passée (discrète) puis cette semaine (mise en avant), côte à côte
  return (
    <div className={`sc-pile${enCours && passee ? ' sc-pile--deux' : ''}`}>
      {semaine.semaine === 0 && <Carte titre={`Le programme commence le ${dateSeance(programme.debut)}`} />}
      {semaine.fini && <Carte titre="Programme terminé">{alerte}</Carte>}
      {passee && (
        <Carte genre="passee" lab={semaine.fini ? 'Dernière semaine' : 'Semaine passée'} titre={`Semaine ${passee.n} · ${compte(passee)}`} semaine={passee}>
          <Cases semaine={passee} passee ouvrir={ouvrir} />
        </Carte>
      )}
      {enCours && (
        <Carte genre="venir" lab="Cette semaine" titre={`Semaine ${enCours.n} sur ${semaine.nbSemaines} · ${compte(enCours)}`} semaine={enCours}>
          <Cases semaine={enCours} ouvrir={ouvrir} />
          {alerte}
        </Carte>
      )}
    </div>
  )
}
