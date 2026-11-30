// « Mes coachés » et Vue d'ensemble, refonte du 30 novembre 2026 (Marie) : tout tourne autour de la semaine en cours.
// Calculs purs ; dates 'AAAA-MM-JJ'.
import { ajoutJours, ecartJours, lundiDe, seancesComptees } from './calculs.js'

// En ligne ou présentiel : choisi par Marie dans la fiche ; en ligne tant qu'elle n'a rien choisi
export const formuleDe = (client) => (client?.formule === 'presentiel' ? 'presentiel' : 'en-ligne')

const fr = (n) => String(Math.round(n * 10) / 10).replace('.', ',')
// RPE visé « 7-8 » : la borne haute ; rien de lisible : null
function borneHaute(rpe) {
  // « 7-8 », « 7 à 8 », « 7/8 », « 7,5 » : tous les nombres du texte
  const v = (String(rpe ?? '').match(/\d+(?:[.,]\d+)?/g) ?? []).map((x) => parseFloat(x.replace(',', '.'))).filter((x) => x > 0)
  return v.length ? Math.max(...v) : null
}

// Semaine en cours d'un coaché. `suite` : un programme suivant est déjà prévu (pas d'alerte de fin).
// Une seule alerte, dans l'ordre : programme terminé, dernière semaine, effort trop haut, aucune séance (à partir du jeudi).
// `actif` faux (invité, en pause) : pas d'alerte d'effort ni d'absence de séance.
export function semaineCoache({ programme, seances, aujourdhui, suite = false, actif = true }) {
  if (!programme?.debut) return null
  const nbSemaines = (programme.semaines ?? []).length
  const ecart = ecartJours(programme.debut, aujourdhui)
  const fini = nbSemaines > 0 && ecart >= nbSemaines * 7
  const semaine = ecart < 0 ? 0 : Math.min(Math.floor(ecart / 7) + 1, nbSemaines)
  const base = { semaine, nbSemaines, prevues: 0, faites: 0, cases: [], restantes: [], rpeVise: '', alerte: null, fini }
  if (semaine === 0) return base
  if (fini) return { ...base, alerte: suite ? null : 'Programme terminé : prévoyez la suite' }

  const sem = programme.semaines[semaine - 1]
  const liste = seancesComptees(sem)
  const terminees = (seances ?? []).filter((s) => s.statut === 'terminée' && s.programme === programme.id)
  const faitesIds = new Set(terminees.map((s) => s.seance))
  const cases = liste.map((s) => faitesIds.has(s.id))
  const faites = cases.filter(Boolean).length
  const rpeVise = String(sem.rpe ?? '').trim()
  const r = { ...base, prevues: liste.length, faites, cases, rpeVise, restantes: liste.filter((s) => !faitesIds.has(s.id)).map((s) => ({ id: s.id, titre: s.titre || 'Séance' })) }

  if (semaine === nbSemaines && !suite) return { ...r, alerte: 'Dernière semaine : prévoyez le bloc suivant' }
  if (!actif) return r
  const efforts = terminees.filter((s) => liste.some((x) => x.id === s.seance) && Number.isInteger(s.effort)).map((s) => s.effort)
  const vise = borneHaute(rpeVise)
  if (efforts.length && vise !== null) {
    const moyenne = efforts.reduce((t, e) => t + e, 0) / efforts.length
    if (moyenne > vise) return { ...r, alerte: `Effort de la semaine : ${fr(moyenne)} pour ${rpeVise} prévu` }
  }
  // à partir du vrai jeudi, et après au moins 3 jours de cette semaine du programme (programme qui ne commence pas un lundi)
  const jeudiPasse = ecartJours(lundiDe(aujourdhui), aujourdhui) >= 3 && ecart % 7 >= 3
  if (faites === 0 && liste.length > 0 && jeudiPasse) return { ...r, alerte: 'Aucune séance enregistrée cette semaine' }
  return r
}

// RPE noté au-dessus de la borne haute du RPE visé (rien de lisible : jamais)
export function rpeTropHaut(effort, rpeVise) {
  const vise = borneHaute(rpeVise)
  return Number.isInteger(effort) && vise !== null && effort > vise
}

// Cartes « Cette semaine » / « Semaine passée » (option A, 30 novembre 2026) : les séances comptées de la semaine n du
// programme, chacune avec sa dernière réalisation terminée (date, RPE, identifiant) ou rien.
export function seancesDeSemaine(programme, seances, n) {
  const sem = programme?.semaines?.[n - 1]
  if (!programme?.debut || !sem || n < 1) return null
  const lundi = ajoutJours(programme.debut, 7 * (n - 1))
  const terminees = (seances ?? []).filter((s) => s.statut === 'terminée' && s.programme === programme.id)
  const liste = seancesComptees(sem).map((x) => {
    const sf = terminees.filter((s) => s.seance === x.id).reduce((m, s) => (!m || (s.date ?? '') > (m.date ?? '') ? s : m), null)
    return { id: x.id, titre: x.titre || 'Séance', date: sf?.date ?? null, effort: Number.isInteger(sf?.effort) ? sf.effort : null, sfId: sf?.id ?? null }
  })
  return { n, lundi, dimanche: ajoutJours(lundi, 6), rpeVise: String(sem.rpe ?? '').trim(), liste }
}

// Point jaune : une mesure ou une photo ajoutée depuis la dernière visite de la fiche (dates en millisecondes, 0 = aucune)
export function nouveauDepuis(dates, vu) {
  const depuis = vu ? new Date(vu).getTime() : 0
  return (dates ?? []).some((d) => d > 0 && d > depuis)
}
