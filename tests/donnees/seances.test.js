import { describe, it, expect } from 'vitest'
import { etapesFractionne } from '../../src/espace/donnees/seances.js'
import {
  dateLongue, dateCourte, prescription, resumeFormat, contenuNotes, contenuFin, RESSENTIS, evolutionCharges, statutSeance,
  texteSerie, serieTerminee, detailSeance, exercicesDe, lignesExercice, champsResultat, avecChargeSeule, secondes, allureVitesse, saisirSerie,
} from '../../src/espace/donnees/seances.js'

const base = { client: 'A', programme: 'P1', seance: 'S1', date: '2026-11-16', majLe: 'T' }

describe('textes de dates', () => {
  it('écrit les jours en français sans passer par le fuseau', () => {
    expect(dateLongue('2026-11-16')).toBe('lundi 16 novembre')
    expect(dateLongue('2027-01-03')).toBe('dimanche 3 janvier')
    expect(dateCourte('2026-02-01')).toBe('1 févr.')
    expect(dateLongue('')).toBe('')
  })
})

describe('prescription', () => {
  it('résume ce que Marie a prévu', () => {
    expect(prescription({ series: '3', reps: '8', charge: '42.5', rpe: '7', repos: '90 s' }))
      .toBe('3 × 8 · 42,5 kg · RPE 7 · repos 90 s')
    expect(prescription({ series: '3', reps: '10', rpe: '7' }, false)).toBe('10')
    expect(prescription({})).toBe('')
  })
  it('résume le format du bloc', () => {
    expect(resumeFormat({ format: 'series' })).toBe('Séries classiques')
    expect(resumeFormat({ format: 'emom', duree: '12' })).toBe('EMOM 12 min')
    expect(resumeFormat({ format: 'tabata', tours: '8', travail: '20', repos: '10' })).toBe('TABATA 8 × 20 s / 10 s')
    expect(resumeFormat({ format: 'hiit', tours: '6', travail: '40', repos: '20' })).toBe('HIIT 6 × 40 s / 20 s')
    expect(resumeFormat({ format: 'hiit', travail: '40' })).toBe('HIIT 40 s')
    expect(resumeFormat({ format: 'tabata' })).toBe('TABATA')
    expect(resumeFormat({ format: 'fractionne', travail: '30', repos: '30', tours: '3' })).toBe('30 s effort / 30 s repos - 3 tours')
    expect(resumeFormat({ format: 'fractionne' })).toBe('Fractionné')
    expect(resumeFormat({ format: 'fractionne', travail: '30', repos: '30', tours: '3', reposTour: '1' })).toBe('30 s effort / 30 s repos - 3 tours - 1 min de repos entre chaque tour')
  })
})

describe('contenu écrit dans seancesFaites', () => {
  it('notes : statut en cours, seulement les champs permis, sans undefined', () => {
    const c = contenuNotes(base, { series: { e1: [{ charge: 40, reps: '8' }] } })
    expect(c).toEqual({ ...base, statut: 'en cours', series: { e1: [{ charge: '40', reps: '8', rpe: '', fait: true }] } })
    expect(contenuNotes(base, { series: { e1: [{ charge: '40', reps: '8', fait: false }] } }).series.e1[0].fait).toBe(false)
    expect(contenuNotes(base)).not.toHaveProperty('series')
  })
  it('notes et blocs : ajoutés seulement s’ils ne sont pas vides', () => {
    expect(contenuNotes(base, {})).not.toHaveProperty('notes')
    expect(contenuNotes(base, {})).not.toHaveProperty('blocs')
    expect(contenuNotes(base, { notes: { e1: 'Dur' } }).notes).toEqual({ e1: 'Dur' })
    expect(contenuNotes(base, { notes: {} })).not.toHaveProperty('notes')
    expect(contenuNotes(base, { blocs: {} })).not.toHaveProperty('blocs')
    expect(contenuNotes(base, { blocs: { b1: { resultat: '12', fait: true } } }).blocs).toEqual({ b1: { resultat: '12', reps: '', rpe: '', fait: true, note: '' } })
    expect(contenuFin(base, { effort: 5, notes: {}, blocs: {} })).not.toHaveProperty('notes')
    expect(contenuFin(base, { effort: 5, notes: {}, blocs: {} })).not.toHaveProperty('blocs')
    expect(contenuFin(base, { effort: 5, notes: { e1: 'Dur' } }).notes).toEqual({ e1: 'Dur' })
  })
  it('fin : statut terminée, effort 1 à 10 au dixième, ressenti de la liste, commentaire, plus de douleur', () => {
    const c = contenuFin(base, { effort: 7, ressenti: 'En forme', commentaire: '  Bonne séance ' })
    expect(c).toEqual({
      ...base, statut: 'terminée', effort: 7, ressenti: 'En forme', commentaire: 'Bonne séance', distance: '', temps: '',
    })
    expect(contenuFin(base, {}).effort).toBeNull()
    expect(contenuFin(base, { effort: 4 }).effort).toBe(4)
    expect(contenuFin(base, { effort: 7.86 }).effort).toBe(7.9)
    expect(contenuFin(base, { effort: 0 }).effort).toBeNull()
    expect(contenuFin(base, { effort: 8 }).effort).toBe(8)
    expect(contenuFin(base, { effort: 11 }).effort).toBeNull()
    expect(contenuFin(base, { ressenti: 'Fatigué' }).ressenti).toBe('Fatigué')
    expect(contenuFin(base, { ressenti: 'Facile' }).ressenti).toBe('')
    expect('douleur' in contenuFin(base, {})).toBe(false)
    expect(RESSENTIS).toEqual(['Frais', 'En forme', 'Satisfait', 'Fatigué', 'Épuisé'])
  })
})

