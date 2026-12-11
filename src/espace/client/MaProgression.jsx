import { useState } from 'react'
import { meilleuresCharges, regularite, seancesComptees } from '../donnees/calculs.js'
import { bilanSeance, dateSeance } from '../donnees/progression.js'
import { exercicesDe } from '../donnees/seances.js'
import { Link, useSearchParams } from 'react-router-dom'
import MesPhotos from './MesPhotos.jsx'
import useReglages from '../coach/useReglages.js'
import { nomType } from '../donnees/reglages.js'
import MesMesures from './MesMesures.jsx'
import MesSorties from './MesSorties.jsx'
import MesCircuits from './MesCircuits.jsx'
import { frNombre } from '../donnees/resume.js'
import { pointsAvecRecords } from '../donnees/progressionCharges.js'


// Ma progression en onglets (Marie, 25 novembre 2026) : Charges, Séances (régularité et historique), Mesures, Photos.
// Même style que Mon programme : une rangée de pastilles, puis des cartes blanches.
// « Allure » : course, rameur, SkiErg, vélo (Thomas, 11 décembre 2026)
const ONGLETS = [['charges', 'Charges'], ['allure', 'Allure'], ['circuits', 'Circuits'], ['seances', 'Séances'], ['mesures', 'Mesures'], ['photos', 'Photos']]

export default function MaProgression({ uid, programme, programmes, faites, seances, records = [] }) {
  // ?onglet=mesures ou photos : depuis l'encart des rappels (3 décembre 2026)
  const [params] = useSearchParams()
  const [onglet, setOnglet] = useState(() => (ONGLETS.some(([id]) => id === params.get('onglet')) ? params.get('onglet') : 'charges'))
  return (
    <div className="ec-prog2">
      <div className="ec-prog2__onglets" role="tablist" aria-label="Ma progression">
        {ONGLETS.map(([id, nom]) => (
          <button key={id} type="button" role="tab" id={`onglet-${id}`} aria-selected={onglet === id} aria-controls={`panneau-${id}`}
            className="ec-prog2__onglet" onClick={() => setOnglet(id)}>{nom}</button>
        ))}
      </div>
      <div className="ec-prog2__panneau" role="tabpanel" id={`panneau-${onglet}`} aria-labelledby={`onglet-${onglet}`}>
        {onglet === 'charges' && <Charges programmes={programmes} seances={seances} />}
        {onglet === 'seances' && (
          <>
            <section className="ec-prog2__carte" aria-labelledby="titre-regularite">
              <h2 id="titre-regularite" className="ec-prog2__lab">Ma régularité</h2>
              <Regularite programme={programme} faites={faites} />
            </section>
            <section aria-labelledby="titre-historique" className="ec-prog2__bloc">
              <h2 id="titre-historique" className="ec-prog2__lab">Mes séances</h2>
              <Historique programmes={programmes} seances={seances} />
            </section>
          </>
        )}
        {onglet === 'allure' && <MesSorties uid={uid} seances={seances} programmes={programmes} />}
        {onglet === 'circuits' && <MesCircuits seances={seances} programmes={programmes} />}
        {onglet === 'mesures' && <section className="ec-prog2__carte" aria-label="Mon poids et mes mensurations"><MesMesures uid={uid} /></section>}
        {onglet === 'photos' && <section className="ec-prog2__carte" aria-label="Mes photos"><MesPhotos uid={uid} /></section>}
      </div>
    </div>
  )
}

// ---------- Ma régularité ----------
function Regularite({ programme, faites }) {
  if (!programme) return <p className="ec-vide">Votre programme arrive bientôt.</p>
  const comptes = regularite(programme, faites)
  return (
    <ul className="ec-regul">
      {(programme.semaines ?? []).map((sem, i) => {
        const { faites: nf } = comptes[i]
        const seancesSem = seancesComptees(sem)
        return (
          <li key={sem.id ?? i} className="ec-regul__ligne">
            <span className="ec-regul__semaine">Semaine {i + 1}</span>
            {/* seulement les séances faites, sans cases vides ni « sur 3 » : pas culpabilisant (Marie, 9 décembre 2026) */}
            <span className="ec-regul__cases" role="img" aria-label={`Semaine ${i + 1} : ${nf} séance${nf > 1 ? 's' : ''} faite${nf > 1 ? 's' : ''}`}>
              {seancesSem.filter((s) => faites.has(s.id)).map((s) => <span key={s.id} className="ec-case-regul cochee" />)}
            </span>
            <span className="ec-petit ec-regul__txt">{nf > 0 ? `${nf} séance${nf > 1 ? 's' : ''} faite${nf > 1 ? 's' : ''}` : '–'}</span>
          </li>
        )
      })}
    </ul>
  )
}

