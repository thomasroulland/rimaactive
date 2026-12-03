// Onglet Bilans de la fiche (Marie, 3 décembre 2026) : le bilan initial (son Word, rempli au premier échange, puis figé)
// et un bilan court à chaque fin de bloc (6 points, % de séances calculé). Les anciens comptes rendus restent lisibles.
import { useEffect, useState } from 'react'
import { ecouterBilans, enregistrerBilanFige, supprimerBilanFige } from '../depots.js'
import { aujourdhuiIso } from '../donnees/calculs.js'
import { dateComplete } from '../donnees/progression.js'
import { BILAN_FIN_BLOC, BILAN_INITIAL, QUESTIONS_SANTE, noteValide, questionsInitial, reponsesPropres, tauxSeances } from '../donnees/bilans.js'
import { messageErreur } from '../erreurs.js'
import { useCoache } from './EnteteCoache.jsx'
import { LienPdf } from './OngletsCoache.jsx'

const lireBrouillon = (cle) => { try { return JSON.parse(localStorage.getItem(cle) ?? 'null') } catch { return null } }
const garderBrouillon = (cle, v) => { try { localStorage.setItem(cle, JSON.stringify(v)) } catch { /* stockage indisponible */ } }
const oublierBrouillon = (cle) => { try { localStorage.removeItem(cle) } catch { /* rien */ } }

function Champ({ id, label, sorte, valeur, changer }) {
  if (sorte === 'note') {
    return (
      <div className="champ-groupe bilan-champ bilan-champ--note"><label htmlFor={id}>{label}</label>
        <input id={id} className="champ" inputMode="numeric" autoComplete="off" maxLength={2} value={valeur ?? ''} aria-invalid={!noteValide(valeur) || undefined}
          onChange={(e) => changer(e.target.value.replace(/[^0-9]/g, ''))} /></div>
    )
  }
  return (
    <div className="champ-groupe bilan-champ"><label htmlFor={id}>{label}</label>
      {sorte === 'long'
        ? <textarea id={id} className="champ" rows={2} value={valeur ?? ''} onChange={(e) => changer(e.target.value)} />
        : <input id={id} className="champ" autoComplete="off" value={valeur ?? ''} onChange={(e) => changer(e.target.value)} />}
    </div>
  )
}

// Enregistrer = figer : une confirmation avant, rien ne se modifie après
function BoutonsFiger({ envoi, figer, annuler }) {
  const [confirme, setConfirme] = useState(false)
  return confirme ? (
    <div className="bilan-figer" role="group" aria-label="Confirmer">
      <p><b>Le bilan sera figé à sa date</b> : vous ne pourrez plus le modifier.</p>
      <div className="espace-actions">
        <button type="button" className="bouton bouton--principal" disabled={envoi} onClick={figer}>{envoi ? 'Enregistrement…' : 'Enregistrer et figer'}</button>
        <button type="button" className="bouton bouton--secondaire" onClick={() => setConfirme(false)}>Revenir</button>
      </div>
    </div>
  ) : (
    <div className="espace-actions">
      <button type="button" className="bouton bouton--principal" onClick={() => setConfirme(true)}>Enregistrer le bilan</button>
      <button type="button" className="bouton bouton--secondaire" onClick={annuler}>Annuler</button>
    </div>
  )
}

