import { describe, it, expect } from 'vitest'
import { nouveauProgramme, semaineVide, ajouterAuBloc, ajouterBlocVide, supprimerBloc, sansBlocsVides, retirerElement, nouvelleSemaine, nouvelleSeance } from '../../src/espace/donnees/programme.js'
import { lundiDe, dateLongue } from '../../src/espace/donnees/calculs.js'

const prog = () => nouveauProgramme({ client: 'u', nom: 'n', debut: '2026-11-16', semaines: 2, parSemaine: 2 })
const exo = (id, nom) => ({ id, nom, consignes: '', muscles: [], photos: [] })

describe('semaineVide', () => {
  it('vraie pour une semaine créée par défaut', () => {
    expect(semaineVide(prog().semaines[0])).toBe(true)
    expect(semaineVide(nouvelleSemaine(3))).toBe(true)
  })
  it('fausse dès qu’un mot, un titre ou un exercice est présent', () => {
    const p = prog()
    expect(semaineVide({ ...p.semaines[0], mot: 'Courage' })).toBe(false)
    const q = prog(); q.semaines[0].seances[1].titre = 'Haut du corps'
    expect(semaineVide(q.semaines[0])).toBe(false)
    expect(semaineVide(ajouterAuBloc(prog(), { s: 0, se: 0 }, 'A', exo('x', 'Squat')).semaines[0])).toBe(false)
  })
})

describe('ajouterAuBloc / retirerElement', () => {
  it('crée les blocs dans l’ordre des lettres et copie l’exercice', () => {
    let p = ajouterAuBloc(prog(), { s: 0, se: 0 }, 'B', exo('b', 'Pompes'))
    p = ajouterAuBloc(p, { s: 0, se: 0 }, 'A', exo('a', 'Squat'))
    p = ajouterAuBloc(p, { s: 0, se: 0 }, 'A', exo('c', 'Fentes'))
    const blocs = p.semaines[0].seances[0].blocs
    expect(blocs.map((b) => b.lettre)).toEqual(['A', 'B'])
    expect(blocs[0].format).toBe('series')
    expect(blocs[0].elements.map((e) => e.nom)).toEqual(['Squat', 'Fentes'])
  })
  it('un bloc vidé disparaît et les lettres se suivent', () => {
    let p = ajouterAuBloc(prog(), { s: 0, se: 0 }, 'A', exo('a', 'Squat'))
    p = ajouterAuBloc(p, { s: 0, se: 0 }, 'B', exo('b', 'Pompes'))
    const id = p.semaines[0].seances[0].blocs[0].elements[0].id
    const avant = JSON.stringify(p)
    const r = retirerElement(p, { s: 0, se: 0 }, id)
    expect(JSON.stringify(p)).toBe(avant)
    expect(r.semaines[0].seances[0].blocs.map((b) => [b.lettre, b.elements[0].nom])).toEqual([['A', 'Pompes']])
  })
  it('un bloc vide créé par le coach reste quand on retire un exercice d’un autre bloc', () => {
    let p = ajouterAuBloc(prog(), { s: 0, se: 0 }, 'A', exo('a', 'Squat'))
    p = ajouterAuBloc(p, { s: 0, se: 0 }, 'A', exo('c', 'Fentes'))
    p = ajouterBlocVide(p, { s: 0, se: 0 })
    const id = p.semaines[0].seances[0].blocs[0].elements[0].id
    const r = retirerElement(p, { s: 0, se: 0 }, id)
    expect(r.semaines[0].seances[0].blocs.map((b) => [b.lettre, b.elements.length])).toEqual([['A', 1], ['B', 0]])
  })
  it('ajouterBlocVide prend la lettre suivante', () => {
    let p = ajouterAuBloc(prog(), { s: 0, se: 0 }, 'A', exo('a', 'Squat'))
    p = ajouterBlocVide(p, { s: 0, se: 0 })
    expect(p.semaines[0].seances[0].blocs.map((b) => b.lettre)).toEqual(['A', 'B'])
  })
  it('sansBlocsVides retire les blocs vides et renomme, sans toucher au reste', () => {
    let p = ajouterAuBloc(prog(), { s: 0, se: 0 }, 'A', exo('a', 'Squat'))
    p = ajouterBlocVide(p, { s: 0, se: 0 })
    p = ajouterAuBloc(p, { s: 0, se: 0 }, 'C', exo('b', 'Pompes'))
    const r = sansBlocsVides(p)
    expect(r.semaines[0].seances[0].blocs.map((b) => [b.lettre, b.elements[0].nom])).toEqual([['A', 'Squat'], ['B', 'Pompes']])
    expect(p.semaines[0].seances[0].blocs).toHaveLength(3)
    const net = ajouterAuBloc(prog(), { s: 0, se: 0 }, 'A', exo('a', 'Squat'))
    expect(sansBlocsVides(net)).toBe(net)
  })
  it('supprimerBloc retire le bloc et renomme les suivants', () => {
    let p = ajouterAuBloc(prog(), { s: 0, se: 0 }, 'A', exo('a', 'Squat'))
    p = ajouterAuBloc(p, { s: 0, se: 0 }, 'B', exo('b', 'Pompes'))
    p = ajouterAuBloc(p, { s: 0, se: 0 }, 'C', exo('c', 'Fentes'))
    const idB = p.semaines[0].seances[0].blocs[1].id
    const r = supprimerBloc(p, { s: 0, se: 0 }, idB)
    expect(r.semaines[0].seances[0].blocs.map((b) => [b.lettre, b.elements[0].nom])).toEqual([['A', 'Squat'], ['B', 'Fentes']])
    expect(p.semaines[0].seances[0].blocs).toHaveLength(3)
  })
  it('nouvelle séance du type demandé', () => {
    expect(nouvelleSeance('course')).toMatchObject({ type: 'course', blocs: [] })
    expect(nouvelleSeance('course').jour).toBeUndefined()
  })
})

