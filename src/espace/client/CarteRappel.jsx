// Encart « À faire aujourd'hui » de l'accueil (Marie, 3 décembre 2026) : pesée, mensurations ou photos prévues par Marie,
// tant que ce n'est pas noté (3 jours au plus). Rien s'il n'y a pas de rappel.
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { ecouterMesMesures, ecouterMesPhotos } from '../depots.js'
import { aujourdhuiIso } from '../donnees/calculs.js'
import { derniersAjouts, rappelsAFaire, texteRappels } from '../donnees/rappels.js'

export default function CarteRappel({ uid, profil }) {
  const [mesures, setMesures] = useState(null)
  const [photos, setPhotos] = useState(null)
  const actif = Object.values(profil?.rappels ?? {}).some((r) => r?.rythme && r.rythme !== 'aucun')
  useEffect(() => (actif ? ecouterMesMesures(uid, setMesures, () => setMesures([])) : undefined), [uid, actif])
  useEffect(() => (actif ? ecouterMesPhotos(uid, setPhotos, () => setPhotos([])) : undefined), [uid, actif])
  if (!actif || mesures === null || photos === null) return null
  const aFaire = rappelsAFaire(profil.rappels, aujourdhuiIso(), derniersAjouts(mesures, photos))
  if (!aFaire.length) return null
  const onglet = aFaire.includes('pesee') || aFaire.includes('mensurations') ? 'mesures' : 'photos'
  return (
    <section className="ec-rappel" aria-labelledby="titre-rappel">
      <p className="ec-rappel__lab">À faire aujourd’hui</p>
      <h2 id="titre-rappel" className="ec-rappel__titre">{texteRappels(aFaire)}</h2>
      <p className="ec-rappel__texte">Pour suivre vos progrès avec Marie</p>
      <Link className="ec-bouton ec-rappel__bouton" to={`/espace/progression?onglet=${onglet}`}>Noter maintenant</Link>
    </section>
  )
}