function FormInitial({ uid, prenom, fermer }) {
  const cle = `rima-bilan-initial-${uid}`
  const [r, setR] = useState(() => lireBrouillon(cle) ?? { date: aujourdhuiIso(), sante: {} })
  const [envoi, setEnvoi] = useState(false)
  const [erreur, setErreur] = useState('')
  const maj = (k, v) => setR((x) => { const n = { ...x, [k]: v }; garderBrouillon(cle, n); return n })
  const majSante = (k, v) => maj('sante', { ...(r.sante ?? {}), [k]: v })
  const figer = async () => {
    setEnvoi(true); setErreur('')
    try {
      const sante = Object.fromEntries(QUESTIONS_SANTE.map(([k]) => [k, ['oui', 'non'].includes(r.sante?.[k]) ? r.sante[k] : '']))
      await enregistrerBilanFige(uid, { genre: 'initial', titre: 'Bilan initial', date: r.date || aujourdhuiIso(), reponses: reponsesPropres(r, questionsInitial()), sante, precisionsSante: String(r.precisionsSante ?? '').trim().slice(0, 2000) })
      oublierBrouillon(cle); fermer('Bilan initial enregistré et figé.')
    } catch (e) { setErreur(messageErreur(e.code)); setEnvoi(false) }
  }
  return (
    <section className="espace-carte fiche-carte bilan-form" aria-labelledby="t-bilan-initial">
      <h2 id="t-bilan-initial" className="fiche-carte__titre">Bilan initial · {prenom}</h2>
      <div className="champ-groupe bilan-champ bilan-champ--date"><label htmlFor="bi-date">Date du bilan</label>
        <input id="bi-date" type="date" className="champ" max={aujourdhuiIso()} value={r.date ?? ''} onChange={(e) => maj('date', e.target.value)} /></div>
      {BILAN_INITIAL.map((p) => (
        <fieldset key={p.titre} className="bilan-partie">
          <legend>{p.titre}</legend>
          <div className="bilan-grille">
            {p.questions.map(([k, label, sorte]) => <Champ key={k} id={`bi-${k}`} label={label} sorte={sorte} valeur={r[k]} changer={(v) => maj(k, v)} />)}
          </div>
        </fieldset>
      ))}
      <fieldset className="bilan-partie">
        <legend>Questions santé</legend>
        <ul className="bilan-sante">
          {QUESTIONS_SANTE.map(([k, q], i) => (
            <li key={k} role="radiogroup" aria-label={q}>
              <span>{i + 1}. {q}</span>
              {['oui', 'non'].map((v) => (
                <label key={v} className={`bilan-sante__choix${r.sante?.[k] === v ? ' est-choisi' : ''}`}>
                  <input type="radio" name={`sante-${k}`} value={v} checked={r.sante?.[k] === v} onChange={() => majSante(k, v)} />{v === 'oui' ? 'Oui' : 'Non'}
                </label>
              ))}
            </li>
          ))}
        </ul>
        <Champ id="bi-precisions" label="Précisions (si oui)" sorte="long" valeur={r.precisionsSante} changer={(v) => maj('precisionsSante', v)} />
      </fieldset>
      <p className="espace-aide">Vos réponses sont gardées sur cet appareil tant que le bilan n’est pas enregistré.</p>
      {erreur && <p className="espace-message espace-message--erreur" role="alert">{erreur}</p>}
      <BoutonsFiger envoi={envoi} figer={figer} annuler={() => fermer('')} />
    </section>
  )
}

