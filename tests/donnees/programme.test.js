import { describe, it, expect } from 'vitest'
import { nouveauProgramme, dupliquerSemaine, ajouterElement, ajouterAuBloc, copierSeance, dupliquerSeance, deplacerSeance, appliquerModele, versModele, reglerNbSemaines, semaineEnCours, nomBloc, renommerBloc, NOM_BLOC_MAX, nouvelId } from '../../src/espace/donnees/programme.js'

const sansIds = (o) => JSON.parse(JSON.stringify(o, (k, v) => (k === 'id' ? undefined : v)))

describe('nouvelId', () => {
  it('unique', () => {
    expect(nouvelId()).not.toBe(nouvelId())
    expect(typeof nouvelId()).toBe('string')
  })
})

describe('nouveauProgramme', () => {
  it('brouillon avec séances vides, sans jour', () => {
    const p = nouveauProgramme({ client: 'u1', nom: 'Reprise', debut: '2026-11-16', semaines: 4, parSemaine: 3 })
    expect(p).toMatchObject({ client: 'u1', nom: 'Reprise', debut: '2026-11-16', parSemaine: 3, statut: 'brouillon' })
    expect(p.semaines).toHaveLength(4)
    expect(p.semaines[0].seances).toHaveLength(3)
    expect(p.semaines[0].seances.every((s) => s.jour === undefined)).toBe(true)
    expect(p.semaines[0].seances[0].blocs).toEqual([])
    const ids = p.semaines.flatMap((w) => [w.id, ...w.seances.map((s) => s.id)])
    expect(new Set(ids).size).toBe(ids.length)
  })
  it('une et deux séances par semaine', () => {
    const j = (n) => nouveauProgramme({ client: 'u', nom: 'n', debut: '2026-11-16', semaines: 1, parSemaine: n }).semaines[0].seances
    expect(j(1)).toHaveLength(1)
    expect(j(2)).toHaveLength(2)
    expect(j(7)).toHaveLength(7)
  })
  it('« Nouveau programme » : semaines vides, sans séance (Marie, 8 décembre 2026)', () => {
    const p = nouveauProgramme({ client: 'u', nom: 'n', debut: '2026-11-16', semaines: 4, parSemaine: 0 })
    expect(p.semaines).toHaveLength(4)
    expect(p.semaines.every((w) => w.seances.length === 0)).toBe(true)
  })
})

describe('dupliquerSemaine', () => {
  const base = () => {
    const p = nouveauProgramme({ client: 'u', nom: 'n', debut: '2026-11-16', semaines: 2, parSemaine: 2 })
    p.semaines[0].mot = 'Bonne semaine'
    p.semaines[0].seances[0].blocs = [{ id: 'b1', lettre: 'A', elements: [{ id: 'e1', nom: 'Squat', series: '3' }] }]
    return p
  }
  it('copie dans la semaine suivante avec de nouveaux ids', () => {
    const p = base()
    const avant = JSON.stringify(p)
    const q = dupliquerSemaine(p, 0)
    expect(JSON.stringify(p)).toBe(avant)
    expect(q.semaines).toHaveLength(2)
    expect(sansIds(q.semaines[1])).toEqual(sansIds(p.semaines[0]))
    expect(q.semaines[1].id).not.toBe(p.semaines[0].id)
    expect(q.semaines[1].seances[0].blocs[0].id).not.toBe('b1')
    expect(q.semaines[1].seances[0].blocs[0].elements[0].id).not.toBe('e1')
    expect(q.semaines[0]).toEqual(p.semaines[0])
  })
  it('ajoute à la fin si dernière semaine', () => {
    const p = base()
    const q = dupliquerSemaine(p, 1)
    expect(q.semaines).toHaveLength(3)
    expect(sansIds(q.semaines[2])).toEqual(sansIds(p.semaines[1]))
    expect(p.semaines).toHaveLength(2)
  })
})