describe('affichage', () => {
  it('évolution des charges', () => {
    expect(evolutionCharges([{ charge: '40' }])).toBe('Une seule séance notée sur la période')
    expect(evolutionCharges([{ charge: '40' }, { charge: '42,5' }])).toBe('+2,5 kg sur la période')
    expect(evolutionCharges([{ charge: '40' }, { charge: '40' }])).toBe('Charge stable sur la période')
  })
  it('statut d’une séance', () => {
    const sf = [{ programme: 'P1', seance: 'S1', statut: 'en cours' }, { programme: 'P1', seance: 'S2', statut: 'terminée' }]
    expect(statutSeance(sf, 'P1', 'S1')).toBe('En cours')
    expect(statutSeance(sf, 'P1', 'S2')).toBe('Faite')
    expect(statutSeance(sf, 'P2', 'S1')).toBe('À faire')
  })
})

describe('fiche client : texte d’une série', () => {
  it('charge, répétitions et RPE', () => {
    expect(texteSerie({ charge: '60', reps: '5', rpe: '8' })).toBe('60 kg × 5 @8')
    expect(texteSerie({ charge: '17.5', reps: '8', rpe: '' })).toBe('17,5 kg × 8')
  })
  it('valeurs manquantes', () => {
    expect(texteSerie({ charge: '', reps: '10', rpe: '7' })).toBe('10 rép. @7')
    expect(texteSerie({ charge: '20', reps: '' })).toBe('20 kg')
    expect(texteSerie({})).toBe('à compléter')
  })
  it('série non cochée : non faite', () => {
    expect(texteSerie({ charge: '60', reps: '5', fait: false })).toBe('non faite')
  })
})

describe('fiche client : détail d’une séance', () => {
  const seance = { blocs: [{ elements: [{ id: 'e1', nom: 'Squat' }, { id: 'e2', nom: 'Rowing' }] }] }
  it('ne garde que les exercices notés, avec leur nom', () => {
    const d = detailSeance(seance, { e1: [{ charge: '10', reps: '5' }] })
    expect(d.map((x) => x.nom)).toEqual(['Squat'])
    expect(d[0].retire).toBe(false)
  })
  it('exercice retiré du programme ou séance introuvable', () => {
    const d = detailSeance(seance, { e1: [{ charge: '10' }], e9: [{ charge: '5' }] })
    expect(d.map((x) => x.nom)).toEqual(['Squat', 'Exercice retiré du programme'])
    expect(d[1].retire).toBe(true)
    expect(detailSeance(null, { e1: [{}] })[0].nom).toBe('Exercice retiré du programme')
    expect(detailSeance(seance, undefined)).toEqual([])
  })
})

