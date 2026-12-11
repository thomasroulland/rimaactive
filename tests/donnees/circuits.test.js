import { describe, it, expect } from 'vitest'
import { circuitsDuClient, cleCircuit } from '../../src/espace/donnees/circuits.js'

const bloc = (id, nom, format = 'amrap', els = ['Squat', 'Burpees']) => ({ id, lettre: 'A', nom, format, duree: '12', elements: els.map((n, i) => ({ id: `${id}-${i}`, nom: n })) })
const prog = { id: 'P', semaines: [
  { seances: [{ id: 's1', titre: 'Circuit lundi', blocs: [bloc('b1', 'Circuit 1')] }] },
  { seances: [{ id: 's2', titre: 'Autre titre', blocs: [bloc('b2', 'circuit 1 ')] }, { id: 's3', titre: 'Circuit lundi', blocs: [bloc('b3', '', 'emom', ['Rameur'])] }] },
] }
const sf = (id, seance, date, blocs, series = {}) => ({ id, statut: 'terminée', programme: 'P', seance, date, blocs, series })

describe('circuits', () => {
  it('même nom de bloc = même circuit, comparé', () => {
    const c = circuitsDuClient([
      sf('f1', 's1', '2026-12-01', { b1: { resultat: '5', rpe: '7' } }, { 'b1-0': [{ charge: '16' }] }),
      sf('f2', 's2', '2026-12-08', { b2: { resultat: '6', rpe: '8' } }, { 'b2-0': [{ charge: '20' }] }),
    ], [prog])
    expect(c).toHaveLength(1)
    expect(c[0].passages.map((p) => p.tours)).toEqual([5, 6])
    expect(c[0].passages[1].record).toBe(true)
    expect(c[0].progres.map((p) => p.texte)).toEqual(['+1 tour', '+4 kg · Squat'])
  })
  it('sans nom : la séance et ses exercices', () => {
    expect(cleCircuit({ titre: 'A' }, bloc('x', '', 'emom', ['Rameur']))).not.toBe(cleCircuit({ titre: 'A' }, bloc('y', '', 'emom', ['Vélo'])))
    const c = circuitsDuClient([sf('f3', 's3', '2026-12-09', { b3: {} })], [prog])
    expect(c[0].nom).toBe('Circuit lundi · Bloc A')
  })
})
