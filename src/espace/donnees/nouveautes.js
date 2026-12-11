// Nouveautés du coaché (14 novembre 2026) : ce que Marie a fait depuis sa dernière visite, calculé à partir des données
// déjà lues (programmes publiés, séances faites). Ce qui a été vu est gardé sur l'appareil (pas besoin de changer les règles
// Firebase) : { programmes: { id: annonce en ms }, commentaires: { idSéanceFaite: texte } }.
// Première visite sur un appareil (rien de gardé) : seulement ce qui date de moins de RECENT jours.
import { dateLongue } from './seances.js'

const RECENT = 7
const JOUR = 86400000

const millis = (t) => (typeof t === 'number' ? t : t?.toMillis?.() ?? 0)
// Moment où Marie a prévenu le coaché (publication ou « Envoyer à … ») ; un simple « Enregistrer » ne compte pas
// (Marie, 11 décembre 2026). notifieLe / notifModifLe : programmes envoyés avant ce champ.
export const annonce = (p) => Math.max(millis(p?.annonceLe), millis(p?.notifieLe), millis(p?.notifModifLe))

export function calculerNouveautes({ programmes, seances, vu }) {
  const liste = []
  for (const p of programmes ?? []) {
    const quand = annonce(p)
    const deja = vu?.programmes?.[p.id]
    if (!quand || (deja !== undefined && quand <= deja)) continue
    liste.push({ cle: `p:${p.id}`, genre: deja === undefined ? 'programme' : 'modif', programme: p, quand })
  }
  for (const s of seances ?? []) {
    const texte = (s.commentaireCoach ?? '').trim()
    if (!texte || vu?.commentaires?.[s.id] === texte) continue
    liste.push({ cle: `c:${s.id}`, genre: 'commentaire', seance: s, texte, quand: millis(s.majLe) || jourMs(s.date) })
  }
  return liste.sort((a, b) => b.quand - a.quand)
}

const jourMs = (iso) => Date.parse(`${iso}T12:00:00Z`) || 0

// État « tout vu » à partir des données actuelles.
export function toutVu({ programmes, seances }) {
  return {
    programmes: Object.fromEntries((programmes ?? []).map((p) => [p.id, annonce(p)])),
    seances: Object.fromEntries((programmes ?? []).map((p) => [p.id, empreintes(p)])),
    commentaires: Object.fromEntries((seances ?? []).filter((s) => (s.commentaireCoach ?? '').trim()).map((s) => [s.id, s.commentaireCoach.trim()])),
  }
}

// Première visite sur cet appareil : tout est « vu » sauf ce qui a moins de RECENT jours ; un programme déjà commencé
// est connu du coaché, il n'est donc pas annoncé comme nouveau.
export function etatInitial({ programmes, seances, maintenant = Date.now() }) {
  const limite = maintenant - RECENT * JOUR
  const aujourdhui = new Date(maintenant).toISOString().slice(0, 10)
  return toutVu({
    programmes: (programmes ?? []).filter((p) => annonce(p) <= limite || (p.debut && p.debut <= aujourdhui)),
    seances: (seances ?? []).filter((s) => jourMs(s.date) <= limite),
  })
}

// Marque une nouveauté comme vue.
export function marquerVu(vu, n) {
  if (n.genre === 'commentaire') return { ...vu, commentaires: { ...vu.commentaires, [n.seance.id]: n.texte } }
  return { ...vu, programmes: { ...vu.programmes, [n.programme.id]: n.quand }, seances: { ...vu.seances, [n.programme.id]: empreintes(n.programme) } }
}

// ---------- Cloche des notifications (Marie, 11 décembre 2026) ----------
// Une empreinte par séance du programme, gardée quand la personne a vu le programme : à la mise à jour suivante,
// on retrouve la ou les séances changées (« Séance « Haut du corps », semaine 2 »).
function empreinte(s) {
  const t = JSON.stringify(s ?? {})
  let h = 0
  for (let i = 0; i < t.length; i++) h = (h * 31 + t.charCodeAt(i)) | 0
  return h
}
const empreintes = (p) => Object.fromEntries((p?.semaines ?? []).flatMap((w) => (w.seances ?? []).map((s) => [s.id, empreinte(s)])))

