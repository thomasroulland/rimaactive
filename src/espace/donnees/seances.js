import { fusionnerNotes } from './calculs.js'
// Calculs purs des écrans du client : contenu des séances faites, textes de dates et de prescriptions.
// Les dates sont des jours locaux 'AAAA-MM-JJ' : on lit leurs composantes, jamais via le fuseau de la machine.

const JOURS_LONGS = ['dimanche', 'lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi']
const MOIS_LONGS = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre']
const MOIS_COURTS = ['janv.', 'févr.', 'mars', 'avr.', 'mai', 'juin', 'juil.', 'août', 'sept.', 'oct.', 'nov.', 'déc.']

function composantes(iso) {
  const [a, m, j] = String(iso || '').split('-').map(Number)
  if (!a || !m || !j) return null
  return { a, m, j, js: new Date(Date.UTC(a, m - 1, j)).getUTCDay() }
}

// 'lundi 16 novembre'
export function dateLongue(iso) {
  const d = composantes(iso)
  return d ? `${JOURS_LONGS[d.js]} ${d.j} ${MOIS_LONGS[d.m - 1]}` : ''
}

// '16 nov.'
export function dateCourte(iso) {
  const d = composantes(iso)
  return d ? `${d.j} ${MOIS_COURTS[d.m - 1]}` : ''
}

// Nombre écrit à la française : 62.5 → '62,5'
// « 72,5 », « 2 027 » : virgule décimale, espace insécable entre les milliers
export function fr(v) {
  const s = String(v ?? '').replace('.', ',')
  return /^\d{4,}(,\d+)?$/.test(s) ? s.replace(/^\d+/, (e) => e.replace(/\B(?=(\d{3})+(?!\d))/g, '\u00a0')) : s
}

// 'Séries classiques', 'EMOM 12 min', 'TABATA 4 min, repos 10 s'
// Bloc « en séries » : séries classiques ou superset (biset, triset : on enchaîne les exercices du bloc, tour par tour)
export const estEnSeries = (format) => (format ?? 'series') === 'series' || format === 'superset'
// TABATA, HIIT et Fractionné (27 novembre 2026) : effort et repos en secondes, un nombre de tours
export const enIntervalles = (format) => format === 'tabata' || format === 'hiit' || format === 'fractionne'

export function resumeFormat(bloc) {
  const f = bloc?.format
  if (f === 'superset') {
    const n = (bloc.elements ?? []).length
    return n === 2 ? 'Biset' : n === 3 ? 'Triset' : 'Superset'
  }
  // EMOM « Toutes les » (Marie, 20 décembre 2026) : « EMOM 10 min · toutes les 2 min »
  if (f === 'emom' && toursEmom(bloc) !== null) return [`EMOM${bloc.duree ? ` ${texteSaisie(bloc.duree, 'min')}` : ''}`, `toutes les ${texteSaisie(bloc.toutesLes, 'min')}`].join(' · ')
  if (f === 'emom' || f === 'amrap') return bloc.duree ? `${f.toUpperCase()} ${texteSaisie(bloc.duree, 'min')}` : f.toUpperCase()
  // Tours chronométrés (1er décembre 2026) : « 3 tours - 3 min de repos entre chaque tour »
  if (f === 'tours') {
    const n = parseInt(bloc.tours, 10) || 1
    const entre = texteRepos(bloc.reposTour) && `${texteRepos(bloc.reposTour)} de repos entre chaque tour`
    return [`${n} tour${n > 1 ? 's' : ''}`, entre].filter(Boolean).join(' - ')
  }
  // TABATA / HIIT (maquette de Marie) : « TABATA 8 × 20 s / 10 s » = tours × travail / repos
  // Fractionné, texte de Marie (27 novembre 2026) : « 30 s effort / 30 s repos - 3 tours - 1 min de repos entre chaque tour »
  if (f === 'fractionne') {
    const cycle = [bloc.travail && `${texteSaisie(bloc.travail)} effort`, bloc.repos && `${texteSaisie(bloc.repos)} repos`].filter(Boolean).join(' / ')
    const tours = bloc.tours && `${bloc.tours} tour${Number(bloc.tours) > 1 ? 's' : ''}`
    const entre = texteRepos(bloc.reposTour) && `${texteRepos(bloc.reposTour)} de repos entre chaque tour`
    return [cycle, tours, entre].filter(Boolean).join(' - ') || 'Fractionné'
  }
  if (f === 'tabata' || f === 'hiit') {
    const effort = bloc.travail ? texteSaisie(bloc.travail) : ''
    const cycle = [bloc.tours && effort ? `${bloc.tours} × ${effort}` : effort, bloc.repos && texteSaisie(bloc.repos)].filter(Boolean).join(' / ')
    return `${f.toUpperCase()}${cycle ? ` ${cycle}` : ''}`
  }
  // Continu et Intervalles classiques (23 novembre 2026) : « Continu 30 min · 5 km · allure 6:00 /km · Zone 2 »,
  // « Intervalles 6 × 3 min · récup 1 min 30 · allure 4:45 /km · Zone 4 »
  if (f === 'continu' || f === 'intervalles') {
    const t = (v) => String(v ?? '').trim()
    const zone = t(bloc.zone) && (/^\d$/.test(t(bloc.zone)) ? `Zone ${t(bloc.zone)}` : t(bloc.zone))
    const allure = t(bloc.allure) && `allure ${t(bloc.allure)}`
    if (f === 'continu') {
      const parties = [t(bloc.duree) && texteSaisie(bloc.duree, 'min'), t(bloc.distance) && `${fr(t(bloc.distance))} km`, allure, zone].filter(Boolean)
      return ['Continu', parties.join(' · ')].filter(Boolean).join(' ')
    }
    const effort = t(bloc.effort)
    const fois = t(bloc.repetitions) && effort ? `${t(bloc.repetitions)} × ${effort}` : t(bloc.repetitions) ? `${t(bloc.repetitions)} répétitions` : effort
    const parties = [fois, t(bloc.recup) && `récup ${t(bloc.recup)}`, allure, zone].filter(Boolean)
    return ['Intervalles', parties.join(' · ')].filter(Boolean).join(' ')
  }
  return 'Séries classiques'
}