describe('ajouterElement', () => {
  it('copie l exercice sans lien avec la source', () => {
    const p = nouveauProgramme({ client: 'u', nom: 'n', debut: '2026-11-16', semaines: 1, parSemaine: 1 })
    p.semaines[0].seances[0].blocs = [{ id: 'b1', lettre: 'A', elements: [] }]
    const exo = { id: 'x1', nom: 'Squat', consignes: 'Dos droit', muscles: ['jambes'], photos: ['a.jpg'] }
    const q = ajouterElement(p, { s: 0, se: 0, b: 0 }, exo)
    expect(p.semaines[0].seances[0].blocs[0].elements).toHaveLength(0)
    const e = q.semaines[0].seances[0].blocs[0].elements[0]
    expect(e).toMatchObject({ exoId: 'x1', nom: 'Squat', consignes: 'Dos droit', muscles: ['jambes'], photos: ['a.jpg'] })
    expect(e.id).toBeTruthy()
    exo.nom = 'Autre'; exo.muscles.push('dos'); exo.photos.push('b.jpg')
    expect(e.nom).toBe('Squat'); expect(e.muscles).toEqual(['jambes']); expect(e.photos).toEqual(['a.jpg'])
  })
})

describe('dupliquerProgramme', () => {
  it('copie tout en brouillon, avec de nouveaux identifiants, le nom et le début choisis', async () => {
    const { nouveauProgramme, ajouterAuBloc, dupliquerProgramme } = await import('../../src/espace/donnees/programme.js')
    let p = nouveauProgramme({ client: 'A', nom: 'Force', debut: '2026-11-02', semaines: 2, parSemaine: 2 })
    p = ajouterAuBloc(p, { s: 0, se: 0 }, 'A', { id: 'squat', nom: 'Squat' })
    const original = { id: 'P1', majLe: 'x', statut: 'publié', ...p }
    const c = dupliquerProgramme({ ...original, statut: 'publié' }, { nom: 'Force (suite)', debut: '2026-11-30' })
    expect(c.id).toBeUndefined()
    expect(c.majLe).toBeUndefined()
    expect(c).toMatchObject({ nom: 'Force (suite)', debut: '2026-11-30', statut: 'brouillon', client: 'A' })
    expect(c.semaines).toHaveLength(2)
    expect(c.semaines[0].id).not.toBe(p.semaines[0].id)
    expect(c.semaines[0].seances[0].id).not.toBe(p.semaines[0].seances[0].id)
    expect(c.semaines[0].seances[0].blocs[0].elements[0].id).not.toBe(p.semaines[0].seances[0].blocs[0].elements[0].id)
    expect(c.semaines[0].seances[0].blocs[0].elements[0].exoId).toBe('squat')
  })
})

import { ordreProgrammes } from '../../src/espace/donnees/programme.js'
describe('ordreProgrammes', () => {
  const p = (id, debut, nb = 4, statut = 'publié') => ({ id, debut, statut, semaines: Array.from({ length: nb }, () => ({})) })
  it('en cours, puis prochains (plus proche d’abord), puis passés (plus récent d’abord)', () => {
    const liste = [p('passe1', '2026-09-01'), p('futur2', '2027-01-04'), p('encours', '2026-11-02'), p('futur1', '2026-12-07'), p('passe2', '2026-10-01')]
    expect(ordreProgrammes(liste, '2026-11-14').map((x) => x.id)).toEqual(['encours', 'futur1', 'futur2', 'passe2', 'passe1'])
  })
})

import { rafraichirExercices } from '../../src/espace/donnees/programme.js'
describe('rafraichirExercices', () => {
  const prog = { semaines: [{ seances: [{ blocs: [{ elements: [{ id: 'e1', exoId: 'X', nom: 'Squat', photos: [], consignes: '', muscles: [], musclesSecondaires: [], lateralites: [], lateralite: '', materiel: '', series: '3' }, { id: 'e2', exoId: 'Z', nom: 'Autre' }] }] }] }] }
  it('recopie la photo ajoutée plus tard dans la fiche, sans toucher au reste', () => {
    const r = rafraichirExercices(prog, [{ id: 'X', nom: 'Squat', photos: ['exercices/X/a.jpg'], consignes: 'Dos droit', muscles: ['Quadriceps'] }])
    const el = r.semaines[0].seances[0].blocs[0].elements
    expect(el[0]).toMatchObject({ photos: ['exercices/X/a.jpg'], consignes: 'Dos droit', muscles: ['Quadriceps'], series: '3' })
    expect(el[1]).toEqual({ id: 'e2', exoId: 'Z', nom: 'Autre' })
  })
  it('renvoie le même objet si tout est déjà à jour', () => {
    expect(rafraichirExercices(prog, [{ id: 'X', nom: 'Squat', photos: [], consignes: '', muscles: [] }])).toBe(prog)
  })
})

