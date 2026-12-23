import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { Link, useLocation } from 'react-router-dom'
import { ecouterMesMesures, ecouterMesPhotos } from '../depots.js'
import { aujourdhuiIso } from '../donnees/calculs.js'
import { calculerNouveautes, depuis, elementCloche, etatInitial, garderLu, marquerVu } from '../donnees/nouveautes.js'
import { dernierRappel, derniersAjouts, rappelsAFaire, texteRappels } from '../donnees/rappels.js'
import { suivreVersion, versionPrete } from '../../components/miseAJour.js'

// Cloche des notifications du coaché (maquette validée par Marie, 11 décembre 2026), dans la barre noire à gauche du compte.
// Tout y passe : nouveau programme, programme ou séance mis à jour (seulement avec « Envoyer à … »), rappels du jour (pesée…),
// nouvelle version de l'application. Point rouge s'il y a du nouveau ; le panneau garde aussi les dernières déjà lues.
// Ce qui est lu est gardé sur l'appareil (comme les « Notifications » de l'accueil avant).

function lire(cle) {
  try { const v = JSON.parse(localStorage.getItem(cle)); return v && typeof v === 'object' ? v : null } catch { return null }
}
function ecrire(cle, v) {
  try { localStorage.setItem(cle, JSON.stringify(v)) } catch { /* stockage bloqué : la cloche marche quand même */ }
}

const IC = {
  programme: <path d="M40 48h176v168H40zM176 24v32M80 24v32M40 88h176" />,
  modif: <><path d="M92 216H48a8 8 0 0 1-8-8v-44.7a8 8 0 0 1 2.3-5.6L162.3 37.7a8 8 0 0 1 11.4 0l44.6 44.6a8 8 0 0 1 0 11.4Z" /><path d="M136 64l56 56" /></>,
  commentaire: <path d="M45 180a96 96 0 1 1 33 33l-34 10Z" />,
  rappel: <><rect x="40" y="40" width="176" height="176" rx="40" /><path d="M88 128h80M128 88v80" /></>,
  version: <><path d="M176 104h48V56" /><path d="M188 192a88 88 0 1 1 1.8-126.2L224 104" /></>,
}
const Icone = ({ genre }) => (
  <svg viewBox="0 0 256 256" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="16" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{IC[genre] ?? IC.programme}</svg>
)

