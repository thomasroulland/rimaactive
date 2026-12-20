import { describe, it, expect } from 'vitest'
import { etapesChrono, resumeFormat, champsResultat, toursEmom, texteTop } from '../../src/espace/donnees/seances.js'

const els = [{ id: 'a', nom: 'Rameur' }, { id: 'b', nom: 'Sandbag squats' }]
const bloc = (duree, toutesLes) => ({ id: 'B1', format: 'emom', duree, toutesLes, elements: els })

describe('EMOM « Toutes les »', () => {
  it('compte les tours : durée ÷ toutes les, arrondi en dessous', () => {
    expect(toursEmom(bloc('10:00', '02:00'))).toBe(5)
    expect(toursEmom(bloc('10:00', '03:00'))).toBe(3)
    expect(toursEmom(bloc('01:00', '02:00'))).toBe(0)
    expect(toursEmom(bloc('10:00', ''))).toBe(null)
    expect(toursEmom(bloc('10', "2'"))).toBe(5)
  })
  it('une étape par tour, tous les exercices', () => {
    const e = etapesChrono(bloc('10:00', '02:00'))
    expect(e).toHaveLength(5)
    expect(e[0]).toEqual({ type: 'effort', secondes: 120, tour: 1, exo: -1 })
    expect(e[4].tour).toBe(5)
    expect(etapesChrono(bloc('10:00', '03:00'))).toHaveLength(3)
    expect(etapesChrono(bloc('01:00', '02:00'))).toHaveLength(0)
  })
  it('sans « Toutes les » : l’EMOM d’avant', () => {
    const e = etapesChrono(bloc('10:00', ''))
    expect(e).toHaveLength(10)
    expect(e[1]).toEqual({ type: 'effort', secondes: 60, tour: 2, exo: 1 })
    expect(champsResultat(bloc('10:00', ''))).toEqual([])
    expect(resumeFormat(bloc('10:00', ''))).toBe('EMOM 10 min')
  })
  it('résumé', () => {
    expect(resumeFormat(bloc('10:00', '02:00'))).toBe('EMOM 10 min · toutes les 2 min')
  })
  it('une seule question à la fin', () => {
    const c = champsResultat(bloc('10:00', '02:00'))
    expect(c).toHaveLength(1)
    expect(c[0].cle).toBe('resultat')
    expect(c[0].label).toBe('À quel tour n’avez-vous pas fini avant le top ?')
    expect(c[0].choix).toEqual(['tous', '1', '2', '3', '4', '5'])
    expect(champsResultat(bloc('01:00', '02:00'))).toEqual([])
  })
  it('texte du résultat', () => {
    expect(texteTop('tous')).toBe('Tous les tours finis')
    expect(texteTop('4')).toBe('Pas fini au tour 4')
    expect(texteTop('')).toBe('')
  })
})
