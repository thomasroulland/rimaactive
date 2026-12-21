// Calculs purs du coaché (avancement, blocs, semaines, mesures). Dates : jours locaux 'AAAA-MM-JJ'.
import { ajoutJours, listeSeances, semaineCourante } from './calculs.js'

const JOURS_FR = ['dimanche', 'lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi']
const MOIS_FR = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre']

// bras et cuisse droite / gauche (Marie, 21 décembre 2026) ; `bras` et `cuisse` restent pour les anciennes mesures
export const CHAMPS_MESURES = ['poids', 'taille', 'hanches', 'poitrine', 'brasDroit', 'brasGauche', 'cuisseDroite', 'cuisseGauche']
const CHAMPS_TOUS = ['poids', 'taille', 'hanches', 'poitrine', 'brasDroit', 'brasGauche', 'cuisseDroite', 'cuisseGauche', 'bras', 'cuisse']
const NOMS = { brasDroit: 'bras droit', brasGauche: 'bras gauche', cuisseDroite: 'cuisse droite', cuisseGauche: 'cuisse gauche' }
const MAX_MESURE = 300

export function avancement(programme, faites) {
  const liste = listeSeances(programme)
  const prevues = liste.length
  const nb = liste.filter((x) => faites.has(x.seance.id)).length
  const rang = liste.findIndex((x) => !faites.has(x.seance.id))
  return { faites: nb, prevues, numero: rang === -1 ? prevues : rang + 1 }
}

export function semaineDe(programme, aujourdhui) {
  const n = (programme?.semaines ?? []).length
  return Math.max(1, semaineCourante(programme.debut, aujourdhui, n))
}

function finDe(programme) {
  return ajoutJours(programme.debut, (programme.semaines ?? []).length * 7 - 1)
}

export function blocsDuClient(programmes, aujourdhui) {
  const tries = [...(programmes ?? [])].sort((a, b) => (a.debut < b.debut ? -1 : a.debut > b.debut ? 1 : 0))
  let recent = -1
  tries.forEach((p, i) => { if (p.debut <= aujourdhui) recent = i })
  return tries.map((programme, i) => {
    const fin = finDe(programme)
    let etat = 'passé'
    if (i > recent) etat = 'à venir'
    else if (i === recent && aujourdhui <= fin) etat = 'en cours'
    return { programme, etat, debut: programme.debut, fin, semaine: semaineDe(programme, aujourdhui) }
  })
}

// Programme montré sur le tableau de bord : celui en cours ; sinon le prochain à venir ; sinon le dernier terminé.
export function programmeAffiche(programmes, aujourdhui) {
  const blocs = blocsDuClient(programmes, aujourdhui)
  const choisi = blocs.find((b) => b.etat === 'en cours')
    ?? blocs.find((b) => b.etat === 'à venir')
    ?? blocs[blocs.length - 1]
  return choisi?.programme ?? null
}

// Séances d'une semaine, numérotées dans la semaine (1, 2, 3…), comme dans la séance elle-même et chez le coach ;
// `rang` = place dans tout le programme.
export function seancesDeLaSemaine(programme, n, faites) {
  return listeSeances(programme)
    .map((x, i) => ({ ...x, rang: i + 1 }))
    .filter((x) => x.semaine === n)
    .map((x, k) => ({ seance: x.seance, numero: k + 1, rang: x.rang, date: x.date, faite: faites.has(x.seance.id) }))
}

// Numéro d'une séance dans sa semaine (1, 2, 3…)
export function numeroDansSemaine(programme, seanceId) {
  const liste = listeSeances(programme)
  const x = liste.find((y) => y.seance.id === seanceId)
  return x ? liste.filter((y) => y.semaine === x.semaine).indexOf(x) + 1 : 0
}

// Petite phrase sous « Bonjour Marie, » (Marie, 22 novembre 2026) : neutre (ni « prête » ni « prêt »), sans numéro de séance,
// une par jour (la même toute la journée, une autre le lendemain)
export const PHRASES_ACCUEIL = [
  'En forme aujourd’hui\u00a0?',
  'On bouge aujourd’hui\u00a0?',
  'On garde le rythme\u00a0?',
  'Belle journée pour s’entraîner\u00a0!',
  'Chaque séance compte\u00a0!',
]
export function phraseDuJour(date) {
  const jour = Math.floor(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / 86400000)
  return PHRASES_ACCUEIL[jour % PHRASES_ACCUEIL.length]
}