describe('rafraichirExercices et latéralité', () => {
  it('garde la façon choisie si elle est encore possible, sinon prend la première cochée', () => {
    const p = (lat) => ({ semaines: [{ seances: [{ blocs: [{ elements: [{ id: 'e', exoId: 'L', nom: 'Leg extension', lateralites: ['bilateral', 'unilateral'], lateralite: lat }] }] }] }] })
    const fiche = [{ id: 'L', nom: 'Leg extension', lateralites: ['bilateral', 'unilateral'] }]
    expect(rafraichirExercices(p('unilateral'), fiche).semaines[0].seances[0].blocs[0].elements[0].lateralite).toBe('unilateral')
    const r = rafraichirExercices(p('bstance'), fiche)
    expect(r.semaines[0].seances[0].blocs[0].elements[0].lateralite).toBe('bilateral')
  })
})

import { aUneSuite } from '../../src/espace/donnees/programme.js'

describe('aUneSuite', () => {
  const actuel = { id: 'a', client: 'u1', debut: '2026-11-02' }
  it('vrai si un autre programme du coaché commence après', () => {
    expect(aUneSuite(actuel, [actuel, { id: 'b', client: 'u1', debut: '2026-11-30', statut: 'brouillon' }])).toBe(true)
  })
  it('faux sinon (plus ancien, autre coaché, sans date)', () => {
    expect(aUneSuite(actuel, [actuel, { id: 'c', client: 'u1', debut: '2026-10-01' }, { id: 'd', client: 'u2', debut: '2026-12-01' }, { id: 'e', client: 'u1', debut: '' }])).toBe(false)
    expect(aUneSuite(null, [])).toBe(false)
  })
})

describe('nom des blocs', () => {
  const base = () => {
    let p = nouveauProgramme({ client: 'c', nom: 'P', debut: '2026-11-16', semaines: 1, parSemaine: 1 })
    p = ajouterAuBloc(p, { s: 0, se: 0 }, 'A', { id: 'e1', nom: 'Squat' })
    return ajouterAuBloc(p, { s: 0, se: 0 }, 'B', { id: 'e2', nom: 'Pompes' })
  }
  const blocs = (p) => p.semaines[0].seances[0].blocs
  it('sans nom, le bloc s\'appelle « Bloc A »', () => {
    expect(nomBloc({ lettre: 'A' })).toBe('Bloc A')
    expect(nomBloc({ lettre: 'B', nom: '   ' })).toBe('Bloc B')
    expect(nomBloc({ lettre: 'B', nom: ' Force haut du corps ' })).toBe('Force haut du corps')
  })
  it('renomme un seul bloc sans toucher aux lettres ni aux codes', () => {
    const p = renommerBloc(base(), { s: 0, se: 0 }, 'A', 'Échauffement')
    expect(blocs(p).map((b) => b.lettre)).toEqual(['A', 'B'])
    expect(blocs(p)[0].nom).toBe('Échauffement')
    expect(blocs(p)[1].nom).toBeUndefined()
    expect(blocs(p)[0].elements[0].exoId).toBe('e1')
  })
  it('nettoie les espaces, coupe à 30 caractères et efface avec un nom vide', () => {
    let p = renommerBloc(base(), { s: 0, se: 0 }, 'B', '  Force   haut   du corps  ')
    expect(blocs(p)[1].nom).toBe('Force haut du corps')
    p = renommerBloc(p, { s: 0, se: 0 }, 'B', 'x'.repeat(80))
    expect(blocs(p)[1].nom).toHaveLength(NOM_BLOC_MAX)
    p = renommerBloc(p, { s: 0, se: 0 }, 'B', '   ')
    expect('nom' in blocs(p)[1]).toBe(false)
  })
  it('ne modifie pas le programme d\'origine et ignore une lettre inconnue', () => {
    const p = base()
    const q = renommerBloc(p, { s: 0, se: 0 }, 'A', 'Cardio')
    expect(blocs(p)[0].nom).toBeUndefined()
    expect(blocs(renommerBloc(p, { s: 0, se: 0 }, 'Z', 'Rien'))).toEqual(blocs(p))
    expect(q).not.toBe(p)
  })
  it('la duplication d\'une semaine garde les noms de blocs', () => {
    const p = dupliquerSemaine({ ...renommerBloc(base(), { s: 0, se: 0 }, 'A', 'Échauffement'), semaines: renommerBloc(base(), { s: 0, se: 0 }, 'A', 'Échauffement').semaines }, 0)
    expect(p.semaines[1].seances[0].blocs[0].nom).toBe('Échauffement')
  })
})

