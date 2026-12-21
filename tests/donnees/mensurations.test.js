import { describe, it, expect } from 'vitest'
import { nettoyerMesures, evolutionMesures, celluleMesure, comparerMesures } from '../../src/espace/donnees/progression.js'
import { derniersAjouts } from '../../src/espace/donnees/rappels.js'

describe('mensurations droite / gauche (Marie, 21 décembre 2026)', () => {
  it('les cases du formulaire', () => {
    const r = nettoyerMesures({ brasDroit: '59', brasGauche: '57' })
    expect(r.ok).toBe(true)
    expect(Object.keys(r.mesure)).toEqual(['poids', 'taille', 'hanches', 'poitrine', 'brasDroit', 'brasGauche', 'cuisseDroite', 'cuisseGauche'])
    expect(r.mesure).toMatchObject({ brasDroit: 59, brasGauche: 57, cuisseDroite: null })
  })
  it('« 5957 » refusé', () => {
    expect(nettoyerMesures({ brasDroit: '5957' })).toEqual({ ok: false, erreur: 'Une mesure dépasse 300 : vérifiez-la (par exemple 59).' })
  })
  it('évolution côté par côté, ancien bras à part', () => {
    expect(evolutionMesures([{ date: '2026-12-01', brasDroit: 59 }, { date: '2026-12-21', brasDroit: 60 }])).toBe('Depuis le début : bras droit +1 cm')
    expect(evolutionMesures([{ date: '2026-12-01', bras: 30 }, { date: '2026-12-21', brasDroit: 31 }])).toBe('Ajoutez une deuxième mesure pour voir votre évolution.')
  })
  it('case du tableau', () => {
    expect(celluleMesure({ brasDroit: 59, brasGauche: 57 }, 'bras')).toBe('59 / 57')
    expect(celluleMesure({ cuisseDroite: 55.5 }, 'cuisse')).toBe('55,5 / –')
    expect(celluleMesure({ bras: 35 }, 'bras')).toBe('35')
    expect(celluleMesure({}, 'cuisse')).toBe('–')
    expect(celluleMesure({ poids: 62.5 }, 'poids')).toBe('62,5')
  })
  it('comparaison coach', () => {
    const l = comparerMesures([{ date: '2026-12-01', brasDroit: 59, brasGauche: 57 }, { date: '2026-12-21', brasDroit: 60, brasGauche: 57 }])
    expect(l.map((x) => x.libelle)).toEqual(['Bras droit', 'Bras gauche'])
    expect(l[0].vsDepart).toBe(1)
  })
  it('rappel mensurations', () => {
    expect(derniersAjouts([{ date: '2026-12-21', cuisseGauche: 55 }], []).mensurations).toBe('2026-12-21')
  })
})