export default function Cloche({ uid, profil, programmes, seances }) {
  const cle = `rimaactive-nouveautes-${uid}`
  const cleRappels = `rimaactive-rappels-lus-${uid}`
  const [vu, setVu] = useState(() => lire(cle) ?? etatInitial({ programmes, seances }))
  useEffect(() => { if (!lire(cle)) ecrire(cle, vu) }, [cle]) // eslint-disable-line react-hooks/exhaustive-deps
  const [rappelsLus, setRappelsLus] = useState(() => lire(cleRappels) ?? {})
  // notifications retirées par la personne, avec la croix (Marie, 23 décembre 2026) ; la mise à jour de l'appli ne se retire pas
  const cleRetirees = `rimaactive-notifs-retirees-${uid}`
  const [retirees, setRetirees] = useState(() => lire(cleRetirees) ?? {})
  const [, rafraichir] = useState(0)
  useEffect(() => suivreVersion(() => rafraichir((n) => n + 1)), [])
  const [ouvert, setOuvert] = useState(false)
  const [place, setPlace] = useState(null)
  const bouton = useRef(null)
  const panneau = useRef(null)
  const { pathname } = useLocation()

  // rappels du jour (pesée, mensurations, photos) tant que ce n'est pas noté
  const [mesures, setMesures] = useState(null)
  const [photos, setPhotos] = useState(null)
  const actif = Object.values(profil?.rappels ?? {}).some((r) => r?.rythme && r.rythme !== 'aucun')
  useEffect(() => (actif ? ecouterMesMesures(uid, setMesures, () => setMesures([])) : undefined), [uid, actif])
  useEffect(() => (actif ? ecouterMesPhotos(uid, setPhotos, () => setPhotos([])) : undefined), [uid, actif])
  const aujourdhui = aujourdhuiIso()
  // la clé du rappel suit sa date prévue : retiré avec la croix, il ne revient pas les jours suivants (Marie, 23 décembre 2026)
  const aFaire = actif && mesures && photos ? rappelsAFaire(profil.rappels, aujourdhui, derniersAjouts(mesures, photos)) : []

  // sans les commentaires de séance : Marie les fait en dehors de l'appli pour l'instant (11 décembre 2026)
  const nouvelles = calculerNouveautes({ programmes, seances, vu }).filter((n) => n.genre !== 'commentaire').map((n) => ({ ...elementCloche(n, { programmes, vu }), lu: false }))
  const elements = [
    ...(versionPrete() ? [{ cle: 'version', genre: 'version', quoi: 'Nouvelle version de l’application', detail: 'Les dernières nouveautés sont prêtes.', lu: false, quand: Infinity }] : []),
    ...(aFaire.length ? [{
      cle: `rappel:${aFaire.map((t) => dernierRappel(profil.rappels[t], aujourdhui)).sort().pop()}`, genre: 'rappel', quoi: `À faire aujourd’hui : ${texteRappels(aFaire).toLowerCase()}`, detail: 'Pour suivre vos progrès avec Marie',
      lien: `/espace/progression?onglet=${aFaire.includes('pesee') || aFaire.includes('mensurations') ? 'mesures' : 'photos'}`, libelle: 'Noter maintenant', lu: !!rappelsLus[aujourdhui], quand: Date.parse(`${aujourdhui}T06:00:00`),
    }] : []),
    ...nouvelles,
    ...(vu.historique ?? []).filter((h) => !nouvelles.some((n) => n.cle === h.cle)).map((h) => ({ ...h, lu: true })),
  ].filter((e) => e.genre === 'version' || !retirees[e.cle]).sort((a, b) => Number(a.lu) - Number(b.lu) || b.quand - a.quand).slice(0, 15)
  const nonLues = elements.filter((e) => !e.lu).length

  const changer = (v) => { ecrire(cle, v); setVu(v) }
  const marquer = (e) => {
    if (e.genre === 'rappel') { const r = { ...rappelsLus, [aujourdhui]: true }; ecrire(cleRappels, r); setRappelsLus(r); return }
    if (e.brut) changer(garderLu(marquerVu(vu, e.brut), e))
  }
  const retirer = (e) => {
    if (!e.lu) marquer(e)
    // on garde les 100 dernières retirées
    const r = Object.fromEntries([...Object.entries(retirees), [e.cle, Date.now()]].sort((a, b) => b[1] - a[1]).slice(0, 100))
    ecrire(cleRetirees, r); setRetirees(r)
  }
  const toutLire = () => {
    let v = vu
    for (const e of elements) if (!e.lu && e.brut) v = garderLu(marquerVu(v, e.brut), e)
    changer(v)
    if (elements.some((e) => e.genre === 'rappel' && !e.lu)) { const r = { ...rappelsLus, [aujourdhui]: true }; ecrire(cleRappels, r); setRappelsLus(r) }
  }

  // le panneau se ferme quand on change de page, touche Échap ou clique à côté
  useEffect(() => { setOuvert(false) }, [pathname])
  useEffect(() => {
    if (!ouvert) return undefined
    const dehors = (e) => { if (!bouton.current?.contains(e.target) && !panneau.current?.contains(e.target)) setOuvert(false) }
    const echap = (e) => { if (e.key === 'Escape') { setOuvert(false); bouton.current?.focus() } }
    const taille = () => setOuvert(false)
    document.addEventListener('pointerdown', dehors)
    document.addEventListener('keydown', echap)
    window.addEventListener('resize', taille)
    return () => { document.removeEventListener('pointerdown', dehors); document.removeEventListener('keydown', echap); window.removeEventListener('resize', taille) }
  }, [ouvert])
  useLayoutEffect(() => {
    if (!ouvert) { setPlace(null); return }
    const r = bouton.current?.getBoundingClientRect()
    if (!r) return
    setPlace(window.innerWidth < 600 ? { top: r.bottom + 12, left: 12, right: 12 } : { top: r.bottom + 12, right: Math.max(12, window.innerWidth - r.right) })
  }, [ouvert])

  return (
    <>
      <button ref={bouton} type="button" className="ec-rond ec-cloche" aria-expanded={ouvert} aria-haspopup="dialog" aria-controls="ec-cloche-panneau"
        aria-label={nonLues ? `Notifications, ${nonLues} nouvelle${nonLues > 1 ? 's' : ''}` : 'Notifications'} title="Notifications" onClick={() => setOuvert((o) => !o)}>
        <svg width="24" height="24" viewBox="0 0 256 256" fill="none" stroke="currentColor" strokeWidth="14" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M96 192a32 32 0 0 0 64 0" /><path d="M56 104a72 72 0 0 1 144 0c0 35.8 8.3 56.6 14.9 68a8 8 0 0 1-6.9 12H48a8 8 0 0 1-6.9-12C47.7 160.6 56 139.8 56 104Z" />
        </svg>
        {nonLues > 0 && <span className="ec-cloche__point" aria-hidden="true" />}
      </button>
      {ouvert && createPortal(
        <section ref={panneau} id="ec-cloche-panneau" className="ec-cloche__panneau" role="dialog" aria-label="Notifications"
          style={place ? { top: place.top, left: place.left, right: place.right } : { visibility: 'hidden' }}>
          <div className="ec-cloche__tete">
            <h2>Notifications</h2>
            {nonLues > 1 && <button type="button" className="ec-cloche__tout" onClick={toutLire}>Tout marquer comme lu</button>}
          </div>
          {elements.length === 0
            ? <p className="ec-cloche__vide">Rien de nouveau pour l’instant. Marie vous préviendra ici.</p>
            : (
              <ul className="ec-cloche__liste">
                {elements.map((e) => (
                  <li key={e.cle} className={`ec-cloche__el${e.lu ? '' : ' est-nouveau'}`}>
                    <span className="ec-cloche__ico"><Icone genre={e.genre} /></span>
                    <div className="ec-cloche__corps">
                      <p className="ec-cloche__quoi">{e.quoi}</p>
                      {e.detail && <p className="ec-cloche__det">{e.detail}</p>}
                      {e.mot && <p className="ec-cloche__mot">« {e.mot.replace(/ ([!?:;])/g, ' $1')} »</p>}
                      {e.genre === 'version'
                        ? <button type="button" className="ec-bouton ec-cloche__maj" onClick={() => versionPrete()?.()}>Mettre à jour</button>
                        : e.lien && <Link className="ec-cloche__lien" to={e.lien} onClick={() => { if (!e.lu) marquer(e); setOuvert(false) }}>{e.libelle}</Link>}
                    </div>
                    <div className="ec-cloche__droite">
                      <span className="ec-cloche__quand">
                        {e.genre !== 'version' && e.genre !== 'rappel' && depuis(e.quand)}
                        {e.genre === 'rappel' && 'aujourd’hui'}
                        {!e.lu && <i aria-label="non lue" />}
                      </span>
                      {e.genre !== 'version' && (
                        <button type="button" className="ec-cloche__retirer" aria-label={`Retirer la notification : ${e.quoi}`} title="Retirer" onClick={() => retirer(e)}>
                          <svg viewBox="0 0 256 256" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="20" strokeLinecap="round" aria-hidden="true"><path d="M200 56 56 200M56 56l144 144" /></svg>
                        </button>
                      )}
                    </div>
                  </li>
                ))}
              </ul>
            )}
        </section>,
        document.body,
      )}
    </>
  )
}
