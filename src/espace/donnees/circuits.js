// « Mes circuits » dans Ma progression (Marie, 11 décembre 2026) : un circuit change d'une semaine à l'autre, on ne compare
// que le même. Le même circuit = le même nom de bloc donné par Marie (« Circuit 1 », « Finisher »…) ; sans nom, la même
// séance (titre) avec les mêmes exercices. Résultat comparé : tours complets (AMRAP), temps total (Tours), charges, RPE.
import { nomBloc } from './programme.js'
import { resumeFormat, toursEmom } from './seances.js'
import { groupesTours, nbTours, tempsGroupe } from './tours.js'

export const FORMATS_CIRCUIT = ['amrap', 'emom', 'tabata', 'hiit', 'fractionne', 'tours']

const nombre = (v) => { const n = parseFloat(String(v ?? '').trim().replace(',', '.')); return Number.isFinite(n) ? n : null }
const normal = (t) => String(t ?? '').trim().toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/\s+/g, ' ')

// La clé qui dit « c'est le même circuit »
export function cleCircuit(seance, bloc) {
  const nom = String(bloc?.nom ?? '').trim()
  if (nom) return `nom:${normal(nom)}`
  return `seance:${normal(seance?.titre)}|${(bloc?.elements ?? []).map((e) => normal(e.nom)).join('+')}`
}

// Temps total d'un bloc « Tours » (secondes), seulement si chaque groupe chronométré a son temps à chaque tour
// (les exercices enchaînés n'ont qu'un temps par tour, Marie, 26 décembre 2026)
function tempsTours(bloc, r) {
  const groupes = groupesTours(bloc).filter((g) => g.mode === 'chrono')
  if (!groupes.length) return null
  let total = 0
  for (let t = 1; t <= nbTours(bloc); t++) {
    for (const g of groupes) {
      const v = Number(tempsGroupe(bloc, r, t, g.exos))
      if (!(v > 0)) return null
      total += v
    }
  }
  return total
}

// La plus lourde charge notée pour chaque exercice du bloc : [{ nom, kg }]
function chargesDu(bloc, sf) {
  return (bloc.elements ?? []).map((el) => {
    const kg = (sf.series?.[el.id] ?? []).map((l) => nombre(l?.charge)).filter((x) => x > 0)
    return kg.length ? { id: el.id, nom: el.nom, kg: Math.max(...kg) } : null
  }).filter(Boolean)
}

// Séances faites → [{ cle, nom, format, passages: [{ date, tours, temps, charges, rpe, record }], dernier, progres }]
// rangés du plus récent au plus ancien passage
export function circuitsDuClient(seances, programmes) {
  const groupes = new Map()
  for (const sf of seances ?? []) {
    if (sf.statut !== 'terminée') continue
    const p = (programmes ?? []).find((x) => x.id === sf.programme)
    let seance = null
    for (const w of p?.semaines ?? []) for (const s of w.seances ?? []) if (s.id === sf.seance) seance = s
    if (!seance) continue
    for (const bloc of seance.blocs ?? []) {
      if (!FORMATS_CIRCUIT.includes(bloc.format) || !(bloc.elements ?? []).length) continue
      const r = sf.blocs?.[bloc.id] ?? {}
      const emomTop = bloc.format === 'emom' && toursEmom(bloc) !== null
      const passage = {
        date: sf.date ?? '',
        tours: bloc.format === 'amrap' ? nombre(r.resultat) : null,
        temps: bloc.format === 'tours' ? tempsTours(bloc, r) : null,
        // EMOM « Toutes les » : 'tous' ou le tour pas fini avant le top ; `score` pour comparer (tous finis = tours + 1)
        top: emomTop ? String(r.resultat ?? '').trim() || null : null,
        score: emomTop && String(r.resultat ?? '').trim() ? (String(r.resultat).trim() === 'tous' ? toursEmom(bloc) + 1 : nombre(r.resultat)) : null,
        charges: chargesDu(bloc, sf),
        rpe: nombre(r.rpe),
        seance: String(seance.titre ?? '').trim(),
      }
      const cle = cleCircuit(seance, bloc)
      if (!groupes.has(cle)) groupes.set(cle, { cle, nom: String(bloc.nom ?? '').trim() || (passage.seance ? `${passage.seance} · ${nomBloc(bloc)}` : nomBloc(bloc)), format: resumeFormat(bloc), passages: [] })
      groupes.get(cle).passages.push(passage)
    }
  }
  const out = [...groupes.values()].map((g) => {
    const ps = g.passages.sort((a, b) => (a.date < b.date ? -1 : a.date > b.date ? 1 : 0))
    // un record quand un passage fait mieux que tous ceux d'avant : plus de tours, ou moins de temps
    let bestTours = -Infinity; let bestTemps = Infinity; let bestScore = -Infinity
    ps.forEach((x, i) => {
      x.record = i > 0 && ((x.tours !== null && x.tours > bestTours) || (x.temps !== null && x.temps < bestTemps) || (x.score != null && x.score > bestScore))
      if (x.score != null) bestScore = Math.max(bestScore, x.score)
      if (x.tours !== null) bestTours = Math.max(bestTours, x.tours)
      if (x.temps !== null) bestTemps = Math.min(bestTemps, x.temps)
    })
    return { ...g, passages: ps, dernier: ps[ps.length - 1], progres: progres(ps[ps.length - 2], ps[ps.length - 1]) }
  })
  return out.sort((a, b) => (a.dernier.date < b.dernier.date ? 1 : a.dernier.date > b.dernier.date ? -1 : 0))
}

// Ce qui a changé depuis le passage d'avant : [« +1 tour », « 0:25 plus vite », « +2 kg au squat »]
export function progres(avant, apres) {
  if (!avant || !apres) return []
  const out = []
  if (avant.tours !== null && apres.tours !== null && apres.tours !== avant.tours) {
    const d = apres.tours - avant.tours
    out.push({ texte: `${d > 0 ? '+' : '−'}${String(Math.abs(d)).replace('.', ',')} tour${Math.abs(d) > 1 ? 's' : ''}`, mieux: d > 0 })
  }
  if (avant.temps !== null && apres.temps !== null && apres.temps !== avant.temps) {
    const d = avant.temps - apres.temps
    const m = Math.floor(Math.abs(d) / 60); const s = String(Math.abs(d) % 60).padStart(2, '0')
    out.push({ texte: `${m}:${s} ${d > 0 ? 'plus vite' : 'plus lent'}`, mieux: d > 0 })
  }
  if (avant.score != null && apres.score != null && apres.score !== avant.score) {
    if (apres.top === 'tous') out.push({ texte: 'Tous finis cette fois', mieux: true })
    else {
      const d = apres.score - avant.score; const n = Math.abs(d)
      out.push({ texte: d > 0 ? `${n} tour${n > 1 ? 's' : ''} de plus avant de lâcher` : `Lâché ${n} tour${n > 1 ? 's' : ''} plus tôt`, mieux: d > 0 })
    }
  }
  for (const c of apres.charges) {
    const a = avant.charges.find((x) => x.nom === c.nom)
    if (a && c.kg !== a.kg) {
      const d = c.kg - a.kg
      out.push({ texte: `${d > 0 ? '+' : '−'}${String(Math.abs(d)).replace('.', ',')} kg · ${c.nom}`, mieux: d > 0 })
    }
  }
  return out
}