describe('exercices des programmes', () => {
  const prog = (nom) => ({ semaines: [{ seances: [{ blocs: [{ elements: [{ id: 'a', exoId: 'x', nom }, { id: 'b', nom: 'Sans exo' }] }] }] }] })
  it('associe éléments et exercices, garde le nom du programme le plus récent (premier)', () => {
    const { exoIdParElement, noms } = exercicesDe([prog('Squat récent'), prog('Squat ancien')])
    expect(exoIdParElement.get('a')).toBe('x')
    expect(exoIdParElement.has('b')).toBe(false)
    expect(noms.get('x')).toBe('Squat récent')
  })
  it('liste vide', () => {
    expect(exercicesDe([]).noms.size).toBe(0)
  })
})

describe('séries vides à la fin de séance', () => {
  it('n’envoie pas de séries vides (elles effaceraient les notes des exercices retirés)', () => {
    expect(contenuFin(base, { effort: 5, series: {} })).not.toHaveProperty('series')
    expect(contenuNotes(base, { series: {} })).not.toHaveProperty('series')
    expect(contenuFin(base, { effort: 5, series: { e1: [] } }).series).toEqual({ e1: [] })
  })
})

describe('écran de la séance', () => {
  it('écrit la prescription comme la maquette', () => {
    expect(lignesExercice({ series: '4', reps: '5', charge: '90', repos: '2 min' })).toEqual({ prescription: '4 × 5 · 90 kg', details: 'Repos 2 min' })
    expect(lignesExercice({ series: '4', reps: '8', charge: '2.5', tempo: '3-1-1', rpe: '7' }).details).toBe('Tempo 3-1-1 · RPE 7')
    expect(lignesExercice({ series: '3', reps: '10', charge: '0' }).prescription).toBe('3 × 10 · poids du corps')
    expect(lignesExercice({ series: '3', reps: '10', charge: '' }).prescription).toBe('3 × 10 · charge libre')
    expect(lignesExercice({ series: '3', reps: '6', pct: '75' }).prescription).toBe('3 × 6 · 75 % de 1RM')
    expect(lignesExercice({}).prescription).toBe('')
    expect(lignesExercice({ reps: '12', charge: '20' }, false)).toEqual({ prescription: '12 reps · 20 kg', details: '' })
    expect(lignesExercice({ reps: '20 s', charge: '0', repos: '1 min' }, false)).toEqual({ prescription: '20 s · poids du corps', details: '' })
  })

  it('résultat de bloc : champs, libellés et aides selon le format (maquette)', () => {
    expect(champsResultat({ format: 'emom', duree: '10' })).toEqual([])
    expect(champsResultat({ format: 'amrap', duree: '12' })).toEqual([
      { cle: 'resultat', label: 'Tours complets', aide: '' }])
    expect(champsResultat({ format: 'tabata', tours: '8' })).toEqual([])
    expect(champsResultat({ format: 'fractionne', tours: '3' })).toEqual([])
    expect(champsResultat({ format: 'hiit' })).toEqual([])
    expect(champsResultat({ format: 'series' })).toEqual([])
  })

  it('charge seule : tous les circuits (EMOM, AMRAP, TABATA, Fractionné), sauf au poids du corps', () => {
    expect(avecChargeSeule({ format: 'emom' }, { charge: '20' })).toBe(true)
    expect(avecChargeSeule({ format: 'amrap' }, { charge: '' })).toBe(true)
    expect(avecChargeSeule({ format: 'emom' }, { charge: '0' })).toBe(false)
    expect(avecChargeSeule({ format: 'tabata' }, { charge: '20' })).toBe(true)
    expect(avecChargeSeule({ format: 'fractionne' }, { charge: '' })).toBe(true)
    expect(avecChargeSeule({ format: 'continu' }, { charge: '20' })).toBe(false)
    expect(avecChargeSeule({ format: 'series' }, { charge: '20' })).toBe(false)
  })

  it('allure et vitesse d’une sortie', () => {
    expect(secondes('0:30:00')).toBe(1800)
    expect(secondes('30:00')).toBe(1800)
    expect(secondes('30')).toBeNull()
    expect(secondes('0:3a:00')).toBeNull()
    expect(allureVitesse('4,5', '0:30:10')).toEqual({ allure: '6:42 /km', vitesse: '9,0 km/h' })
    expect(allureVitesse('', '0:30:00')).toEqual({ allure: '–', vitesse: '–' })
  })

  it('saisir une série la coche et reprend le prévu dans les cases vides', () => {
    const el = { charge: '90', reps: '5' }
    const vide = { charge: '', reps: '', rpe: '', fait: false }
    expect(saisirSerie(vide, 'rpe', '7', el)).toEqual({ charge: '90', reps: '5', rpe: '7', fait: true })
    expect(saisirSerie(vide, 'charge', '', el)).toEqual({ charge: '', reps: '5', rpe: '', fait: true })
    expect(saisirSerie(vide, 'fait', true, el)).toEqual({ charge: '90', reps: '5', rpe: '', fait: true })
    expect(saisirSerie({ charge: '95', reps: '4', rpe: '', fait: true }, 'fait', false, el)).toEqual({ charge: '95', reps: '4', rpe: '', fait: false })
  })

  it('course : distance et temps gardés au fil de la saisie, seulement s’ils sont fournis', () => {
    expect(contenuNotes(base, { distance: ' 4,5 ', temps: '0:30:00' })).toMatchObject({ distance: '4,5', temps: '0:30:00' })
    expect(contenuNotes(base, { notes: { e1: 'x' } })).not.toHaveProperty('distance')
  })

  it('course : FC moyenne et zones (5 textes), seulement s’ils sont fournis', () => {
    expect(contenuNotes(base, { fc: ' 142 ', zones: ['10', '', '70'] })).toMatchObject({ fc: '142', zones: ['10', '', '70', '', ''] })
    expect(contenuFin(base, { effort: 6, fc: 140, zones: ['', '', '', '', '', 'trop'] })).toMatchObject({ fc: '140', zones: ['', '', '', '', ''] })
    expect(contenuFin(base, { effort: 6 })).not.toHaveProperty('fc')
    expect(contenuFin(base, { effort: 6 })).not.toHaveProperty('zones')
    expect(contenuNotes(base, {})).not.toHaveProperty('zones')
  })

  it('AMRAP : « reps en plus » gardées dans le résultat du bloc', () => {
    expect(contenuNotes(base, { blocs: { b1: { resultat: '5', reps: '7' } } }).blocs.b1).toEqual({ resultat: '5', reps: '7', rpe: '', fait: false, note: '' })
    expect(contenuFin(base, { blocs: { b1: { resultat: '5' } } }).blocs.b1.reps).toBe('')
  })

  it('effort facultatif : null quand rien n’est choisi', () => {
    expect(contenuFin(base, { ressenti: 'Bien' }).effort).toBeNull()
  })
})

