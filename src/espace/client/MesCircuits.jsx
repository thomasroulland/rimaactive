import { useMemo } from 'react'
import { circuitsDuClient } from '../donnees/circuits.js'
import { mmss } from '../donnees/tours.js'
import { texteTop } from '../donnees/seances.js'
import { Coupe } from './MaProgression.jsx'

// Onglet « Circuits » de Ma progression (Marie, 11 décembre 2026) : un circuit n'est comparé qu'avec lui-même
// (même nom de bloc donné par Marie, ou même séance avec les mêmes exercices). `lecture` : côté coach.
const MOIS = ['janv.', 'févr.', 'mars', 'avr.', 'mai', 'juin', 'juil.', 'août', 'sept.', 'oct.', 'nov.', 'déc.']
const jourMois = (iso) => (iso ? `${Number(iso.slice(8)) === 1 ? '1er' : Number(iso.slice(8))} ${MOIS[Number(iso.slice(5, 7)) - 1]}` : '')
const fr = (n) => String(n).replace('.', ',')

function resultat(x) {
  const morceaux = []
  if (x.tours !== null) morceaux.push(`${fr(x.tours)} tour${x.tours > 1 ? 's' : ''}`)
  if (x.temps !== null) morceaux.push(mmss(x.temps))
  if (x.top) morceaux.push(texteTop(x.top))
  if (x.charges.length) morceaux.push(x.charges.map((c) => `${c.nom} ${fr(c.kg)} kg`).join(' · '))
  return morceaux.join(' · ') || 'Fait'
}

export default function MesCircuits({ seances, programmes, lecture = false }) {
  const circuits = useMemo(() => circuitsDuClient(seances, programmes), [seances, programmes])
  if (!circuits.length) {
    return <p className="ec-vide">{lecture ? 'Aucun circuit fait pour l’instant.' : 'Vos circuits apparaîtront ici dès le premier fait. Quand Marie vous redonne le même, vous verrez si vous progressez.'}</p>
  }
  return (
    <div className="ec-ci">
      {!lecture && <p className="ec-petit">Chaque circuit est comparé seulement avec lui-même, quand Marie vous le redonne.</p>}
      {circuits.map((c) => (
        <section key={c.cle} className="ec-prog2__carte ec-ci__carte" aria-label={c.nom}>
          <div className="ec-ch2__tete">
            <h2 className="ec-ch2__nom">{c.nom}</h2>
            <p className="ec-ch2__gain">{c.format} · fait {c.passages.length} fois</p>
          </div>
          {c.progres.length > 0 && (
            <ul className="ec-ci__progres" aria-label="Depuis la dernière fois">
              {c.progres.map((p) => <li key={p.texte} className={p.mieux ? 'est-mieux' : ''}>{p.texte}</li>)}
            </ul>
          )}
          {c.passages.length === 1 && <p className="ec-petit ec-ci__seul">{lecture ? 'Fait une fois : rien à comparer encore.' : 'Fait une fois : la prochaine fois, vous verrez la différence.'}</p>}
          <ol className="ec-ci__passages">
            {[...c.passages].reverse().map((x, i) => (
              <li key={`${x.date}-${i}`}>
                <span className="ec-ci__date">{jourMois(x.date)}</span>
                <span className="ec-ci__res">{resultat(x)}{x.rpe !== null ? <span className="ec-ci__rpe"> · RPE {fr(x.rpe)}</span> : null}</span>
                {x.record && <span className="ec-coupe ec-ci__coupe" title="Meilleur résultat"><Coupe taille={14} /></span>}
              </li>
            ))}
          </ol>
        </section>
      ))}
    </div>
  )
}
