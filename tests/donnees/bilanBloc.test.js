import { describe, it, expect } from 'vitest'
import { bilanBloc } from '../../src/espace/donnees/bilanBloc.js'

const el = (id, exoId, nom, reps, charge, extra = {}) => ({ id, exoId, nom, series: '3', reps, charge, materiel: 'Barre', ...extra })
const seance = (id, els, blocs = []) => ({ id, titre: 'Séance A', type: 'force', blocs: [{ id: `${id}-A`, lettre: 'A', format: 'series', elements: els }, ...blocs] })
const prog = {
  id: 'p1',
  semaines: [
    { rpe: '7', seances: [seance('s1', [el('e1', 'squat', 'Back squat', '8', '60'), el('e2', 'fente', 'Fentes', '10', '10')])] },
    { rpe: '8', seances: [seance('s2', [el('e3', 'squat', 'Back squat', '8', '62,5')])] },
    { rpe: '8', seances: [seance('s3', [el('e4', 'squat', 'Back squat', '6', '65')], [{ id: 'emom', lettre: 'B', format: 'emom', duree: '10', elements: [{ id: 'b1', nom: 'Burpees', reps: '10' }] }])] },
  ],
}
const s = (n, charge, rpe = '7') => ({ reps: String(n), charge, rpe, fait: true })
const faites = [
  { id: 'f1', programme: 'p1', seance: 's1', date: '2026-11-03', statut: 'terminée', effort: 7, commentaire: 'Bien', series: { e1: [s(8, '60'), s(8, '60'), s(7, '60')], e2: [s(10, '10', '6'), s(10, '10', '6'), s(10, '10', '6')] }, notes: { e1: 'Le dos a tiré' } },
  { id: 'f2', programme: 'p1', seance: 's2', date: '2026-11-10', statut: 'terminée', effort: 8, series: { e3: [s(8, '62,5', '8'), s(8, '62,5', '8'), s(8, '62,5', '8')] } },
  { id: 'f3', programme: 'p1', seance: 's3', date: '2026-11-17', statut: 'en cours', series: { e4: [s(6, '65')] } },
]

describe('bilanBloc', () => {
  const b = bilanBloc(prog, faites)
  it('regroupe un exercice d’une semaine à l’autre', () => {
    const squat = b.lignes.find((l) => l.nom === 'Back squat')
    expect(squat.semaines.map((c) => c.length)).toEqual([1, 1, 1])
    expect(squat.semaines[0][0].fait.map((f) => f.texte)).toEqual(['8', '8', '7'])
    expect(squat.semaines[0][0].fait[2].manque).toBe(true)
    expect(squat.semaines[0][0].chargeCommune).toBe('60')
    expect(squat.semaines[0][0].tonnage).toBe(1380)
    expect(squat.bilan).toEqual({ charge: 2.5, rpe: ['7', '8'], tonnage: [1380, 1500] })
    expect(squat.semaines[0][0].volume).toBe('23 rép.')
    expect(squat.semaines[0][0].chargesTexte).toBe('60 kg')
  })
  it('séance en cours ignorée, exercice absent : case vide', () => {
    const squat = b.lignes.find((l) => l.nom === 'Back squat')
    expect(squat.semaines[2][0].fait).toBe(null)
    const fentes = b.lignes.find((l) => l.nom === 'Fentes')
    expect(fentes.semaines[1]).toEqual([])
  })
  it('EMOM sur une ligne', () => {
    const emom = b.lignes.find((l) => l.autre)
    expect(emom.semaines[2]).toHaveLength(1)
  })
  it('résumé et commentaires', () => {
    expect(b.resume.faites).toBe(2)
    expect(b.resume.prevues).toBe(3)
    expect(b.resume.rpeMoyen).toBe(7.5)
    expect(b.resume.rpeVise).toEqual(['7', '8'])
    expect(b.resume.evolution).toEqual({ pourcent: -11, de: 1, a: 2 })
    // ordre du programme : les notes des exercices, puis le commentaire de fin de la même séance
    expect(b.commentaires.map((c) => c.texte)).toEqual(['Le dos a tiré', 'Bien'])
    expect(b.commentaires.map((c) => c.seance)).toEqual([1, 1])
  })
  it('record : la ligne de l’exercice est marquée', () => {
    expect(b.lignes.filter((l) => l.record).map((l) => l.nom)).toEqual(b.resume.records)
  })
  it('programme sans séance faite', () => {
    const v = bilanBloc(prog, [])
    expect(v.resume.faites).toBe(0)
    expect(v.resume.rpeMoyen).toBe(null)
  })
})

describe('bilanBloc : exercices classés par séance (9 décembre 2026)', () => {
  const sea = (id, titre, els) => ({ id, titre, type: 'force', blocs: [{ id: `${id}-A`, lettre: 'A', format: 'series', elements: els }] })
  const p = {
    id: 'p2',
    semaines: [
      { seances: [sea('a1', 'A - Upper', [el('x1', 'tirage', 'Tirage', '8', '35')]), sea('b1', 'B - Lower', [el('x2', 'squat', 'Squat', '8', '60'), el('x3', 'tirage', 'Tirage', '8', '30')])] },
      { seances: [sea('a2', 'A - Upper', [el('y0', 'dc', 'Développé', '8', '20'), el('y1', 'tirage', 'Tirage', '8', '37,5')]), sea('b2', 'B - Lower', [el('y2', 'squat', 'Squat', '8', '62,5')])] },
    ],
  }
  const b = bilanBloc(p, [])
  it('séance 1 d’abord, puis séance 2 ; le même exercice dans deux séances a deux lignes', () => {
    expect(b.lignes.map((l) => `${l.seance} ${l.nom}`)).toEqual(['1 Tirage', '1 Développé', '2 Squat', '2 Tirage'])
    expect(b.seances).toEqual([{ numero: 1, titre: 'A - Upper' }, { numero: 2, titre: 'B - Lower' }])
  })
  it('sous le nom : le matériel seulement', () => {
    expect(b.lignes[0].sousTitre).toBe('Barre')
  })
})

describe('bilanBloc : commentaires dans l’ordre du programme (9 décembre 2026)', () => {
  it('semaine 1 avant semaine 2, séance 1 avant séance 2', () => {
    const p = { id: 'p', semaines: [
      { seances: [seance('a1', [el('x1', 'sq', 'Squat', '8', '50')]), seance('a2', [el('y1', 'dc', 'Développé', '8', '30')])] },
      { seances: [seance('b1', [el('x2', 'sq', 'Squat', '8', '55')])] },
    ] }
    const f = (id, sid, notes) => ({ id, programme: 'p', seance: sid, statut: 'terminée', series: {}, notes })
    const v = bilanBloc(p, [f('3', 'b1', { x2: 'S2 séance 1' }), f('2', 'a2', { y1: 'S1 séance 2' }), f('1', 'a1', { x1: 'S1 séance 1' })])
    expect(v.commentaires.map((c) => c.texte)).toEqual(['S1 séance 1', 'S1 séance 2', 'S2 séance 1'])
  })
  it('volume d’un exercice en durée', () => {
    const p = { id: 'p', semaines: [{ seances: [seance('a1', [el('g1', 'pl', 'Planche', '45', '', { mesure: 'duree' })])] }] }
    const v = bilanBloc(p, [{ id: '1', programme: 'p', seance: 'a1', statut: 'terminée', series: { g1: [{ duree: '45', fait: true }, { duree: '45', fait: true }] } }])
    expect(v.lignes[0].semaines[0][0].volume).toBe('1 min 30')
  })
})
