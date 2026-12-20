import { describe, it, expect } from 'vitest'
import { readFileSync } from 'node:fs'

// Une seule échelle de tailles dans l'outil (Marie, 20 décembre 2026) : aucune taille de texte écrite en px hors de tailles.css
describe('tailles de texte de l’outil', () => {
  for (const f of ['espace.css', 'coache.css']) {
    it(`${f} passe par les variables de tailles.css`, () => {
      const css = readFileSync(new URL(`../../src/espace/${f}`, import.meta.url), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '')
      const fautes = [
        ...css.matchAll(/font-size\s*:\s*([\d.]+px)/g),
        ...css.matchAll(/(?<![-\w])font\s*:\s*(?:(?:italic|normal|\d{3})\s+)*([\d.]+px)/gi),
      ].map((m) => m[0]).filter((t) => !/\b0px/.test(t))
      expect(fautes).toEqual([])
    })
  }
})