import { progressionBlocs, premierBlocAFaire, secondesRepos, minutesSecondes } from '../../src/espace/donnees/seances.js'
describe('séance guidée', () => {
  const blocs = [
    { id: 'a', lettre: 'A', elements: [{ id: 'e1' }, { id: 'e2' }] },
    { id: 'b', lettre: 'B', format: 'emom', elements: [{ id: 'e3' }] },
    { id: 'c', lettre: 'C', elements: [{ id: 'e4' }] },
  ]
  const series = { e1: [{ fait: true }, { fait: true }], e2: [{ fait: true }, { fait: true }], e4: [{ fait: true }, { fait: false }] }
  it('compte les séries faites par bloc et au total', () => {
    const p = progressionBlocs(blocs, (el) => series[el.id] ?? [], { b: { fait: false } })
    expect(p.blocs.map((b) => [b.lettre, b.faites, b.total, b.complet])).toEqual([['A', 4, 4, true], ['B', 0, 1, false], ['C', 1, 2, false]])
    expect([p.faites, p.total]).toEqual([5, 7])
    expect(premierBlocAFaire(p)).toBe(1)
  })
  it('tout fait : on ouvre le premier bloc', () => {
    expect(premierBlocAFaire({ blocs: [{ complet: true }, { complet: true }] })).toBe(0)
    expect(premierBlocAFaire({ blocs: [] })).toBe(0)
  })
  it('lit le temps de repos', () => {
    expect(['90', '90 s', '45sec', '1:30', '1 min 30', '2 min', "1'30", '1,5 min', '', 'libre'].map(secondesRepos))
      .toEqual([90, 90, 45, 90, 90, 120, 90, 90, null, null])
    expect([minutesSecondes(72), minutesSecondes(0), minutesSecondes(59.2)]).toEqual(['1:12', '0:00', '1:00'])
  })
})

