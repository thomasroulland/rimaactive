// Onglet « Allure » de Ma progression (Thomas, 11 décembre 2026) : course, rameur, SkiErg, vélo, vélo elliptique : ce qui se mesure
// en distance sur le temps. Le coaché note librement ses sorties (continues ou en fractionné : LIIT, Seuil, HIIT, SIT) ;
// les séances de course programmées par Marie et faites s'y ajoutent toutes seules. Calculs purs.
import { lireTemps } from './tours.js'

export const ACTIVITES = [
  { id: 'course', nom: 'Course', mot: 'course' },
  { id: 'rameur', nom: 'Rameur', mot: 'rameur' },
  { id: 'skierg', nom: 'SkiErg', mot: 'SkiErg' },
  { id: 'velo', nom: 'Vélo', mot: 'vélo' },
  { id: 'elliptique', nom: 'Vélo elliptique', mot: 'vélo elliptique' },
]
// les zones de Marie (types de séance) ; LISS et Tempo se font en continu, les autres en fractionné
export const ZONES = [
  { id: 'liit', nom: 'LIIT', aide: 'Zone 1-2, fractionné très doux', forme: 'fractionne' },
  { id: 'liss', nom: 'LISS', aide: 'Zone 2, on peut parler', forme: 'continu' },
  { id: 'tempo', nom: 'Tempo', aide: 'Zone 3, rythme soutenu', forme: 'continu' },
  { id: 'seuil', nom: 'Seuil', aide: 'Zone 4, parler devient dur', forme: 'fractionne' },
  { id: 'hiit', nom: 'HIIT', aide: 'Zone 5, fractionné intense', forme: 'fractionne' },
  { id: 'sit', nom: 'SIT', aide: 'Sprint, effort maximal', forme: 'fractionne' },
]
export const nomActivite = (id) => ACTIVITES.find((a) => a.id === id)?.nom ?? 'Sortie'
export const nomZone = (id) => ZONES.find((z) => z.id === id)?.nom ?? ''
// rameur et SkiErg : l'allure se lit pour 500 m, et la distance se tape en mètres
export const en500 = (activite) => activite === 'rameur' || activite === 'skierg'
// vélo et vélo elliptique : la vitesse en km/h ; course : l'allure au km
export const enVitesse = (activite) => activite === 'velo' || activite === 'elliptique'

// Trame proposée pour chaque type de séance (Marie, 11 décembre 2026) : un exemple à remplir, que la personne ajuste.
// Fractionné : soit la distance de chaque effort est donnée (on note son temps), soit son temps (on note la distance faite).
export function trameDe(zone, activite) {
  const ergo = activite === 'rameur' || activite === 'skierg'
  const roue = enVitesse(activite)
  switch (zone) {
    case 'liit': return { forme: 'fractionne', reps: 6, effortDuree: 180, recup: 60, texte: '6 × 3 min très doux, récup 1 min' }
    case 'liss': return { forme: 'continu', texte: '30 à 45 min en continu, en pouvant parler' }
    case 'tempo': return { forme: 'continu', texte: '20 à 30 min à rythme soutenu, après 10 min faciles' }
    case 'seuil': return { forme: 'fractionne', reps: 4, effortDuree: 360, recup: 120, texte: '4 × 6 min à l’allure seuil, récup 2 min' }
    case 'hiit':
      if (roue) return { forme: 'fractionne', reps: 8, effortDuree: 60, recup: 60, texte: '8 × 1 min intense, récup 1 min' }
      return ergo
        ? { forme: 'fractionne', reps: 8, effortDistance: 250, recup: 60, texte: '8 × 250 m intense, récup 1 min' }
        : { forme: 'fractionne', reps: 8, effortDistance: 400, recup: 60, texte: '8 × 400 m intense, récup 1 min' }
    case 'sit': return { forme: 'fractionne', reps: 6, effortDuree: 30, recup: 180, texte: '6 × 30 s à fond, récup 3 min' }
    default: return null
  }
}

const nombre = (v) => { const n = parseFloat(String(v ?? '').trim().replace(',', '.')); return Number.isFinite(n) ? n : NaN }
const fr = (n, dec = 1) => String(Math.round(n * 10 ** dec) / 10 ** dec).replace('.', ',')

// 95 → « 1:35 » ; 3725 → « 1:02:05 »
export function texteTemps(s) {
  if (!(s > 0)) return ''
  const t = Math.round(s)
  const h = Math.floor(t / 3600); const m = Math.floor((t % 3600) / 60); const r = t % 60
  const p = (x) => String(x).padStart(2, '0')
  return h ? `${h}:${p(m)}:${p(r)}` : `${m}:${p(r)}`
}
// 8200 m → « 8,2 km » ; 400 m → « 400 m »
export function texteDistance(m) {
  if (!(m > 0)) return ''
  return m >= 1000 ? `${fr(m / 1000, 2)} km` : `${Math.round(m)} m`
}

