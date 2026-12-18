import { frNombre } from '../donnees/resume.js'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { RESSENTIS, dateLongue } from '../donnees/seances.js'
import { aujourdhuiIso } from '../donnees/calculs.js'

// « 3 240 », « 12 345,5 » : espace insécable entre les milliers, virgule décimale
const milliers = (n) => { const [e, d] = String(n).split('.'); return `${e.replace(/\B(?=(\d{3})+(?!\d))/g, '\u00a0')}${d ? `,${d}` : ''}` }
const EFFORTS = [5, 6, 7, 8, 9, 10]
const NOMS = { 5: 'Modéré', 6: 'Moyennement difficile', 7: 'Difficile', 8: 'Très difficile', 9: 'Extrêmement difficile', 10: 'Effort maximal' }

// Panneau « Fin de séance » (maquette) : effort global 5 à 10, ressenti, commentaire (« Mes sensations » en course),
// « Enregistrer ma séance ». Séance terminée (`fait.statut === 'terminée'`) : même panneau en lecture seule.
// `etat` : texte d'enregistrement (réseau) ; `envoyer(fin)` : { effort, ressenti, commentaire } (effort facultatif : null).
export default function FinDeSeance({ course, fait, etat, envoyer, suite, vientDeFinir, records = [], tonnage = null, debut = '' }) {
  const terminee = fait?.statut === 'terminée'
  const [fin, setFin] = useState(() => ({ effort: null, ressenti: '', commentaire: '', date: aujourdhuiIso() }))
  const [envoye, setEnvoye] = useState(false) // un seul envoi, même après un double appui
  const [revoir, setRevoir] = useState(false)
  const [manque, setManque] = useState(false) // « Enregistrer » touché sans ressenti
  const v = terminee
    ? { effort: fait.effort ?? null, ressenti: fait.ressenti ?? '', commentaire: fait.commentaire ?? '' }
    : fin
  const maj = (cle, val) => setFin((f) => ({ ...f, [cle]: val }))

  const valider = (e) => {
    e.preventDefault()
    if (envoye) return
    // le ressenti est obligatoire (Marie, 18 décembre 2026)
    if (!fin.ressenti) { setManque(true); document.getElementById('fin-ressenti')?.scrollIntoView({ block: 'center', behavior: 'smooth' }); return }
    setEnvoye(true)
    envoyer({ ...fin, debut })
  }

  // Juste après « Enregistrer ma séance » : un écran de fin clair (13 novembre 2026), avec la suite du programme
  if (terminee && vientDeFinir && !revoir) {
    return <Bravo fait={fait} suite={suite} records={records} tonnage={tonnage} revoir={() => setRevoir(true)} />
  }

  // Même style que la séance sur téléphone (Marie, 23 novembre 2026) : titre en petites capitales, cartes blanches,
  // effort en couleurs comme la RPE, ressenti, commentaire, gros bouton jaune.
  return (
    <aside className="ec-fin ec-fin--st" aria-labelledby="titre-fin">
      <form className="ec-fin__form" onSubmit={valider} noValidate>
        <h2 id="titre-fin" className="ec-st__sur ec-fin__titre">Fin de séance</h2>
        {!terminee && <ChoixJour valeur={fin.date} changer={(d) => maj('date', d)} debut={debut} />}
        {/* des blocs simples plutôt que fieldset / legend : sur iPhone, le titre sortait de la carte blanche (23 novembre 2026) */}
        {/* renfo : plus de RPE à la fin, il se calcule avec les RPE des exercices (Marie, 18 décembre 2026) ; course : gardé */}
        {course && (!terminee || v.effort) && <div className="ec-st-carte ec-fin__groupe" role="group" aria-labelledby="fin-effort">
          <p id="fin-effort" className="ec-st-feuille__lab ec-fin__lab">Effort global de la séance</p>
          <p className="ec-st-legende" aria-hidden="true"><span>Modéré</span><span>Maximal</span></p>
          <div className="ec-st-rpe ec-fin__efforts" role="radiogroup" aria-labelledby="fin-effort">
            {EFFORTS.map((n) => (
              <button key={n} type="button" role="radio" className={`rpe-${n}`} aria-checked={v.effort === n} aria-label={`${n}, ${NOMS[n]}`}
                disabled={terminee} onClick={() => maj('effort', v.effort === n ? null : n)}>{n}</button>
            ))}
          </div>
          <p className={`ec-st-rpe__texte${v.effort ? ` rpe-${v.effort}` : ''}`} aria-live="polite">
            {/* comme pour les exercices : le nom de la note s'affiche seulement quand on en touche une (Marie, 23 novembre 2026) */}
            {v.effort ? (NOMS[v.effort] ?? `${v.effort} sur 10`) : ''}
          </p>
        </div>}
        {/* séance relue : seulement ce qui a été rempli (25 novembre 2026) */}
        {(!terminee || v.ressenti) && <div className={`ec-st-carte ec-fin__groupe${manque && !fin.ressenti ? ' est-a-remplir' : ''}`} role="group" aria-labelledby="fin-ressenti">
          <p id="fin-ressenti" className="ec-st-feuille__lab ec-fin__lab">Comment je me sens à la fin de cette séance ?</p>
          <div className="ec-fin__ressentis">
            {RESSENTIS.map((r) => (
              <button key={r} type="button" className="ec-choix" aria-pressed={v.ressenti === r} disabled={terminee}
                onClick={() => maj('ressenti', r)}>{r}</button>
            ))}
          </div>
          {manque && !fin.ressenti && <p className="ec-st-alerte" role="alert">Choisissez comment vous vous sentez pour enregistrer la séance.</p>}
        </div>}
        {(!terminee || v.commentaire) && <div className="ec-st-carte ec-fin__groupe">
          <label htmlFor="fin-commentaire" className="ec-st-feuille__lab ec-fin__lab">{course ? 'Mes sensations' : 'Mon commentaire'}</label>
          <textarea id="fin-commentaire" className="ec-st-note" rows="3" value={v.commentaire} readOnly={terminee}
            placeholder={terminee ? '' : 'Sensations, douleurs, ce qui a été facile ou difficile'}
            onChange={(e) => maj('commentaire', e.target.value)} />
        </div>}
        {!terminee && <button type="submit" className="ec-st__gros" disabled={envoye}>Enregistrer ma séance <Coche /></button>}
      </form>
      {/* séance relue : « Séance enregistrée » ne se répète pas (25 novembre 2026) */}
      {etat && !(terminee && etat === 'Séance enregistrée.') && (
        <p role="status" className="ec-fin__etat">
          {etat}{etat === 'Séance enregistrée.' && <> <Link className="ec-lien" to="/espace">Voir mon tableau de bord</Link></>}
        </p>
      )}
      {terminee && fait.commentaireCoach && <p className="ec-texte ec-fin__marie">Marie : {fait.commentaireCoach}</p>}
    </aside>
  )
}