describe('exercices en durée (gainage)', () => {
  const gainage = { series: '3', reps: '45', charge: '', mesure: 'duree' }
  it('affiche la durée avec son unité', () => {
    expect(lignesExercice(gainage, true).prescription).toBe('3 × 45 s · charge libre')
  })
  it('range la saisie dans « duree » et reprend le prévu', () => {
    expect(saisirSerie({ charge: '', duree: '', rpe: '', fait: false }, 'fait', true, gainage)).toEqual({ charge: '', duree: '45', rpe: '', fait: true })
    expect(saisirSerie({ charge: '', duree: '', rpe: '', fait: false }, 'duree', '50', gainage)).toEqual({ charge: '', duree: '50', rpe: '', fait: true })
  })
  it('écrit la série faite', () => {
    expect(texteSerie({ duree: '45', charge: '', rpe: '' })).toBe('45 s')
    expect(texteSerie({ duree: '1:30', charge: '10', rpe: '' })).toBe('1:30 à 10 kg')
  })
})

describe('serieTerminee (un exercice à la fois)', () => {
  const vide = { charge: '', reps: '', rpe: '', fait: false }
  const squat = { reps: '10', charge: '16' }
  it('prend les valeurs saisies et coche la série', () => {
    expect(serieTerminee(vide, { reps: '8', charge: '20', rpe: '8' }, squat)).toEqual({ charge: '20', reps: '8', rpe: '8', fait: true })
  })
  it('une valeur vide reprend le prévu', () => {
    expect(serieTerminee(vide, { reps: '', charge: ' ' }, squat)).toEqual({ charge: '16', reps: '10', rpe: '', fait: true })
  })
  it('range la durée à part des répétitions pour un exercice en durée', () => {
    const gainage = { reps: '45', charge: '', mesure: 'duree' }
    expect(serieTerminee({ charge: '', duree: '', rpe: '', fait: false }, { reps: '50' }, gainage)).toEqual({ charge: '', duree: '50', rpe: '', fait: true })
  })
  it('garde le RPE déjà noté si aucun nouveau', () => {
    expect(serieTerminee({ ...vide, rpe: '7' }, {}, squat).rpe).toBe('7')
  })
})

import { contenuCorrection } from '../../src/espace/donnees/seances.js'
describe('contenuCorrection (corriger une séance déjà faite)', () => {
  it('ne contient que les notes du coaché : ni statut, ni date, ni heure', () => {
    const c = contenuCorrection({ series: { e1: [{ reps: '9', charge: '20', rpe: '', fait: true }] }, notes: { e1: 'ok' } })
    expect(c.series.e1[0]).toMatchObject({ reps: '9', charge: '20', fait: true })
    expect(c.notes.e1).toBe('ok')
    expect(c.statut).toBeUndefined()
    expect(c.date).toBeUndefined()
    expect(c.majLe).toBeUndefined()
  })
  it('rien à corriger : objet vide', () => {
    expect(contenuCorrection({})).toEqual({})
  })
})

import { estFourchette, texteReps } from '../../src/espace/donnees/seances.js'
describe('fourchette de répétitions (20 novembre 2026)', () => {
  it('reconnaît « 8-10 » et « 8 à 10 », pas « 10 » ni « 45 s »', () => {
    expect(estFourchette('8-10')).toBe(true)
    expect(estFourchette(' 8 à 10 ')).toBe(true)
    expect(estFourchette('10')).toBe(false)
    expect(estFourchette('45 s')).toBe(false)
    expect(texteReps('8-10')).toBe('8 à 10')
    expect(texteReps('12')).toBe('12')
  })
  it('s\'affiche « 3 × 8 à 10 »', () => {
    expect(lignesExercice({ series: '3', reps: '8-10', charge: '20' }).prescription).toBe('3 × 8 à 10 · 20 kg')
  })
  it('une série faite ne reprend pas la fourchette : le coaché dit combien il en a fait', () => {
    const el = { reps: '8-10', charge: '20' }
    expect(serieTerminee({}, { reps: '' }, el)).toMatchObject({ reps: '', charge: '20', fait: true })
    expect(serieTerminee({}, { reps: '9' }, el)).toMatchObject({ reps: '9', fait: true })
    expect(saisirSerie({ reps: '', charge: '' }, 'fait', true, el)).toMatchObject({ reps: '', charge: '20', fait: true })
    expect(saisirSerie({ reps: '', charge: '' }, 'fait', true, { reps: '10' })).toMatchObject({ reps: '10' })
  })
})

