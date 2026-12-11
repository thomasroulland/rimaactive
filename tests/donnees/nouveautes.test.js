import { describe, it, expect } from 'vitest'
import { calculerNouveautes, toutVu, etatInitial, marquerVu } from '../../src/espace/donnees/nouveautes.js'

const J = 86400000
const maintenant = Date.parse('2026-11-14T12:00:00Z')
const prog = (id, il, debut = '2026-11-30') => ({ id, nom: id, debut, annonceLe: maintenant - il * J })
const sf = (id, date, commentaireCoach) => ({ id, date, commentaireCoach, statut: 'terminée' })

describe('calculerNouveautes', () => {
  it('première visite : seulement ce qui est récent', () => {
    const programmes = [prog('a', 2), prog('b', 30), prog('commence', 1, '2026-11-02')]; const seances = [sf('s1', '2026-11-12', 'Bravo'), sf('s2', '2026-10-01', 'Vieux'), sf('s3', '2026-11-13', '')]
    const l = calculerNouveautes({ programmes, seances, vu: etatInitial({ programmes, seances, maintenant }) })
    expect(l.map((n) => n.cle).sort()).toEqual(['c:s1', 'p:a'])
    expect(l.find((n) => n.cle === 'p:a').genre).toBe('programme')
  })
  it('après « tout vu » : rien, puis nouveau programme, modification et commentaire', () => {
    const programmes = [prog('a', 2)]; const seances = [sf('s1', '2026-11-12', 'Bravo')]
    const vu = toutVu({ programmes, seances })
    expect(calculerNouveautes({ programmes, seances, vu, maintenant })).toEqual([])
    const l = calculerNouveautes({
      programmes: [{ ...programmes[0], annonceLe: maintenant }, prog('b', 40)],
      seances: [sf('s1', '2026-11-12', 'Bravo, on monte'), sf('s4', '2026-09-01', 'Nouveau')],
      vu, maintenant,
    })
    const genres = Object.fromEntries(l.map((n) => [n.cle, n.genre]))
    expect(genres).toEqual({ 'p:a': 'modif', 'p:b': 'programme', 'c:s1': 'commentaire', 'c:s4': 'commentaire' })
  })
  it('« Enregistrer » sans « Envoyer à … » ne sonne pas (seul annonceLe compte)', () => {
    const programmes = [prog('a', 2)]
    const vu = toutVu({ programmes, seances: [] })
    expect(calculerNouveautes({ programmes: [{ ...programmes[0], majLe: maintenant + J }], seances: [], vu })).toEqual([])
    expect(calculerNouveautes({ programmes: [{ ...programmes[0], notifModifLe: maintenant + J }], seances: [], vu })).toHaveLength(1)
  })
  it('accepte les horodatages Firestore', () => {
    const p = { id: 'a', annonceLe: { toMillis: () => maintenant } }
    expect(calculerNouveautes({ programmes: [p], seances: [], vu: etatInitial({ programmes: [p], seances: [], maintenant }) })).toHaveLength(1)
    expect(toutVu({ programmes: [p], seances: [] }).programmes.a).toBe(maintenant)
  })
})

describe('marquerVu', () => {
  it('retire une seule nouveauté', () => {
    const programmes = [prog('a', 1)]; const seances = [sf('s1', '2026-11-12', 'Bravo')]
    const vu = { programmes: {}, commentaires: {} }
    const [premiere] = calculerNouveautes({ programmes, seances, vu })
    expect(calculerNouveautes({ programmes, seances, vu: marquerVu(vu, premiere) })).toHaveLength(1)
  })
})

import { elementCloche, seancesChangees, depuis, garderLu } from '../../src/espace/donnees/nouveautes.js'
describe('cloche (11 décembre 2026)', () => {
  const p = (titre) => ({ id: 'P', nom: 'Force', debut: '2026-11-02', annonceLe: maintenant, semaines: [{ seances: [{ id: 'a', titre: 'Bas du corps' }] }, { seances: [{ id: 'b', titre }] }] })
  it('retrouve la séance mise à jour', () => {
    const vu = marquerVu({}, { genre: 'modif', programme: p('Haut du corps'), quand: 1 })
    expect(seancesChangees(p('Haut du corps'), vu)).toEqual([])
    const apres = p('Haut du corps v2')
    expect(seancesChangees(apres, vu).map((x) => [x.seance.id, x.semaine])).toEqual([['b', 2]])
    const el = elementCloche({ cle: 'p:P', genre: 'modif', programme: apres, quand: maintenant }, { programmes: [apres], vu })
    expect(el.detail).toBe('Séance « Haut du corps v2 », semaine 2')
    expect(el.lien).toBe('/espace/seance/P/b')
    expect(seancesChangees(apres, {})).toBeNull()
  })
  it('heure relative et historique', () => {
    expect(depuis(maintenant - 2 * 3600000, maintenant)).toBe('2 h')
    expect(depuis(maintenant - 5 * 60000, maintenant)).toBe('5 min')
    expect(depuis(Date.parse('2026-12-03T10:00:00'), Date.parse('2026-12-11T10:00:00'))).toBe('3 déc.')
    const v = garderLu({}, { cle: 'x', quoi: 'Q', quand: 5, brut: {} })
    expect(v.historique).toEqual([{ cle: 'x', quoi: 'Q', quand: 5 }])
  })
})
