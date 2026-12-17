import { describe, it, expect } from 'vitest'
import { estJourDeRappel, dernierRappel, prochainRappel, reglerPremier, rappelsAFaire, rappelsDuJour, derniersAjouts, texteRappels, notificationRappels } from '../../src/espace/donnees/rappels.js'

// lundi 30 novembre 2026, lundi 7 décembre 2026, mardi 1er décembre 2026
describe('jours de rappel', () => {
  it('chaque semaine, le jour choisi', () => {
    expect(estJourDeRappel({ rythme: '1', jour: 0 }, '2026-11-30')).toBe(true)
    expect(estJourDeRappel({ rythme: '1', jour: 0 }, '2026-12-01')).toBe(false)
    expect(estJourDeRappel({ rythme: 'aucun', jour: 0 }, '2026-11-30')).toBe(false)
    expect(estJourDeRappel(undefined, '2026-11-30')).toBe(false)
  })
  it('toutes les 2 ou 4 semaines, à partir de la semaine du réglage', () => {
    const r = { rythme: '2', jour: 0, depuis: '2026-12-02' }
    expect(estJourDeRappel(r, '2026-11-30')).toBe(true) // même semaine que le réglage
    expect(estJourDeRappel(r, '2026-12-07')).toBe(false)
    expect(estJourDeRappel(r, '2026-12-14')).toBe(true)
    expect(estJourDeRappel({ rythme: '4', jour: 0, depuis: '2026-11-30' }, '2026-12-28')).toBe(true)
    expect(estJourDeRappel({ rythme: '4', jour: 0, depuis: '2026-11-30' }, '2026-12-21')).toBe(false)
  })
  it('chaque mois : le premier jour choisi du mois', () => {
    expect(estJourDeRappel({ rythme: 'mois', jour: 0 }, '2026-12-07')).toBe(true) // 1er lundi de décembre
    expect(estJourDeRappel({ rythme: 'mois', jour: 0 }, '2026-12-14')).toBe(false)
    expect(estJourDeRappel({ rythme: 'mois', jour: 1 }, '2026-12-01')).toBe(true) // 1er mardi
  })
})

describe('encart « À faire aujourd’hui »', () => {
  const rappels = { pesee: { rythme: '1', jour: 0 }, photos: { rythme: '1', jour: 0 }, mensurations: { rythme: 'aucun' } }
  it('reste 3 jours, puis disparaît', () => {
    expect(dernierRappel(rappels.pesee, '2026-12-02')).toBe('2026-11-30')
    expect(dernierRappel(rappels.pesee, '2026-12-03')).toBeNull()
  })
  it('disparaît dès que c’est noté', () => {
    expect(rappelsAFaire(rappels, '2026-12-01', { pesee: '', photos: '' })).toEqual(['pesee', 'photos'])
    expect(rappelsAFaire(rappels, '2026-12-01', { pesee: '2026-11-30', photos: '2026-11-20' })).toEqual(['photos'])
  })
  it('dernières pesée, mensurations et photos', () => {
    const d = derniersAjouts([{ date: '2026-11-30', poids: 61 }, { date: '2026-12-01', taille: 70 }, { date: '2026-11-10', poids: 62, taille: 72 }], [{ date: '2026-11-28' }])
    expect(d).toEqual({ pesee: '2026-11-30', mensurations: '2026-12-01', photos: '2026-11-28' })
  })
})

describe('textes', () => {
  it('liste et notification', () => {
    expect(texteRappels(['pesee', 'photos'])).toBe('Pesée et photos')
    expect(texteRappels(['pesee', 'mensurations', 'photos'])).toBe('Pesée, mensurations et photos')
    expect(notificationRappels(['pesee']).titre).toBe('C’est le jour de votre pesée ⚖️')
    expect(notificationRappels(['pesee', 'photos'])).toEqual({ titre: 'C’est le jour de votre suivi 📋', texte: 'Pesée et photos à noter dans votre espace' })
    expect(rappelsDuJour({ pesee: { rythme: '1', jour: 0 } }, '2026-11-30')).toEqual(['pesee'])
  })
})

describe('date du premier rappel (Marie, 17 décembre 2026)', () => {
  it('rien avant la date choisie, puis le rythme repart de cette date', () => {
    const r = reglerPremier({ rythme: '4' }, '2027-01-04') // lundi 4 janvier 2027
    expect(r).toMatchObject({ premier: '2027-01-04', depuis: '2027-01-04', jour: 0 })
    expect(estJourDeRappel(r, '2026-12-07')).toBe(false)
    expect(estJourDeRappel(r, '2027-01-04')).toBe(true)
    expect(estJourDeRappel(r, '2027-01-11')).toBe(false)
    expect(estJourDeRappel(r, '2027-02-01')).toBe(true)
  })
  it('le jour de la semaine vient de la date (jeudi 7 janvier)', () => {
    expect(reglerPremier({ rythme: '2' }, '2027-01-07').jour).toBe(3)
  })
  it('prochain rappel à partir d’aujourd’hui', () => {
    expect(prochainRappel({ rythme: '4', jour: 0, depuis: '2026-12-17' }, '2026-12-17')).toBe('2027-01-11')
    expect(prochainRappel(reglerPremier({ rythme: '2' }, '2027-01-04'), '2026-12-17')).toBe('2027-01-04')
    expect(prochainRappel({ rythme: 'aucun' }, '2026-12-17')).toBe(null)
  })
})