function FormFinBloc({ uid, programme, numero, seances, fermer }) {
  const cle = `rima-bilan-bloc-${uid}-${programme.id}`
  const [r, setR] = useState(() => lireBrouillon(cle) ?? { date: aujourdhuiIso() })
  const [envoi, setEnvoi] = useState(false)
  const [erreur, setErreur] = useState('')
  const taux = tauxSeances(programme, seances)
  const maj = (k, v) => setR((x) => { const n = { ...x, [k]: v }; garderBrouillon(cle, n); return n })
  const figer = async () => {
    setEnvoi(true); setErreur('')
    try {
      await enregistrerBilanFige(uid, { genre: 'fin-bloc', titre: `Bilan de fin du bloc ${numero}`, programme: programme.id, date: r.date || aujourdhuiIso(), seancesFaites: taux, reponses: reponsesPropres(r, BILAN_FIN_BLOC) })
      oublierBrouillon(cle); fermer(`Bilan du bloc ${numero} enregistré et figé.`)
    } catch (e) { setErreur(messageErreur(e.code)); setEnvoi(false) }
  }
  return (
    <section className="espace-carte fiche-carte bilan-form" aria-labelledby={`t-bloc-${programme.id}`}>
      <h2 id={`t-bloc-${programme.id}`} className="fiche-carte__titre">Bilan de fin du bloc {numero} · {programme.nom}</h2>
      <p className="bilan-taux"><b>{taux.pct} %</b> des séances faites ({taux.faites} sur {taux.prevues})</p>
      <div className="champ-groupe bilan-champ bilan-champ--date"><label htmlFor={`bb-date-${programme.id}`}>Date du bilan</label>
        <input id={`bb-date-${programme.id}`} type="date" className="champ" max={aujourdhuiIso()} value={r.date ?? ''} onChange={(e) => maj('date', e.target.value)} /></div>
      <div className="bilan-grille">
        {BILAN_FIN_BLOC.map(([k, label, sorte]) => <Champ key={k} id={`bb-${programme.id}-${k}`} label={label} sorte={sorte} valeur={r[k]} changer={(v) => maj(k, v)} />)}
      </div>
      {erreur && <p className="espace-message espace-message--erreur" role="alert">{erreur}</p>}
      <BoutonsFiger envoi={envoi} figer={figer} annuler={() => fermer('')} />
    </section>
  )
}

function Reponses({ questions, reponses }) {
  const remplies = questions.filter(([k]) => String(reponses?.[k] ?? '').trim())
  if (!remplies.length) return <p className="espace-aide">Rien de noté.</p>
  return (
    <dl className="bilan-lecture">
      {remplies.map(([k, label, sorte]) => (
        <div key={k}><dt>{label}</dt><dd>{reponses[k]}{sorte === 'note' ? ' / 10' : ''}</dd></div>
      ))}
    </dl>
  )
}

function Supprimer({ supprimer }) {
  const [confirme, setConfirme] = useState(false)
  return confirme
    ? <p className="bilan-suppr">Supprimer ce bilan ? <button type="button" className="lien-souligne" onClick={supprimer}>Oui, supprimer</button> <button type="button" className="lien-souligne" onClick={() => setConfirme(false)}>Non</button></p>
    : <button type="button" className="lien-souligne bilan-suppr" onClick={() => setConfirme(true)}>Supprimer ce bilan (erreur de saisie)</button>
}

