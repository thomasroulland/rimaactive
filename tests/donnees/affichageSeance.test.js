import { describe, it, expect } from 'vitest'
import { chargeANoterSerie } from '../../src/espace/donnees/seances.js'
import { aDesNotes } from '../../src/espace/donnees/calculs.js'

describe('séance sur téléphone (bugs du 2 décembre 2026)', () => {
  it('un exercice en durée avec une charge prévue garde sa case kg', () => {
    expect(chargeANoterSerie({ mesure: 'duree', reps: '45', charge: '4' })).toBe(true)
    expect(chargeANoterSerie({ mesure: 'duree', reps: '45', charge: '' })).toBe(true) // la personne choisit sa charge
    expect(chargeANoterSerie({ mesure: 'duree', reps: '45', charge: '0' })).toBe(false) // poids du corps
    expect(chargeANoterSerie({ reps: '8', charge: '' })).toBe(true)
    expect(chargeANoterSerie({ reps: '8', charge: '0' })).toBe(true) // en répétitions : inchangé
    expect(chargeANoterSerie({ mesure: 'distance', reps: '500', charge: '' })).toBe(false)
    expect(chargeANoterSerie({ mesure: 'distance', reps: '20', charge: '40' })).toBe(true)
  })
  it('un exercice retiré ne s’affiche que s’il a des séries notées', () => {
    expect(aDesNotes([{ reps: '', charge: '', rpe: '', fait: false }, { reps: '', charge: '' }])).toBe(false)
    expect(aDesNotes([{ reps: '8', charge: '', fait: false }])).toBe(true)
    expect(aDesNotes([{ reps: '', charge: '', duree: '45' }])).toBe(true)
    expect(aDesNotes([{ reps: '', charge: '', fait: true }])).toBe(true)
    expect(aDesNotes(undefined)).toBe(false)
  })
})
