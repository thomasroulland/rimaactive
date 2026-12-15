// Le mot de Marie pour la semaine et le RPE visé (Marie, 23 novembre 2026 : ils ne se voyaient nulle part côté coaché).
// Affiché dans « Ma semaine » (tableau de bord), dans Mon programme et au début de la séance.
export default function MotSemaine({ semaine, classe = '' }) {
  const mot = (semaine?.mot ?? '').trim()
  const rpe = String(semaine?.rpe ?? '').trim()
  if (!mot && !rpe) return null
  return (
    <div className={`ec-motsem ${classe}`.trim()}>
      {mot && <p className="ec-motsem__mot"><span className="ec-motsem__qui">Le mot de Marie</span>{mot}</p>}
      {rpe && <p className="ec-motsem__rpe">Effort visé cette semaine <b>RPE {rpe.replace('.', ',')}</b></p>}
    </div>
  )
}

// L'effort visé d'une séance (le sien, sinon celui de la semaine), sur sa ligne dans « Ma semaine » et Mon programme
// (Marie, 15 décembre 2026 : ici plutôt que dans la séance elle-même)
export function RpeSeance({ seance, semaine }) {
  const rpe = String(seance?.rpe ?? '').trim() || String(semaine?.rpe ?? '').trim()
  if (!rpe || seance?.type === 'echauffement') return null
  return <span className="ec-ligne__rpe" aria-label={`Effort visé : RPE ${rpe.replace('.', ',')}`}>RPE {rpe.replace('.', ',')}</span>
}
