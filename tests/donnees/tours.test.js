import { describe, it, expect } from 'vitest'
import { etapesTours, secondesDuree, mmss, etapeAReprendre, tableauTours, toursFaits, cleTour } from '../../src/espace/donnees/tours.js'

const bloc = { id: 'b', format: 'tours', tours: '3', reposTour: '3', elements: [
  { id: 'c', nom: 'Course', mesure: 'distance', reps: '500' }, { id: 's', nom: 'SkiErg', mesure: 'duree', reps: '6 min' }] }

describe('format Tours', () => {
  it('étapes : course chronométrée, SkiErg en compte à rebours, repos entre les tours seulement', () => {
    const e = etapesTours(bloc)
    expect(e).toHaveLength(8)
    expect(e[0]).toEqual({ type: 'exo', tour: 1, exo: 0, mode: 'chrono' })
    expect(e[1]).toEqual({ type: 'exo', tour: 1, exo: 1, mode: 'compte', secondes: 360 })
    expect(e[2]).toEqual({ type: 'repos', tour: 2, secondes: 180 })
    expect(e[7]).toMatchObject({ type: 'exo', tour: 3, exo: 1 })
  })
  it('durées et temps', () => {
    expect(secondesDuree('6 min')).toBe(360)
    expect(secondesDuree("6'")).toBe(360)
    expect(secondesDuree('6:00')).toBe(360)
    expect(secondesDuree('45')).toBe(45)
    expect(mmss(128)).toBe('2:08')
    expect(mmss(3725)).toBe('1:02:05')
  })
  it('reprise et tableau tour par tour', () => {
    const r = { [cleTour(1, 'c')]: '128', [cleTour(1, 's')]: '1420', [cleTour(2, 'c')]: '131' }
    expect(etapeAReprendre(bloc, r)).toBe(4) // tour 2, SkiErg (après le repos)
    expect(tableauTours(bloc, r)[0]).toEqual({ tour: 1, valeurs: ['2:08', '1 420'] })
    expect(tableauTours(bloc, r)[1].valeurs).toEqual(['2:11', ''])
    expect(toursFaits(bloc, r)).toBe(1)
    expect(etapeAReprendre(bloc, { ...r, [cleTour(2, 's')]: '1', [cleTour(3, 'c')]: '1', [cleTour(3, 's')]: '1' })).toBe(-1)
  })
})

describe('enregistrement des tours', () => {
  it('les résultats tour par tour sont gardés à l’envoi', async () => {
    const { contenuNotes } = await import('../../src/espace/donnees/seances.js')
    const c = contenuNotes({ client: 'x', programme: 'P', seance: 's', date: 'd', majLe: 1 }, { blocs: { b: { fait: false, t1_c: '128', t1_s: ' 1420 ', autre: 'non' } } })
    expect(c.blocs.b).toMatchObject({ t1_c: '128', t1_s: '1420' })
    expect(c.blocs.b.autre).toBeUndefined()
  })
})

// Exercices enchaînés (Marie, 26 décembre 2026) : les exercices en distance ou répétitions qui se suivent n'ont qu'un chrono par tour
describe('exercices enchaînés dans un tour', () => {
  const circuit = { id: 'k', format: 'tours', tours: '3', reposTour: '01:00', elements: [
    { id: 'a1', nom: 'Fentes', reps: '5' }, { id: 'a2', nom: 'Pompes', reps: '6-8' }, { id: 'a3', nom: 'Sumo', reps: '12' }] }
  it('un seul chrono par tour, qui regroupe les exercices', async () => {
    const { etapesTours, groupesTours } = await import('../../src/espace/donnees/tours.js')
    expect(groupesTours(circuit)).toEqual([{ exos: [0, 1, 2], mode: 'chrono' }])
    const e = etapesTours(circuit)
    expect(e).toHaveLength(5) // 3 tours + 2 repos
    expect(e[0]).toEqual({ type: 'exo', tour: 1, exo: 0, exos: [0, 1, 2], mode: 'chrono' })
    expect(e[1]).toEqual({ type: 'repos', tour: 2, secondes: 60 })
  })
  it('le temps du tour est gardé sur le premier exercice ; tableau, reprise et tours faits', async () => {
    const { tableauTours, etapeAReprendre, toursFaits, cleTour } = await import('../../src/espace/donnees/tours.js')
    const r = { [cleTour(1, 'a1')]: '185' }
    expect(tableauTours(circuit, r)[0]).toEqual({ tour: 1, valeurs: ['3:05'] })
    expect(etapeAReprendre(circuit, r)).toBe(2)
    expect(toursFaits(circuit, r)).toBe(1)
  })
  it('un exercice en durée garde son compte à rebours entre deux groupes', async () => {
    const { groupesTours } = await import('../../src/espace/donnees/tours.js')
    const b = { elements: [{ id: 'c', mesure: 'distance', reps: '500' }, { id: 'r', reps: '10' }, { id: 's', mesure: 'duree', reps: '6 min' }, { id: 'p', reps: '10' }] }
    expect(groupesTours(b)).toEqual([{ exos: [0, 1], mode: 'chrono' }, { exos: [2], mode: 'compte' }, { exos: [3], mode: 'chrono' }])
  })
  it('anciens résultats notés exercice par exercice : le temps du tour en est la somme', async () => {
    const { tableauTours } = await import('../../src/espace/donnees/tours.js')
    expect(tableauTours(circuit, { t1_a1: '60', t1_a2: '50', t1_a3: '75' })[0].valeurs).toEqual(['3:05'])
  })
})
