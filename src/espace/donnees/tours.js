// Format « Tours » (Marie, 1er décembre 2026, WOD de Julie : 3 × (500 m course + 6' SkiErg), 3' de repos entre les tours).
// Chaque exercice d'un tour est soit chronométré (distance ou répétitions : le chrono monte, « Fini » note le temps),
// soit en compte à rebours (durée : à la fin, le coaché note ses mètres ou ses répétitions). Calculs purs.
import { secondesRepos } from './seances.js'

export const MAX_TOURS = 20
export const nbTours = (bloc) => Math.min(MAX_TOURS, Math.max(1, parseInt(bloc?.tours, 10) || 1))
export const modeExo = (el) => (el?.mesure === 'duree' ? 'compte' : 'chrono')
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

// [{ type: 'exo', tour, exo, mode, secondes? }, { type: 'repos', tour (celui qui suit), secondes }] ; pas de repos après le dernier tour
export function etapesTours(bloc) {
  const els = bloc?.elements ?? []
  if (!els.length) return []
  const n = nbTours(bloc)
  const repos = secondesRepos(bloc?.reposTour) ?? 0
  const etapes = []
  for (let t = 1; t <= n; t++) {
    els.forEach((el, i) => {
      const mode = modeExo(el)
      etapes.push({ type: 'exo', tour: t, exo: i, mode, ...(mode === 'compte' ? { secondes: secondesDuree(el.reps) ?? 0 } : {}) })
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

// Ce qui a été fait, tour par tour : [{ tour, valeurs: [texte | ''] }] (un texte par exercice, dans l'ordre du bloc)
export function tableauTours(bloc, resultat) {
  const els = bloc?.elements ?? []
  return Array.from({ length: nbTours(bloc) }, (_, i) => ({
    tour: i + 1,
    valeurs: els.map((el) => {
      const v = String(resultat?.[cleTour(i + 1, el.id)] ?? '').trim()
      if (!v) return ''
      return modeExo(el) === 'chrono' ? mmss(v) : v.replace(/\B(?=(\d{3})+(?!\d))/g, ' ')
    }),
  }))
}

// Nombre de tours entièrement notés
export const toursFaits = (bloc, resultat) => tableauTours(bloc, resultat).filter((l) => l.valeurs.every(Boolean)).length

// Temps tapé à la main (« Sans chrono », Marie, 4 décembre 2026) : « 1:45 », « 1'45 », « 1 min 45 », « 1h02:30 »
// ou un nombre seul, en minutes (« 2 », « 2,5 »). Rend des secondes, ou null si on ne comprend pas.
export function lireTemps(texte) {
  const t = String(texte ?? '').trim().replace(',', '.')
  if (!t) return null
  if (/^\d+(\.\d+)?$/.test(t)) return Math.round(parseFloat(t) * 60) || null
  const parts = t.match(/\d+/g)
  if (!parts || parts.length > 3 || !/^\d+\s*(h|:|'|min|m)\s*\d/.test(t)) return null
  const n = parts.map(Number)
  if (n.slice(1).some((x) => x > 59)) return null
  const s = n.reduce((acc, x) => acc * 60 + x, 0)
  return s > 0 ? s : null
}

// La question posée pour noter un exercice (Marie, 4 décembre 2026) :
// chronométré → « Combien de temps ? » ; en durée, sur une machine ou en course → « Combien de mètres ? », sinon « Combien de répétitions ? »
const EN_METRES = /course|courir|run|rameur|ski|v[ée]lo|bike|ergom|row|nage|natation|tapis|marche|assault|airbike|echo/i
export function questionTours(el) {
  if (modeExo(el) === 'chrono') return 'Combien de temps ?'
  return EN_METRES.test(`${el?.nom ?? ''} ${el?.materiel ?? ''}`) ? 'Combien de mètres ?' : 'Combien de répétitions ?'
}
