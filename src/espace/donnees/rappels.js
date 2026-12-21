// Rappels de pesée, mensurations et photos (Marie, 3 décembre 2026). Marie règle pour chaque coaché un rythme et un jour ;
// le coaché reçoit une notification le matin du jour prévu et un encart « À faire aujourd'hui » sur son accueil, jusqu'à ce
// que ce soit noté (ou 3 jours). Pas d'alerte pour Marie. Calculs purs ; dates 'AAAA-MM-JJ'.
import { ajoutJours, ecartJours, lundiDe } from './calculs.js'

export const TYPES_RAPPEL = [['pesee', 'Pesée'], ['mensurations', 'Mensurations'], ['photos', 'Photos']]
export const RYTHMES = [['aucun', 'Pas de rappel'], ['1', 'Chaque semaine'], ['2', 'Toutes les 2 semaines'], ['4', 'Toutes les 4 semaines'], ['mois', 'Chaque mois']]
export const JOURS_RAPPEL = ['Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi', 'Samedi', 'Dimanche']
export const FENETRE = 3 // jours pendant lesquels l'encart reste sur l'accueil

// Le rappel tombe-t-il ce jour-là ? r = { rythme, jour (0 = lundi), depuis }
// « Chaque mois » : le premier jour choisi du mois (par exemple le 1er lundi).
export function estJourDeRappel(r, iso) {
  if (!r || !r.rythme || r.rythme === 'aucun') return false
  // rien avant la date du premier rappel choisie par Marie (17 décembre 2026)
  if (r.premier && iso < r.premier) return false
  if (ecartJours(lundiDe(iso), iso) !== Number(r.jour ?? 0)) return false
  if (r.rythme === 'mois') return Number(iso.slice(8)) <= 7
  const n = Number(r.rythme)
  if (n === 1) return true
  const semaines = ecartJours(lundiDe(r.depuis || iso), lundiDe(iso)) / 7
  return semaines >= 0 && semaines % n === 0
}

// Date du premier rappel (Marie, 17 décembre 2026) : le jour de la semaine en vient, et le rythme repart de là
export function reglerPremier(r, date) {
  return { ...r, premier: date, depuis: date, jour: ecartJours(lundiDe(date), date) }
}

// Prochain jour de rappel à partir de `depuis` (inclus), sinon null
export function prochainRappel(r, depuis) {
  if (!r || !r.rythme || r.rythme === 'aucun') return null
  for (let k = 0; k < 400; k++) {
    const d = ajoutJours(depuis, k)
    if (estJourDeRappel(r, d)) return d
  }
  return null
}

// Dernier jour de rappel dans la fenêtre (aujourd'hui ou les 2 jours d'avant), sinon null
export function dernierRappel(r, aujourdhui) {
  for (let k = 0; k < FENETRE; k++) {
    const d = ajoutJours(aujourdhui, -k)
    if (estJourDeRappel(r, d)) return d
  }
  return null
}

const MENSURATIONS = ['taille', 'hanches', 'poitrine', 'bras', 'cuisse', 'brasDroit', 'brasGauche', 'cuisseDroite', 'cuisseGauche']
// Dates des dernières pesée, mensurations et photos notées
export function derniersAjouts(mesures, photos) {
  const max = (l) => l.reduce((m, d) => (d && d > m ? d : m), '')
  return {
    pesee: max((mesures ?? []).filter((m) => typeof m.poids === 'number').map((m) => m.date)),
    mensurations: max((mesures ?? []).filter((m) => MENSURATIONS.some((k) => typeof m[k] === 'number')).map((m) => m.date)),
    photos: max((photos ?? []).map((p) => p.date)),
  }
}

// Rappels encore à faire aujourd'hui : prévus dans la fenêtre et rien de noté depuis le jour prévu
export function rappelsAFaire(rappels, aujourdhui, derniers) {
  return TYPES_RAPPEL.map(([t]) => t).filter((t) => {
    const d = dernierRappel(rappels?.[t], aujourdhui)
    return d && !((derniers?.[t] ?? '') >= d)
  })
}

// Rappels du jour pour la notification du matin
export const rappelsDuJour = (rappels, iso) => TYPES_RAPPEL.map(([t]) => t).filter((t) => estJourDeRappel(rappels?.[t], iso))

const NOMS = { pesee: 'pesée', mensurations: 'mensurations', photos: 'photos' }
// « Pesée », « Pesée et photos », « Pesée, mensurations et photos »
export function texteRappels(types) {
  const n = types.map((t) => NOMS[t])
  const t = n.length <= 1 ? (n[0] ?? '') : `${n.slice(0, -1).join(', ')} et ${n[n.length - 1]}`
  return t.charAt(0).toUpperCase() + t.slice(1)
}

const SEULS = {
  pesee: { titre: 'C’est le jour de votre pesée ⚖️', texte: 'Notez votre poids dans votre espace' },
  mensurations: { titre: 'C’est le jour de vos mensurations 📏', texte: 'Notez vos mesures dans votre espace' },
  photos: { titre: 'C’est le jour de vos photos 📸', texte: 'Ajoutez vos photos dans votre espace' },
}
export function notificationRappels(types) {
  if (types.length === 1) return SEULS[types[0]]
  return { titre: 'C’est le jour de votre suivi 📋', texte: `${texteRappels(types)} à noter dans votre espace` }
}