import { texteRepos } from '../../src/espace/donnees/seances.js'
describe('texteRepos (22 novembre 2026)', () => {
  it('écrit le repos en minutes (26 novembre 2026)', () => {
    expect(texteRepos('90')).toBe('1 min 30') // ancien repos en secondes
    expect(texteRepos('2')).toBe('2 min') // nouveau : minutes
    expect(texteRepos('1,5')).toBe('1 min 30')
    expect(texteRepos('45 s')).toBe('45 s')
    expect(texteRepos('1:30')).toBe('1 min 30')
    expect(texteRepos('2 min')).toBe('2 min')
    expect(texteRepos('')).toBe('')
    expect(texteRepos(undefined)).toBe('')
  })
})

describe('blocs Continu et Intervalles (23 novembre 2026)', () => {
  it('résume le bloc et donne les champs que note le coaché', async () => {
    const { resumeFormat: r, champsResultat: c } = await import('../../src/espace/donnees/seances.js')
    expect(r({ format: 'continu', duree: '30', distance: '5', allure: '6:00', zone: '2' })).toBe('Continu 30 min · 5 km · allure 6:00 · Zone 2')
    expect(r({ format: 'continu' })).toBe('Continu')
    expect(r({ format: 'intervalles', repetitions: '6', effort: '3 min', recup: '1 min 30', zone: '4' })).toBe('Intervalles 6 × 3 min · récup 1 min 30 · Zone 4')
    expect(c({ format: 'intervalles' }).map((x) => x.cle)).toEqual(['temps', 'distance', 'allure', 'fc'])
    expect(c({ format: 'continu' }).map((x) => x.cle)).toEqual(['temps', 'distance', 'allure', 'fc'])
  })
})

describe('exercice mesuré en distance (25 novembre 2026)', () => {
  it('affiche des mètres et note la distance comme une durée', async () => {
    const { enDuree, enDistance, nomMesure, texteDuree, lignesExercice } = await import('../../src/espace/donnees/seances.js')
    const el = { mesure: 'distance', series: '4', reps: '400', charge: '' }
    expect(enDistance(el)).toBe(true)
    expect(enDuree(el)).toBe(true)
    expect(nomMesure(el)).toBe('Distance')
    expect(texteDuree('400', el)).toBe('400 m')
    expect(texteDuree('45', { mesure: 'duree' })).toBe('45 s')
    expect(lignesExercice(el, true).prescription).toContain('4 × 400 m')
  })
})

describe('durée de la séance : retirée (Marie, 29 novembre 2026)', () => {
  it('n’est plus enregistrée en fin de séance', async () => {
    const { contenuFin: cf } = await import('../../src/espace/donnees/seances.js')
    const base = { client: 'c', programme: 'p', seance: 's', date: '2026-11-26', majLe: 1 }
    expect(cf(base, { effort: 7, duree: 52 })).not.toHaveProperty('duree')
  })
})

describe('chrono du Fractionné', () => {
  const bloc = { format: 'fractionne', travail: '30', repos: '30', tours: '2', elements: [{ id: 'a' }, { id: 'b' }] }
  it('effort et repos par exercice, rien après le dernier', () => {
    expect(etapesFractionne(bloc).map((e) => `${e.type}${e.tour}-${e.exo}`)).toEqual(['effort1-0', 'repos1-1', 'effort1-1', 'repos2-0', 'effort2-0', 'repos2-1', 'effort2-1'])
  })
  it('le repos entre les tours remplace le repos à la fin d’un tour', () => {
    const e = etapesFractionne({ ...bloc, reposTour: '1' })
    expect(e[3]).toEqual({ type: 'tour', secondes: 60, tour: 1, exo: 0 })
    expect(e).toHaveLength(7)
  })
})

