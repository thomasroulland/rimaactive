import { admin, verifierCoach, repondreErreur } from './_admin.js'
import { contenuNotes, contenuFin, contenuCorrection } from '../src/espace/donnees/seances.js'

// « Noter en présentiel » (Marie, 1er décembre 2026) : Marie remplit la séance d'un coaché depuis son téléphone, pendant
// une séance en salle. Les règles Firestore ne laissent écrire une séance faite qu'à son coaché : cette fonction vérifie
// que l'appel vient bien du coach, que le programme est publié et appartient à ce coaché, puis écrit avec les mêmes
// contenus que l'application du coaché (notes en cours, fin de séance, correction d'une séance faite).
const UID = /^[A-Za-z0-9]{1,128}$/
const ID = /^[\w-]{1,120}$/
const ACTIONS = ['noter', 'terminer', 'corriger']

// jour en France, 'AAAA-MM-JJ' (le serveur est en heure universelle)
const aujourdhuiParis = () => new Intl.DateTimeFormat('fr-CA', { timeZone: 'Europe/Paris', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date())

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ code: 'methode' })
  try {
    await verifierCoach(req)
    const { client, programme, seance, action, donnees } = req.body ?? {}
    if (!UID.test(client ?? '') || !ID.test(programme ?? '') || !ID.test(seance ?? '') || !ACTIONS.includes(action) || typeof donnees !== 'object' || donnees === null) {
      return res.status(400).json({ code: 'champs' })
    }
    const a = admin()
    const prog = (await a.db.doc(`programmes/${programme}`).get()).data()
    if (!prog || prog.client !== client || prog.statut !== 'publié') return res.status(403).json({ code: 'interdit' })
    const existe = (prog.semaines ?? []).some((w) => (w.seances ?? []).some((s) => s.id === seance))
    if (!existe) return res.status(404).json({ code: 'introuvable' })

    const ref = a.db.doc(`seancesFaites/${programme}_${seance}`)
    const actuelle = (await ref.get()).data()
    const terminee = actuelle?.statut === 'terminée'
    if (action === 'corriger') {
      if (!terminee) return res.status(409).json({ code: 'pas-terminee' })
      const contenu = contenuCorrection(donnees, aujourdhuiParis())
      if (Object.keys(contenu).length) await ref.set(contenu, { merge: true })
      return res.status(204).end()
    }
    if (terminee) return res.status(409).json({ code: 'deja-terminee' })
    const base = { client, programme, seance, date: aujourdhuiParis(), majLe: a.horodatage() }
    const contenu = action === 'terminer' ? contenuFin(base, donnees) : contenuNotes(base, donnees)
    await ref.set({ ...contenu, parCoach: true }, { merge: true })
    return res.status(204).end()
  } catch (e) {
    return repondreErreur(res, e)
  }
}