// L'allure, en secondes par km (ou par 500 m pour le rameur et le SkiErg) ; plus petit = plus rapide
export function secondesAllure(activite, distanceM, s) {
  if (!(distanceM > 0) || !(s > 0)) return null
  return s / (distanceM / (en500(activite) ? 500 : 1000))
}
// « 5:30 /km », « 2:05 /500 m », « 28,4 km/h »
export function texteAllure(activite, distanceM, s) {
  if (!(distanceM > 0) || !(s > 0)) return ''
  if (enVitesse(activite)) return `${fr((distanceM / 1000) / (s / 3600))} km/h`
  return `${texteTemps(secondesAllure(activite, distanceM, s))} ${en500(activite) ? '/500 m' : '/km'}`
}

// Saisie du formulaire → sortie à enregistrer. Distance en km (en mètres pour rameur et SkiErg), temps « 45:10 » ou « 1h02:30 ».
// → { ok: true, sortie } | { ok: false, erreur }
export function nettoyerSortie(saisie) {
  const s = saisie ?? {}
  if (!/^\d{4}-\d{2}-\d{2}$/.test(String(s.date ?? ''))) return { ok: false, erreur: 'Choisissez la date.' }
  const activite = ACTIVITES.some((a) => a.id === s.activite) ? s.activite : null
  if (!activite) return { ok: false, erreur: 'Choisissez l’activité.' }
  const zone = ZONES.some((z) => z.id === s.zone) ? s.zone : null
  const forme = s.forme === 'fractionne' ? 'fractionne' : 'continu'
  const temps = (v) => (String(v ?? '').trim() ? lireTemps(v) : null)
  const rpeTexte = String(s.rpe ?? '').trim()
  const rpe = rpeTexte === '' ? null : nombre(rpeTexte)
  if (rpe !== null && !(rpe >= 0 && rpe <= 10)) return { ok: false, erreur: 'L’effort ressenti va de 0 à 10.' }
  const note = String(s.note ?? '').trim().slice(0, 500)
  const sortie = { date: s.date, activite, zone, forme, rpe, note, distance: null, duree: null, reps: null, effortDistance: null, effortDuree: null, recup: null }
  if (forme === 'continu') {
    const dTexte = String(s.distance ?? '').trim()
    const d = dTexte === '' ? null : nombre(dTexte)
    if (d !== null && !(d > 0)) return { ok: false, erreur: 'La distance doit être un nombre, par exemple 8,5.' }
    const t = temps(s.duree)
    if (String(s.duree ?? '').trim() && !t) return { ok: false, erreur: 'Le temps s’écrit comme 45:10 ou 1:02:30.' }
    if (d === null && !t) return { ok: false, erreur: 'Notez au moins la distance ou le temps.' }
    sortie.distance = d === null ? null : Math.round(en500(activite) ? d : d * 1000)
    sortie.duree = t
    return { ok: true, sortie }
  }
  const reps = parseInt(String(s.reps ?? '').trim(), 10)
  if (!(reps >= 1 && reps <= 100)) return { ok: false, erreur: 'Notez le nombre de répétitions, par exemple 8.' }
  const edTexte = String(s.effortDistance ?? '').trim()
  const ed = edTexte === '' ? null : nombre(edTexte)
  if (ed !== null && !(ed > 0)) return { ok: false, erreur: 'La distance de chaque effort est en mètres, par exemple 400.' }
  const et = temps(s.effortDuree)
  if (String(s.effortDuree ?? '').trim() && !et) return { ok: false, erreur: 'Le temps de chaque effort s’écrit comme 1:30 (ou 30 s : 0:30).' }
  if (ed === null && !et) return { ok: false, erreur: 'Notez la distance ou le temps de chaque effort.' }
  const rc = temps(s.recup)
  if (String(s.recup ?? '').trim() && !rc) return { ok: false, erreur: 'La récupération s’écrit comme 1:00.' }
  Object.assign(sortie, { reps, effortDistance: ed === null ? null : Math.round(ed), effortDuree: et, recup: rc })
  return { ok: true, sortie }
}

