// Charges max (1RM) automatiques (Marie, 1er décembre 2026) : estimées d'après les séances faites, arrondies à 2,5 kg
// (les disques vont de 2,5 en 2,5), corrigeables par Marie. Servent à programmer en % du 1RM. Calculs purs.
import { exercicesDe } from './seances.js'

// part du 1RM soulevée pour n répétitions (tableau classique)
const PART = { 1: 1, 2: 0.95, 3: 0.93, 4: 0.9, 5: 0.87 }
const nombre = (v) => { const n = parseFloat(String(v ?? '').replace(',', '.')); return Number.isFinite(n) ? n : null }
const simple = (t) => String(t ?? '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').trim()

export const arrondi25 = (n) => Math.round(n / 2.5) * 2.5

// 1RM estimé d'une série (1 à 5 répétitions), arrondi à 2,5 kg ; null sinon
export function estime1RM(charge, reps) {
  const c = nombre(charge); const r = nombre(reps)
  if (!(c > 0) || !Number.isInteger(r) || !PART[r]) return null
  return arrondi25(c / PART[r])
}

// « 75 % » ou « 72,5% » → 75 ; null si ce n'est pas un pourcentage
export function lirePct(texte) {
  const m = /^\s*(\d+(?:[.,]\d+)?)\s*%\s*$/.exec(String(texte ?? ''))
  return m ? nombre(m[1]) : null
}
export const chargeDepuisPct = (rm1, pct) => arrondi25((rm1 * pct) / 100)

// Map(exoId → { nom, valeur, source: 'auto' | 'manuel', date })
// manuel : corrections de Marie { [exoId]: { valeur, date } } ; ancien : 1RM d'avant, rangés par nom ({ 'Squat': 90 })
export function chargesMax({ seances, programmes, manuel = {}, ancien = {} }) {
  const { exoIdParElement, noms } = exercicesDe(programmes ?? [])
  const corrections = new Map(Object.entries(manuel ?? {}).filter(([, v]) => nombre(v?.valeur) > 0).map(([k, v]) => [k, { valeur: nombre(v.valeur), date: v.date ?? '' }]))
  for (const [nomAncien, v] of Object.entries(ancien ?? {})) {
    if (!(nombre(v) > 0)) continue
    for (const [exoId, nom] of noms) {
      const n = simple(nom)
      if (!corrections.has(exoId) && (n === simple(nomAncien) || n.startsWith(`${simple(nomAncien)} `))) corrections.set(exoId, { valeur: nombre(v), date: '' })
    }
  }
  // meilleure estimation par exercice, en ne comptant que les séances après la correction de Marie
  const auto = new Map()
  for (const sf of seances ?? []) {
    if (sf.statut !== 'terminée') continue
    for (const [elementId, lignes] of Object.entries(sf.series ?? {})) {
      const exoId = exoIdParElement.get(elementId)
      if (!exoId) continue
      if ((sf.date ?? '') <= (corrections.get(exoId)?.date ?? '') && corrections.has(exoId)) continue
      for (const l of lignes ?? []) {
        if (!l || l.fait === false) continue
        const v = estime1RM(l.charge, l.reps)
        if (v !== null && (!auto.has(exoId) || v > auto.get(exoId).valeur)) auto.set(exoId, { valeur: v, date: sf.date ?? '' })
      }
    }
  }
  const resultat = new Map()
  for (const exoId of new Set([...corrections.keys(), ...auto.keys()])) {
    const c = corrections.get(exoId); const a = auto.get(exoId)
    const nom = noms.get(exoId) ?? 'Exercice'
    resultat.set(exoId, a && (!c || a.valeur > c.valeur) ? { nom, ...a, source: 'auto' } : { nom, ...c, source: 'manuel' })
  }
  return resultat
}
