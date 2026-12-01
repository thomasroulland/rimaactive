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