describe('copier, dupliquer et déplacer une séance', () => {
  const base = () => {
    let p = nouveauProgramme({ client: 'c', nom: 'P', debut: '2026-11-16', semaines: 2, parSemaine: 3 })
    p.semaines[0].seances.forEach((s, i) => { s.titre = `S1-${i + 1}` })
    p.semaines[1].seances.forEach((s, i) => { s.titre = `S2-${i + 1}` })
    return ajouterAuBloc(p, { s: 0, se: 0 }, 'A', { id: 'e1', nom: 'Squat' })
  }
  const titres = (p, i) => p.semaines[i].seances.map((s) => s.titre)
  it('la copie a de nouveaux identifiants partout et garde le contenu', () => {
    const p = base()
    const orig = p.semaines[0].seances[0]
    const c = copierSeance(orig)
    expect(c.id).not.toBe(orig.id)
    expect(c.blocs[0].id).not.toBe(orig.blocs[0].id)
    expect(c.blocs[0].elements[0].id).not.toBe(orig.blocs[0].elements[0].id)
    expect(c.blocs[0].elements[0].nom).toBe('Squat')
    expect(orig.blocs[0].elements[0].exoId).toBe('e1')
  })
  it('duplique juste après la séance par défaut, sans toucher à l\'original', () => {
    const p = base()
    const q = dupliquerSeance(p, { s: 0, se: 0 })
    expect(titres(q, 0)).toEqual(['S1-1', 'S1-1', 'S1-2', 'S1-3'])
    expect(q.semaines[0].seances[0].id).toBe(p.semaines[0].seances[0].id)
    expect(q.semaines[0].seances[1].id).not.toBe(p.semaines[0].seances[0].id)
    expect(titres(p, 0)).toHaveLength(3)
  })
  it('duplique vers une autre semaine, à la fin ou à une place donnée', () => {
    const p = base()
    expect(titres(dupliquerSeance(p, { s: 0, se: 1 }, { vers: 1 }), 1)).toEqual(['S2-1', 'S2-2', 'S2-3', 'S1-2'])
    expect(titres(dupliquerSeance(p, { s: 0, se: 1 }, { vers: 1, index: 0 }), 1)).toEqual(['S1-2', 'S2-1', 'S2-2', 'S2-3'])
  })
  it('déplace dans une autre semaine', () => {
    const q = deplacerSeance(base(), { s: 0, se: 2 }, { vers: 1, index: 1 })
    expect(titres(q, 0)).toEqual(['S1-1', 'S1-2'])
    expect(titres(q, 1)).toEqual(['S2-1', 'S1-3', 'S2-2', 'S2-3'])
  })
  it('déplace dans la même semaine (la place est comptée avant le retrait)', () => {
    const p = base()
    expect(titres(deplacerSeance(p, { s: 0, se: 0 }, { vers: 0, index: 3 }), 0)).toEqual(['S1-2', 'S1-3', 'S1-1'])
    expect(titres(deplacerSeance(p, { s: 0, se: 2 }, { vers: 0, index: 0 }), 0)).toEqual(['S1-3', 'S1-1', 'S1-2'])
    expect(titres(deplacerSeance(p, { s: 0, se: 0 }, { vers: 0, index: 1 }), 0)).toEqual(['S1-1', 'S1-2', 'S1-3'])
  })
  it('sans place précise, va à la fin ; les identifiants ne changent pas', () => {
    const p = base()
    const q = deplacerSeance(p, { s: 0, se: 0 }, { vers: 1 })
    expect(titres(q, 1)).toEqual(['S2-1', 'S2-2', 'S2-3', 'S1-1'])
    expect(q.semaines[1].seances[3].id).toBe(p.semaines[0].seances[0].id)
  })
})