// « 3 × 20 m par côté » : partout où la séance est écrite, dès que « Par côté » est coché (Marie, 18 décembre 2026)
export const parCote = (el, t) => (el?.parCote && t ? `${t} par côté` : t)

// Ce que Marie a prévu pour un élément : '3 × 8 · 40 kg · RPE 7 · repos 90 s'
export function prescription(element, enSeries = true) {
  const e = element ?? {}
  const parties = []
  const mesure = enDuree(e) ? texteDuree(e.reps, e) : e.reps
  if (enSeries && e.series && e.reps) parties.push(parCote(e, `${e.series} × ${mesure}`))
  else if (enSeries && e.series) parties.push(`${e.series} séries`)
  else if (e.reps) parties.push(parCote(e, fr(mesure)))
  if (e.charge) parties.push(`${fr(e.charge)} kg`)
  if (e.pct) parties.push(`${fr(e.pct)} % de 1RM`)
  if (enSeries && e.rpe) parties.push(`RPE ${fr(e.rpe)}`)
  if (enSeries && e.repos) parties.push(`repos ${e.repos}`)
  if (enSeries && e.tempo) parties.push(`tempo ${e.tempo}`)
  return parties.join(' · ')
}

// Ressentis proposés à la fin de séance (maquette de Marie)
// Choix de Marie (18 décembre 2026), obligatoire pour enregistrer la séance ; les anciens mots restent lisibles sur les séances faites
export const RESSENTIS = ['Frais', 'En forme', 'Satisfait', 'Fatigué', 'Épuisé']

const texte = (v) => (v == null ? '' : String(v))

// Lignes de séries propres à enregistrer (jamais de valeur undefined pour Firestore)
function seriesPropres(series) {
  const out = {}
  for (const [id, lignes] of Object.entries(series ?? {})) {
    out[id] = (lignes ?? []).map((l) => ({ charge: texte(l.charge), reps: texte(l.reps), ...(l.duree !== undefined ? { duree: texte(l.duree) } : {}), rpe: texte(l.rpe), fait: l.fait !== false }))
  }
  return out
}

// Notes par exercice : { [elementId]: texte } ; résultats par bloc : { [blocId]: { resultat, reps, rpe, fait, note } }
// (`reps` : « Reps en plus » d'un AMRAP)
function notesPropres(notes) {
  const out = {}
  for (const [id, t] of Object.entries(notes ?? {})) out[id] = texte(t)
  return out
}
function blocsPropres(blocs) {
  const out = {}
  for (const [id, b] of Object.entries(blocs ?? {})) {
    out[id] = { resultat: texte(b?.resultat), reps: texte(b?.reps), rpe: texte(b?.rpe), fait: b?.fait === true, note: texte(b?.note) }
    // Tours chronométrés (1er décembre 2026) : un résultat par tour et par exercice, « t2_<exercice> » (temps en secondes ou mètres)
    for (const [cle, v] of Object.entries(b ?? {})) if (/^t\d{1,2}_[\w-]{1,80}$/.test(cle)) out[id][cle] = texte(v).trim().slice(0, 20)
  }
  return out
}

