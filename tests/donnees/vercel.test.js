import { describe, it, expect } from 'vitest'
import { readFileSync } from 'node:fs'

// 28 novembre 2026 : avec « cleanUrls », Vercel sert app.html à l'adresse /app ; une réécriture vers « /app.html »
// tombait sur sa page 404 pour tout téléphone qui ouvrait l'espace pour la première fois (icône ajoutée sur iPhone).
describe('vercel.json', () => {
  it('les adresses de l’application mènent à /app, sans « .html » (cleanUrls)', () => {
    const conf = JSON.parse(readFileSync(new URL('../../vercel.json', import.meta.url), 'utf8'))
    expect(conf.cleanUrls).toBe(true)
    for (const r of conf.rewrites) expect(r.destination.endsWith('.html')).toBe(false)
    expect(conf.rewrites.find((r) => r.source.includes('api')).destination).toBe('/app')
  })
})