// ---------- Mes charges ----------
// Une carte par exercice (Marie, 1er décembre 2026) : le gain depuis le début, la courbe des dernières séances
// (charge écrite sur chaque point, date dessous), une coupe sous la date des séances où un record est battu,
// et le dernier record. Les records sont calculés sur tout l'historique.
const MOIS = ['janv.', 'févr.', 'mars', 'avr.', 'mai', 'juin', 'juil.', 'août', 'sept.', 'oct.', 'nov.', 'déc.']
const jourMois = (iso) => (iso ? `${Number(iso.slice(8)) === 1 ? '1er' : Number(iso.slice(8))} ${MOIS[Number(iso.slice(5, 7)) - 1]}` : '')

export function Coupe({ taille = 16 }) {
  return (
    <svg viewBox="0 0 24 24" width={taille} height={taille} fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0V4z" /><path d="M17 5h3v2a3 3 0 0 1-3 3M7 5H4v2a3 3 0 0 0 3 3" />
    </svg>
  )
}

function CourbeCharges({ points }) {
  const L = 340; const marge = 26
  const v = points.map((p) => p.charge)
  const min = Math.min(...v); const max = Math.max(...v)
  const x = (i) => (points.length === 1 ? L / 2 : marge + (i * (L - 2 * marge)) / (points.length - 1))
  const y = (c) => (max === min ? 52 : 80 - ((c - min) / (max - min)) * 52)
  const avecCoupes = points.some((p) => p.record)
  // les répétitions sous chaque point, « × 12 » (Thomas, 11 décembre 2026) ; la date dessous
  const reps = (p) => String(p.reps ?? '').trim()
  return (
    <svg className="ec-ch2__courbe" viewBox={`0 0 ${L} ${avecCoupes ? 164 : 130}`} role="img"
      aria-label={points.map((p) => `${jourMois(p.date)} : ${frNombre(p.charge)} kg${reps(p) ? ` × ${reps(p)}` : ''}${p.record ? ', record' : ''}`).join(' ; ')}>
      <polyline points={points.map((p, i) => `${x(i)},${y(p.charge)}`).join(' ')} fill="none" stroke="#ff4a1c" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
      {points.map((p, i) => (
        <g key={i}>
          <circle cx={x(i)} cy={y(p.charge)} r="5" fill="#ff4a1c" />
          <text x={x(i)} y={y(p.charge) - 12} textAnchor="middle" className="ec-ch2__val">{frNombre(p.charge)}</text>
          <text x={x(i)} y="106" textAnchor="middle" className="ec-ch2__reps">{reps(p) ? `× ${reps(p)}` : ''}</text>
          <text x={x(i)} y="124" textAnchor="middle" className="ec-ch2__date">{jourMois(p.date)}</text>
          {p.record && (
            <g transform={`translate(${x(i)} 148)`}>
              <circle r="12" fill="#f2c230" />
              <g transform="translate(-8 -8) scale(0.667)" fill="none" stroke="#161514" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
                <path d="M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0V4z" /><path d="M17 5h3v2a3 3 0 0 1-3 3M7 5H4v2a3 3 0 0 0 3 3" />
              </g>
            </g>
          )}
        </g>
      ))}
    </svg>
  )
}

