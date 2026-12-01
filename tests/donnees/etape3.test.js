import { describe, it, expect } from 'vitest'
import { faitSemaineAvant } from '../../src/espace/donnees/semaineAvant.js'
import { remplacerExercice, proposerBlocSuivant, creerBlocSuivant } from '../../src/espace/donnees/programme.js'

const el = (id, exoId, nom, p = {}) => ({ id, exoId, nom, series: '4', reps: '8', charge: '65', rpe: '8', ...p })
const seance = (id, titre, elements, format = 'series') => ({ id, titre, blocs: [{ id: `b${id}`, lettre: 'A', format, elements }] })
const prog = {
  id: 'P', nom: 'Programme d’Elisa - Bloc 1', debut: '2026-11-16', statut: 'publié',
  semaines: [
    { seances: [seance('s1a', 'A', [el('e1', 'squat', 'Back squat'), el('e2', 'fente', 'Fentes', { series: '3', reps: '10', charge: '10', rpe: '7' })]), seance('s1b', 'B', [el('e3', 'sdt', 'Soulevé')])] },
    { seances: [seance('s2a', 'A', [el('f1', 'squat', 'Back squat', { reps: '6', charge: '67,5' }), el('f2', 'fente', 'Fentes')]), seance('s2b', 'B', [el('f3', 'sdt', 'Soulevé')])] },
  ],
}
const faite = (id, seanceId, series, extra = {}) => ({ id, programme: 'P', seance: seanceId, statut: 'terminée', date: '2026-11-17', series, ...extra })

describe('ligne « semaine d’avant »', () => {
  const sf = faite('x', 's1a', {
    e1: [{ fait: true, reps: '8', charge: '65', rpe: '8' }, { fait: true, reps: '8', charge: '65', rpe: '8' }, { fait: true, reps: '8', charge: '65', rpe: '8' }, { fait: true, reps: '8', charge: '65', rpe: '8' }],
    e2: [{ fait: true, reps: '8', charge: '12', rpe: '9' }, { fait: true, reps: '8', charge: '12', rpe: '9' }, { fait: true, reps: '8', charge: '12', rpe: '9' }],
  }, { notes: { e2: 'Genou gauche un peu sensible' } })
  it('ce qui a été fait, rangé par exercice de la séance ouverte', () => {
    const m = faitSemaineAvant({ programme: prog, programmes: [prog], seances: [sf], s: 1, se: 0 })
    expect(m.get('f1')).toEqual({ libelle: 'Semaine 1', series: { v: '4', bas: false }, mesure: { v: '8', bas: false }, charge: { v: '65', bas: false }, rpe: { v: '8', haut: false }, note: '' })
    expect(m.get('f2')).toMatchObject({ series: { v: '3', bas: false }, mesure: { v: '8', bas: true }, charge: { v: '12', bas: false }, rpe: { v: '9', haut: true }, note: 'Genou gauche un peu sensible' })
  })
  it('rien de fait, première semaine sans bloc précédent, séance en cours : rien', () => {
    expect(faitSemaineAvant({ programme: prog, programmes: [prog], seances: [], s: 1, se: 0 }).size).toBe(0)
    expect(faitSemaineAvant({ programme: prog, programmes: [prog], seances: [sf], s: 0, se: 0 }).size).toBe(0)
    expect(faitSemaineAvant({ programme: prog, programmes: [prog], seances: [{ ...sf, statut: 'en cours' }], s: 1, se: 0 }).size).toBe(0)
  })
  it('S1 d’un nouveau bloc : la dernière semaine du bloc précédent', () => {
    const suite = { ...structuredClone(prog), id: 'Q', debut: '2026-11-30', semaines: [prog.semaines[0]].map((w) => ({ seances: w.seances.map((x) => ({ ...x, id: `q${x.id}` })) })) }
    const sf2 = { ...faite('y', 's2a', { f1: [{ fait: true, reps: '6', charge: '67,5', rpe: '9' }] }) }
    const m = faitSemaineAvant({ programme: suite, programmes: [prog, suite], seances: [sf2], s: 0, se: 0 })
    expect(m.get('e1')).toMatchObject({ libelle: 'Bloc précédent, semaine 2', series: { v: '1', bas: true }, mesure: { v: '6', bas: false }, charge: { v: '67,5', bas: false } })
  })
  it('bloc précédent : le publié plutôt qu’une copie en brouillon', () => {
    const copie = { ...structuredClone(prog), id: 'C', statut: 'brouillon', debut: '2026-11-23' }
    const suite = { ...structuredClone(prog), id: 'Q', debut: '2026-11-30', semaines: [{ seances: [seance('q1', 'A', [el('g1', 'squat', 'Back squat')])] }] }
    const sf2 = faite('y', 's2a', { f1: [{ fait: true, reps: '6', charge: '67,5', rpe: '8' }] })
    expect(faitSemaineAvant({ programme: suite, programmes: [prog, copie, suite], seances: [sf2], s: 0, se: 0 }).get('g1')).toBeTruthy()
  })
  it('séance retrouvée par son titre si les places changent', () => {
    const p = structuredClone(prog); p.semaines[1].seances.reverse()
    const sfB = faite('z', 's1b', { e3: [{ fait: true, reps: '8', charge: '65', rpe: '7' }] })
    expect(faitSemaineAvant({ programme: p, programmes: [p], seances: [sfB], s: 1, se: 0 }).get('f3')).toMatchObject({ rpe: { v: '7', haut: false } })
  })
})

