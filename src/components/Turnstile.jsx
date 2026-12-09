import { forwardRef, useEffect, useImperativeHandle, useRef } from 'react'

// Captcha Cloudflare Turnstile du formulaire de contact (8 décembre 2026, demandé par Thomas).
// Clé publique du site (elle peut être lue par tous) ; la clé secrète est seulement dans Vercel (TURNSTILE_SECRET_KEY).
// VITE_TURNSTILE_SITE_KEY permet une autre clé (ex. la clé de test de Cloudflare en local).
export const CLE_TURNSTILE = import.meta.env.VITE_TURNSTILE_SITE_KEY || '0x4AAAAAAGmi3jv4RhK05Yop'
const SCRIPT = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit'

let chargement = null
function chargerTurnstile() {
  if (typeof window === 'undefined') return Promise.reject(new Error('serveur'))
  if (window.turnstile) return Promise.resolve(window.turnstile)
  if (!chargement) {
    chargement = new Promise((ok, ko) => {
      const s = document.createElement('script')
      s.src = SCRIPT
      s.async = true
      s.defer = true
      s.onload = () => (window.turnstile ? ok(window.turnstile) : ko(new Error('turnstile')))
      s.onerror = () => { chargement = null; ko(new Error('turnstile')) }
      document.head.appendChild(s)
    })
  }
  return chargement
}

// `changer(jeton)` : le jeton à envoyer avec le formulaire, '' quand il a expiré ou échoué ;
// `echec()` : la vérification n'a pas pu se charger (bloqueur, réseau).
// ref.reinitialiser() : un nouveau jeton (chaque jeton ne sert qu'une fois).
const Turnstile = forwardRef(function Turnstile({ changer, echec }, ref) {
  const zone = useRef(null)
  const id = useRef(null)
  const rappel = useRef(changer)
  rappel.current = changer
  const rappelEchec = useRef(echec)
  rappelEchec.current = echec

  useImperativeHandle(ref, () => ({
    reinitialiser() { rappel.current(''); if (id.current !== null) window.turnstile?.reset(id.current) },
  }))

  useEffect(() => {
    let fini = false
    chargerTurnstile().then((t) => {
      if (fini || !zone.current) return
      id.current = t.render(zone.current, {
        sitekey: CLE_TURNSTILE,
        language: 'fr',
        theme: 'light',
        size: 'flexible',
        callback: (jeton) => rappel.current(jeton),
        'expired-callback': () => rappel.current(''),
        'error-callback': () => { rappel.current(''); rappelEchec.current?.() },
      })
    }).catch(() => { if (!fini) rappelEchec.current?.() })
    return () => {
      fini = true
      if (id.current !== null) { try { window.turnstile?.remove(id.current) } catch { /* rien */ } id.current = null }
    }
  }, [])

  return <div className="turnstile" ref={zone} />
})

export default Turnstile