describe('modèles et nombre de semaines', () => {
  const prog = () => {
    const p = nouveauProgramme({ client: 'c', nom: 'Mon programme', debut: '2026-11-16', semaines: 2, parSemaine: 2 })
    p.semaines[0].seances[0].titre = 'A'
    return { ...p, id: 'p1' }
  }
  it('versModele : sans coaché, date ni statut, avec de nouveaux identifiants', () => {
    const p = prog(); const m = versModele(p, 'Mon modèle')
    expect(m).toMatchObject({ nom: 'Mon modèle', debut: '' })
    expect(m.client).toBeUndefined(); expect(m.statut).toBeUndefined(); expect(m.id).toBeUndefined()
    expect(m.semaines[0].id).not.toBe(p.semaines[0].id)
    expect(m.semaines[0].seances[0].titre).toBe('A')
  })
  it('appliquerModele : remplace les semaines, garde nom, date et coaché', () => {
    const p = prog(); const m = { ...versModele(nouveauProgramme({ client: '', nom: 'M', debut: '', semaines: 3, parSemaine: 1 }), 'M') }
    const q = appliquerModele(p, m)
    expect(q.semaines).toHaveLength(3); expect(q.nom).toBe('Mon programme'); expect(q.client).toBe('c'); expect(q.debut).toBe('2026-11-16'); expect(q.parSemaine).toBe(1)
    expect(q.semaines[0].id).not.toBe(m.semaines[0].id)
  })
  it('reglerNbSemaines : ajoute, retire, jamais une semaine faite ni la dernière restante', () => {
    const p = prog()
    expect(reglerNbSemaines(p, 5).semaines).toHaveLength(5)
    expect(reglerNbSemaines(p, 1).semaines).toHaveLength(1)
    expect(reglerNbSemaines(p, 0).semaines).toHaveLength(1)
    const faite = new Set([p.semaines[1].seances[0].id])
    expect(reglerNbSemaines(p, 1, faite).semaines).toHaveLength(2)
  })
})

describe('semaineEnCours', () => {
  const p = { debut: '2026-11-02', semaines: [{}, {}, {}, {}] } // lundi 2 novembre, 4 semaines
  it('trouve la semaine du jour', () => {
    expect(semaineEnCours(p, '2026-11-02')).toBe(0)
    expect(semaineEnCours(p, '2026-11-08')).toBe(0)
    expect(semaineEnCours(p, '2026-11-09')).toBe(1)
    expect(semaineEnCours(p, '2026-11-16')).toBe(2)
    expect(semaineEnCours(p, '2026-11-29')).toBe(3)
  })
  it('-1 avant le début, après la fin, ou sans date', () => {
    expect(semaineEnCours(p, '2026-11-01')).toBe(-1)
    expect(semaineEnCours(p, '2026-11-30')).toBe(-1)
    expect(semaineEnCours({ semaines: [{}] }, '2026-11-16')).toBe(-1)
  })
})

import { deplacerBloc } from '../../src/espace/donnees/programme.js'
describe('deplacerBloc', () => {
  const prog = { semaines: [{ seances: [{ blocs: [
    { id: 'x', lettre: 'A', nom: 'Échauffement', elements: [{ id: 'e1' }] },
    { id: 'y', lettre: 'B', elements: [{ id: 'e2' }] },
    { id: 'z', lettre: 'C', nom: 'Retour au calme', elements: [] },
  ] }] }] }
  it('met le dernier bloc en premier et recalcule les lettres', () => {
    const p = deplacerBloc(prog, { s: 0, se: 0 }, 2, 0)
    const b = p.semaines[0].seances[0].blocs
    expect(b.map((x) => x.id)).toEqual(['z', 'x', 'y'])
    expect(b.map((x) => x.lettre)).toEqual(['A', 'B', 'C'])
    expect(b[0].nom).toBe('Retour au calme')
    expect(prog.semaines[0].seances[0].blocs[0].id).toBe('x') // l'original ne bouge pas
  })
  it('ne change rien pour une place identique ou hors limites', () => {
    expect(deplacerBloc(prog, { s: 0, se: 0 }, 1, 1)).toBe(prog)
    expect(deplacerBloc(prog, { s: 0, se: 0 }, 0, 5)).toBe(prog)
  })
})

describe('rafraichirExercices et matériel', () => {
  it('recopie le matériel de la fiche (charge par main pour les haltères)', () => {
    const p = { semaines: [{ seances: [{ blocs: [{ elements: [{ id: 'e', exoId: 'H', nom: 'Curl' }] }] }] }] }
    const r = rafraichirExercices(p, [{ id: 'H', nom: 'Curl', materiel: 'Haltère' }])
    expect(r.semaines[0].seances[0].blocs[0].elements[0].materiel).toBe('Haltère')
  })
})