export function bonjour(prenom, date) {
  return `Bonjour ${prenom}, nous sommes ${JOURS_FR[date.getDay()]} ${date.getDate()} ${MOIS_FR[date.getMonth()]}.`
}

export const ERREUR_MESURE_VIDE = 'Remplissez au moins une mesure.'
export const ERREUR_MESURE_TEXTE = 'Indiquez des nombres, par exemple 72,5.'
export const ERREUR_MESURE_GRANDE = 'Une mesure dépasse 300 : vérifiez-la (par exemple 59).'

export function nettoyerMesures(saisie) {
  const s = saisie ?? {}
  const mesure = {}
  if (s.date) mesure.date = s.date
  let nb = 0
  for (const champ of CHAMPS_MESURES) {
    const v = s[champ]
    const texte = v == null ? '' : String(v).trim()
    if (texte === '') { mesure[champ] = null; continue }
    if (!/^\d+([.,]\d+)?$/.test(texte)) return { ok: false, erreur: ERREUR_MESURE_TEXTE }
    mesure[champ] = Number(texte.replace(',', '.'))
    if (mesure[champ] > MAX_MESURE) return { ok: false, erreur: ERREUR_MESURE_GRANDE }
    nb += 1
  }
  if (nb === 0) return { ok: false, erreur: ERREUR_MESURE_VIDE }
  return { ok: true, mesure }
}

export function initiales(prenom, nom) {
  const l = (t) => (t ?? '').trim().charAt(0).toUpperCase()
  return l(prenom) + l(nom)
}

// « 12 novembre 2026 » (jour local 'AAAA-MM-JJ', jamais via UTC)
export function dateComplete(iso) {
  const [a, m, j] = String(iso || '').split('-').map(Number)
  if (!a || !m || !j) return String(iso || '')
  return `${j} ${MOIS_FR[m - 1]} ${a}`
}

const unite = (champ) => (champ === 'poids' ? ' kg' : ' cm')
const FR = (n) => String(n).replace('.', ',')

// « Depuis le début : poids −2,5 kg · taille −1 cm » ; il faut au moins deux valeurs d'une même mesure.
export function evolutionMesures(mesures) {
  const tri = [...(mesures ?? [])].sort((a, b) => (a.date < b.date ? -1 : a.date > b.date ? 1 : 0))
  const parties = []
  for (const champ of CHAMPS_TOUS) {
    const vals = tri.map((m) => m[champ]).filter((v) => typeof v === 'number')
    if (vals.length < 2) continue
    const d = Math.round((vals[vals.length - 1] - vals[0]) * 10) / 10
    parties.push(`${NOMS[champ] ?? champ} ${d > 0 ? '+' : d < 0 ? '\u2212' : ''}${FR(Math.abs(d))}${unite(champ)}`)
  }
  return parties.length ? `Depuis le début : ${parties.join(' · ')}` : 'Ajoutez une deuxième mesure pour voir votre évolution.'
}

const JOURS_ABR = ['dim.', 'lun.', 'mar.', 'mer.', 'jeu.', 'ven.', 'sam.']
const MOIS_ABR = ['janv.', 'févr.', 'mars', 'avr.', 'mai', 'juin', 'juil.', 'août', 'sept.', 'oct.', 'nov.', 'déc.']

// « Jeu. 12 nov. » : date des cartes de « Mes séances » (comme la maquette)
export function dateSeance(iso) {
  const [a, m, j] = String(iso || '').split('-').map(Number)
  if (!a || !m || !j) return ''
  const jour = JOURS_ABR[new Date(Date.UTC(a, m - 1, j)).getUTCDay()]
  return `${jour.charAt(0).toUpperCase()}${jour.slice(1)} ${j} ${MOIS_ABR[m - 1]}`
}

