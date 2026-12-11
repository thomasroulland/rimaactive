import { describe, it, expect } from 'vitest'
import { pointsAvecRecords, tonnageFinSeance } from '../../src/espace/donnees/progressionCharges.js'

describe('courbe des charges avec records', () => {
  it('record = plus lourd que toutes les séances d’avant ; gain depuis le début ; dernier record', () => {
    const r = pointsAvecRecords([
      { date: '2026-11-16', charge: '60', reps: '8' }, { date: '2026-11-18', charge: '62,5', reps: '8' },
      { date: '2026-11-20', charge: '62,5', reps: '8' }, { date: '2026-11-23', charge: '65', reps: '8' }, { date: '2026-11-30', charge: '67,5', reps: '6' },
    ])
    expect(r.points.map((p) => p.record)).toEqual([false, true, false, true, true])
    expect(r.gain).toBe(7.5)
    expect(r.dernierRecord).toEqual({ date: '2026-11-30', charge: 67.5, reps: '6', plus: 2.5, en: 'kg' })
  })
  it('six derniers points, mais records et gain sur tout l’historique', () => {
    const pts = [40, 42, 44, 46, 48, 50, 52, 54].map((c, i) => ({ date: `2026-11-1${i}`, charge: String(c), reps: '5' }))
    const r = pointsAvecRecords(pts)
    expect(r.points).toHaveLength(6)
    expect(r.points[0].charge).toBe(44)
    expect(r.gain).toBe(14)
  })
  it('même charge ou une seule séance : pas de record', () => {
    expect(pointsAvecRecords([{ date: 'a', charge: '40', reps: '8' }, { date: 'b', charge: '40', reps: '8' }])).toMatchObject({ gain: 0, dernierRecord: null })
    expect(pointsAvecRecords([{ date: 'a', charge: '40', reps: '8' }])).toMatchObject({ gain: 0, dernierRecord: null })
  })
})

describe('records en répétitions (11 décembre 2026)', () => {
  it('même charge, plus de répétitions : record en reps', () => {
    const r = pointsAvecRecords([{ date: 'a', charge: '16', reps: '10' }, { date: 'b', charge: '16', reps: '12' }])
    expect(r.points.map((p) => p.record)).toEqual([false, true])
    expect(r.dernierRecord).toEqual({ date: 'b', charge: 16, reps: '12', plus: 2, en: 'reps' })
    expect(r.gain).toBe(0)
    expect(r.gainReps).toBe(2)
  })
  it('moins lourd que le record mais plus de reps qu’à cette charge : record ; moins de reps qu’à une charge plus lourde : pas de record', () => {
    const r = pointsAvecRecords([
      { date: 'a', charge: '20', reps: '8' }, { date: 'b', charge: '16', reps: '7' }, { date: 'c', charge: '16', reps: '10' },
    ])
    expect(r.points.map((p) => p.record)).toEqual([false, false, true])
  })
  it('répétitions illisibles (« 30 s ») : seuls les kilos comptent', () => {
    const r = pointsAvecRecords([{ date: 'a', charge: '10', reps: '' }, { date: 'b', charge: '10', reps: '12' }])
    expect(r.dernierRecord).toBeNull()
  })
})

describe('tonnage en fin de séance', () => {
  const programmes = [
    { id: 'P1', semaines: [{ seances: [{ id: 'a1', titre: 'A - Full body' }, { id: 'b1', titre: 'B - Full body' }] }] },
    { id: 'P2', semaines: [{ seances: [{ id: 'a2', titre: 'A - Full body' }] }] },
  ]
  const sf = (id, programme, seance, date, charge, statut = 'terminée') => ({ id, programme, seance, date, statut, series: { e: [{ fait: true, reps: '10', charge }, { fait: true, reps: '10', charge }] } })
  it('écart avec la dernière séance du même titre, même dupliquée dans un autre bloc', () => {
    const fait = sf('x', 'P2', 'a2', '2026-12-01', '60')
    const seances = [sf('o', 'P1', 'a1', '2026-11-20', '50'), sf('p', 'P1', 'a1', '2026-11-24', '51'), sf('q', 'P1', 'b1', '2026-11-26', '90'), fait]
    expect(tonnageFinSeance(fait, programmes, seances)).toEqual({ total: 1200, ecart: 180, titre: 'A - Full body' })
  })
  it('première fois ou séance sans charges', () => {
    const fait = sf('x', 'P2', 'a2', '2026-12-01', '60')
    expect(tonnageFinSeance(fait, programmes, [fait])).toEqual({ total: 1200, ecart: null, titre: 'A - Full body' })
    expect(tonnageFinSeance({ ...fait, series: {} }, programmes, [fait]).total).toBe(0)
  })
})
