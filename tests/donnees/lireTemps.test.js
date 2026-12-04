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
  it('pose la bonne question selon l’exercice', async () => {
    const { questionTours } = await import('../../src/espace/donnees/tours.js')
    expect(questionTours({ nom: 'Course', mesure: 'distance', reps: '500' })).toBe('Combien de temps ?')
    expect(questionTours({ nom: 'Burpees', reps: '20' })).toBe('Combien de temps ?')
    expect(questionTours({ nom: 'SkiErg', materiel: 'Ergomètre', mesure: 'duree', reps: '6 min' })).toBe('Combien de mètres ?')
    expect(questionTours({ nom: 'Rameur', mesure: 'duree' })).toBe('Combien de mètres ?')
    expect(questionTours({ nom: 'Burpees', materiel: 'Poids du corps', mesure: 'duree' })).toBe('Combien de répétitions ?')
  })
})
