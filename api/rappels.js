import { admin, repondreErreur } from './_admin.js'
import { rappelsDuJour, notificationRappels } from '../src/espace/donnees/rappels.js'

// Rappels du matin (Marie, 3 décembre 2026) : appelée une fois par jour par Vercel (vercel.json, « crons »).
// Pour chaque coaché dont un rappel (pesée, mensurations, photos) tombe aujourd'hui : une notification sur ses téléphones,
// une seule par jour (champ `rappelsEnvoyesLe`). Un second appel le même jour n'envoie donc rien : sans danger.
// Si la variable CRON_SECRET est réglée dans Vercel, l'appel doit la porter (Vercel l'ajoute tout seul à ses appels).
const aujourdhuiParis = () => new Intl.DateTimeFormat('fr-CA', { timeZone: 'Europe/Paris', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date())

export function creerGestionnaire(envoyer = (a, message) => a.messaging().sendEachForMulticast(message), jour = aujourdhuiParis) {
  return async function handler(req, res) {
    if (req.method !== 'GET' && req.method !== 'POST') return res.status(405).json({ code: 'methode' })
    const secret = process.env.CRON_SECRET
    if (secret && (req.headers?.authorization ?? '') !== `Bearer ${secret}`) return res.status(401).json({ code: 'non-autorise' })
    try {
      const a = admin()
      const date = jour()
      const coaches = await a.db.collection('utilisateurs').where('role', '==', 'client').get()
      let envoyes = 0
      for (const d of coaches.docs) {
        const p = d.data()
        if (p.statut !== 'actif' || p.rappelsEnvoyesLe === date) continue
        const types = rappelsDuJour(p.rappels, date)
        if (!types.length) continue
        await d.ref.update({ rappelsEnvoyesLe: date })
        const appareils = await a.db.collection(`utilisateurs/${d.id}/appareils`).get()
        const jetons = appareils.docs.map((x) => x.data().jeton).filter((j) => typeof j === 'string' && j)
        if (!jetons.length) continue
        const { titre, texte } = notificationRappels(types)
        const lien = types.includes('pesee') || types.includes('mensurations') ? '/espace/progression?onglet=mesures' : '/espace/progression?onglet=photos'
        const r = await envoyer(a, {
          tokens: jetons,
          notification: { title: titre, body: texte },
          data: { lien },
          webpush: { notification: { title: titre, body: texte, icon: '/icone-192.png', badge: '/icone-192.png', tag: `rappel-${date}` }, fcmOptions: { link: lien } },
        })
        envoyes += r?.successCount ?? 0
        const perimes = (r?.responses ?? []).map((x, i) => (!x.success && /registration-token-not-registered|invalid-registration-token|invalid-argument/.test(x.error?.code ?? '') ? jetons[i] : null)).filter(Boolean)
        await Promise.all(appareils.docs.filter((x) => perimes.includes(x.data().jeton)).map((x) => x.ref.delete()))
      }
      return res.status(200).json({ envoyes })
    } catch (e) {
      return repondreErreur(res, e)
    }
  }
}

export default creerGestionnaire()