// Séances changées depuis la dernière visite : [{ seance, semaine }], ou null si on ne sait pas (rien de gardé)
export function seancesChangees(p, vu) {
  const avant = vu?.seances?.[p.id]
  if (!avant) return null
  const out = []
  ;(p.semaines ?? []).forEach((w, i) => (w.seances ?? []).forEach((s) => { if (avant[s.id] !== empreinte(s)) out.push({ seance: s, semaine: i + 1 }) }))
  return out
}

// Ce qu'affiche la cloche pour chaque nouveauté : { cle, genre, quoi, detail, mot, lien, libelle, quand, brut }
export function elementCloche(n, { programmes, vu }) {
  const base = { cle: `${n.cle}:${n.quand}`, genre: n.genre, quand: n.quand, brut: n }
  if (n.genre === 'commentaire') {
    const s = n.seance
    const existe = (programmes ?? []).some((p) => p.id === s.programme)
    return { ...base, quoi: `Marie a commenté votre séance du ${dateLongue(s.date)}`, mot: n.texte, lien: existe ? `/espace/seance/${s.programme}/${s.seance}` : '', libelle: 'Revoir la séance' }
  }
  const p = n.programme
  if (n.genre === 'programme') {
    const nb = p.semaines?.length ?? 0
    const futur = p.debut && new Date(n.quand).toISOString().slice(0, 10) < p.debut
    return { ...base, quoi: `Nouveau programme : « ${p.nom} »`, detail: futur ? `${nb} semaine${nb > 1 ? 's' : ''}, à partir du ${dateLongue(p.debut)}` : '', lien: '/espace/programme', libelle: 'Voir mon programme' }
  }
  const ch = seancesChangees(p, vu)
  const out = { ...base, quoi: `Marie a mis à jour « ${p.nom} »`, lien: '/espace/programme', libelle: 'Voir mon programme' }
  if (ch && ch.length === 1) {
    const { seance, semaine } = ch[0]
    if (seance.type === 'echauffement') return { ...out, detail: 'Votre échauffement', lien: '/espace/echauffement', libelle: 'Voir l’échauffement' }
    return { ...out, detail: `Séance « ${String(seance.titre ?? '').trim() || 'sans titre'} », semaine ${semaine}`, lien: `/espace/seance/${p.id}/${seance.id}`, libelle: 'Voir la séance' }
  }
  if (ch && ch.length > 1) return { ...out, detail: `${ch.length} séances modifiées` }
  return out
}

// Historique des notifications lues (gardé sur l'appareil) : les 15 plus récentes, sans le lien vers les données
export function garderLu(vu, el) {
  const { brut, ...reste } = el // eslint-disable-line no-unused-vars
  const h = [reste, ...(vu?.historique ?? []).filter((x) => x.cle !== el.cle)].sort((a, b) => b.quand - a.quand).slice(0, 15)
  return { ...vu, historique: h }
}

// « Il y a 2 h », « hier », « 3 déc. »
const MOIS = ['janv.', 'févr.', 'mars', 'avr.', 'mai', 'juin', 'juil.', 'août', 'sept.', 'oct.', 'nov.', 'déc.']
export function depuis(quand, maintenant = Date.now()) {
  if (!quand) return ''
  const m = Math.floor((maintenant - quand) / 60000)
  if (m < 1) return 'à l’instant'
  if (m < 60) return `${m} min`
  const d = new Date(quand); const a = new Date(maintenant)
  const jour = (x) => new Date(x.getFullYear(), x.getMonth(), x.getDate()).getTime()
  const ecart = Math.round((jour(a) - jour(d)) / JOUR)
  if (ecart === 0) return `${Math.floor(m / 60)} h`
  if (ecart === 1) return 'hier'
  return `${d.getDate() === 1 ? '1er' : d.getDate()} ${MOIS[d.getMonth()]}`
}