function secondes(temps) {
  if (!temps) return null
  const p = String(temps).split(':').map((x) => parseInt(x, 10))
  if (p.some(Number.isNaN)) return null
  if (p.length === 3) return p[0] * 3600 + p[1] * 60 + p[2]
  if (p.length === 2) return p[0] * 60 + p[1]
  return null
}

// « 6:00 /km » ; null si la distance ou le temps manque
export function allure(distance, temps) {
  const d = parseFloat(String(distance ?? '').replace(',', '.'))
  const s = secondes(temps)
  if (!d || !s) return null
  const spk = Math.round(s / d)
  const r = spk % 60
  return `${Math.floor(spk / 60)}:${r < 10 ? '0' : ''}${r} /km`
}

// Ligne de bilan d'une séance terminée (maquette) : course « 5 km en 30:00 · 6:00 /km », force « Effort séance 7 · Bien »
export function bilanSeance(type, sf) {
  if (type === 'course') {
    const al = allure(sf.distance, sf.temps)
    const base = (sf.distance ? `${String(sf.distance).replace('.', ',')} km` : '') + (sf.temps ? ` en ${sf.temps}` : '')
    return [base.trim(), al].filter(Boolean).join(' · ')
  }
  return (sf.effort ? `Effort séance ${String(sf.effort).replace(".", ",")}` : 'Effort séance non noté') + (sf.ressenti ? ` · ${sf.ressenti}` : '')
}

// Onglet « Mesures et photos » du coach : pour chaque mesure, la dernière valeur,
// l'écart avec la mesure précédente et l'écart avec la première (le départ).
export const LIGNES_MESURES = [['poids', 'Poids', 'kg'], ['taille', 'Taille', 'cm'], ['hanches', 'Hanches', 'cm'], ['poitrine', 'Poitrine', 'cm'],
  ['brasDroit', 'Bras droit', 'cm'], ['brasGauche', 'Bras gauche', 'cm'], ['cuisseDroite', 'Cuisse droite', 'cm'], ['cuisseGauche', 'Cuisse gauche', 'cm'],
  ['bras', 'Bras (avant le 21 décembre)', 'cm'], ['cuisse', 'Cuisse (avant le 21 décembre)', 'cm']]
// Colonnes des tableaux de mesures (coaché et coach) : bras et cuisse en « droite / gauche »
export const COLONNES_MESURES = [['poids', 'Poids', 'kg'], ['taille', 'Taille', 'cm'], ['hanches', 'Hanches', 'cm'], ['poitrine', 'Poitrine', 'cm'], ['bras', 'Bras D / G', 'cm'], ['cuisse', 'Cuisse D / G', 'cm']]
const COTES = { bras: ['brasDroit', 'brasGauche'], cuisse: ['cuisseDroite', 'cuisseGauche'] }
// « 59 / 57 », « 59 / – » ; ancienne mesure sans côté : « 35 » ; rien : « – »
export function celluleMesure(m, champ) {
  const n = (v) => (typeof v === 'number' ? FR(v) : '–')
  const c = COTES[champ]
  if (c && c.some((k) => typeof m?.[k] === 'number')) return `${n(m[c[0]])} / ${n(m[c[1]])}`
  return n(m?.[champ])
}
export function comparerMesures(mesures) {
  const tri = [...(mesures ?? [])].sort((a, b) => (a.date < b.date ? -1 : a.date > b.date ? 1 : 0))
  const ecart = (a, b) => (a && b ? Math.round((a.valeur - b.valeur) * 10) / 10 : null)
  return LIGNES_MESURES.map(([champ, libelle, unite]) => {
    const vals = tri.filter((m) => typeof m[champ] === 'number').map((m) => ({ valeur: m[champ], date: m.date }))
    const dernier = vals[vals.length - 1] ?? null
    const precedent = vals.length >= 2 ? vals[vals.length - 2] : null
    const depart = vals.length >= 2 ? vals[0] : null
    return { champ, libelle, unite, dernier, precedent, depart, vsPrecedent: ecart(dernier, precedent), vsDepart: ecart(dernier, depart) }
  }).filter((l) => l.dernier)
}
