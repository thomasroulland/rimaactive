import { describe, it, expect } from 'vitest'
import { BILAN_INITIAL, QUESTIONS_SANTE, tauxSeances, noteValide, reponsesPropres, questionsInitial } from '../../src/espace/donnees/bilans.js'

describe('bilans', () => {
  it('le bilan initial reprend le Word : 6 parties, 6 questions santé', () => {
    expect(BILAN_INITIAL).toHaveLength(6)
    expect(QUESTIONS_SANTE).toHaveLength(6)
    expect(questionsInitial().map(([c]) => c)).toContain('objectif')
  })
  it('séances faites sur un bloc, en %', () => {
    const p = { id: 'P', semaines: [{ seances: [{ id: 'a' }, { id: 'b' }] }, { seances: [{ id: 'c' }, { id: 'w', type: 'echauffement' }] }] }
    const s = [{ programme: 'P', seance: 'a', statut: 'terminée' }, { programme: 'P', seance: 'c', statut: 'en cours' }, { programme: 'X', seance: 'b', statut: 'terminée' }]
    expect(tauxSeances(p, s)).toEqual({ faites: 1, prevues: 3, pct: 33 })
  })
  it('notes sur 10 et réponses nettoyées', () => {
    expect(noteValide('7')).toBe(true); expect(noteValide('10')).toBe(true); expect(noteValide('11')).toBe(false); expect(noteValide('')).toBe(true)
    expect(reponsesPropres({ age: ' 34 ', sommeil: '12' }, [['age', '', 'texte'], ['sommeil', '', 'note']])).toEqual({ age: '34', sommeil: '' })
  })
})
