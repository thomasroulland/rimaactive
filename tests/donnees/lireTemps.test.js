import { describe, it, expect } from 'vitest'
import { lireTemps } from '../../src/espace/donnees/tours.js'

describe('lireTemps', () => {
  it('lit les temps tapés à la main', () => {
    expect(lireTemps('1:45')).toBe(105)
    expect(lireTemps("1'45")).toBe(105)
    expect(lireTemps('1 min 45')).toBe(105)
    expect(lireTemps('1:02:30')).toBe(3750)
    expect(lireTemps('2')).toBe(120)
    expect(lireTemps('2,5')).toBe(150)
  })
  it('refuse ce qu’on ne comprend pas', () => {
    for (const t of ['', 'abc', '1:75', '0', '0:00']) expect(lireTemps(t)).toBeNull()
  })
})

describe('questionTours', () => {
  it('suit « Se mesure en » de l’exercice', async () => {
    const { questionTours } = await import('../../src/espace/donnees/tours.js')
    expect(questionTours({ nom: 'Course', mesure: 'distance' })).toBe('Combien de mètres ?')
    expect(questionTours({ nom: 'SkiErg', mesure: 'duree' })).toBe('Combien de temps ?')
    expect(questionTours({ nom: 'Burpees', mesure: '' })).toBe('Combien de répétitions ?')
  })
})

describe('modeExo et tableau', () => {
  it('compte à rebours pour un temps prévu, chrono sinon ; les mètres notés à côté du temps', async () => {
    const { modeExo, tableauTours } = await import('../../src/espace/donnees/tours.js')
    expect(modeExo({ mesure: 'distance', reps: '500' })).toBe('chrono')
    expect(modeExo({ mesure: 'distance', reps: '500 m' })).toBe('chrono')
    expect(modeExo({ mesure: 'distance', reps: '6 min' })).toBe('compte')
    expect(modeExo({ mesure: 'duree', reps: '30' })).toBe('compte')
    expect(modeExo({ mesure: '', reps: '20' })).toBe('chrono')
    const bloc = { tours: '1', elements: [{ id: 'a', mesure: 'distance', reps: '500' }] }
    expect(tableauTours(bloc, { t1_a: '125', t1_a_n: '500' })[0].valeurs[0]).toBe('2:05')
    expect(tableauTours(bloc, { t1_a: '125', t1_a_n: '480' })[0].valeurs[0]).toBe('2:05 · 480 m')
  })
})