// Une carte `series`, `notes` ou `blocs` vide n'est jamais envoyée : avec { merge: true }, Firestore remplacerait tout le champ
// et effacerait les notes déjà enregistrées (par exemple celles d'exercices que Marie a retirés entre-temps).
// Course : temps passé par zone Z1 à Z5 (%), toujours 5 textes
function zonesPropres(zones) {
  return Array.from({ length: 5 }, (_, i) => texte(zones?.[i]).trim())
}

const aDesSeries = (series) => series != null && Object.keys(series).length > 0

// Ajoute les cartes non vides (séries, notes, blocs) au contenu à écrire.
function ajouterCartes(out, donnees) {
  if (aDesSeries(donnees.series)) out.series = seriesPropres(donnees.series)
  if (aDesSeries(donnees.notes)) out.notes = notesPropres(donnees.notes)
  if (aDesSeries(donnees.blocs)) out.blocs = blocsPropres(donnees.blocs)
  return out
}

// Séance notée après coup (Marie, 8 décembre 2026) : le jour choisi s'il est passé (ou aujourd'hui)
// et pas avant le début du programme ; sinon aujourd'hui. Jours 'AAAA-MM-JJ'.
export function jourFait(choisi, aujourdhui, debut = '') {
  const ok = typeof choisi === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(choisi) && choisi <= aujourdhui && (!debut || choisi >= debut)
  return ok ? choisi : aujourdhui
}

// Contenu écrit (fusion) pendant la séance : statut « en cours ».
// `base` = { client, programme, seance, date, majLe } ; `donnees` = { series: { [elementId]: lignes } }
// Course : `distance`, `temps`, `fc` (FC moyenne) et `zones` (Z1 à Z5), gardés au fil de la saisie quand ils sont fournis.
export function contenuNotes(base, donnees = {}) {
  const out = { client: base.client, programme: base.programme, seance: base.seance, date: base.date, statut: 'en cours', majLe: base.majLe }
  if (donnees.distance != null) out.distance = texte(donnees.distance).trim()
  if (donnees.temps != null) out.temps = texte(donnees.temps).trim()
  if (donnees.fc != null) out.fc = texte(donnees.fc).trim()
  if (donnees.zones != null) out.zones = zonesPropres(donnees.zones)
  return ajouterCartes(out, donnees)
}

// Correction d'une séance déjà faite (16 novembre 2026) : seulement ce que le coaché a noté (séries, notes, blocs, course),
// jamais le statut, la date ni l'heure de fin.
// `aujourdhui` : pour accepter un changement de jour (`donnees.date`, jamais dans le futur ni avant `donnees.debut`)
export function contenuCorrection(donnees = {}, aujourdhui = '') {
  const out = {}
  if (aujourdhui && donnees.date && jourFait(donnees.date, aujourdhui, donnees.debut) === donnees.date) out.date = donnees.date
  if (donnees.distance != null) out.distance = texte(donnees.distance).trim()
  if (donnees.temps != null) out.temps = texte(donnees.temps).trim()
  if (donnees.fc != null) out.fc = texte(donnees.fc).trim()
  if (donnees.zones != null) out.zones = zonesPropres(donnees.zones)
  return ajouterCartes(out, donnees)
}

// Contenu écrit (fusion) à la « Fin de séance » : statut « terminée », bilan du client, séries éventuelles.
// `fin.date` : jour choisi par le coaché (séance notée après coup), `fin.debut` : début du programme (8 décembre 2026)
export function contenuFin(base, fin = {}) {
  const out = {
    client: base.client,
    programme: base.programme,
    seance: base.seance,
    date: jourFait(fin.date, base.date, fin.debut),
    statut: 'terminée',
    // course : 5 à 10 choisi à la fin ; renfo : moyenne des RPE des exercices, au dixième (18 décembre 2026)
    effort: Number.isFinite(fin.effort) && fin.effort >= 1 && fin.effort <= 10 ? Math.round(fin.effort * 10) / 10 : null,
    ressenti: RESSENTIS.includes(fin.ressenti) ? fin.ressenti : '',
    commentaire: texte(fin.commentaire).trim(),
    distance: texte(fin.distance).trim(),
    temps: texte(fin.temps).trim(),
    majLe: base.majLe,
  }
  if (fin.fc != null) out.fc = texte(fin.fc).trim()
  if (fin.zones != null) out.zones = zonesPropres(fin.zones)
  return ajouterCartes(out, fin)
}

// Texte d'évolution d'une courbe de charges (maquette validée par Marie)
export function evolutionCharges(points) {
  if (points.length < 2) return 'Une seule séance notée sur la période'
  const n = (v) => parseFloat(String(v).replace(',', '.'))
  const ecart = Math.round((n(points[points.length - 1].charge) - n(points[0].charge)) * 10) / 10
  if (ecart > 0) return `+${fr(ecart)} kg sur la période`
  if (ecart < 0) return 'Plus léger qu’en début de période'
  return 'Charge stable sur la période'
}

