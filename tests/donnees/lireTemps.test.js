import { describe, it, expect } from 'vitest'
import { lireTemps } from '../../src/espace/donnees/tours.js'

describe('lireTemps', () => {
  it('lit les temps tapés à la main', () => {
    expect(lireTemps('1:45')).toBe(105)
    expect(lireTemps("1'45")).toBe(105)
    expect(lireTemps('1 min 45')).toBe(105)
    expect(lireTemps('1:02:30')).toBe(3750)
    expect(lireTemps('2')).toBe(120)
    expect(lireTemps('2,5')).toBe(150)
  })
  it('refuse ce qu’on ne comprend pas', () => {
    for (const t of ['', 'abc', '1:75', '0', '0:00']) expect(lireTemps(t)).toBeNull()
  })
})