// Une phrase pour la liste : « 8,2 km en 45:10 · 5:30 /km » ou « 8 × 400 m en 1:30 · récup 1:00 · 3:45 /km »
export function resumeSortie(s) {
  if (s.forme === 'fractionne') {
    const effort = [texteDistance(s.effortDistance), s.effortDuree ? `${s.effortDistance ? 'en ' : ''}${texteTemps(s.effortDuree)}` : ''].filter(Boolean).join(' ')
    return [`${s.reps} × ${effort}`, s.recup ? `récup ${texteTemps(s.recup)}` : '', texteAllure(s.activite, s.effortDistance, s.effortDuree)].filter(Boolean).join(' · ')
  }
  const base = [texteDistance(s.distance), s.duree ? `${s.distance ? 'en ' : ''}${texteTemps(s.duree)}` : ''].filter(Boolean).join(' ')
  return [base, texteAllure(s.activite, s.distance, s.duree)].filter(Boolean).join(' · ')
}

// Distance totale d'une sortie (fractionné : répétitions × distance de l'effort)
export const distanceTotale = (s) => (s.forme === 'fractionne' ? (s.reps && s.effortDistance ? s.reps * s.effortDistance : 0) : (s.distance ?? 0))

// Séances programmées par Marie et faites (blocs Continu ou Intervalles avec un temps ou une distance) → sorties en lecture
const ZONES_SEANCE = new Set(['liit', 'liss', 'tempo', 'seuil', 'hiit', 'sit', 'course'])
function activiteDuNom(nom) {
  const n = String(nom ?? '').toLowerCase()
  if (/rame|row/.test(n)) return 'rameur'
  if (/ski/.test(n)) return 'skierg'
  if (/ellipti/.test(n)) return 'elliptique'
  if (/v[ée]lo|bike|cycl/.test(n)) return 'velo'
  return 'course'
}
export function sortiesDesSeances(seances, programmes) {
  const out = []
  for (const sf of seances ?? []) {
    if (sf.statut !== 'terminée') continue
    const p = (programmes ?? []).find((x) => x.id === sf.programme)
    let seance = null
    for (const w of p?.semaines ?? []) for (const s of w.seances ?? []) if (s.id === sf.seance) seance = s
    if (!seance || !ZONES_SEANCE.has(seance.type)) continue
    for (const bloc of seance.blocs ?? []) {
      if (bloc.format !== 'continu' && bloc.format !== 'intervalles') continue
      const r = sf.blocs?.[bloc.id] ?? {}
      const km = nombre(r.distance)
      const t = lireTemps(r.temps)
      if (!(km > 0) && !t) continue
      const activite = activiteDuNom(bloc.elements?.[0]?.nom ?? seance.titre)
      out.push({
        id: `seance-${sf.id}-${bloc.id}`, programmee: true, titre: String(seance.titre ?? '').trim(), date: sf.date, activite,
        zone: ZONES.some((z) => z.id === seance.type) ? seance.type : null, forme: 'continu',
        // bloc Intervalles : distance et temps de toute la séance, récupérations comprises ; hors courbe et records d'allure
        intervalles: bloc.format === 'intervalles',
        distance: km > 0 ? Math.round(km * 1000) : null, duree: t, rpe: nombre(r.rpe) >= 0 ? nombre(r.rpe) : null, note: String(r.note ?? '').trim(),
      })
    }
  }
  return out
}

// Par activité : les records (meilleure allure en continu, plus longue distance, meilleure allure en fractionné)
// et les 6 dernières sorties continues pour la courbe. Sorties triées par date croissante.
export function bilanActivite(sorties, activite) {
  const liste = (sorties ?? []).filter((s) => s.activite === activite).sort((a, b) => (a.date < b.date ? -1 : a.date > b.date ? 1 : 0))
  const continues = liste.filter((s) => s.forme !== 'fractionne' && !s.intervalles && secondesAllure(activite, s.distance, s.duree))
  const meilleure = (arr, val) => arr.reduce((m, s) => (m === null || val(s) < val(m) ? s : m), null)
  const allureDe = (s) => secondesAllure(activite, s.distance, s.duree)
  const recordAllure = meilleure(continues, allureDe)
  const plusLongue = liste.reduce((m, s) => (distanceTotale(s) > (m ? distanceTotale(m) : 0) ? s : m), null)
  const fractionnes = liste.filter((s) => s.forme === 'fractionne' && secondesAllure(activite, s.effortDistance, s.effortDuree))
  const recordFract = meilleure(fractionnes, (s) => secondesAllure(activite, s.effortDistance, s.effortDuree))
  // une coupe sur la courbe quand une sortie bat l'allure de toutes celles d'avant
  let best = Infinity
  const points = continues.map((s, i) => {
    const a = allureDe(s)
    const record = i > 0 && a < best
    best = Math.min(best, a)
    return { date: s.date, allure: a, vitesse: enVitesse(activite) ? (s.distance / 1000) / (s.duree / 3600) : null, record }
  }).slice(-6)
  return { activite, nb: liste.length, derniere: liste[liste.length - 1] ?? null, recordAllure, plusLongue, recordFract, points, total: liste.reduce((t, s) => t + distanceTotale(s), 0) }
}