describe('remplacer un exercice', () => {
  const exo = { id: 'presse', nom: 'Presse à cuisses', materiel: 'Machine', muscles: ['Quadriceps'], consignes: 'Dos collé' }
  it('dans toutes les semaines, réglages gardés, séances faites intactes', () => {
    const { programme, n } = remplacerExercice(prog, { exoId: 'squat', nom: 'Back squat' }, exo, null, new Set(['s1a']))
    expect(n).toBe(1)
    expect(programme.semaines[0].seances[0].blocs[0].elements[0].nom).toBe('Back squat')
    expect(programme.semaines[1].seances[0].blocs[0].elements[0]).toMatchObject({ id: 'f1', exoId: 'presse', nom: 'Presse à cuisses', materiel: 'Machine', consignes: 'Dos collé', reps: '6', charge: '67,5', rpe: '8' })
  })
  it('dans une seule séance : seulement la ligne choisie ; mesure de la nouvelle fiche', () => {
    const { programme: g } = remplacerExercice(prog, prog.semaines[1].seances[0].blocs[0].elements[0], { id: 'gainage', nom: 'Gainage', mesure: 'duree' }, null, new Set())
    expect(g.semaines[1].seances[0].blocs[0].elements[0].mesure).toBe('duree')
    const p2 = structuredClone(prog); p2.semaines[0].seances[0].blocs[0].elements.push(el('e9', 'squat', 'Back squat'))
    const { programme, n } = remplacerExercice(p2, { id: 'e1', exoId: 'squat', nom: 'Back squat' }, exo, { s: 0, se: 0 }, new Set())
    expect(programme.semaines[0].seances[0].blocs[0].elements[2].nom).toBe('Back squat')
    expect(n).toBe(1)
    expect(programme.semaines[1].seances[0].blocs[0].elements[0].nom).toBe('Back squat')
  })
})

describe('bloc suivant', () => {
  it('nom et début proposés', () => {
    expect(proposerBlocSuivant(prog)).toEqual({ nom: 'Programme d’Elisa - Bloc 2', debut: '2026-11-30' })
    expect(proposerBlocSuivant({ ...prog, nom: 'Force' }).nom).toBe('Force - suite')
  })
  it('une seule semaine : la dernière du bloc, recopiée, en brouillon', () => {
    const b = creerBlocSuivant({ ...prog, notifieLe: 'x', notifModifLe: 'y' }, { nom: 'Bloc 2', debut: '2026-11-30' })
    expect(b.notifieLe).toBeUndefined()
    expect(b.notifModifLe).toBeUndefined()
    expect(b).toMatchObject({ nom: 'Bloc 2', debut: '2026-11-30', statut: 'brouillon' })
    expect(b.id).toBeUndefined()
    expect(b.semaines).toHaveLength(1)
    expect(b.semaines[0].seances.map((x) => x.titre)).toEqual(['A', 'B'])
    expect(b.semaines[0].seances[0].id).not.toBe('s2a')
    expect(b.semaines[0].seances[0].blocs[0].elements[0]).toMatchObject({ nom: 'Back squat', charge: '67,5' })
  })
})
