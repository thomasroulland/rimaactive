// « ⚙ Réglages » dans l'en-tête de la fiche (maquette validée par Marie, 7 décembre 2026) :
// les rappels, ce que voit le coaché dans « Ma progression », et la suppression du client, dans une fenêtre.
import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useCoache } from './EnteteCoache.jsx'
import { CarteRappels } from './OngletsCoache.jsx'
import ChoixChiffres from './ChoixChiffres.jsx'
import { DialogueSuppression } from './FicheClient.jsx'

function Fenetre({ fermer }) {
  const { client, uid, programmes, seances, progEnCours, majClient } = useCoache()
  const navigate = useNavigate()
  const ref = useRef(null)
  const [suppression, setSuppression] = useState(false)
  useEffect(() => { const d = ref.current; if (d && !d.open) d.showModal() }, [])
  const faites = new Set((seances ?? []).filter((s) => s.statut === 'terminée' && s.programme === progEnCours?.id).map((s) => s.seance))
  return (
    <dialog ref={ref} className="espace-dialogue reglages-coache" aria-labelledby="reglages-titre" onClose={fermer}>
      <div className="reglages-coache__tete">
        <h2 id="reglages-titre" className="titre titre--tuile titre--outil-carte">Réglages {/^[aeiouyhàâéèêëîïôûü]/i.test(client.prenom ?? '') ? 'd’' : 'de '}{client.prenom}</h2>
        <button type="button" className="reglages-coache__fermer" aria-label="Fermer" onClick={() => ref.current?.close()}>✕</button>
      </div>
      <CarteRappels client={client} uid={uid} majClient={majClient} />
      <ChoixChiffres uid={uid} client={client} majClient={majClient} programme={progEnCours} programmes={programmes} seances={seances} faites={faites} />
      {programmes !== null && (
        <p className="reglages-coache__supprimer"><button type="button" className="lien-souligne" onClick={() => setSuppression(true)}>Supprimer ce client et ses données</button></p>
      )}
      {suppression && <DialogueSuppression client={client} uid={uid} fermer={() => setSuppression(false)} fini={() => navigate('/espace/coach', { replace: true })} />}
    </dialog>
  )
}

export default function ReglagesCoache() {
  const [ouvert, setOuvert] = useState(false)
  return (
    <>
      <button type="button" className="reglages-coache__bouton" onClick={() => setOuvert(true)}>
        <svg width="18" height="18" aria-hidden="true" viewBox="0 0 256 256" fill="none" stroke="currentColor" strokeWidth="16" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="128" cy="128" r="36" /><path d="M128 24v28M128 204v28M24 128h28M204 128h28M54 54l20 20M182 182l20 20M54 202l20-20M182 74l20-20" />
        </svg>
        Réglages
      </button>
      {ouvert && <Fenetre fermer={() => setOuvert(false)} />}
    </>
  )
}
