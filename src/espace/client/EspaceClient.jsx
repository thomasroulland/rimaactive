import { useContext, useEffect, useMemo, useState } from 'react'
import { Routes, Route, Navigate } from 'react-router-dom'
import { ecouterMesProgrammes, ecouterMesSeances, garderPhotosProgramme } from '../depots.js'
import { aujourdhuiIso } from '../donnees/calculs.js'
import { inscrireAppareil } from '../notifications.js'
import { programmeAffiche } from '../donnees/progression.js'
import TableauDeBord from './TableauDeBord.jsx'
import MonProgramme from './MonProgramme.jsx'
import PageProgression from './PageProgression.jsx'
import Seance from './Seance.jsx'
import Echauffement from './Echauffement.jsx'
import Squelette from './Squelette.jsx'
import { ClocheContexte } from '../coque/Coque.jsx'

// Données du client en direct : programme affiché (en cours, sinon à venir, sinon le dernier), tous ses programmes publiés, ses séances faites.
function useDonneesClient(uid) {
  const [prog, setProg] = useState({ pret: false, programmes: [] })
  const [seances, setSeances] = useState(null)
  const [erreur, setErreur] = useState('')

  // notifications déjà acceptées : le jeton du téléphone est renouvelé à chaque ouverture (il peut changer)
  useEffect(() => { inscrireAppareil(uid).catch(() => {}) }, [uid])

  useEffect(() => {
    const message = () => setErreur('Impossible de charger votre programme. Vérifiez votre connexion.')
    const a = ecouterMesProgrammes(uid, (programmes) => setProg({ pret: true, programmes }), message)
    const b = ecouterMesSeances(uid, setSeances, message)
    return () => { a(); b() }
  }, [uid])

  const programme = useMemo(() => programmeAffiche(prog.programmes, aujourdhuiIso()), [prog.programmes])
  // photos du programme gardées dans le téléphone, pour faire ses séances sans réseau (une fois par programme et par version)
  useEffect(() => { garderPhotosProgramme(programme) }, [programme?.id, programme?.majLe?.seconds]) // eslint-disable-line react-hooks/exhaustive-deps

  // séances terminées : identifiants de séance (champ `seance`), jamais les identifiants de documents
  const faites = useMemo(() => new Set(
    (seances ?? []).filter((s) => s.statut === 'terminée' && s.programme === programme?.id).map((s) => s.seance),
  ), [seances, programme])

  return {
    programmes: prog.programmes,
    programme,
    seances: seances ?? [],
    faites,
    chargement: (!prog.pret || seances === null) && !erreur,
    erreur,
  }
}

// Routes du coaché : tableau de bord, programme et séance (la barre et le pied sont dans la Coque).
export default function EspaceClient({ uid, profil }) {
  const donnees = useDonneesClient(uid)
  // la cloche des notifications, dans la barre du haut (11 décembre 2026)
  const fixerCloche = useContext(ClocheContexte)
  const pret = !donnees.chargement && !donnees.erreur
  useEffect(() => { fixerCloche(pret ? { uid, profil, programmes: donnees.programmes, seances: donnees.seances } : null) }, [pret, uid, profil, donnees.programmes, donnees.seances, fixerCloche])
  useEffect(() => () => fixerCloche(null), [fixerCloche])

  return (
    <>
      {donnees.erreur && <p className="client-alerte" role="alert">{donnees.erreur}</p>}
      {donnees.chargement
        ? <Squelette />
        : (
          <Routes>
            <Route index element={<TableauDeBord uid={uid} profil={profil} {...donnees} />} />
            <Route path="programme" element={<MonProgramme profil={profil} {...donnees} />} />
            <Route path="progression" element={<PageProgression uid={uid} profil={profil} {...donnees} />} />
            <Route path="messages" element={<Navigate to="/espace" replace />} />
            <Route path="seance/:programmeId/:seanceId" element={<Seance {...donnees} />} />
            <Route path="echauffement" element={<Echauffement {...donnees} />} />
            <Route path="*" element={<Navigate to="/espace" replace />} />
          </Routes>
        )}
    </>
  )
}
