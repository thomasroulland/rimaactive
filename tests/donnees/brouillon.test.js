import { describe, it, expect } from 'vitest'
import { idBrouillon, estBrouillon, sansBrouillons, nbChangements, versBrouillon } from '../../src/espace/donnees/brouillon.js'

const seance = (id, charge = '60') => ({ id, titre: id, blocs: [{ id: `${id}-A`, elements: [{ id: `${id}-e`, charge }] }] })
const prog = { id: 'P1', statut: 'publié', nom: 'X', debut: '2026-11-23', semaines: [{ id: 'w1', seances: [seance('s1'), seance('s2')] }] }

describe('brouillon d’un programme publié', () => {
  it('identifiant et reconnaissance', () => {
    expect(idBrouillon('P1')).toBe('brouillon_P1')
    expect(estBrouillon({ genre: 'brouillon' })).toBe(true)
    expect(estBrouillon({ genre: 'seance' })).toBe(false)
    expect(sansBrouillons([{ genre: 'seance' }, { genre: 'brouillon' }, {}])).toHaveLength(2)
  })
  it('compte les changements', () => {
    expect(nbChangements(prog, prog)).toBe(0)
    const charge = structuredClone(prog); charge.semaines[0].seances[0].blocs[0].elements[0].charge = '65'
    expect(nbChangements(charge, prog)).toBe(1)
    const ajout = structuredClone(prog); ajout.semaines[0].seances.push(seance('s3')); ajout.semaines.push({ id: 'w2', seances: [] })
    expect(nbChangements(ajout, prog)).toBe(2)
    const retrait = structuredClone(prog); retrait.semaines[0].seances.pop()
    expect(nbChangements(retrait, prog)).toBe(1)
  })
  it('copie à enregistrer', () => {
    expect(versBrouillon({ id: 'P1', statut: 'publié', nom: 'X', debut: '2026-11-23', semaines: [] }))
      .toEqual({ genre: 'brouillon', programme: 'P1', nom: 'X', debut: '2026-11-23', semaines: [] })
  })
})

describe('brouillon : corrections de la relecture', () => {
  it('un changement de nom ou de date compte', () => {
    expect(nbChangements({ ...prog, nom: 'Y' }, prog)).toBe(1)
    expect(nbChangements({ ...prog, debut: '2026-11-30' }, prog)).toBe(1)
  })
  it('l’ordre des clés ne compte pas comme un changement', () => {
    const inverse = structuredClone(prog)
    const s = inverse.semaines[0].seances[0]
    inverse.semaines[0].seances[0] = Object.fromEntries(Object.entries(s).reverse())
    expect(nbChangements(inverse, prog)).toBe(0)
  })
})
