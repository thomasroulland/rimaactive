// Fiche du coaché, option A (30 novembre 2026, choix de Marie) : « Cette semaine » et « Semaine passée » en cartes.
// Une case par séance : faite (noir, jour et RPE ; clic : son détail) ou à faire (pointillé).
import { ecartJours, lundiDe } from '../donnees/calculs.js'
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
              <span>{jourCourt(s.date)}{s.effort !== null && <> · <em className={rpeTropHaut(s.effort, semaine.rpeVise) ? 'est-haut' : ''}>RPE {s.effort}</em></>}</span>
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

function Carte({ titre, semaine, children }) {
  return (
    <section className="sc">
      <div className="sc__tete">
        <h2 className="sc__titre">{titre}</h2>
        {semaine && <p className="sc__info">{jourMois(semaine.lundi)} – {jourMois(semaine.dimanche)}{semaine.rpeVise && ` · RPE visé ${semaine.rpeVise}`}</p>}
      </div>
      {children}
    </section>
  )
}

export default function SemaineCartes({ programme, seances, semaine, ouvrir }) {
  if (!programme || !semaine) return null
  const alerte = semaine.alerte && <p className={`sc__alerte${/prévoyez/.test(semaine.alerte) ? ' est-jaune' : ''}`}>{semaine.alerte}</p>
  const enCours = semaine.semaine >= 1 && !semaine.fini ? seancesDeSemaine(programme, seances, semaine.semaine) : null
  const nPassee = semaine.fini ? semaine.nbSemaines : semaine.semaine - 1
  const passee = nPassee >= 1 ? seancesDeSemaine(programme, seances, nPassee) : null
  return (
    <div className="sc-pile">
      {semaine.semaine === 0 && <Carte titre={`Le programme commence le ${dateSeance(programme.debut)}`} />}
      {semaine.fini && <Carte titre="Programme terminé">{alerte}</Carte>}
      {enCours && (
        <Carte titre={`Cette semaine · semaine ${enCours.n} sur ${semaine.nbSemaines}`} semaine={enCours}>
          <Cases semaine={enCours} ouvrir={ouvrir} />
          {alerte}
        </Carte>
      )}
      {passee && (
        <Carte titre={semaine.fini ? `Dernière semaine · semaine ${passee.n}` : 'Semaine passée'} semaine={passee}>
          <Cases semaine={passee} passee ouvrir={ouvrir} />
        </Carte>
      )}
    </div>
  )
}