describe('chronos EMOM et TABATA', () => {
  it('EMOM : une étape d’une minute par minute, exercice après exercice', async () => {
    const { etapesChrono } = await import('../../src/espace/donnees/seances.js')
    const e = etapesChrono({ format: 'emom', duree: '4', elements: [{ id: 'a' }, { id: 'b' }] })
    expect(e.map((x) => `${x.tour}-${x.exo}-${x.secondes}`)).toEqual(['1-0-60', '2-1-60', '3-0-60', '4-1-60'])
  })
  it('TABATA : effort puis repos, un exercice par intervalle, rien après le dernier', async () => {
    const { etapesChrono } = await import('../../src/espace/donnees/seances.js')
    const e = etapesChrono({ format: 'tabata', travail: '20', repos: '10', tours: '3', elements: [{ id: 'a' }, { id: 'b' }] })
    expect(e.map((x) => `${x.type}${x.tour}-${x.exo}`)).toEqual(['effort1-0', 'repos2-1', 'effort2-1', 'repos3-0', 'effort3-0'])
  })
})

// Séance notée après coup (Marie, 8 décembre 2026) : le coaché choisit le jour où il l'a faite
import { jourFait, contenuCorrection } from '../../src/espace/donnees/seances.js'
describe('jour où la séance a été faite', () => {
  it('jourFait : un jour passé, pas avant le début du programme, sinon aujourd’hui', () => {
    expect(jourFait('2026-12-05', '2026-12-08', '2026-11-30')).toBe('2026-12-05')
    expect(jourFait('2026-12-08', '2026-12-08', '2026-11-30')).toBe('2026-12-08')
    expect(jourFait('2026-12-09', '2026-12-08', '2026-11-30')).toBe('2026-12-08')
    expect(jourFait('2026-11-29', '2026-12-08', '2026-11-30')).toBe('2026-12-08')
    expect(jourFait('2026-11-29', '2026-12-08', '')).toBe('2026-11-29')
    expect(jourFait('5/12/2026', '2026-12-08')).toBe('2026-12-08')
    expect(jourFait(undefined, '2026-12-08')).toBe('2026-12-08')
  })
  it('fin de séance : le jour choisi remplace la date du jour', () => {
    expect(contenuFin(base, { date: '2026-11-14' }).date).toBe('2026-11-14')
    expect(contenuFin(base, { date: '2026-11-14', debut: '2026-11-16' }).date).toBe('2026-11-16')
    expect(contenuFin(base, { date: '2026-11-20' }).date).toBe('2026-11-16')
    expect(contenuFin(base, {})).not.toHaveProperty('debut')
  })
  it('correction : le jour peut changer, jamais vers le futur', () => {
    expect(contenuCorrection({ date: '2026-11-14' }, '2026-11-16')).toEqual({ date: '2026-11-14' })
    expect(contenuCorrection({ date: '2026-11-20' }, '2026-11-16')).toEqual({})
    expect(contenuCorrection({ date: '2026-11-10', debut: '2026-11-12' }, '2026-11-16')).toEqual({})
    expect(contenuCorrection({})).toEqual({})
  })
})

describe('« par côté » dans la prescription (18 décembre 2026)', () => {
  it('séries et circuits', () => {
    expect(lignesExercice({ series: '3', reps: '20', mesure: 'distance', parCote: true }).prescription).toBe('3 × 20 m par côté · charge libre')
    expect(lignesExercice({ series: '3', reps: '10', parCote: true, charge: '12' }).prescription).toBe('3 × 10 par côté · 12 kg')
    expect(lignesExercice({ reps: '10', parCote: true }, false).prescription).toBe('10 reps par côté')
    expect(lignesExercice({ series: '3', reps: '10' }).prescription).toBe('3 × 10 · charge libre')
  })
})

describe('par côté (Marie, 18 décembre 2026)', () => {
  it('écrit « par côté » dans la prescription', async () => {
    const { prescription, parCote } = await import('../../src/espace/donnees/seances.js')
    expect(prescription({ series: '3', reps: '20', mesure: 'distance', parCote: true, charge: '12' })).toMatch(/^3 × 20 m par côté · 12 kg/)
    expect(parCote({}, '3 × 10')).toBe('3 × 10')
  })
})