describe('lundiDe / dateLongue', () => {
  it('ramène au lundi de la semaine', () => {
    expect(lundiDe('2026-11-12')).toBe('2026-11-09')
    expect(lundiDe('2026-11-16')).toBe('2026-11-16')
    expect(lundiDe('2026-11-22')).toBe('2026-11-16')
    expect(lundiDe('2027-01-01')).toBe('2026-12-28')
  })
  it('écrit la date en français', () => {
    expect(dateLongue('2026-11-16')).toBe('lundi 16 novembre 2026')
  })
})

describe('garderSeancesFaites', () => {
  it('remet la version du serveur des seules séances faites', async () => {
    const { garderSeancesFaites } = await import('../../src/espace/donnees/programme.js')
    const serveur = prog()
    const local = structuredClone(serveur)
    const [a, b] = local.semaines[0].seances
    a.titre = 'Changé localement'; b.titre = 'Aussi changé'
    const r = garderSeancesFaites(local, serveur, new Set([a.id]))
    expect(r.semaines[0].seances.map((s) => s.titre)).toEqual(['', 'Aussi changé'])
    expect(local.semaines[0].seances[0].titre).toBe('Changé localement')
    expect(garderSeancesFaites(local, serveur, new Set())).toBe(local)
  })
})

describe('garderSeancesFaites : séance retirée du brouillon mais faite entre-temps (30 novembre 2026)', () => {
  it('la séance faite revient dans sa semaine', async () => {
    const { garderSeancesFaites } = await import('../../src/espace/donnees/programme.js')
    const serveur = { semaines: [{ id: 'w1', seances: [{ id: 'a' }, { id: 'b' }] }, { id: 'w2', seances: [{ id: 'c' }] }] }
    const local = { semaines: [{ id: 'w1', seances: [{ id: 'a' }] }] }
    const r = garderSeancesFaites(local, serveur, new Set(['b', 'c']))
    expect(r.semaines[0].seances.map((s) => s.id)).toEqual(['a', 'b'])
    expect(r.semaines[1].seances.map((s) => s.id)).toEqual(['c'])
  })
})
