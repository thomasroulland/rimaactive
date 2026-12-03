import { describe, it, expect } from 'vitest'
import { cadre, reduireImage } from '../../src/espace/donnees/photos.js'

describe('reduireImage : refus', () => {
  it('refuse un format HEIC (photo d’iPhone)', async () => {
    const f = new File([new Uint8Array(10)], 'photo.heic', { type: 'image/heic' })
    await expect(reduireImage(f)).rejects.toThrow('format')
  })
  it('refuse un fichier sans type image', async () => {
    const f = new File(['x'], 'notes.pdf', { type: 'application/pdf' })
    await expect(reduireImage(f)).rejects.toThrow('format')
  })
  it('refuse une photo de plus de 20 Mo', async () => {
    const f = new File([new Uint8Array(21 * 1024 * 1024)], 'enorme.jpg', { type: 'image/jpeg' })
    await expect(reduireImage(f)).rejects.toThrow('taille')
  })
  it('le code d’erreur est porté par error.code', async () => {
    const f = new File([new Uint8Array(10)], 'photo.heic', { type: 'image/heic' })
    await expect(reduireImage(f)).rejects.toMatchObject({ code: 'format' })
  })
})

describe('cadre 4:3', () => {
  it('photo large (3:2) : bandes en haut et en bas', () => {
    expect(cadre(1500, 1000, 4 / 3)).toEqual({ w: 1500, h: 1125, x: 0, y: 63, l: 1500, t: 1000 })
  })
  it('photo en hauteur : bandes sur les côtés', () => {
    expect(cadre(900, 1200, 4 / 3)).toEqual({ w: 1600, h: 1200, x: 350, y: 0, l: 900, t: 1200 })
  })
  it('déjà en 4:3 : rien ne change', () => {
    expect(cadre(1600, 1200, 4 / 3)).toEqual({ w: 1600, h: 1200, x: 0, y: 0, l: 1600, t: 1200 })
  })
})
