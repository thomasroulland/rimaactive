// Nouvelle version du site (8 décembre 2026) : après une mise en ligne, une page ouverte avant garde l'ancien code et
// réclame des fichiers qui n'existent plus (le serveur renvoie la page HTML) : l'espace restait tout blanc.
// On recharge alors la page une fois pour prendre la nouvelle version ; jamais en boucle (une fois par minute au plus).
const CLE = 'rimaactive-rechargement'

export function rechargerUneFois() {
  try {
    const dernier = Number(sessionStorage.getItem(CLE) || 0)
    if (Date.now() - dernier < 60000) return false
    sessionStorage.setItem(CLE, String(Date.now()))
  } catch { /* stockage refusé : on recharge quand même une fois */ }
  window.location.reload()
  return true
}

// Fichier de code introuvable (ancienne version) : Vite prévient avec cet évènement
if (typeof window !== 'undefined') {
  window.addEventListener('vite:preloadError', (e) => { if (rechargerUneFois()) e.preventDefault() })
}

// import() d'une page : en cas d'échec, recharger une fois au lieu d'afficher une page blanche
export function importer(charger) {
  return () => charger().catch((err) => {
    if (rechargerUneFois()) return new Promise(() => {}) // la page se recharge
    throw err
  })
}
