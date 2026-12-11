// « Ma progression », charges (Marie, 1er décembre 2026) : courbe par exercice avec les records battus (coupe sous la date),
// et tonnage de la séance sur l'écran « Séance enregistrée ». Calculs purs.
import { tonnage } from './calculs.js'

const nombre = (v) => parseFloat(String(v ?? '').replace(',', '.'))
const arrondi = (n) => Math.round(n * 10) / 10
export const NB_POINTS = 6 // séances montrées sur la courbe (lisible sur téléphone)

// points : [{ date, charge, reps }] par date croissante (meilleure série de chaque séance : la plus lourde, puis la plus
// longue à charge égale). Un record, c'est plus de kilos que jamais, ou plus de répétitions que jamais à cette charge ou
// plus lourd (Thomas, 11 décembre 2026 : « 12 reps à 16 kg au lieu de 10, c'est aussi une progression »).
// → { points: [{ date, charge, reps, record }] (les 6 derniers), gain (kilos, dernier − premier), gainReps (répétitions
//   en plus quand la charge n'a pas bougé), dernierRecord: { date, charge, reps, plus, en: 'kg' | 'reps' } | null }
const repsDe = (v) => { const n = parseInt(String(v ?? ''), 10); return Number.isNaN(n) ? null : n }
export function pointsAvecRecords(points) {
  let max = -Infinity
  const repsMax = [] // [{ charge, reps }] : le plus de répétitions fait à chaque charge
  const meilleuresReps = (c) => Math.max(-1, ...repsMax.filter((x) => x.charge >= c).map((x) => x.reps))
  let dernierRecord = null
  const tous = (points ?? []).map((p, i) => {
    const charge = nombre(p.charge)
    const reps = repsDe(p.reps)
    let record = false
    if (i > 0 && charge > max) {
      record = true
      dernierRecord = { date: p.date, charge, reps: p.reps, plus: arrondi(charge - max), en: 'kg' }
    } else if (i > 0 && reps !== null) {
      const avant = meilleuresReps(charge)
      if (avant >= 0 && reps > avant) {
        record = true
        dernierRecord = { date: p.date, charge, reps: p.reps, plus: reps - avant, en: 'reps' }
      }
    }
    if (charge > max) max = charge
    if (reps !== null) repsMax.push({ charge, reps })
    return { date: p.date, charge, reps: p.reps, record }
  })
  const premier = tous[0]
  const dernier = tous[tous.length - 1]
  const gain = tous.length ? arrondi(dernier.charge - premier.charge) : 0
  const r1 = repsDe(premier?.reps)
  const r2 = repsDe(dernier?.reps)
  const gainReps = tous.length > 1 && gain === 0 && r1 !== null && r2 !== null ? r2 - r1 : 0
  return { points: tous.slice(-NB_POINTS), gain, gainReps, dernierRecord }
}

// Titre de la séance d'une séance faite, d'après les programmes
function titreDe(sf, programmes) {
  const p = (programmes ?? []).find((x) => x.id === sf?.programme)
  for (const w of p?.semaines ?? []) for (const s of w.seances ?? []) if (s.id === sf.seance) return String(s.titre ?? '').trim()
  return ''
}

// Tonnage de la séance qui vient d'être faite, et écart avec la dernière séance terminée du même titre (une séance dupliquée
// d'une semaine ou d'un bloc à l'autre garde son titre). → { total, ecart: number | null, titre }
export function tonnageFinSeance(fait, programmes, seances) {
  const total = tonnage(fait)
  const titre = titreDe(fait, programmes)
  if (!total || !titre) return { total, ecart: null, titre }
  const cle = titre.toLowerCase()
  const avant = (seances ?? []).filter((s) => s.statut === 'terminée' && s.id !== fait.id && (s.date ?? '') <= (fait.date ?? '') && titreDe(s, programmes).toLowerCase() === cle)
    .reduce((m, s) => (!m || (s.date ?? '') > (m.date ?? '') ? s : m), null)
  const precedent = avant ? tonnage(avant) : 0
  return { total, ecart: precedent > 0 ? arrondi(total - precedent) : null, titre }
}
