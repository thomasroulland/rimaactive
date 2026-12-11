import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { FAMILLES } from '../donnees/reglages.js'

// « + Séance » : un seul bouton, qui ouvre la liste des types (liste fixe depuis le 18 novembre 2026).
// La liste est posée au-dessus de toute la page (11 décembre 2026) : dans une semaine vide, elle était coupée par le
// cadre de la grille. Elle s'ouvre en dessous du bouton s'il y a la place, sinon au-dessus.
// « Travail musculaire » ou « Travail cardio » (Marie, 11 décembre 2026) ; le type exact se choisit ensuite dans la séance.
export default function AjoutSeance({ types, ajouter }) {
  const [ouvert, setOuvert] = useState(false)
  const [place, setPlace] = useState(null)
  const zone = useRef(null)
  const bouton = useRef(null)
  const menu = useRef(null)
  const fermer = () => setOuvert(false)
  useEffect(() => {
    if (!ouvert) return undefined
    const dehors = (e) => { if (!zone.current?.contains(e.target) && !menu.current?.contains(e.target)) fermer() }
    const echap = (e) => { if (e.key === 'Escape') { fermer(); bouton.current?.focus() } }
    // la page ou la grille défile : la liste se ferme (elle ne reste pas en l'air loin du bouton)
    const defile = (e) => { if (!menu.current?.contains(e.target)) fermer() }
    document.addEventListener('pointerdown', dehors)
    document.addEventListener('keydown', echap)
    window.addEventListener('scroll', defile, true)
    window.addEventListener('resize', defile)
    return () => {
      document.removeEventListener('pointerdown', dehors); document.removeEventListener('keydown', echap)
      window.removeEventListener('scroll', defile, true); window.removeEventListener('resize', defile)
    }
  }, [ouvert])
  useLayoutEffect(() => {
    if (!ouvert) { setPlace(null); return }
    const b = bouton.current?.getBoundingClientRect()
    const h = menu.current?.offsetHeight ?? 0
    if (!b) return
    const marge = 8
    const left = Math.max(marge, Math.min(b.left, window.innerWidth - (menu.current?.offsetWidth ?? 230) - marge))
    const dessous = window.innerHeight - b.bottom - marge
    setPlace(dessous >= h + marge || b.top < h + marge
      ? { left, top: Math.min(b.bottom + marge, Math.max(marge, window.innerHeight - h - marge)) }
      : { left, top: b.top - marge - h })
  }, [ouvert])
  // le premier choix prend le focus (clavier)
  useEffect(() => { if (ouvert && place) menu.current?.querySelector('button')?.focus({ preventScroll: true }) }, [ouvert, !!place])
  return (
    <div className="ajout-seance" ref={zone}>
      <button ref={bouton} type="button" className="bouton bouton--secondaire ajout-seance__bouton" aria-expanded={ouvert} aria-haspopup="true" onClick={() => (ouvert ? fermer() : setOuvert(true))}>
        <span aria-hidden="true" className="ajout-seance__plus" /> Séance
      </button>
      {ouvert && createPortal(
        <div ref={menu} className="ajout-seance__menu" role="group" aria-label="Nouvelle séance"
          style={place ? { position: 'fixed', top: place.top, left: place.left, bottom: 'auto' } : { position: 'fixed', top: 0, left: 0, bottom: 'auto', visibility: 'hidden' }}>
          <p className="ajout-seance__titre">Quel travail ?</p>
          {FAMILLES.map((f) => (
            <button key={f.id} type="button" className="ajout-seance__choix ajout-seance__famille" onClick={() => { fermer(); ajouter(f.id) }}>
              <span>{f.nom}<small>{f.types.map((id) => types.find((t) => t.id === id)?.nom.replace(/ \(.*\)$/, '')).filter(Boolean).join(', ')}</small></span>
            </button>
          ))}
        </div>,
        document.body,
      )}
    </div>
  )
}
