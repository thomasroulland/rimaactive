import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest'
import { creerGestionnaire } from '../../api/rappels.js'
import { app, appeler, toutEffacer } from './aide.js'

let envoyer, handler
const db = () => app().firestore()
beforeAll(() => app())
afterEach(() => { vi.restoreAllMocks(); delete process.env.CRON_SECRET })
beforeEach(async () => {
  await toutEffacer()
  envoyer = vi.fn(async (_a, m) => ({ successCount: m.tokens.length, responses: m.tokens.map(() => ({ success: true })) }))
  handler = creerGestionnaire(envoyer, () => '2026-11-30') // un lundi
  await db().doc('utilisateurs/A').set({ role: 'client', statut: 'actif', rappels: { pesee: { rythme: '1', jour: 0 }, photos: { rythme: '1', jour: 0 } } })
  await db().doc('utilisateurs/A/appareils/x').set({ jeton: 'jetonA' })
  await db().doc('utilisateurs/B').set({ role: 'client', statut: 'actif', rappels: { pesee: { rythme: '1', jour: 2 } } }) // le mercredi
  await db().doc('utilisateurs/B/appareils/x').set({ jeton: 'jetonB' })
  await db().doc('utilisateurs/C').set({ role: 'client', statut: 'en pause', rappels: { pesee: { rythme: '1', jour: 0 } } })
  await db().doc('utilisateurs/C/appareils/x').set({ jeton: 'jetonC' })
})

describe('rappels du matin', () => {
  it('une notification aux coachés dont un rappel tombe aujourd’hui, une seule fois par jour', async () => {
    const r = await appeler(handler, { method: 'GET' })
    expect(r.code).toBe(200)
    expect(envoyer).toHaveBeenCalledTimes(1)
    const m = envoyer.mock.calls[0][1]
    expect(m.tokens).toEqual(['jetonA'])
    expect(m.webpush.notification.title).toBe('C’est le jour de votre suivi 📋')
    expect(m.webpush.notification.body).toBe('Pesée et photos à noter dans votre espace')
    expect((await db().doc('utilisateurs/A').get()).data().rappelsEnvoyesLe).toBe('2026-11-30')
    await appeler(handler, { method: 'GET' })
    expect(envoyer).toHaveBeenCalledTimes(1)
  })
  it('avec CRON_SECRET : refusé sans le bon jeton', async () => {
    process.env.CRON_SECRET = 'abc'
    expect((await appeler(handler, { method: 'GET' })).code).toBe(401)
    expect((await appeler(handler, { method: 'GET', jeton: 'abc' })).code).toBe(200)
  })
})
