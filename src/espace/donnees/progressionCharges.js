// « Ma progression », charges (Marie, 1er décembre 2026) : courbe par exercice avec les records battus (coupe sous la date),
// et tonnage de la séance sur l'écran « Séance enregistrée ». Calculs purs.
import { tonnage } from './calculs.js'

const nombre = (v) => parseFloat(String(v ?? '').replace(',', '.'))
const arrondi = (n) => Math.round(n * 10) / 10
export const NB_POINTS = 6 // séances montrées sur la courbe (lisible sur téléphone)

// points : [{ date, charge, reps }] par date croissante (meilleure charge de chaque séance).
// → { points: [{ date, charge, reps, record }] (les 6 derniers), gain (dernier − premier), dernierRecord: { date, charge, reps, plus } | null }
export function pointsAvecRecords(points) {
  let max = -Infinity
  let dernierRecord = null
  const tous = (points ?? []).map((p, i) => {
    const charge = nombre(p.charge)
    const record = i > 0 && charge > max
    if (record) dernierRecord = { date: p.date, charge, reps: p.reps, plus: arrondi(charge - max) }
    if (charge > max) max = charge
    return { date: p.date, charge, reps: p.reps, record }
  })
  const gain = tous.length ? arrondi(tous[tous.length - 1].charge - tous[0].charge) : 0
  return { points: tous.slice(-NB_POINTS), gain, dernierRecord }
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
