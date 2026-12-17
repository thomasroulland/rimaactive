// Bilan du bloc (Marie, 8 décembre 2026, maquette A) : tout ce que la personne a fait sur un programme,
// exercice par exercice et semaine par semaine, pour analyser le bloc et préparer le suivant. Calcul pur.
import { comparerSeance } from './ecarts.js'
import { chargeParMainEl, libelleMateriel } from './banque.js'
import { seancesComptees } from './calculs.js'
import { nouveauxRecords } from './records.js'
import { enDistance, enDuree, estEnSeries, exercicesDe, fr, lignesExercice, resumeFormat, texteDuree } from './seances.js'

const rempli = (v) => String(v ?? '').trim() !== ''
const nombre = (v) => (rempli(v) ? parseFloat(String(v).trim().replace(',', '.')) : NaN)
const arrondi = (n) => Math.round(n * 10) / 10
const repsPrevues = (reps) => { const m = /^(\d+)/.exec(String(reps ?? '').trim()); return m ? Number(m[1]) : null }
// « 7-8 » → 8 (borne haute), « 7 » → 7
// volume d'un exercice en durée ou distance : « 90 s » → « 1 min 30 », mètres tels quels
const texteVolumeDuree = (n, el) => {
  if (enDistance(el)) return `${fr(n)} m`
  const m = Math.floor(n / 60); const r = Math.round(n % 60)
  return m ? `${m} min${r ? ` ${r}` : ''}` : `${fr(n)} s`
}
const identite = (el) => el.exoId || `nom:${String(el.nom ?? '').trim().toLowerCase()}`
// sous le nom : le matériel seulement (« 1 KB », « 2 haltères »…), les séries sont dans les semaines (Marie, 9 décembre 2026)
const materielDe = (el) => (el.materiel && el.materiel !== 'À préciser' ? libelleMateriel(el) : '')
// lettre ou numéro de la séance pris dans son titre : « A - Upper », « C », « Séance B », « 2 · Course » (Marie, 17 décembre 2026)
export function lettreSeance(titre) {
  const t = String(titre ?? '').trim()
  const m = /^séance\s+([a-z]|\d{1,2})(?![\p{L}\d])/iu.exec(t) || /^([A-Z]|\d{1,2})(?=\s*(?:[-–—·:.)]|$))/u.exec(t)
  return m ? m[1].toUpperCase() : null
}
const rpeNombre = (v) => Math.max(0, ...String(v ?? '').replace(',', '.').split(/-|–/).map(Number).filter((x) => !Number.isNaN(x)))

// Une occurrence d'un exercice en séries dans une séance faite
function caseSeries(el, lignes, rpeSemaine) {
  const prevu = lignesExercice(el, true).prescription.replace(' · charge libre', '')
  const rpeVise = String(el.rpe ?? '').trim() || String(rpeSemaine ?? '').trim()
  const faites = (lignes ?? []).filter((l) => l && l.fait !== false)
  if (!faites.length) return { prevu, fait: [], rpe: '', rpeVise, tonnage: 0, charge: NaN, pasFaite: true }
  const duree = enDuree(el)
  const rp = duree ? null : repsPrevues(el.reps)
  const charges = faites.map((l) => nombre(l.charge))
  const memeCharge = charges.every((c) => c === charges[0] || (Number.isNaN(c) && Number.isNaN(charges[0])))
  const fait = faites.map((l, i) => {
    const m = duree ? texteDuree(l.duree || l.reps, el) : String(l.reps ?? '').trim()
    return { texte: m || '✓', manque: rp !== null && /^\d+$/.test(String(l.reps ?? '').trim()) && Number(l.reps) < rp, charge: memeCharge ? '' : (Number.isNaN(charges[i]) ? '' : fr(charges[i])) }
  })
  const n = parseInt(String(el.series ?? '').trim(), 10)
  const seriesManquees = n > 0 && faites.length < n ? n - faites.length : 0
  const tonnage = duree ? 0 : faites.reduce((t, l) => { const c = nombre(l.charge); const r = nombre(l.reps); return c > 0 && r > 0 ? t + c * r : t }, 0)
  const chargesOk = charges.filter((c) => c > 0)
  // volume = toutes les répétitions faites (ou le temps / la distance) ; charges série par série si elles changent (Marie, 9 décembre 2026)
  const total = faites.reduce((t, l) => { const v = nombre(duree ? (l.duree || l.reps) : l.reps); return v > 0 ? t + v : t }, 0)
  const volume = total > 0 ? (duree ? texteVolumeDuree(arrondi(total), el) : `${fr(arrondi(total))} rép.`) : ''
  const chargesTexte = !chargesOk.length ? '' : memeCharge ? `${fr(charges[0])} kg` : `${charges.map((c) => (Number.isNaN(c) ? '–' : fr(c))).join('-')} kg`
  return {
    prevu, fait, seriesManquees, volume, chargesTexte,
    chargeCommune: memeCharge && charges[0] > 0 ? fr(charges[0]) : '',
    chargeMoins: memeCharge && charges[0] > 0 && nombre(el.charge) > charges[0], // moins lourd que prévu : en vermillon
    rpe: faites.map((l) => String(l.rpe ?? '').trim()).find(Boolean) ?? '',
    rpeVise, tonnage: arrondi(tonnage), charge: chargesOk.length ? Math.max(...chargesOk) : NaN, pasFaite: false,
  }
}