import { deplacerElement } from '../../src/espace/donnees/programme.js'
describe('deplacerElement', () => {
  const prog = { semaines: [{ seances: [{ blocs: [{ id: 'b', lettre: 'A', elements: [{ id: 'e1' }, { id: 'e2' }, { id: 'e3' }] }] }] }] }
  it('inverse l\'ordre des exercices d\'un bloc sans toucher à l\'original', () => {
    const p = deplacerElement(prog, { s: 0, se: 0 }, 0, 2, 0)
    expect(p.semaines[0].seances[0].blocs[0].elements.map((e) => e.id)).toEqual(['e3', 'e1', 'e2'])
    expect(prog.semaines[0].seances[0].blocs[0].elements[0].id).toBe('e1')
  })
  it('ne change rien hors limites', () => {
    expect(deplacerElement(prog, { s: 0, se: 0 }, 0, 0, 0)).toBe(prog)
    expect(deplacerElement(prog, { s: 0, se: 0 }, 0, 0, 9)).toBe(prog)
    expect(deplacerElement(prog, { s: 0, se: 0 }, 3, 0, 1)).toBe(prog)
  })
})

describe('modèles de programme (23 novembre 2026)', () => {
  it('un nouveau modèle a 4 semaines de 3 séances, sans coaché ni date', async () => {
    const { nouveauModeleProgramme } = await import('../../src/espace/donnees/programme.js')
    const m = nouveauModeleProgramme('Force 4 semaines')
    expect(m.genre).toBe('programme')
    expect(m.nom).toBe('Force 4 semaines')
    expect(m.semaines).toHaveLength(4)
    expect(m.semaines[0].seances).toHaveLength(3)
    expect(m).not.toHaveProperty('client')
    expect(m.debut).toBe('')
  })
  it('enregistrer un programme comme modèle puis l’appliquer : nouvelles séances, mêmes nom et coaché du programme', async () => {
    const { nouveauProgramme, versModele, appliquerModele } = await import('../../src/espace/donnees/programme.js')
    const p = nouveauProgramme({ client: 'c1', nom: 'Bloc 1', debut: '2026-11-23', semaines: 3, parSemaine: 2 })
    const m = versModele(p, 'Mon modèle')
    expect(m.genre).toBe('programme')
    expect(m).not.toHaveProperty('client')
    expect(m.semaines[0].seances[0].id).not.toBe(p.semaines[0].seances[0].id)
    const cible = nouveauProgramme({ client: 'c2', nom: 'Programme de Léa', debut: '2026-12-07', semaines: 1, parSemaine: 3 })
    const r = appliquerModele(cible, m)
    expect(r.client).toBe('c2')
    expect(r.nom).toBe('Programme de Léa')
    expect(r.semaines).toHaveLength(3)
    expect(r.semaines[0].seances[0].id).not.toBe(m.semaines[0].seances[0].id)
  })
})

import { sauverEchauffement } from '../../src/espace/donnees/programme.js'
describe('échauffement à part des semaines (11 décembre 2026)', () => {
  const prog = () => ({ semaines: [
    { id: 'w1', seances: [{ id: 'a', type: 'force', blocs: [] }, { id: 'e', type: 'echauffement', blocs: [] }] },
    { id: 'w2', seances: [{ id: 'b', type: 'liss', blocs: [] }] },
  ] })
  it('dupliquer une semaine ne copie pas l’échauffement', () => {
    const p = dupliquerSemaine(prog(), 0)
    expect(p.semaines[1].seances.map((x) => x.type)).toEqual(['force'])
    expect(p.semaines[0].seances.some((x) => x.id === 'e')).toBe(true)
  })
  it('une semaine retirée laisse l’échauffement dans une autre', () => {
    const p = prog(); sauverEchauffement(p, 0); p.semaines.splice(0, 1)
    expect(p.semaines[0].seances.map((x) => x.id)).toEqual(['b', 'e'])
    const q = reglerNbSemaines({ semaines: [prog().semaines[1], prog().semaines[0]] }, 1)
    expect(q.semaines[0].seances.map((x) => x.id)).toEqual(['b', 'e'])
  })
})
