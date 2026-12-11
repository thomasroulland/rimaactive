import { describe, it, expect } from 'vitest'
import { bilanActivite, trameDe, nettoyerSortie, resumeSortie, sortiesDesSeances, texteAllure } from '../../src/espace/donnees/allure.js'

describe('allure', () => {
  it('course en /km, rameur et SkiErg en /500 m, vélo en km/h', () => {
    expect(texteAllure('course', 8000, 44 * 60)).toBe('5:30 /km')
    expect(texteAllure('rameur', 2000, 8 * 60 + 20)).toBe('2:05 /500 m')
    expect(texteAllure('velo', 30000, 3600)).toBe('30 km/h')
  })
})

describe('saisie d’une sortie', () => {
  const base = { date: '2026-12-10', activite: 'course' }
  it('continue : km et temps', () => {
    const r = nettoyerSortie({ ...base, distance: '8,2', duree: '45:10', rpe: '6' })
    expect(r.ok).toBe(true)
    expect(r.sortie).toMatchObject({ forme: 'continu', distance: 8200, duree: 2710, rpe: 6 })
    expect(resumeSortie(r.sortie)).toBe('8,2 km en 45:10 · 5:30 /km')
  })
  it('rameur : distance en mètres', () => {
    expect(nettoyerSortie({ ...base, activite: 'rameur', distance: '2000', duree: '8:20' }).sortie.distance).toBe(2000)
  })
  it('fractionné (HIIT) : répétitions, effort, récup', () => {
    const r = nettoyerSortie({ ...base, zone: 'hiit', forme: 'fractionne', reps: '8', effortDistance: '400', effortDuree: '1:30', recup: '1:00' })
    expect(r.ok).toBe(true)
    expect(resumeSortie(r.sortie)).toBe('8 × 400 m en 1:30 · récup 1:00 · 3:45 /km')
  })
  it('SIT au temps seul : pas d’allure', () => {
    const r = nettoyerSortie({ ...base, zone: 'sit', forme: 'fractionne', reps: '10', effortDuree: '0:20', recup: '2:00' })
    expect(resumeSortie(r.sortie)).toBe('10 × 0:20 · récup 2:00')
  })
  it('refus clairs', () => {
    expect(nettoyerSortie({ ...base }).ok).toBe(false)
    expect(nettoyerSortie({ ...base, duree: 'vite' }).erreur).toMatch(/45:10/)
    expect(nettoyerSortie({ ...base, forme: 'fractionne', reps: '', effortDuree: '1:00' }).erreur).toMatch(/répétitions/)
    expect(nettoyerSortie({ ...base, distance: '5', rpe: '12' }).erreur).toMatch(/0 à 10/)
  })
})

describe('bilan par activité', () => {
  const s = (date, distance, duree, extra = {}) => ({ date, activite: 'course', forme: 'continu', distance, duree, ...extra })
  it('meilleure allure, plus longue distance, coupes', () => {
    const b = bilanActivite([s('2026-12-01', 5000, 1650), s('2026-12-03', 10000, 3300), s('2026-12-05', 5000, 1550)], 'course')
    expect(b.recordAllure.date).toBe('2026-12-05')
    expect(b.plusLongue.date).toBe('2026-12-03')
    expect(b.points.map((p) => p.record)).toEqual([false, false, true])
    expect(b.total).toBe(20000)
  })
})

describe('séances programmées faites', () => {
  it('un bloc Continu noté devient une sortie', () => {
    const programmes = [{ id: 'P', semaines: [{ seances: [{ id: 'S', type: 'liss', titre: 'Footing', blocs: [{ id: 'b', format: 'continu', elements: [{ nom: 'Course à pied' }] }] }] }] }]
    const seances = [{ id: 'F', statut: 'terminée', programme: 'P', seance: 'S', date: '2026-12-09', blocs: { b: { distance: '6', temps: '36:00', rpe: '5' } } }]
    expect(sortiesDesSeances(seances, programmes)).toEqual([expect.objectContaining({ activite: 'course', zone: 'liss', distance: 6000, duree: 2160, programmee: true })])
  })
})

describe('trames et vélo elliptique', () => {
  it('une trame par type de séance', () => {
    expect(trameDe('hiit', 'course')).toEqual(expect.objectContaining({ forme: 'fractionne', reps: 8, effortDistance: 400, recup: 60 }))
    expect(trameDe('hiit', 'rameur').effortDistance).toBe(250)
    expect(trameDe('hiit', 'velo').effortDuree).toBe(60)
    expect(trameDe('liss', 'course').forme).toBe('continu')
    expect(trameDe('', 'course')).toBeNull()
  })
  it('vélo elliptique en km/h ; la marche n’existe plus', () => {
    expect(texteAllure('elliptique', 10000, 1800)).toBe('20 km/h')
    expect(nettoyerSortie({ date: '2026-12-10', activite: 'marche', distance: '5', duree: '50:00' }).ok).toBe(false)
  })
})

describe('séance programmée en intervalles', () => {
  it('hors courbe et hors meilleure allure', () => {
    const b = bilanActivite([{ date: '2026-12-01', activite: 'rameur', forme: 'continu', distance: 2000, duree: 500 }, { date: '2026-12-02', activite: 'rameur', forme: 'continu', intervalles: true, distance: 2000, duree: 400 }], 'rameur')
    expect(b.recordAllure.date).toBe('2026-12-01')
    expect(b.points.length).toBe(1)
  })
})
