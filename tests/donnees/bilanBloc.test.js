import { describe, it, expect } from 'vitest'
import { bilanBloc, lettreSeance } from '../../src/espace/donnees/bilanBloc.js'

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
    expect(squat.bilan).toEqual({ charge: 2.5, rpe: ['7', '8'], tonnage: [1380, 1500], depuis: null })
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
    expect(b.lignes.map((l) => `${l.seance} ${l.nom}`)).toEqual(['1 Développé', '1 Tirage', '2 Squat', '2 Tirage']) // ordre de la dernière semaine (16 décembre 2026)
    expect(b.seances).toEqual([{ numero: 1, titre: 'A - Upper', lettre: 'A', libelle: 'Séance A' }, { numero: 2, titre: 'B - Lower', lettre: 'B', libelle: 'Séance B' }])
  })
  it('sous le nom : le matériel seulement', () => {
    expect(b.lignes[1].sousTitre).toBe('Barre')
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

describe('bilanBloc : exercice changé d’une semaine à l’autre (16 décembre 2026)', () => {
  const p = { id: 'p', semaines: [
    { seances: [seance('a1', [el('x1', 'sq', 'Squat goblet', '10', '14'), el('x2', 'gor', 'Gorilla row', '10', '12')])] },
    { seances: [seance('a2', [el('y1', 'sq', 'Squat goblet', '10', '16'), el('y2', 'row', 'Rowing unilatéral', '12', '14')])] },
    { seances: [seance('a3', [el('z0', 'ht', 'Hip thrust', '10', '40'), el('z1', 'sq', 'Squat goblet', '8', '18'), el('z2', 'row', 'Rowing unilatéral', '12', '16')])] },
  ] }
  const f = (id, sid, series) => ({ id, programme: 'p', seance: sid, statut: 'terminée', series })
  const t = (n, c) => [s(n, c), s(n, c), s(n, c)]
  const v = bilanBloc(p, [f('1', 'a1', { x1: t(10, '14'), x2: t(10, '12') }), f('2', 'a2', { y1: t(10, '16'), y2: t(12, '14') }), f('3', 'a3', { z0: t(10, '40'), z1: t(8, '18'), z2: t(12, '16') })])
  it('le remplaçant reste sur la ligne de l’exercice remplacé, le même exercice reste sur sa ligne même s’il change de place', () => {
    // dans l'ordre de la dernière séance
    expect(v.lignes.map((l) => l.nom)).toEqual(['Hip thrust', 'Squat goblet', 'Rowing unilatéral'])
    const row = v.lignes[2]
    expect(row.semaines.map((c) => c[0]?.nom)).toEqual(['Gorilla row', 'Rowing unilatéral', 'Rowing unilatéral'])
    expect(v.lignes[1].semaines.map((c) => c.length)).toEqual([1, 1, 1])
    expect(v.lignes[0].semaines.map((c) => c.length)).toEqual([0, 0, 1])
  })
  it('bilan à partir de la semaine où l’exercice actuel a commencé', () => {
    expect(v.lignes[2].bilan.charge).toBe(2)
    expect(v.lignes[2].bilan.depuis).toBe(2)
    expect(v.lignes[1].bilan.charge).toBe(4)
    expect(v.lignes[1].bilan.depuis).toBe(null)
  })
})

describe('bilanBloc : charges notées dans les circuits (16 décembre 2026)', () => {
  it('une charge par exercice, « kg/main » avec 2 KB', () => {
    const p = { id: 'p', semaines: [{ seances: [{ id: 'a1', titre: 'A', blocs: [{ id: 'c', format: 'emom', duree: '10', elements: [
      { id: 'k1', nom: 'Clean', materiel: 'Kettlebell', halteres: '2' }, { id: 'k2', nom: 'Burpees' }, { id: 'k3', nom: 'Swing', materiel: 'Kettlebell', halteres: '1' }] }] }] }] }
    const v = bilanBloc(p, [{ id: '1', programme: 'p', seance: 'a1', statut: 'terminée', series: { k1: [{ charge: '12', fait: true }], k3: [{ charge: '16', fait: true }] } }])
    const l = v.lignes[0]
    expect(l.avecCharges).toBe(true)
    expect(l.semaines[0][0].chargesCircuit).toEqual([{ nom: 'Clean', texte: '12 kg/main' }, { nom: 'Swing', texte: '16 kg' }])
  })
})

describe('bilanBloc : séances rangées par leur lettre (17 décembre 2026)', () => {
  it('lettre ou numéro lus dans le titre', () => {
    expect(['A - Upper', 'C', 'Séance B', 'séance c · Jambes', '2 · Course', 'B) Haut', 'Full body', 'A la maison', 'Séance', 'Séances', ''].map(lettreSeance))
      .toEqual(['A', 'C', 'B', 'C', '2', 'B', null, null, null, null, null])
  })
  it('une séance B absente une semaine ne décale pas la séance C', () => {
    const sea = (id, titre, els) => ({ id, titre, type: 'force', blocs: [{ id: `${id}-A`, lettre: 'A', format: 'series', elements: els }] })
    const p = { id: 'p', semaines: [
      { seances: [sea('a1', 'A - Haut', [el('x1', 'dc', 'Développé', '8', '20')]), sea('b1', 'B - Course', [el('y1', 'fe', 'Fentes', '10', '10')]), sea('c1', 'C - Bas', [el('z1', 'sq', 'Squat', '8', '60')])] },
      { seances: [sea('a2', 'A - Haut', [el('x2', 'dc', 'Développé', '8', '22')]), sea('c2', 'C - Bas', [el('z2', 'sq', 'Squat', '8', '65')])] },
    ] }
    const v = bilanBloc(p, [])
    expect(v.seances.map((x) => x.libelle)).toEqual(['Séance A', 'Séance B', 'Séance C'])
    const squat = v.lignes.filter((l) => l.nom === 'Squat')
    expect(squat).toHaveLength(1)
    expect(squat[0].seance).toBe(3)
    expect(squat[0].semaines.map((c) => c.length)).toEqual([1, 1])
    expect(v.lignes.find((l) => l.nom === 'Fentes').semaines.map((c) => c.length)).toEqual([1, 0])
  })
  it('sans lettre : par place dans la semaine, comme avant', () => {
    const p = { id: 'p', semaines: [{ seances: [{ ...seance('a1', [el('x1', 'sq', 'Squat', '8', '50')]), titre: 'Bas' }, { ...seance('a2', [el('y1', 'dc', 'Développé', '8', '30')]), titre: 'Haut' }] }] }
    expect(bilanBloc(p, []).seances.map((x) => x.libelle)).toEqual(['Séance 1', 'Séance 2'])
  })
})
