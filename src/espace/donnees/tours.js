// Format « Tours » (Marie, 1er décembre 2026, WOD de Julie : 3 × (500 m course + 6' SkiErg), 3' de repos entre les tours).
// Chaque exercice d'un tour est soit chronométré (distance ou répétitions : le chrono monte, « Fini » note le temps),
// soit en compte à rebours (durée : à la fin, le coaché note ses mètres ou ses répétitions). Calculs purs.
import { normaliserTemps, secondesRepos } from './seances.js'

export const MAX_TOURS = 20
export const nbTours = (bloc) => Math.min(MAX_TOURS, Math.max(1, parseInt(bloc?.tours, 10) || 1))
// Compte à rebours si l'exercice est en durée ou si ce qui est prévu est un temps (« 6 min » au SkiErg réglé en Distance) ;
// sinon chronométré (« 500 m », « 20 reps » : le chrono monte) (Marie, 4 décembre 2026)
const prevuEnTemps = (v) => /\d\s*(min|mn|'|"|s\b|sec)|\d:\d/i.test(normaliserTemps(v))
export const modeExo = (el) => (el?.mesure === 'duree' || prevuEnTemps(el?.reps) ? 'compte' : 'chrono')
// Ce que le coaché note en plus de son temps sur un exercice chronométré : ses mètres ou ses répétitions (clé « …_n »)
export const cleNombre = (tour, elId) => `${cleTour(tour, elId)}_n`
export const cleTour = (tour, elId) => `t${tour}_${elId}`

// « 6 min », « 6' », « 6:00 », « 360 s » → secondes ; un nombre seul : des secondes (comme « 45 s » dans l'éditeur)
export function secondesDuree(v) {
  const t = String(v ?? '').trim()
  if (/^\d+$/.test(t)) return Number(t)
  return secondesRepos(t)
}

export function mmss(s) {
  const n = Math.max(0, Math.round(Number(s) || 0))
  const h = Math.floor(n / 3600); const m = Math.floor((n % 3600) / 60); const sec = String(n % 60).padStart(2, '0')
  return h ? `${h}:${String(m).padStart(2, '0')}:${sec}` : `${m}:${sec}`
}

// Exercices enchaînés (Marie, 26 décembre 2026) : les exercices chronométrés qui se suivent forment un seul groupe, avec un
// seul chrono par tour (« Fini » quand tout le groupe est fait) ; un exercice en durée reste seul, avec son compte à rebours.
// [{ exos: [indices], mode }]
export function groupesTours(bloc) {
  const groupes = []
  ;(bloc?.elements ?? []).forEach((el, i) => {
    const mode = modeExo(el)
    const dernier = groupes[groupes.length - 1]
    if (mode === 'chrono' && dernier?.mode === 'chrono') dernier.exos.push(i)
    else groupes.push({ exos: [i], mode })
  })
  return groupes
}

// [{ type: 'exo', tour, exo (le premier du groupe), exos? (si plusieurs), mode, secondes? }, { type: 'repos', tour (celui qui suit), secondes }] ;
// pas de repos après le dernier tour
export function etapesTours(bloc) {
  const els = bloc?.elements ?? []
  if (!els.length) return []
  const n = nbTours(bloc)
  const repos = secondesRepos(bloc?.reposTour) ?? 0
  const groupes = groupesTours(bloc)
  const etapes = []
  for (let t = 1; t <= n; t++) {
    groupes.forEach(({ exos, mode }) => {
      etapes.push({ type: 'exo', tour: t, exo: exos[0], ...(exos.length > 1 ? { exos: [...exos] } : {}), mode, ...(mode === 'compte' ? { secondes: secondesDuree(els[exos[0]].reps) ?? 0 } : {}) })
    })
    if (t < n && repos > 0) etapes.push({ type: 'repos', tour: t + 1, secondes: repos })
  }
  return etapes
}

const rempli = (v) => String(v ?? '').trim() !== ''

// Première étape d'exercice encore sans résultat (reprise après une sortie de l'application) ; -1 si tout est noté
export function etapeAReprendre(bloc, resultat) {
  const els = bloc?.elements ?? []
  return etapesTours(bloc).findIndex((e) => e.type === 'exo' && !rempli(resultat?.[cleTour(e.tour, els[e.exo]?.id)]))
}

// Ce qui a été fait, tour par tour : [{ tour, valeurs: [texte | ''] }] (un texte par groupe d'exercices, dans l'ordre du bloc).
// Le temps d'un groupe est gardé sur son premier exercice ; des résultats plus anciens, notés exercice par exercice, sont additionnés.
export function tempsGroupe(bloc, resultat, tour, exos) {
  const els = bloc?.elements ?? []
  const v = exos.map((i) => String(resultat?.[cleTour(tour, els[i]?.id)] ?? '').trim())
  if (!v[0]) return ''
  if (exos.length === 1 || v.slice(1).every((x) => !x)) return v[0]
  return String(v.reduce((t, x) => t + (Number(x) || 0), 0))
}
export function tableauTours(bloc, resultat) {
  const els = bloc?.elements ?? []
  const groupes = groupesTours(bloc)
  return Array.from({ length: nbTours(bloc) }, (_, i) => ({
    tour: i + 1,
    valeurs: groupes.map(({ exos, mode }) => {
      const el = els[exos[0]]
      const v = tempsGroupe(bloc, resultat, i + 1, exos)
      if (!v) return ''
      if (mode !== 'chrono') return v.replace(/\B(?=(\d{3})+(?!\d))/g, ' ')
      if (exos.length > 1) return mmss(v)
      // mètres ou répétitions notés à la main : affichés seulement s'ils diffèrent de ce qui était prévu
      const n = String(resultat?.[cleNombre(i + 1, el.id)] ?? '').trim()
      const prevu = String(el.reps ?? '').replace(/[^\d]/g, '')
      return n && n.replace(/[^\d]/g, '') !== prevu ? `${mmss(v)} · ${n}${el.mesure === 'distance' ? ' m' : ' reps'}` : mmss(v)
    }),
  }))
}

// Nombre de tours entièrement notés
export const toursFaits = (bloc, resultat) => tableauTours(bloc, resultat).filter((l) => l.valeurs.every(Boolean)).length

// Temps tapé à la main (« Sans chrono », Marie, 4 décembre 2026) : « 1:45 », « 1'45 », « 1 min 45 », « 1h02:30 »
// ou un nombre seul, en minutes (« 2 », « 2,5 »). Rend des secondes, ou null si on ne comprend pas.
export function lireTemps(texte) {
  const t = normaliserTemps(texte).trim().replace(',', '.')
  if (!t) return null
  if (/^\d+(\.\d+)?$/.test(t)) return Math.round(parseFloat(t) * 60) || null
  const parts = t.match(/\d+/g)
  if (!parts || parts.length > 3 || !/^\d+\s*(h|:|'|min|m)\s*\d/.test(t)) return null
  const n = parts.map(Number)
  if (n.slice(1).some((x) => x > 59)) return null
  const s = n.reduce((acc, x) => acc * 60 + x, 0)
  return s > 0 ? s : null
}

// Les questions pour noter un exercice, selon « Se mesure en » (Marie, 4 décembre 2026) :
// distance → « Combien de mètres ? », durée → « Combien de temps ? », répétitions → « Combien de répétitions ? ».
// Un exercice chronométré noté sans chrono demande aussi son temps (500 m : on veut savoir en combien de temps).
export function questionTours(el) {
  if (el?.mesure === 'distance') return 'Combien de mètres ?'
  if (el?.mesure === 'duree') return 'Combien de temps ?'
  return 'Combien de répétitions ?'
}
