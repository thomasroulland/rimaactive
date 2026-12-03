import { describe, expect, it } from 'vitest'
import { comparerMesures } from '../../src/espace/donnees/progression.js'

describe('comparerMesures', () => {
  it('compare la dernière mesure à la précédente et au départ, champ par champ', () => {
    const l = comparerMesures([
      { date: '2026-11-20', poids: 63.4, taille: 70 },
      { date: '2026-10-01', poids: 65, taille: 72 },
      { date: '2026-11-01', poids: 64 },
    ])
    const poids = l.find((x) => x.champ === 'poids')
    expect(poids.dernier.valeur).toBe(63.4)
    expect(poids.vsPrecedent).toBe(-0.6)
    expect(poids.vsDepart).toBe(-1.6)
    expect(poids.depart.date).toBe('2026-10-01')
    const taille = l.find((x) => x.champ === 'taille')
    expect(taille.precedent.date).toBe('2026-10-01')
    expect(taille.vsDepart).toBe(-2)
    expect(l.map((x) => x.champ)).toEqual(['poids', 'taille'])
  })
  it('une seule mesure : pas d’écart', () => {
    const [p] = comparerMesures([{ date: '2026-11-01', poids: 60 }])
    expect(p.vsPrecedent).toBeNull()
    expect(p.vsDepart).toBeNull()
  })
})
