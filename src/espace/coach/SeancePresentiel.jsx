// « Noter en présentiel » (Marie, 1er décembre 2026) : la séance du coaché, avec le même écran que dans son application,
// remplie par Marie pendant une séance en salle. Les écritures passent par /api/seance-presentiel.
import { useParams } from 'react-router-dom'
import Seance from '../client/Seance.jsx'
import { useCoache } from './EnteteCoache.jsx'

export default function SeancePresentiel() {
  const { client, uid, programmes, seances } = useCoache()
  const { programmeId, seanceId } = useParams()
  if (!programmes || !seances) return <p className="espace-texte" role="status">Chargement…</p>
  const prog = programmes.find((p) => p.id === programmeId)
  const w = (prog?.semaines ?? []).findIndex((x) => (x.seances ?? []).some((s) => s.id === seanceId))
  const retour = `/espace/coach/clients/${uid}/programme?programme=${programmeId}&semaine=${w + 1}&seance=${seanceId}`
  return (
    <div className="ec-coque--client seance-presentiel">
      <p className="ec-presentiel" role="note">Séance en présentiel : vous notez pour {client.prenom}.</p>
      <Seance programmes={programmes} seances={seances} presentiel={{ client: uid, prenom: client.prenom ?? '', retour }} />
    </div>
  )
}