describe('durées écrites avec apostrophes (Marie, 19 décembre 2026)', () => {
  it("comprend 1' (minute) et 30'' (secondes), apostrophes de l'iPhone comprises", async () => {
    const { secondesRepos, secondesSaisie, texteSaisie } = await import('../../src/espace/donnees/seances.js')
    expect(secondesRepos("30''")).toBe(30)
    expect(secondesRepos("1'")).toBe(60)
    expect(secondesRepos('1’30')).toBe(90)
    expect(secondesRepos('30’’')).toBe(30)
    expect(secondesRepos('45″')).toBe(45)
    expect(secondesRepos("1'30''")).toBe(90)
    expect(secondesSaisie('30', 's')).toBe(30)
    expect(secondesSaisie("1'", 's')).toBe(60)
    expect(secondesSaisie('8', 'min')).toBe(480)
    expect(secondesSaisie('8 min', 'min')).toBe(480)
    expect(secondesSaisie('', 's')).toBeNull()
    expect(texteSaisie("30''", 's')).toBe('30 s')
    expect(texteSaisie('8', 'min')).toBe('8 min')
    expect(texteSaisie("1'30", 's')).toBe('1 min 30')
    expect(texteSaisie('n’importe', 's')).toBe('n’importe')
  })
  it('le chrono EMOM et TABATA lit ces durées', async () => {
    const { etapesChrono } = await import('../../src/espace/donnees/seances.js')
    const els = [{ id: 'a' }]
    expect(etapesChrono({ format: 'emom', duree: '8 min', elements: els })).toHaveLength(8)
    const t = etapesChrono({ format: 'tabata', travail: "20''", repos: "10''", tours: '2', elements: els })
    expect(t.map((e) => e.secondes)).toEqual([20, 10, 20])
  })
})

describe('durée d’un exercice écrite avec apostrophes', () => {
  it('affiche 30 s et 1 min', async () => {
    const { texteDuree } = await import('../../src/espace/donnees/seances.js')
    const el = { mesure: 'duree' }
    expect(texteDuree("30''", el)).toBe('30 s')
    expect(texteDuree("1'", el)).toBe('1 min')
    expect(texteDuree('1:30', el)).toBe('1:30')
    expect(texteDuree('400', { mesure: 'distance' })).toBe('400 m')
  })
})

describe('durées écrites 00:00 (Marie, 19 décembre 2026)', () => {
  it('lit mm:ss partout', async () => {
    const { secondesSaisie, secondesRepos, etapesChrono, resumeFormat } = await import('../../src/espace/donnees/seances.js')
    expect(secondesRepos('01:30')).toBe(90)
    expect(secondesSaisie('00:20', 's')).toBe(20)
    expect(secondesSaisie('10:00', 'min')).toBe(600)
    const els = [{ id: 'a' }]
    expect(etapesChrono({ format: 'emom', duree: '10:00', elements: els })).toHaveLength(10)
    expect(resumeFormat({ format: 'emom', duree: '10:00' })).toBe('EMOM 10 min')
    expect(resumeFormat({ format: 'tabata', travail: '00:20', repos: '00:10', tours: '8' })).toBe('TABATA 8 × 20 s / 10 s')
  })
})

describe('aperçu de la séance (Marie, 20 décembre 2026)', () => {
  it('s’ouvre pour une séance à faire, ou avant le début du programme', async () => {
    const { avecApercu } = await import('../../src/espace/donnees/seances.js')
    expect(avecApercu({ commence: true, statut: 'À faire' })).toBe(true)
    expect(avecApercu({ commence: true, statut: 'En cours' })).toBe(false)
    expect(avecApercu({ commence: true, statut: 'Faite' })).toBe(false)
    expect(avecApercu({ commence: false, statut: 'À faire' })).toBe(true)
  })
  it('écrit la dose sans « 00:45 s »', async () => {
    const { doseApercu } = await import('../../src/espace/donnees/seances.js')
    const s = { format: 'series' }
    expect(doseApercu({ series: '3', reps: '00:45', mesure: 'duree' }, s)).toBe('3 × 45 s')
    expect(doseApercu({ series: '3', reps: "30''", mesure: 'duree' }, s)).toBe('3 × 30 s')
    expect(doseApercu({ series: '3', reps: '45', mesure: 'duree' }, s)).toBe('3 × 45 s')
    expect(doseApercu({ series: '3', reps: '400', mesure: 'distance' }, s)).toBe('3 × 400 m')
    expect(doseApercu({ reps: '10' }, { format: 'emom' })).toBe('10')
    expect(doseApercu({ series: '4', reps: '6', parCote: true }, s)).toBe('4 × 6 par côté')
  })
})
