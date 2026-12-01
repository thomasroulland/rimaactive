import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest'
import handler from '../../api/seance-presentiel.js'
import { app, appeler, compteAvecJeton, toutEffacer } from './aide.js'

let coach, A, B
const db = () => app().firestore()
const lire = async (id) => (await db().doc(`seancesFaites/${id}`).get()).data()

beforeAll(() => app())
afterEach(() => vi.restoreAllMocks())
beforeEach(async () => {
  await toutEffacer()
  coach = await compteAvecJeton('coach@example.com', 'coach')
  A = await compteAvecJeton('a@example.com', 'client')
  B = await compteAvecJeton('b@example.com', 'client')
  await db().doc('programmes/pa').set({ client: A.uid, statut: 'publié', semaines: [{ seances: [{ id: 's1', blocs: [] }] }] })
  await db().doc('programmes/pbrouillon').set({ client: A.uid, statut: 'brouillon', semaines: [{ seances: [{ id: 's1' }] }] })
})
const corps = (x = {}) => ({ client: A.uid, programme: 'pa', seance: 's1', action: 'noter', donnees: { series: { e1: [{ reps: '8', charge: '60', fait: true }] } }, ...x })

describe('POST /api/seance-presentiel', () => {
  it('sans jeton : 401 ; jeton client : 403', async () => {
    expect((await appeler(handler, { body: corps() })).code).toBe(401)
    expect((await appeler(handler, { jeton: A.jeton, body: corps() })).code).toBe(403)
  })
  it('champs invalides : 400', async () => {
    expect((await appeler(handler, { jeton: coach.jeton, body: corps({ action: 'effacer' }) })).code).toBe(400)
    expect((await appeler(handler, { jeton: coach.jeton, body: corps({ programme: '../x' }) })).code).toBe(400)
  })
  it('programme d’un autre coaché ou en brouillon : 403 ; séance inconnue : 404', async () => {
    expect((await appeler(handler, { jeton: coach.jeton, body: corps({ client: B.uid }) })).code).toBe(403)
    expect((await appeler(handler, { jeton: coach.jeton, body: corps({ programme: 'pbrouillon' }) })).code).toBe(403)
    expect((await appeler(handler, { jeton: coach.jeton, body: corps({ seance: 'zz' }) })).code).toBe(404)
  })
  it('noter puis terminer, puis plus rien sauf une correction', async () => {
    expect((await appeler(handler, { jeton: coach.jeton, body: corps() })).code).toBe(204)
    expect(await lire('pa_s1')).toMatchObject({ client: A.uid, statut: 'en cours', parCoach: true, series: { e1: [{ reps: '8', charge: '60', fait: true }] } })
    expect((await appeler(handler, { jeton: coach.jeton, body: corps({ action: 'terminer', donnees: { effort: 8, commentaire: 'Bien' } }) })).code).toBe(204)
    expect(await lire('pa_s1')).toMatchObject({ statut: 'terminée', effort: 8, commentaire: 'Bien', series: { e1: [{ charge: '60' }] } })
    expect((await appeler(handler, { jeton: coach.jeton, body: corps() })).code).toBe(409)
    expect((await appeler(handler, { jeton: coach.jeton, body: corps({ action: 'corriger', donnees: { series: { e1: [{ reps: '10', charge: '60', fait: true }] } } }) })).code).toBe(204)
    expect((await lire('pa_s1')).series.e1[0].reps).toBe('10')
  })
})
