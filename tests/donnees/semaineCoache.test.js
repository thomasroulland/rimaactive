import { describe, it, expect } from 'vitest'
import { formuleDe, semaineCoache, nouveauDepuis, seancesDeSemaine, rpeTropHaut } from '../../src/espace/donnees/semaineCoache.js'

// programme qui commence le lundi 16 novembre 2026, 2 semaines de 3 séances
const prog = {
  id: 'P', debut: '2026-11-16',
  semaines: [
    { rpe: '7', seances: [{ id: 'a', titre: 'A' }, { id: 'b', titre: 'B' }, { id: 'c', titre: 'C' }] },
    { rpe: '7-8', seances: [{ id: 'd', titre: 'D' }, { id: 'e', titre: 'E' }, { id: 'f', titre: 'F' }, { id: 'w', titre: 'Échauffement', type: 'echauffement' }] },
  ],
}
const faite = (seance, date, effort) => ({ programme: 'P', seance, date, statut: 'terminée', effort })

describe('formule', () => {
  it('en ligne par défaut', () => {
    expect(formuleDe({})).toBe('en-ligne')
    expect(formuleDe({ formule: 'presentiel' })).toBe('presentiel')
  })
})

describe('semaine en cours d’un coaché', () => {
  it('séances de la semaine, cases et séances restantes', () => {
    const r = semaineCoache({ programme: prog, seances: [faite('a', '2026-11-16', 7), faite('c', '2026-11-18', 7)], aujourdhui: '2026-11-19', suite: false })
    expect(r).toMatchObject({ semaine: 1, nbSemaines: 2, prevues: 3, faites: 2, cases: [true, false, true], rpeVise: '7', alerte: null })
    expect(r.restantes.map((s) => s.titre)).toEqual(['B'])
  })
  it('aucune séance : alerte seulement à partir du jeudi', () => {
    expect(semaineCoache({ programme: prog, seances: [], aujourdhui: '2026-11-18', suite: true }).alerte).toBeNull()
    expect(semaineCoache({ programme: prog, seances: [], aujourdhui: '2026-11-19', suite: true }).alerte).toBe('Aucune séance enregistrée cette semaine')
  })
  it('effort au-dessus de la borne haute du RPE visé', () => {
    const r = semaineCoache({ programme: prog, seances: [faite('d', '2026-11-23', 9), faite('e', '2026-11-24', 8)], aujourdhui: '2026-11-25', suite: true })
    expect(r.alerte).toBe('Effort de la semaine : 8,5 pour 7-8 prévu')
    const ok = semaineCoache({ programme: prog, seances: [faite('d', '2026-11-23', 8)], aujourdhui: '2026-11-25', suite: true })
    expect(ok.alerte).toBeNull()
  })
  it('dernière semaine sans suite, en priorité', () => {
    const r = semaineCoache({ programme: prog, seances: [faite('d', '2026-11-23', 9)], aujourdhui: '2026-11-24', suite: false })
    expect(r.alerte).toBe('Dernière semaine : prévoyez le bloc suivant')
    expect(r.prevues).toBe(3) // l'échauffement ne compte pas
  })
  it('programme terminé ou pas commencé', () => {
    expect(semaineCoache({ programme: prog, seances: [], aujourdhui: '2026-12-02', suite: false })).toMatchObject({ fini: true, alerte: 'Programme terminé : prévoyez la suite' })
    expect(semaineCoache({ programme: prog, seances: [], aujourdhui: '2026-12-02', suite: true }).alerte).toBeNull()
    expect(semaineCoache({ programme: prog, seances: [], aujourdhui: '2026-11-10', suite: false })).toMatchObject({ semaine: 0, alerte: null })
    expect(semaineCoache({ programme: null, seances: [], aujourdhui: '2026-11-10' })).toBeNull()
  })
})

describe('cas particuliers (relecture)', () => {
  it('coaché en pause ou invité : pas d’alerte d’absence', () => {
    expect(semaineCoache({ programme: prog, seances: [], aujourdhui: '2026-11-19', suite: true, actif: false }).alerte).toBeNull()
  })
  it('programme commencé un vendredi : pas d’alerte le lundi', () => {
    const p = { ...prog, debut: '2026-11-13' } // vendredi
    expect(semaineCoache({ programme: p, seances: [], aujourdhui: '2026-11-16', suite: true }).alerte).toBeNull() // lundi, 4e jour
    expect(semaineCoache({ programme: p, seances: [], aujourdhui: '2026-11-20', suite: true }).alerte).toBeNull() // vendredi, début de la 2e semaine
    expect(semaineCoache({ programme: p, seances: [], aujourdhui: '2026-11-19', suite: true }).alerte).toBe('Aucune séance enregistrée cette semaine') // jeudi, 7e jour
  })
  it('RPE visé « 7 à 8 » : borne haute 8', () => {
    const p = { ...prog, semaines: [{ ...prog.semaines[0], rpe: '7 à 8' }, prog.semaines[1]] }
    expect(semaineCoache({ programme: p, seances: [faite('a', '2026-11-16', 8), faite('b', '2026-11-17', 7)], aujourdhui: '2026-11-18', suite: true }).alerte).toBeNull()
  })
})

describe('point jaune', () => {
  it('nouveau depuis la dernière visite', () => {
    const vu = '2026-11-20T10:00:00.000Z'
    expect(nouveauDepuis([Date.parse('2026-11-21T08:00:00Z')], vu)).toBe(true)
    expect(nouveauDepuis([Date.parse('2026-11-19T08:00:00Z'), 0], vu)).toBe(false)
    expect(nouveauDepuis([Date.parse('2026-11-19T08:00:00Z')], null)).toBe(true)
    expect(nouveauDepuis([0, 0], null)).toBe(false)
  })
})

describe('séances d’une semaine du programme (cartes)', () => {
  it('semaine 1 : faite avec RPE, non faite', () => {
    const r = seancesDeSemaine(prog, [{ ...faite('a', '2026-11-16', 8), id: 'x1' }], 1)
    expect(r).toMatchObject({ n: 1, lundi: '2026-11-16', dimanche: '2026-11-22', rpeVise: '7' })
    expect(r.liste).toEqual([
      { id: 'a', titre: 'A', date: '2026-11-16', effort: 8, sfId: 'x1' },
      { id: 'b', titre: 'B', date: null, effort: null, sfId: null },
      { id: 'c', titre: 'C', date: null, effort: null, sfId: null },
    ])
  })
  it('faite deux fois : la plus récente ; sans RPE : effort null ; l’échauffement ne compte pas', () => {
    const r = seancesDeSemaine(prog, [{ ...faite('d', '2026-11-23', 7), id: 'y1' }, { ...faite('d', '2026-11-25'), id: 'y2' }], 2)
    expect(r.liste[0]).toEqual({ id: 'd', titre: 'D', date: '2026-11-25', effort: null, sfId: 'y2' })
    expect(r.liste).toHaveLength(3)
  })
  it('hors limites : null', () => {
    expect(seancesDeSemaine(prog, [], 0)).toBeNull()
    expect(seancesDeSemaine(prog, [], 3)).toBeNull()
    expect(seancesDeSemaine(null, [], 1)).toBeNull()
  })
  it('RPE au-dessus du visé', () => {
    expect(rpeTropHaut(8, '7')).toBe(true)
    expect(rpeTropHaut(8, '7-8')).toBe(false)
    expect(rpeTropHaut(9, '')).toBe(false)
  })
})
