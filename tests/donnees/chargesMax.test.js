import { describe, it, expect } from 'vitest'
import { arrondi25, estime1RM, chargesMax, chargeDepuisPct, lirePct } from '../../src/espace/donnees/chargesMax.js'

const prog = { id: 'P', semaines: [{ seances: [{ id: 's1', titre: 'A', blocs: [{ format: 'series', elements: [
  { id: 'e1', exoId: 'squat', nom: 'Back squat' }, { id: 'e2', exoId: 'dc', nom: 'Développé couché' }] }] }] }] }
const sf = (date, e1, e2 = []) => ({ id: date, programme: 'P', seance: 's1', statut: 'terminée', date, series: { e1, e2 } })
const s = (reps, charge, fait = true) => ({ reps, charge, fait })

describe('calculs', () => {
  it('arrondi à 2,5 kg et 1RM estimé', () => {
    expect(arrondi25(58.125)).toBe(57.5)
    expect(arrondi25(80.46)).toBe(80)
    expect(estime1RM('70', '5')).toBe(80)
    expect(estime1RM('72,5', 3)).toBe(77.5)
    expect(estime1RM('100', '1')).toBe(100)
    expect(estime1RM('60', '6')).toBeNull()
    expect(estime1RM('', '3')).toBeNull()
  })
  it('charge depuis un pourcentage', () => {
    expect(chargeDepuisPct(77.5, 75)).toBe(57.5)
    expect(lirePct('75 %')).toBe(75)
    expect(lirePct('72,5%')).toBe(72.5)
    expect(lirePct('75')).toBeNull()
  })
})

describe('charges max d’un coaché', () => {
  it('meilleure estimation des séances, par exercice', () => {
    const m = chargesMax({ seances: [sf('2026-11-02', [s('8', '60'), s('5', '70')]), sf('2026-11-09', [s('3', '72,5'), s('3', '75', false)], [s('1', '45')])], programmes: [prog] })
    expect(m.get('squat')).toMatchObject({ nom: 'Back squat', valeur: 80, source: 'auto', date: '2026-11-02' })
    expect(m.get('dc')).toMatchObject({ valeur: 45 })
  })
  it('correction de Marie, jusqu’à une séance plus récente qui donne mieux', () => {
    const seances = [sf('2026-11-02', [s('5', '70')])]
    expect(chargesMax({ seances, programmes: [prog], manuel: { squat: { valeur: 75, date: '2026-11-05' } } }).get('squat')).toMatchObject({ valeur: 75, source: 'manuel' })
    const plus = [...seances, sf('2026-11-20', [s('5', '72,5')])]
    expect(chargesMax({ seances: plus, programmes: [prog], manuel: { squat: { valeur: 75, date: '2026-11-05' } } }).get('squat')).toMatchObject({ valeur: 82.5, source: 'auto' })
    expect(chargesMax({ seances: plus, programmes: [prog], manuel: { squat: { valeur: 90, date: '2026-11-05' } } }).get('squat')).toMatchObject({ valeur: 90, source: 'manuel' })
  })
  it('ancien 1RM noté par nom repris comme correction ancienne', () => {
    const m = chargesMax({ seances: [], programmes: [prog], ancien: { 'Développé couché': 40, Squat: 90 } })
    expect(m.get('dc')).toMatchObject({ valeur: 40, source: 'manuel' })
    expect(m.get('squat')).toBeUndefined() // « Back squat » ne commence pas par « Squat »
  })
})
