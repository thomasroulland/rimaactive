import { describe, it, expect } from 'vitest'
import { etapesChrono, resumeFormat, champsResultat, toursEmom, texteTop } from '../../src/espace/donnees/seances.js'

const els = [{ id: 'a', nom: 'Rameur' }, { id: 'b', nom: 'Sandbag squats' }]
const bloc = (duree, toutesLes) => ({ id: 'B1', format: 'emom', duree, toutesLes, elements: els })

describe('EMOM « Toutes les »', () => {
  it('compte les tours : durée ÷ toutes les, arrondi en dessous', () => {
    expect(toursEmom(bloc('10:00', '02:00'))).toBe(5)
    expect(toursEmom(bloc('10:00', '03:00'))).toBe(3)
    expect(toursEmom(bloc('01:00', '02:00'))).toBe(0)
    expect(toursEmom(bloc('10:00', ''))).toBe(null)
    expect(toursEmom(bloc('10', "2'"))).toBe(5)
  })
  it('une étape par tour, tous les exercices', () => {
    const e = etapesChrono(bloc('10:00', '02:00'))
    expect(e).toHaveLength(5)
    expect(e[0]).toEqual({ type: 'effort', secondes: 120, tour: 1, exo: -1 })
    expect(e[4].tour).toBe(5)
    expect(etapesChrono(bloc('10:00', '03:00'))).toHaveLength(3)
    expect(etapesChrono(bloc('01:00', '02:00'))).toHaveLength(0)
  })
  it('sans « Toutes les » : l’EMOM d’avant', () => {
    const e = etapesChrono(bloc('10:00', ''))
    expect(e).toHaveLength(10)
    expect(e[1]).toEqual({ type: 'effort', secondes: 60, tour: 2, exo: 1 })
    expect(champsResultat(bloc('10:00', ''))).toEqual([])
    expect(resumeFormat(bloc('10:00', ''))).toBe('EMOM 10 min')
  })
  it('résumé', () => {
    expect(resumeFormat(bloc('10:00', '02:00'))).toBe('EMOM 10 min · toutes les 2 min')
  })
  it('une seule question à la fin', () => {
    const c = champsResultat(bloc('10:00', '02:00'))
    expect(c).toHaveLength(1)
    expect(c[0].cle).toBe('resultat')
    expect(c[0].label).toBe('À quel tour n’avez-vous pas fini avant le top\u00a0?')
    expect(c[0].choix).toEqual(['tous', '1', '2', '3', '4', '5'])
    expect(champsResultat(bloc('01:00', '02:00'))).toEqual([])
  })
  it('texte du résultat', () => {
    expect(texteTop('tous')).toBe('Tous les tours finis')
    expect(texteTop('4')).toBe('Pas fini au tour 4')
    expect(texteTop('')).toBe('')
  })
})

import { comparerSeance } from '../../src/espace/donnees/ecarts.js'
import { circuitsDuClient } from '../../src/espace/donnees/circuits.js'

describe('EMOM « Toutes les » : coach et progression', () => {
  const b = { ...bloc('10:00', '02:00'), lettre: 'A', nom: 'Bloc 1' }
  const seance = { id: 's1', titre: 'C2', blocs: [b] }
  it('écarts : tous finis = comme prévu ; tour 4 = en dessous', () => {
    const l1 = comparerSeance(seance, { statut: 'terminée', blocs: { B1: { resultat: 'tous', fait: true } } }).lignes[0]
    expect(l1.fait).toBe('Tous les tours finis'); expect(l1.statut).toBe('prevu')
    const l2 = comparerSeance(seance, { statut: 'terminée', blocs: { B1: { resultat: '4', fait: true } } }).lignes[0]
    expect(l2.fait).toBe('Pas fini au tour 4'); expect(l2.statut).toBe('moins')
  })
  it('Mes circuits : le résultat et le progrès', () => {
    const prog = { id: 'P', semaines: [{ seances: [seance] }] }
    const sf = (id, date, res) => ({ id, statut: 'terminée', programme: 'P', seance: 's1', date, blocs: { B1: { resultat: res, fait: true } }, series: {} })
    const c = circuitsDuClient([sf('f1', '2026-12-01', '3'), sf('f2', '2026-12-08', '4')], [prog])
    expect(c[0].passages.map((p) => p.top)).toEqual(['3', '4'])
    expect(c[0].progres).toEqual([{ texte: '1 tour de plus avant de lâcher', mieux: true }])
    const d = circuitsDuClient([sf('f1', '2026-12-01', '4'), sf('f2', '2026-12-08', 'tous')], [prog])
    expect(d[0].progres).toEqual([{ texte: 'Tous finis cette fois', mieux: true }])
    expect(d[0].passages[1].record).toBe(true)
  })
})

import { avecChargeSeule } from '../../src/espace/donnees/seances.js'
describe('circuits : pas de case kg sur ergomètre ni au poids du corps (Marie, 20 décembre 2026)', () => {
  const em = { format: 'emom' }
  it('ergomètre et poids du corps : pas de case, en distance comme en durée', () => {
    expect(avecChargeSeule(em, { materiel: 'Ergomètre', mesure: 'distance', charge: '' })).toBe(false)
    expect(avecChargeSeule({ format: 'tours' }, { materiel: 'Ergomètre', mesure: 'duree', charge: '' })).toBe(false)
    expect(avecChargeSeule({ format: 'amrap' }, { materiel: 'Ergomètre', mesure: 'duree', charge: '' })).toBe(false)
    expect(avecChargeSeule(em, { materiel: 'Poids du corps', charge: '' })).toBe(false)
  })
  it('une charge prévue fait revenir la case', () => {
    expect(avecChargeSeule(em, { materiel: 'Poids du corps', charge: '10' })).toBe(true)
  })
  it('autres matériels : comme avant', () => {
    expect(avecChargeSeule(em, { materiel: 'Haltère', charge: '' })).toBe(true)
    expect(avecChargeSeule(em, { materiel: 'Sandbag', charge: '' })).toBe(true)
    expect(avecChargeSeule(em, { materiel: 'Haltère', charge: '0' })).toBe(false)
  })
})