// Statut affiché d'une séance du programme : 'Faite', 'En cours' (séries déjà notées) ou 'À faire'
export function statutSeance(seancesFaites, programmeId, seanceId) {
  const sf = (seancesFaites ?? []).find((s) => s.programme === programmeId && s.seance === seanceId)
  if (!sf) return 'À faire'
  return sf.statut === 'terminée' ? 'Faite' : 'En cours'
}

// Exercices des programmes publiés : élément → exercice de la banque, et nom de chaque exercice (le plus récent)
export function exercicesDe(programmes) {
  const exoIdParElement = new Map()
  const noms = new Map()
  for (const p of programmes) {
    for (const sem of p.semaines ?? []) {
      for (const s of sem.seances ?? []) {
        for (const b of s.blocs ?? []) {
          for (const el of b.elements ?? []) {
            if (!el.exoId) continue
            exoIdParElement.set(el.id, el.exoId)
            if (!noms.has(el.exoId)) noms.set(el.exoId, el.nom)
          }
        }
      }
    }
  }
  return { exoIdParElement, noms }
}

// Durée saisie (« 45 » → « 45 s », « 1:30 » ou « 2 min » restent tels quels) ; vide si rien
// `element` (facultatif) : un exercice qui se mesure en distance affiche des mètres au lieu de secondes
export function texteDuree(v, element) {
  const t = String(v ?? '').trim()
  if (enDistance(element)) return /^\d+([.,]\d+)?$/.test(t) ? `${t} m` : t
  // une durée : « 45 » → « 45 s », « 30'' » → « 30 s », « 1'30 » → « 1 min 30 » (Marie, 19 décembre 2026)
  if (/^\d+([.,]\d+)?$/.test(t)) return `${t} s`
  return /['"]/.test(normaliserTemps(t)) ? texteSaisie(t, 's') : t
}
// Un exercice se mesure en répétitions (par défaut), en durée (gainage…) ou en distance (25 novembre 2026).
// La distance suit le même chemin que la durée (valeur notée dans `duree`), seule l'unité change.
export const enDistance = (element) => element?.mesure === 'distance'
export const enDuree = (element) => element?.mesure === 'duree' || enDistance(element)
export const nomMesure = (element) => (enDistance(element) ? 'Distance' : element?.mesure === 'duree' ? 'Durée' : 'Reps')

// « 60 kg × 5 @8 » ; une série non cochée « Fait » par le client : « non faite »
export function texteSerie(l) {
  if (l.fait === false) return 'non faite'
  const charge = String(l.charge ?? '').trim()
  const reps = String(l.reps ?? '').trim()
  const duree = texteDuree(l.duree)
  const rpe = String(l.rpe ?? '').trim()
  let t = duree ? (charge ? `${duree} à ${fr(charge)} kg` : duree)
    : charge && reps ? `${fr(charge)} kg × ${reps}` : charge ? `${fr(charge)} kg` : reps ? `${reps} rép.` : 'à compléter'
  if (rpe) t += ` @${fr(rpe)}`
  return t
}

// Exercices notés pendant une séance, avec leur nom ; un exercice qui n'est plus dans le programme est signalé.
export function detailSeance(seanceDuProgramme, series) {
  const notes = series ?? {}
  return fusionnerNotes(seanceDuProgramme ?? { blocs: [] }, notes)
    .filter((x) => x.element === null || notes[x.element.id]) // fusionnerNotes pré-remplit : on ne garde que ce qui a été noté
    .map((x, i) => ({
      cle: x.element?.id ?? `retire-${i}`,
      nom: x.element ? x.element.nom : 'Exercice retiré du programme',
      retire: !x.element,
      lignes: x.lignes,
    }))
}

// ---------- Écran de la séance (maquette de Marie) ----------

const SANS_CHARGE = /ergom|poids du corps/i
const estZero = (v) => String(v ?? '').trim() !== '' && parseFloat(String(v).replace(',', '.')) === 0
// Case kg d'une série (Marie, 3 décembre 2026) : en répétitions, toujours ; en durée, même sans charge prévue (Marie laisse
// souvent la personne choisir), sauf « 0 » (poids du corps, voulu par Marie). En distance (course, rameur…) : seulement si
// une charge est prévue (traîneau…). Avant le 2 décembre 2026, un exercice en durée n'avait jamais de case kg.
export const chargeANoterSerie = (el) => {
  if (!enDuree(el)) return true // en répétitions : comme avant, toujours
  if (estZero(el?.charge)) return false
  return el?.mesure === 'distance' ? String(el?.charge ?? '').trim() !== '' : true
}
const rempli = (v) => String(v ?? '').trim() !== ''

// Ce que Marie a prévu pour un exercice, comme la maquette :
// séries classiques → { prescription: '4 × 5 · 90 kg', details: 'Repos 2 min · Tempo 3-1-1' } ;
// autres formats → { prescription: '12 reps · 20 kg', details: '' }. Charge 0 : « poids du corps ».
// Fourchette de répétitions (20 novembre 2026) : Marie écrit « 8-10 » (ou « 8 à 10 ») et le coaché note ce qu'il a fait.
const FOURCHETTE = /^\s*(\d+)\s*(?:-|–|—|à|a)\s*(\d+)\s*$/i
export const estFourchette = (reps) => FOURCHETTE.test(String(reps ?? ''))
// « 8-10 » → « 8 à 10 » ; le reste ne change pas
export function texteReps(reps) {
  const m = FOURCHETTE.exec(String(reps ?? ''))
  return m ? `${m[1]} à ${m[2]}` : String(reps ?? '').trim()
}
// Ce qu'une série reprend par défaut : jamais une fourchette (le coaché doit dire combien il en a fait)
const repsParDefaut = (element) => (rempli(element?.reps) && !estFourchette(element.reps) ? String(element.reps) : '')

export function lignesExercice(element, enSeries = true) {
  const e = element ?? {}
  // « 3 × 20 m par côté » : écrit dans la séance dès que « Par côté » est coché (Marie, 18 décembre 2026)
  const cote = (t) => parCote(e, t)
  const charge = estZero(e.charge) ? 'poids du corps'
    : rempli(e.charge) ? `${fr(String(e.charge).trim())} kg`
      : rempli(e.pct) ? `${fr(String(e.pct).trim())} % de 1RM` : ''
  if (!enSeries) {
    const reps = String(e.reps ?? '').trim()
    const r = enDuree(e) ? texteDuree(reps, e) : /^\d+$/.test(reps) || estFourchette(reps) ? `${texteReps(reps)} reps` : reps
    return { prescription: [r && cote(r), charge].filter(Boolean).join(' · '), details: '' }
  }
  const n = String(e.series ?? '').trim()
  const reps = enDuree(e) ? texteDuree(e.reps, e) : texteReps(e.reps)
  const volume = n && reps ? cote(`${n} × ${reps}`) : n ? `${n} séries` : reps ? cote(enDuree(e) ? reps : `${reps} reps`) : ''
  const details = [
    rempli(e.repos) && `Repos ${texteRepos(e.repos)}`,
    rempli(e.tempo) && `Tempo ${String(e.tempo).trim()}`,
    rempli(e.rpe) && `RPE ${fr(String(e.rpe).trim())}`,
  ].filter(Boolean).join(' · ')
  return { prescription: [volume, charge || (volume ? 'charge libre' : '')].filter(Boolean).join(' · '), details }
}

// Champs de « Mon résultat » d'un bloc (maquette) : [{ cle, label, aide }] ; `cle` = champ de `blocs[blocId]`.
// EMOM : minutes réussies « sur {durée} » ; AMRAP : tours complets et reps en plus ; TABATA, HIIT : tours faits « sur {tours} ».
export function champsResultat(bloc) {
  const f = bloc?.format
  // EMOM, TABATA, HIIT : le chrono fait tout, rien à noter à part les charges (Marie, 28 novembre 2026)
  // EMOM « Toutes les » : une seule question à la fin du bloc, le tour lâché ou « tous finis » (Marie, 20 décembre 2026)
  if (f === 'emom' && toursEmom(bloc) > 0) {
    const n = toursEmom(bloc)
    return [{ cle: 'resultat', label: 'À quel tour n’avez-vous pas fini avant le top\u00a0?', aide: '', choix: ['tous', ...Array.from({ length: n }, (_, i) => String(i + 1))] }]
  }
  if (f === 'emom') return []
  // AMRAP : seulement les tours complets, obligatoires (Marie, 25 novembre 2026 : plus de « reps en plus »)
  if (f === 'amrap') return [{ cle: 'resultat', label: 'Tours complets', aide: '' }]
  // Fractionné : le chrono compte les tours, rien à noter (Marie, 27 novembre 2026 : « ce n'est pas un AMRAP »)
  if (f === 'fractionne' || f === 'tours') return []
  if (enIntervalles(f)) return []
  // Continu et Intervalles (Marie, 23 novembre 2026) : le coaché note le bloc entier, une seule fois
  if (f === 'continu' || f === 'intervalles') {
    return [
      { cle: 'temps', label: 'Temps', aide: 'h:mm:ss', mode: 'text' },
      { cle: 'distance', label: 'Distance (km)', aide: '', mode: 'decimal' },
      { cle: 'allure', label: 'Allure (/km)', aide: 'min:s', mode: 'text' },
      { cle: 'fc', label: 'FC moyenne', aide: 'bpm', mode: 'numeric' },
    ]
  }
  return []
}

// Un exercice d'un bloc EMOM ou AMRAP a un champ « Charge (kg) », sauf au poids du corps (maquette)
// Circuits : la charge de chaque exercice se note une fois, à la fin du chrono (EMOM, AMRAP, TABATA, Fractionné : Marie, 27 novembre 2026)
export function avecChargeSeule(bloc, element) {
  if (!['emom', 'amrap', 'tabata', 'fractionne', 'hiit'].includes(bloc?.format) || estZero(element?.charge)) return false
  // ergomètre ou poids du corps : pas de case kg, en distance comme en durée, sauf charge prévue (Marie, 20 décembre 2026)
  return String(element?.charge ?? '').trim() !== '' || !SANS_CHARGE.test(String(element?.materiel ?? ''))
}

// '0:30:00' → 1800 s ; '30:00' → 1800 s ; sinon null
export function secondes(temps) {
  const p = String(temps ?? '').trim().split(':')
  if (p.length < 2 || p.length > 3 || p.some((x) => !/^\d+$/.test(x))) return null
  const n = p.map(Number)
  return p.length === 3 ? n[0] * 3600 + n[1] * 60 + n[2] : n[0] * 60 + n[1]
}

// Allure et vitesse d'une sortie (maquette) : { allure: '6:40 /km', vitesse: '9,0 km/h' }, '–' si incalculable
export function allureVitesse(distance, temps) {
  const d = parseFloat(String(distance ?? '').replace(',', '.'))
  const s = secondes(temps)
  if (!(d > 0) || !s) return { allure: '–', vitesse: '–' }
  const spk = Math.round(s / d)
  const m = Math.floor(spk / 60)
  const r = spk % 60
  return { allure: `${m}:${r < 10 ? '0' : ''}${r} /km`, vitesse: `${fr((d / (s / 3600)).toFixed(1))} km/h` }
}

// Ligne de série après une saisie (maquette + règle « modifier une série la coche ») :
// la série est cochée et les cases vides reprennent ce que Marie a prévu.
export function saisirSerie(ligne, cle, valeur, element) {
  const mesure = enDuree(element) ? 'duree' : 'reps' // la durée est notée dans `duree`, les répétitions dans `reps`
  const prevu = { charge: rempli(element?.charge) ? String(element.charge) : '', [mesure]: mesure === 'reps' ? repsParDefaut(element) : (rempli(element?.reps) ? String(element.reps) : '') }
  if (cle === 'fait') {
    if (!valeur) return { ...ligne, fait: false }
    return { ...ligne, fait: true, charge: rempli(ligne.charge) ? ligne.charge : prevu.charge, [mesure]: rempli(ligne[mesure]) ? ligne[mesure] : prevu[mesure] }
  }
  const out = { ...ligne, [cle]: valeur, fait: true }
  for (const k of ['charge', mesure]) if (k !== cle && !rempli(out[k])) out[k] = prevu[k]
  return out
}

// « Série faite » de l'écran un-exercice-à-la-fois (téléphone) : la série prend d'un coup les valeurs saisies (répétitions ou durée,
// charge, RPE) et est cochée. Une valeur laissée vide reprend ce que Marie a prévu.
export function serieTerminee(ligne, valeurs, element) {
  const cle = enDuree(element) ? 'duree' : 'reps'
  const prevu = { reps: cle === 'reps' ? repsParDefaut(element) : (rempli(element?.reps) ? String(element.reps) : ''), charge: rempli(element?.charge) ? String(element.charge) : '' }
  const choisi = (v, p) => (rempli(v) ? String(v).trim() : p)
  return {
    ...ligne,
    charge: choisi(valeurs?.charge, prevu.charge),
    [cle]: choisi(valeurs?.reps, prevu.reps),
    rpe: rempli(valeurs?.rpe) ? String(valeurs.rpe).trim() : (ligne?.rpe ?? ''),
    fait: true,
  }
}

// ---------- Séance guidée bloc par bloc (15 novembre 2026) ----------

// Avancement de chaque bloc : séries cochées « Fait » (blocs en séries) ou « Bloc fait » (EMOM, AMRAP…).
// lignes(el) : séries de l'élément ; resultats : { [blocId]: { fait } }.
// Renvoie { blocs: [{ id, lettre, faites, total, complet }], faites, total }.
export function progressionBlocs(blocs, lignes, resultats = {}) {
  const liste = (blocs ?? []).map((b) => {
    if (!estEnSeries(b.format)) {
      const fait = !!resultats?.[b.id]?.fait
      return { id: b.id, lettre: b.lettre, faites: fait ? 1 : 0, total: 1, complet: fait }
    }
    let faites = 0; let total = 0
    for (const el of b.elements ?? []) {
      const ls = lignes(el) ?? []
      total += ls.length
      faites += ls.filter((l) => l?.fait).length
    }
    return { id: b.id, lettre: b.lettre, faites, total, complet: total > 0 && faites === total }
  })
  return { blocs: liste, faites: liste.reduce((t, b) => t + b.faites, 0), total: liste.reduce((t, b) => t + b.total, 0) }
}

// Bloc à ouvrir en arrivant : le premier qui n'est pas complet (sinon le premier)
export function premierBlocAFaire(progression) {
  const i = (progression?.blocs ?? []).findIndex((b) => !b.complet)
  return i < 0 ? 0 : i
}

// Temps de repos saisi par Marie, en secondes : « 90 », « 90 s », « 1:30 », « 1 min 30 », « 2 min » ; sinon null
// « 90 » → « 90 s » ; « 1:30 » ou « 2 min » restent comme Marie les a écrits ; vide → ''
// Repos écrit en minutes (Marie, 26 novembre 2026) : « 1 min 30 », « 2 min », « 45 s »
export function texteRepos(repos) {
  const t = String(repos ?? '').trim()
  if (!t) return ''
  const s = secondesRepos(t)
  if (s === null) return t
  if (s < 60) return `${s} s`
  const m = Math.floor(s / 60), r = s % 60
  return r ? `${m} min ${String(r).padStart(2, '0')}` : `${m} min`
}

// Apostrophes (Marie, 19 décembre 2026) : 1' = une minute, 30'' = 30 secondes, y compris les apostrophes courbes de l'iPhone
export function normaliserTemps(v) {
  return String(v ?? '').replace(/[’‘′´`]/g, "'").replace(/[”“″]/g, '"').replace(/''/g, '"')
}

export function secondesRepos(repos) {
  const t = normaliserTemps(repos).trim().toLowerCase().replace(',', '.')
  if (!t) return null
  let m = t.match(/^(\d+):(\d{1,2})$/)
  if (m) return Number(m[1]) * 60 + Number(m[2])
  m = t.match(/^(\d+(?:\.\d+)?)\s*(?:min|mn|m|')\s*(\d+)?\s*(?:s|sec|")?$/)
  if (m) return Math.round(Number(m[1]) * 60) + (m[2] ? Number(m[2]) : 0)
  m = t.match(/^(\d+)\s*(?:s|sec|secondes?|")$/)
  if (m) return Number(m[1])
  // un nombre seul : des minutes (« 1,5 », « 2 ») depuis le 26 novembre 2026 ; au-delà de 15, c'est un ancien repos en secondes (« 90 »)
  m = t.match(/^(\d+(?:\.\d+)?)$/)
  if (m) return Number(m[1]) <= 15 ? Math.round(Number(m[1]) * 60) : Math.round(Number(m[1]))
  return null
}

// 72 → « 1:12 »
export function minutesSecondes(s) {
  const n = Math.max(0, Math.ceil(s))
  return `${Math.floor(n / 60)}:${String(n % 60).padStart(2, '0')}`
}

// Étapes du chrono d'un bloc Fractionné (Marie, 27 novembre 2026) : pour chaque tour, chaque exercice en effort puis en repos ;
// à la fin d'un tour, le repos entre les tours (s'il est prévu) remplace le repos ; rien après le dernier exercice du dernier tour.
// [{ type: 'effort' | 'repos' | 'tour', secondes, tour (1…), exo (indice) }]
// EMOM (Marie, 28 novembre 2026) : une étape par minute, exercice après exercice ; TABATA / HIIT : un exercice par intervalle,
// effort puis repos, sur le nombre de tours prévu. `tour` : la minute (EMOM) ou l'intervalle (TABATA).
// Durée tapée dans une case dont l'unité par défaut est `unite` ('s' ou 'min') : « 30 » = 30 s (ou 30 min),
// sinon comme un repos (« 1' », « 30'' », « 1 min 30 », « 1:30 ») ; vide ou illisible → null
export function secondesSaisie(v, unite = 's') {
  const t = normaliserTemps(v).trim().replace(',', '.')
  if (!t) return null
  if (/^\d+(?:\.\d+)?$/.test(t)) return Math.round(Number(t) * (unite === 'min' ? 60 : 1))
  if (unite === 'min' && /^\d+(?:\.\d+)?\s*min$/i.test(t)) return Math.round(parseFloat(t) * 60)
  return secondesRepos(t)
}

// La même durée, écrite pour l'affichage : « 30 s », « 8 min », « 1 min 30 » ; illisible → tel que saisi
export function texteSaisie(v, unite = 's') {
  const s = secondesSaisie(v, unite)
  if (s === null) return String(v ?? '').trim()
  if (s < 60) return `${s} s`
  const m = Math.floor(s / 60), r = s % 60
  return r ? `${m} min ${String(r).padStart(2, '0')}` : `${m} min`
}

export function etapesChrono(bloc) {
  const n = (bloc?.elements ?? []).length
  if (!n) return []
  if (bloc?.format === 'fractionne') return etapesFractionne(bloc)
  if (bloc?.format === 'emom' && toursEmom(bloc) !== null) {
    const cycle = secondesSaisie(bloc.toutesLes, 'min')
    return Array.from({ length: Math.min(120, toursEmom(bloc)) }, (_, t) => ({ type: 'effort', secondes: cycle, tour: t + 1, exo: -1 }))
  }
  if (bloc?.format === 'emom') {
    const minutes = Math.min(120, Math.round((secondesSaisie(bloc.duree, 'min') ?? 0) / 60))
    return Array.from({ length: minutes }, (_, m) => ({ type: 'effort', secondes: 60, tour: m + 1, exo: m % n }))
  }
  if (bloc?.format === 'tabata' || bloc?.format === 'hiit') {
    const travail = secondesSaisie(bloc.travail, 's') ?? 0
    const repos = secondesSaisie(bloc.repos, 's') ?? 0
    const tours = Math.min(100, parseInt(bloc.tours, 10) || 0)
    const etapes = []
    if (travail <= 0) return etapes
    for (let t = 1; t <= tours; t++) {
      etapes.push({ type: 'effort', secondes: travail, tour: t, exo: (t - 1) % n })
      if (t < tours && repos > 0) etapes.push({ type: 'repos', secondes: repos, tour: t + 1, exo: t % n })
    }
    return etapes
  }
  return []
}

export function etapesFractionne(bloc) {
  const n = (bloc?.elements ?? []).length
  const travail = secondesSaisie(bloc?.travail, 's') ?? 0
  const repos = secondesSaisie(bloc?.repos, 's') ?? 0
  const tours = Math.min(50, parseInt(bloc?.tours, 10) || 1)
  const entre = secondesRepos(bloc?.reposTour) ?? 0
  const etapes = []
  if (!n || travail <= 0) return etapes
  for (let t = 1; t <= tours; t++) {
    for (let i = 0; i < n; i++) {
      etapes.push({ type: 'effort', secondes: travail, tour: t, exo: i })
      const finTour = i === n - 1
      if (finTour && t === tours) continue
      if (finTour && entre > 0) etapes.push({ type: 'tour', secondes: entre, tour: t, exo: 0 })
      else if (repos > 0) etapes.push({ type: 'repos', secondes: repos, tour: finTour ? t + 1 : t, exo: finTour ? 0 : i + 1 })
    }
  }
  return etapes
}

// Aperçu de la séance (Marie, 20 décembre 2026) : il s'ouvre quand on touche une séance à faire, et toujours avant le
// début du programme ; une séance en cours ou faite s'ouvre directement
export const avecApercu = ({ commence, statut }) => !commence || statut === 'À faire'

// « 4 × 10 », « 3 × 8 à 10 », « 3 × 45 s » (« 00:45 », « 45 », « 45'' »), « 3 × 400 m » ; hors séries (EMOM…) les répétitions seules
export function doseApercu(el, bloc) {
  const t = String(el?.reps ?? '').trim()
  let r = texteReps(t)
  if (t && el?.mesure === 'distance') r = /^\d+([.,]\d+)?$/.test(t) ? `${t} m` : t
  else if (t && el?.mesure === 'duree' && secondesSaisie(t, 's') !== null) r = texteSaisie(t, 's')
  if (!estEnSeries(bloc?.format)) return parCote(el, r)
  return parCote(el, [el?.series, r].filter(Boolean).join(' × '))
}

// EMOM « Toutes les » (Marie, 20 décembre 2026, séance « C2 · Endurance ») : toutes les 2 min, tous les exercices du bloc,
// puis repos jusqu'au top suivant. Nombre de tours = durée ÷ « toutes les », arrondi en dessous ; null sans « toutes les ».
export function toursEmom(bloc) {
  const cycle = secondesSaisie(bloc?.toutesLes, 'min')
  if (!(cycle > 0)) return null
  return Math.floor((secondesSaisie(bloc?.duree, 'min') ?? 0) / cycle)
}
// Le résultat noté : « tous » ou le numéro du tour pas fini avant le top
export function texteTop(v) {
  const t = String(v ?? '').trim()
  if (!t) return ''
  return t === 'tous' ? 'Tous les tours finis' : `Pas fini au tour ${t}`
}