function Charges({ programmes, seances }) {
  const { exoIdParElement, noms } = exercicesDe(programmes)
  const cartes = [...noms.entries()]
    .map(([exoId, nom]) => ({ exoId, nom, ...pointsAvecRecords(meilleuresCharges(seances, exoIdParElement, exoId)) }))
    .filter((c) => c.points.length > 0)
    .sort((a, b) => a.nom.localeCompare(b.nom, 'fr'))
  if (cartes.length === 0) return <p className="ec-vide">Vos charges apparaîtront ici dès votre première séance de force enregistrée.</p>
  return (
    <div className="ec-ch2">
      {cartes.map((c) => (
        <section key={c.exoId} className="ec-prog2__carte ec-ch2__carte" aria-label={c.nom}>
          <div className="ec-ch2__tete">
            <h2 className="ec-ch2__nom">{c.nom}</h2>
            {c.points.length > 1 && (
              <p className={`ec-ch2__gain${c.gain > 0 || c.gainReps > 0 ? ' est-plus' : ''}`}>
                {c.gain > 0 ? `${frNombre(c.gain, true)} kg depuis le début` : c.gain < 0 ? `${frNombre(c.gain)} kg depuis le début`
                  : c.gainReps > 0 ? `Même charge, +${c.gainReps} rep${c.gainReps > 1 ? 's' : ''} depuis le début` : 'Même charge : on consolide'}
              </p>
            )}
          </div>
          <CourbeCharges points={c.points} />
          {c.dernierRecord && (
            <p className="ec-ch2__record">
              <span className="ec-coupe"><Coupe /></span>
              <span>Dernier record : <b>{frNombre(c.dernierRecord.charge)} kg × {c.dernierRecord.reps}</b></span>
              <b className="ec-records__plus">{c.dernierRecord.en === 'reps' ? `+${c.dernierRecord.plus} rep${c.dernierRecord.plus > 1 ? 's' : ''}` : `${frNombre(c.dernierRecord.plus, true)} kg`}</b>
            </p>
          )}
        </section>
      ))}
    </div>
  )
}

// ---------- Mes séances ----------
function Historique({ programmes, seances }) {
  const { types } = useReglages()
  const lignes = seances
    .filter((s) => s.statut === 'terminée')
    .sort((a, b) => (b.date || '').localeCompare(a.date || '') || a.id.localeCompare(b.id))
    .map((s) => {
      const programme = programmes.find((x) => x.id === s.programme)
      let trouve = null
      ;(programme?.semaines ?? []).forEach((sem, i) => {
        const liste = seancesComptees(sem)
        const k = liste.findIndex((x) => x.id === s.seance)
        if (k !== -1) trouve = { seance: liste[k], semaine: i + 1, numero: k + 1 } // numéro dans la semaine, comme la maquette
      })
      return { s, programme, trouve }
    })
  return (
    <>
      {lignes.length === 0 && <p className="ec-vide">Vos séances apparaîtront ici dès que vous aurez enregistré la première.</p>}
      {lignes.length > 0 && <ul className="ec-histo">
        {lignes.map(({ s, programme, trouve }) => {
          const titre = trouve?.seance.titre || (trouve ? 'Séance' : 'Séance faite')
          const type = nomType(trouve?.seance.type, types)
          // séance d'un programme supprimé par Marie : on garde la date et le bilan, et on le dit
          const quand = [dateSeance(s.date), trouve ? `semaine ${trouve.semaine}` : 'programme retiré', trouve ? type : ''].filter(Boolean).join(' · ')
          const bilan = bilanSeance(trouve?.seance.type, s)
          const contenu = (
            <>
              {trouve
                ? <span className="ec-histo__numero">{String(trouve.numero).padStart(2, '0')}</span>
                : <span className="ec-histo__fait" aria-hidden="true"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5" /></svg></span>}
              <span className="ec-histo__corps">
                <span className="ec-histo__titre">{titre}</span>
                <span className="ec-histo__meta">{quand}</span>
                {bilan && <span className="ec-histo__bilan">{bilan}</span>}
                {s.commentaire && <span className="ec-histo__note">« {s.commentaire} »</span>}
              </span>
            </>
          )
          return (
            <li key={s.id}>
              {programme
                ? <Link className="ec-histo__carte" to={`/espace/seance/${s.programme}/${s.seance}`} aria-label={`${titre}, ${dateSeance(s.date)}, voir mes résultats`}>{contenu}</Link>
                : <div className="ec-histo__carte">{contenu}</div>}
            </li>
          )
        })}
      </ul>}
    </>
  )
}
