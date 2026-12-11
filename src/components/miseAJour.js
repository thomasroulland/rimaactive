// Nouvelle version de l'application (Marie, 11 décembre 2026) : l'application est gardée dans le téléphone (hors ligne).
// Une nouvelle version se télécharge en arrière-plan puis attend ; la cloche des notifications propose « Mettre à jour ».
// Jamais de rechargement tout seul (on ne coupe personne en pleine séance). Sans clic, elle s'affiche quand l'application
// est complètement fermée puis rouverte.
let pret = null
const abonnes = new Set()

export function demarrerMiseAJour() {
  if (typeof window === 'undefined' || !('serviceWorker' in navigator)) return
  import('virtual:pwa-register').then(({ registerSW }) => {
    const maj = registerSW({
      onNeedRefresh() {
        // la nouvelle version prend la main et la page se recharge ; si rien n'attend, on recharge quand même
        pret = () => { maj(true); setTimeout(() => window.location.reload(), 3000) }
        abonnes.forEach((f) => f())
      },
      // une application restée ouverte des heures vérifie de temps en temps s'il y a du nouveau
      onRegisteredSW(_url, reg) {
        if (reg) setInterval(() => { if (navigator.onLine !== false) reg.update().catch(() => {}) }, 60 * 60 * 1000)
      },
    })
  }).catch(() => {})
}

export const versionPrete = () => pret
export function suivreVersion(f) { abonnes.add(f); return () => abonnes.delete(f) }