// « J'ai fait cette séance » : aujourd'hui ou un autre jour (séance notée après coup, Marie, 8 décembre 2026 ; plus de « Hier »).
// Jamais dans le futur, jamais avant le début du programme. Rien à choisir si le programme commence aujourd'hui.
export function ChoixJour({ valeur, changer, debut = '', titre = 'J’ai fait cette séance' }) {
  const auj = aujourdhuiIso()
  const [autre, setAutre] = useState(valeur !== auj)
  if (debut && debut >= auj) return null
  const choix = autre ? 'autre' : 'auj'
  return (
    <div className="ec-st-carte ec-fin__groupe" role="group" aria-labelledby="fin-jour">
      <p id="fin-jour" className="ec-st-feuille__lab ec-fin__lab">{titre}</p>
      <div className="ec-fin__ressentis">
        <button type="button" className="ec-choix" aria-pressed={choix === 'auj'} onClick={() => { setAutre(false); changer(auj) }}>Aujourd’hui</button>
        <button type="button" className="ec-choix" aria-pressed={choix === 'autre'} onClick={() => setAutre(true)}>Un autre jour</button>
      </div>
      {autre && (
        <>
          <label htmlFor="fin-date" className="sr-only">Jour de la séance</label>
          <input id="fin-date" type="date" className="champ ec-fin__date" value={valeur} min={debut || undefined} max={auj}
            onChange={(e) => { if (e.target.value) changer(e.target.value) }} />
          <p className="ec-fin__jour">{dateLongue(valeur)}</p>
        </>
      )}
    </div>
  )
}

function Coche() {
  return <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5" /></svg>
}


// Écran épuré (14 novembre 2026, demande de Thomas) : coche, titre, une phrase, le record s'il y en a un, un seul bouton.
// La prochaine séance est sur le tableau de bord ; « Revoir ma séance » reste en petit lien.
function Bravo({ records, tonnage, revoir }) {
  return (
    <aside className="ec-fin ec-bravo" aria-labelledby="titre-bravo">
      <span className="ec-bravo__rond" aria-hidden="true">
        <svg viewBox="0 0 24 24" width="32" height="32" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5" /></svg>
      </span>
      <h2 id="titre-bravo" className="ec-bravo__titre">Séance enregistrée</h2>
      <p role="status" className="sr-only">Séance enregistrée.</p>
      {/* plus de « 5 séances sur 12, bravo ! » (Marie, 25 novembre 2026) */}
      {/* tonnage de la séance (Marie, 1er décembre 2026) : le chiffre, puis seulement l'écart avec la dernière séance du même titre */}
      {tonnage?.total > 0 && (
        <div className="ec-ton">
          <p className="ec-ton__lab">Tonnage de la séance</p>
          <p className="ec-ton__chiffre">{milliers(tonnage.total)} kg</p>
          {tonnage.ecart > 0 && <p className="ec-ton__ecart"><b>+{milliers(tonnage.ecart)} kg</b> depuis la dernière séance</p>}
        </div>
      )}
      {records.length > 0 && (
        <ul className="ec-records ec-records--court ec-records--jaune">
          {records.slice(0, 2).map((r) => (
            <li key={r.exoId}><span className="ec-coupe"><Trophee /></span><span>Record : <strong>{r.nom} {frNombre(r.charge)} kg</strong></span><b className="ec-records__plus">{frNombre(Math.round((r.charge - r.ancien.charge) * 10) / 10, true)} kg</b></li>
          ))}
          {records.length > 2 && <li className="ec-gris ec-records__autres">et {records.length - 2} autre{records.length > 3 ? 's' : ''} record{records.length > 3 ? 's' : ''}, à voir dans « Ma progression »</li>}
        </ul>
      )}
      <Link className="ec-bouton ec-bravo__principal" to="/espace">Retour à l’accueil</Link>
      <button type="button" className="ec-bravo__revoir" onClick={revoir}>Revoir ma séance</button>
    </aside>
  )
}

export function Trophee() {
  return (
    <svg className="ec-trophee" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M8 4h8v5a4 4 0 0 1-8 0V4z" /><path d="M8 6H5a3 3 0 0 0 3 4M16 6h3a3 3 0 0 1-3 4" /><path d="M12 13v4M9 20h6M10 17h4v3h-4z" />
    </svg>
  )
}