// { nbSemaines, resume, lignes (triées par séance : ligne.seance = 1, 2…), seances [{ numero, titre }], commentaires } — voir le plan du 8 décembre 2026
export function bilanBloc(programme, seancesFaites, toutes = seancesFaites) {
  const semaines = programme?.semaines ?? []
  const terminees = (seancesFaites ?? []).filter((sf) => sf.programme === programme?.id && sf.statut === 'terminée')
  const faiteDe = new Map(terminees.map((sf) => [sf.seance, sf]))
  const lignes = new Map() // clé → ligne
  const commentaires = []
  let prevues = 0; let tonnageTotal = 0; const tonnageSem = []; const efforts = []
  // une ligne par exercice et par séance (1re séance de la semaine, 2e…), dans l'ordre des séances (Marie, 9 décembre 2026)
  // séances regroupées par leur lettre (A, B, C…) quand le titre en a une, sinon par leur place dans la semaine :
  // une séance B sautée ne décale plus la séance C (Marie, 17 décembre 2026)
  const ligne = (g, ordre, cle, nom, sousTitre) => {
    const k = `${g}|${cle}`
    if (!lignes.has(k)) lignes.set(k, { cle: k, seance: g, ordre, nom, sousTitre, semaines: semaines.map(() => []) })
    return lignes.get(k)
  }
  const groupes = new Map() // g → { lettre, rang, titre }

  semaines.forEach((sem, w) => {
    let tonSem = 0
    const comptees = seancesComptees(sem)
    prevues += comptees.length
    comptees.forEach((seance, rang) => {
      const lettre = lettreSeance(seance.titre)
      const g = lettre ? `L:${lettre}` : `R:${rang}`
      // le titre le plus récent du groupe
      groupes.set(g, { lettre, rang, titre: String(seance.titre ?? '').trim() || groupes.get(g)?.titre || '' })
      const sf = faiteDe.get(seance.id)
      if (sf && Number.isFinite(sf.effort)) efforts.push(sf.effort)
      const cmp = sf ? new Map(comparerSeance(seance, sf).lignes.map((l) => [l.cle, l])) : new Map()
      // place de chaque exercice : d'abord le même exercice que les semaines d'avant, sinon l'exercice qu'il remplace
      // à la même place dans la séance, sinon une nouvelle ligne (Marie, 16 décembre 2026)
      const placeExo = new Map()
      const exos = (seance.blocs ?? []).flatMap((bloc, nb) => (estEnSeries(bloc.format) ? (bloc.elements ?? []).map((el, ne) => ({ el, pos: nb * 100 + ne })) : []))
        .filter(({ el }) => rempli(el.nom) || el.exoId)
      const identsSemaine = new Set(exos.map(({ el }) => identite(el)))
      const prises = new Set()
      const lignesRang = () => [...lignes.values()].filter((l) => l.seance === g && !l.autre)
      const poser = (el, l) => { placeExo.set(el.id, l); prises.add(l); l.idents.add(identite(el)); l.nom = el.nom || 'Exercice'; l.sousTitre = materielDe(el); l.identActuelle = identite(el) }
      for (const { el } of exos) {
        const l = lignesRang().find((x) => !prises.has(x) && x.idents.has(identite(el)))
        if (l) poser(el, l)
      }
      for (const { el, pos } of exos) {
        if (placeExo.has(el.id)) continue
        let l = lignesRang().find((x) => !prises.has(x) && x.pos === pos && ![...x.idents].some((i) => identsSemaine.has(i)))
        if (!l) { l = ligne(g, pos, `exo:${el.id}`, el.nom || 'Exercice', ''); l.idents = new Set() }
        poser(el, l)
        l.pos = pos
      }
      // rangées dans l'ordre de la dernière séance prévue
      for (const { el, pos } of exos) { placeExo.get(el.id).pos = pos; placeExo.get(el.id).ordre = pos }
      ;(seance.blocs ?? []).forEach((bloc, nb) => {
        if (estEnSeries(bloc.format)) {
          ;(bloc.elements ?? []).forEach((el) => {
            if (!rempli(el.nom) && !el.exoId) return
            const l = placeExo.get(el.id)
            const c = sf ? caseSeries(el, sf.series?.[el.id], sem.rpe) : { prevu: lignesExercice(el, true).prescription.replace(' · charge libre', ''), fait: null, rpe: '', rpeVise: String(el.rpe ?? '').trim() || String(sem.rpe ?? '').trim(), tonnage: 0, charge: NaN }
            // le nom de l'exercice fait cette semaine-là : il peut changer d'une semaine à l'autre (Marie, 16 décembre 2026)
            c.ident = identite(el); c.nom = el.nom || 'Exercice'; c.materiel = materielDe(el)
            l.semaines[w].push(c)
            tonSem += c.tonnage
            const note = String(sf?.notes?.[el.id] ?? '').trim()
            if (note) commentaires.push({ semaine: w + 1, seance: g, quoi: el.nom, texte: note })
          })
        } else {
          const r = cmp.get(bloc.id)
          const l = ligne(g, nb * 100, `bloc:${bloc.format}:${(bloc.elements ?? []).map((e) => e.exoId || e.nom).join('+')}`, resumeFormat(bloc), (bloc.elements ?? []).map((e) => e.nom).filter(Boolean).join(', '))
          l.autre = true
          // charges notées à la fin du chrono, exercice par exercice (Marie, 16 décembre 2026)
          const chargesCircuit = sf ? (bloc.elements ?? []).map((e) => {
            const c = nombre(sf.series?.[e.id]?.[0]?.charge)
            return c > 0 ? { nom: e.nom || 'Exercice', texte: `${fr(c)} kg${chargeParMainEl(e) ? '/main' : ''}` } : null
          }).filter(Boolean) : []
          if (chargesCircuit.length) l.avecCharges = true
          l.semaines[w].push({ chargesCircuit, prevu: resumeFormat(bloc), autre: true, fait: sf ? (r?.fait || '') : null, manque: r?.statut === 'moins', pasFaite: sf ? (!r || r.statut === 'pas-fait') : false, rpe: String(sf?.blocs?.[bloc.id]?.rpe ?? '').trim(), rpeVise: String(sem.rpe ?? '').trim(), tonnage: 0, charge: NaN })
          const note = String(sf?.blocs?.[bloc.id]?.note ?? sf?.notes?.[bloc.id] ?? '').trim()
          if (note) commentaires.push({ semaine: w + 1, seance: g, quoi: resumeFormat(bloc), texte: note })
        }
      })
      if (sf && rempli(sf.commentaire)) commentaires.push({ semaine: w + 1, seance: g, quoi: 'fin de séance', texte: String(sf.commentaire).trim() })
    })
    tonnageSem.push(arrondi(tonSem)); tonnageTotal += tonSem
  })

  // bilan de chaque exercice : charge de la première à la dernière semaine faite, RPE de la première à la dernière
  for (const l of lignes.values()) {
    // exercice changé en cours de bloc : le bilan part de la semaine où l'exercice actuel a commencé (Marie, 16 décembre 2026)
    const duMeme = (c) => l.autre || !l.identActuelle || c.ident === l.identActuelle
    const toutesFaites = l.semaines.map((cases, w) => ({ w, n: cases.filter((c) => c.fait && !c.pasFaite).length }))
    const faites = l.semaines.map((cases) => cases.filter((c) => c.fait && !c.pasFaite && duMeme(c))).filter((cases) => cases.length)
    const debut = l.semaines.findIndex((cases) => cases.some((c) => c.fait && !c.pasFaite && duMeme(c)))
    const depuis = debut > 0 && toutesFaites.some(({ w, n }) => w < debut && n > 0) ? debut + 1 : null
    const premiere = faites[0]; const derniere = faites[faites.length - 1]
    const ch = (cases) => Math.max(...cases.map((c) => c.charge).filter((x) => x > 0), -Infinity)
    const delta = premiere && derniere && faites.length > 1 && ch(premiere) > 0 && ch(derniere) > 0 ? arrondi(ch(derniere) - ch(premiere)) : null
    const rp = (cases) => cases.map((c) => c.rpe).find(Boolean) ?? ''
    const ton = (cases) => cases.reduce((t, c) => t + (c.tonnage || 0), 0)
    l.bilan = {
      charge: delta,
      rpe: premiere && derniere && faites.length > 1 && rp(premiere) && rp(derniere) ? [rp(premiere), rp(derniere)] : null,
      tonnage: premiere && derniere && faites.length > 1 && ton(premiere) > 0 && ton(derniere) > 0 ? [arrondi(ton(premiere)), arrondi(ton(derniere))] : null,
      depuis,
    }
  }

  // records battus pendant le bloc (par rapport à tout ce qui a été fait avant)
  const { exoIdParElement, noms } = exercicesDe([programme])
  const recs = new Set()
  for (const sf of terminees) for (const r of nouveauxRecords(sf, toutes, exoIdParElement, noms)) recs.add(r.nom)
  // coupe à côté de l'exercice qui a un record (Marie, 9 décembre 2026)
  for (const l of lignes.values()) l.record = !l.autre && recs.has(l.nom)
  for (const l of lignes.values()) { delete l.idents; delete l.pos; delete l.identActuelle }

  // numéros des groupes : les lettres dans l'ordre (A, B, C… puis 1, 2…), puis les séances sans lettre par place
  const ordreG = [...groupes.entries()].sort(([, a], [, b]) => {
    if (a.lettre && b.lettre) return a.lettre.localeCompare(b.lettre, 'fr', { numeric: true })
    if (a.lettre || b.lettre) return a.lettre ? -1 : 1
    return a.rang - b.rang
  })
  const numero = new Map(ordreG.map(([g], i) => [g, i + 1]))
  for (const l of lignes.values()) l.seance = numero.get(l.seance)
  for (const c of commentaires) c.seance = numero.get(c.seance)
  const seances = ordreG.map(([, x], i) => ({ numero: i + 1, titre: x.titre, lettre: x.lettre, libelle: `Séance ${x.lettre ?? i + 1}` }))

  const avecTonnage = tonnageSem.map((t, i) => [t, i]).filter(([t]) => t > 0)
  const evolution = avecTonnage.length > 1 && avecTonnage[0][0] > 0
    ? { pourcent: Math.round(((avecTonnage[avecTonnage.length - 1][0] - avecTonnage[0][0]) / avecTonnage[0][0]) * 100), de: avecTonnage[0][1] + 1, a: avecTonnage[avecTonnage.length - 1][1] + 1 }
    : null
  const rpesVises = semaines.map((s) => String(s.rpe ?? '').trim()).filter(Boolean)
  return {
    nbSemaines: semaines.length,
    resume: {
      faites: terminees.filter((sf) => semaines.some((s) => seancesComptees(s).some((x) => x.id === sf.seance))).length,
      prevues,
      rpeMoyen: efforts.length ? arrondi(efforts.reduce((t, e) => t + e, 0) / efforts.length) : null,
      rpeVise: rpesVises.length ? [rpesVises[0], rpesVises[rpesVises.length - 1]] : null,
      tonnage: Math.round(tonnageTotal),
      evolution,
      records: [...recs].sort((a, b) => a.localeCompare(b, 'fr')),
    },
    lignes: [...lignes.values()].sort((a, b) => a.seance - b.seance || a.ordre - b.ordre),
    seances,
    // dans l'ordre du programme : semaine 1 séance 1, séance 2… puis semaine 2 (Marie, 9 décembre 2026)
    commentaires: commentaires.sort((a, b) => a.semaine - b.semaine || a.seance - b.seance),
  }
}

export { rpeNombre }