export default function BilansCoache() {
  const { client, uid, programmes, seances } = useCoache()
  const [bilans, setBilans] = useState(null)
  const [ouvert, setOuvert] = useState(null) // 'initial' | id d'un programme
  const [message, setMessage] = useState('')
  const [erreur, setErreur] = useState('')
  useEffect(() => ecouterBilans(uid, setBilans, () => setErreur('Impossible de charger les bilans. Vérifiez votre connexion.')), [uid])
  if (bilans === null || programmes === null || seances === null) return <p className="espace-texte" role="status">{erreur || 'Chargement…'}</p>
  const fermer = (m) => { setOuvert(null); setMessage(m) }
  const supprimer = async (b) => { try { await supprimerBilanFige(uid, b.id); setMessage('Bilan supprimé.') } catch (e) { setErreur(messageErreur(e.code)) } }
  const initial = bilans.find((b) => b.genre === 'initial')
  const aujourdhui = aujourdhuiIso()
  const blocs = (programmes ?? []).filter((p) => p.statut === 'publié' && p.debut && p.debut <= aujourdhui).sort((a, b) => a.debut.localeCompare(b.debut))
  const anciens = bilans.filter((b) => !b.genre).sort((a, b) => (b.date || '').localeCompare(a.date || ''))

  return (
    <div className="onglet-pile bilans2">
      <p className="espace-aide">Visibles uniquement par vous. Un bilan enregistré est figé à sa date.</p>
      <p className="espace-message" role="status">{message}</p>
      {erreur && <p className="espace-message espace-message--erreur" role="alert">{erreur}</p>}

      {ouvert === 'initial'
        ? <FormInitial uid={uid} prenom={client.prenom} fermer={fermer} />
        : (
          <section className="espace-carte fiche-carte bilan-carte" aria-labelledby="t-initial">
            <div className="bilan-carte__tete">
              <h2 id="t-initial" className="fiche-carte__titre">Bilan initial</h2>
              {initial && <span className="bilan-carte__date">Figé le {dateComplete(initial.date)}</span>}
            </div>
            {initial ? (
              <>
                {BILAN_INITIAL.map((p) => (
                  <div key={p.titre} className="bilan-carte__partie"><h3>{p.titre}</h3><Reponses questions={p.questions} reponses={initial.reponses} /></div>
                ))}
                <div className="bilan-carte__partie"><h3>Questions santé</h3>
                  <ul className="bilan-sante bilan-sante--lecture">
                    {QUESTIONS_SANTE.map(([k, q]) => <li key={k}><span>{q}</span><b className={initial.sante?.[k] === 'oui' ? 'est-oui' : ''}>{initial.sante?.[k] === 'oui' ? 'Oui' : initial.sante?.[k] === 'non' ? 'Non' : '—'}</b></li>)}
                  </ul>
                  {initial.precisionsSante && <p className="bilan-precisions">{initial.precisionsSante}</p>}
                </div>
                <Supprimer supprimer={() => supprimer(initial)} />
              </>
            ) : (
              <>
                <p className="espace-aide">À remplir pendant votre premier échange avec {client.prenom}.</p>
                <button type="button" className="bouton bouton--principal bilan-carte__faire" onClick={() => { setOuvert('initial'); setMessage('') }}>Faire le bilan initial</button>
              </>
            )}
          </section>
        )}

      {blocs.length > 0 && <h2 className="bilans2__titre">Bilans de fin de bloc</h2>}
      {blocs.map((p, i) => {
        const b = bilans.find((x) => x.genre === 'fin-bloc' && x.programme === p.id)
        if (ouvert === p.id) return <FormFinBloc key={p.id} uid={uid} programme={p} numero={i + 1} seances={seances} fermer={fermer} />
        return (
          <section key={p.id} className="espace-carte fiche-carte bilan-carte" aria-label={`Bloc ${i + 1}`}>
            <div className="bilan-carte__tete">
              <h3 className="fiche-carte__titre">Bloc {i + 1} · {p.nom}</h3>
              {b && <span className="bilan-carte__date">Figé le {dateComplete(b.date)}</span>}
            </div>
            {b ? (
              <>
                <p className="bilan-taux"><b>{b.seancesFaites?.pct ?? 0} %</b> des séances faites ({b.seancesFaites?.faites ?? 0} sur {b.seancesFaites?.prevues ?? 0})</p>
                <Reponses questions={BILAN_FIN_BLOC} reponses={b.reponses} />
                <Supprimer supprimer={() => supprimer(b)} />
              </>
            ) : <button type="button" className="bouton bouton--secondaire bilan-carte__faire" onClick={() => { setOuvert(p.id); setMessage('') }}>Faire le bilan de fin de bloc</button>}
          </section>
        )
      })}

      {anciens.length > 0 && (
        <section className="espace-carte fiche-carte bilan-carte" aria-labelledby="t-anciens">
          <h2 id="t-anciens" className="fiche-carte__titre">Anciens comptes rendus</h2>
          <ul className="bilan-anciens">
            {anciens.map((b) => (
              <li key={b.id}><b>{b.titre || 'Bilan'}</b> <span className="espace-aide">{dateComplete(b.date)}</span>
                {b.texte && <p>{b.texte}</p>}{b.ajuster && <p><strong>À ajuster :</strong> {b.ajuster}</p>}{b.pdf?.chemin && <LienPdf pdf={b.pdf} />}</li>
            ))}
          </ul>
        </section>
      )}
    </div>
  )
}
