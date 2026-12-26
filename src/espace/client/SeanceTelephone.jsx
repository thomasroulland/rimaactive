import { useEffect, useRef, useState } from 'react'
import PhotoStockee from '../coach/PhotoStockee.jsx'
import { nomBloc } from '../donnees/programme.js'
import { avecChargeSeule, chargeANoterSerie, champsResultat, etapesChrono, enDuree, nomMesure, estEnSeries, estFourchette, fr, lignesExercice, resumeFormat, allureVitesse, secondesRepos, secondesSaisie, texteDuree, texteRepos, texteReps, toursEmom } from '../donnees/seances.js'
import { chargeParMainEl, libelleMateriel } from '../donnees/banque.js'
import { installee } from '../../components/installation.js'
import { cleNombre, cleTour, etapeAReprendre, etapesTours, lireTemps, mmss as hms, nbTours, questionTours } from '../donnees/tours.js'
import { TableauTours } from '../coach/SeanceFaiteCoach.jsx'

// Séance sur téléphone (maquette « B » validée par Marie, 22 novembre 2026) :
// - séries classiques : une carte par exercice, une ligne par série (répétitions, kilos, ✓) ;
// - biset / triset : rangé par tour, une ligne par exercice et un seul ✓ pour l'enchaînement ;
// - EMOM, AMRAP, TABATA, HIIT : les exercices à enchaîner, le résultat, puis « Bloc fait ✓ ».
// L'effort (RPE) et la note se remplissent à la fin : d'une série, d'un tour ou du bloc, dans une bulle du bas.

const Coche = ({ taille = 20 }) => (
  <svg viewBox="0 0 24 24" width={taille} height={taille} fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5" /></svg>
)
const vide = (v) => !String(v ?? '').trim()
const texteRpe = (v) => fr(String(v ?? '').replace('.', ','))

// L'objectif de la séance, repliable une fois lu (Marie, 4 décembre 2026) : toutes les séances sauf l'échauffement
export function ObjectifRepliable({ texte }) {
  return (
    <details className="ec-fiche__carte ec-fiche__carte--mot ec-st-objectif" open>
      <summary className="ec-fiche__lab">Objectif</summary>
      <p>{String(texte).trim()}</p>
    </details>
  )
}

export default function BlocTelephone({ bloc, etape, blocs, prog, lignes, notes, resultats, actions, voirConsignes, aller, finir, retour, lecture = false, objectif = '' }) {
  const [plan, setPlan] = useState(false)
  const [feuille, setFeuille] = useState(null) // { type: 'serie' | 'tour' | 'bloc' | 'note', ... }
  const nb = blocs.length
  const dernier = etape >= nb - 1
  const suivant = () => (dernier ? finir() : aller(etape + 1))
  const libSuivant = dernier ? 'Fin de séance' : 'Bloc suivant'
  const els = bloc.elements ?? []
  const enSeries = estEnSeries(bloc.format)
  const [alerteTours, setAlerteTours] = useState(false)
  const [reposBloc, setReposBloc] = useState(false) // chronomètre de repos après un bloc EMOM / AMRAP / TABATA (25 novembre 2026)
  const reposApres = !enSeries ? secondesRepos(bloc.reposFin) : null
  // après l'effort du bloc : le repos prévu par Marie, puis le bloc suivant
  const apresBloc = () => (reposApres && !dernier ? setReposBloc(true) : suivant())
  const blocFait = (valeurs = {}) => {
    // AMRAP : les tours complets sont obligatoires, comme les répétitions en Renforcement (Marie, 25 novembre 2026)
    // EMOM « Toutes les » : la réponse « tour pas fini / tous finis » est obligatoire aussi (Marie, 20 décembre 2026)
    if ((bloc.format === 'amrap' || champsResultat(bloc)[0]?.choix) && vide(resultats[bloc.id]?.resultat)) { setAlerteTours(true); document.getElementById(`res-${bloc.id}-resultat`)?.focus(); return }
    setAlerteTours(false)
    actions.blocValeurs(bloc.id, { ...valeurs, fait: true, ...allureCalculee(bloc, resultats[bloc.id]) }); setFeuille({ type: 'bloc' })
  }

  return (
    <div className="ec-st">
      <div className="ec-st__haut">
        {retour}
        <div className="ec-st__blocs" role="group" aria-label="Blocs de la séance">
          {blocs.map((b, i) => (
            <button key={b.id} type="button" className={i === etape ? 'est-actif' : prog.blocs[i]?.complet ? 'est-fini' : ''} aria-current={i === etape ? 'step' : undefined}
              aria-label={`${nomBloc(b)}${prog.blocs[i]?.complet ? ', fait' : ''}`} onClick={() => aller(i)} />
          ))}
        </div>
        <button type="button" className="ec-st__plan" aria-expanded={plan} onClick={() => setPlan((p) => !p)}>{plan ? 'Fermer' : 'Plan'}</button>
      </div>
      {plan && (
        <ul className="ec-s2-planliste">
          {blocs.map((b, i) => (
            <li key={b.id}><button type="button" className={i === etape ? 'est-actif' : ''} onClick={() => { setPlan(false); aller(i) }}>
              {/* le plan : les blocs et leur nombre d'exercices, sans le détail (23 novembre 2026) */}
              <span>{prog.blocs[i]?.complet ? '✓ ' : ''}{nomBloc(b)}</span><span>{(b.elements ?? []).length} exercice{(b.elements ?? []).length > 1 ? 's' : ''}</span></button></li>
          ))}
          <li><button type="button" onClick={finir}><span>Fin de séance</span></button></li>
        </ul>
      )}
      {/* l'objectif de la séance écrit par Marie, sur le premier bloc (30 novembre 2026) */}
      {String(objectif ?? '').trim() && (
        <ObjectifRepliable texte={objectif} />
      )}
      {/* seulement le nom du bloc de Marie, sans « Biset », « Séries »… (23 novembre 2026) */}
      <div className="ec-st__ligne">
        <p className="ec-st__sur">{nomBloc(bloc)}{reposBloc ? ' · fait' : ''}</p>
      </div>
      {/* repos après le bloc : la barre du haut reste, le chrono part tout seul (Marie, 25 novembre 2026) */}
      {reposBloc && <ChronoRepos titre="Repos avant le bloc suivant" prevu={reposApres} auto finir={() => { setReposBloc(false); suivant() }} />}

      {reposBloc ? null : els.length === 0
        ? <p className="ec-texte">Ce bloc n’a pas encore d’exercice.</p>
        : enSeries
            ? <Series bloc={bloc} lignes={lignes} notes={notes} actions={actions} voirConsignes={voirConsignes} ouvrir={setFeuille} lecture={lecture} />
            : bloc.format === 'tours'
              ? <ToursChrono bloc={bloc} resultat={resultats[bloc.id]} actions={actions} voirConsignes={voirConsignes} ouvrir={setFeuille} lecture={lecture} blocFait={blocFait} />
              : <Chrono bloc={bloc} resultat={resultats[bloc.id]} lignes={lignes} actions={actions} voirConsignes={voirConsignes} ouvrir={setFeuille} lecture={lecture}
                alerte={alerteTours} effacerAlerte={() => setAlerteTours(false)} blocFait={blocFait} />}

      {/* bloc EMOM, AMRAP… pas encore fait : un seul gros bouton. Plus de « Bloc précédent / Bloc suivant » (Marie, 23 novembre 2026) :
          on change de bloc avec « Plan » ou les traits du haut, et la fenêtre de l'effort propose le bloc suivant */}
      {!reposBloc && !lecture && !enSeries && !resultats[bloc.id]?.fait && els.length > 0 && (bloc.format !== 'tours' || etapeAReprendre(bloc, resultats[bloc.id]) === -1) && (
        <button type="button" className="ec-st__gros" onClick={() => blocFait()}>Bloc fait <Coche taille={18} /></button>
      )}

      {feuille && (
        <FeuilleEffort key={JSON.stringify(feuille)} feuille={feuille} bloc={bloc} lignes={lignes} notes={notes} resultat={resultats[bloc.id]} actions={actions}
          libSuivant={libSuivant} fermer={() => setFeuille(null)} blocSuivant={apresBloc} />
      )}
    </div>
  )
}

// ---------- Séries et supersets : le tableau de la séance (Marie, 10 décembre 2026) ----------
// En haut, les exercices du bloc (code, nom, prescription ; la photo s'ouvre avec la petite icône). Dessous, un tableau
// série par série : chaque série liste ses exercices (A1, A2…). La série en cours est encadrée en vermillon, avec les cases
// à remplir et un rond jaune en face ; les séries faites gardent ce qui a été noté et une coche verte ; les suivantes
// montrent ce qui est prévu, en gris. Rien n'est rempli à la place du coaché : ce qu'il note est seulement proposé dans
// la série suivante. L'effort se note une fois, à la fin.
// Le repos : une petite horloge toujours en bas à droite, et la grande qui monte du bas après chaque série cochée.
// Séries classiques : un exercice après l'autre (un tableau par exercice) ; superset : les exercices enchaînés dans chaque série.

// « 10 », « 45 s » : les répétitions (ou la durée) notées pour une série ; « 12 » : les kilos
const texteMesure = (el, l) => (enDuree(el) ? texteDuree(l?.duree || l?.reps, el) : String(l?.reps ?? '').trim())
const texteKg = (l) => (String(l?.charge ?? '').trim() ? fr(String(l.charge).trim()) : '–')
// ce que Marie a prévu pour une série : « 8 à 10 », « 30 s » et « 35 »
const prevuMesure = (el) => (enDuree(el) ? texteDuree(el.reps, el) : texteReps(el.reps))
const prevuKg = (el) => (estZero(el.charge) || !String(el.charge ?? '').trim() ? '–' : fr(String(el.charge).trim()))
const estZero = (v) => /^0+([.,]0*)?$/.test(String(v ?? '').trim())

const materielDe = (el) => (el.materiel && el.materiel !== 'À préciser' ? libelleMateriel(el) : '')

// la bulle jaune « un mot de Marie », posée sur le coin de l'encart photo (Marie, 7 et 11 décembre 2026)
const BULLE = <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12z" /><path d="M8.5 11h7M8.5 14.5h4.5" /></svg>
const IMAGE = <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="3" /><circle cx="9" cy="11" r="2" /><path d="M21 16l-5-5-8 8" /></svg>

function infosExo(el) {
  const { prescription, details } = lignesExercice(el, true)
  return {
    // « 10 kg par main » quand on prend deux haltères ou deux kettlebells (Marie, 16 décembre 2026)
    prescription: [materielDe(el), prescription.replace(' · charge libre', '').replace(/(\d) kg(?= ·|$)/, chargeParMainEl(el) ? '$1 kg par main' : '$1 kg')].filter(Boolean).join(' · '),
    reperes: details.split(' · ').filter((d) => d && !d.startsWith('Repos')),
    commentaire: Boolean((el.commentaire ?? '').trim()),
  }
}

// Les exercices du bloc, dans une carte : la vraie photo de l'exercice en vignette (Marie, 14 décembre 2026), qui ouvre
// les photos et les consignes ; sans photo, le pictogramme sur jaune clair. La bulle jaune est posée sur son coin.
// Un seul exercice dans le bloc : pas de code « A1 ». En superset, chaque code a sa couleur (A1, A2, A3).
function ListeExos({ els, codes, voirConsignes, actif = null, kg = null }) {
  const seul = els.length === 1
  return (
    <ul className={`ec-sl${kg ? ' ec-sl--kg' : ''}`}>
      {els.map((el, k) => {
        const { prescription, reperes, commentaire } = infosExo(el)
        return (
          <li key={el.id} className={`ec-sl__exo${actif === k ? ' est-actif' : ''}`} aria-current={actif === k ? 'step' : undefined}>
            {!seul && <span className={`ec-sl__code est-rang${k % 3}`}>{codes[k]}</span>}
            <span className="ec-sl__txt">
              <b>{el.nom}</b>
              <small>{prescription}</small>
              {reperes.length > 0 && <span className="ec-st-reperes">{reperes.map((r) => <span key={r}>{r}</span>)}</span>}
            </span>
            {/* circuits, à la fin du chrono : la case de charge à la place de la vignette (Marie, 15 décembre 2026) */}
            {kg?.(el) || <button type="button" className="ec-sl__photo" onClick={() => voirConsignes(el)} aria-label={`Voir les photos et consignes : ${el.nom}${commentaire ? ' (un mot de Marie)' : ''}`}>
              {(el.photos ?? []).filter(Boolean)[0]
                ? <PhotoStockee chemin={el.photos.filter(Boolean)[0]} alt="" classe="ec-sl__img" vide={IMAGE} />
                : IMAGE}
              {commentaire && <span className="ec-sl__mot" title="Un mot de Marie">{BULLE}</span>}
            </button>}
          </li>
        )
      })}
    </ul>
  )
}

function Series({ bloc, lignes, notes, actions, voirConsignes, ouvrir, lecture }) {
  const els = bloc.elements ?? []
  const codes = els.map((_, k) => `${bloc.lettre}${k + 1}`)
  const [depart, setDepart] = useState(null) // série cochée : la grande horloge monte et le repos démarre
  const reposDe = (groupe) => [...groupe].reverse().map(({ el }) => secondesRepos(el.repos)).find((v) => v > 0) ?? null
  const reposer = (groupe) => { preparerSon(); setDepart({ n: Date.now(), prevu: reposDe(groupe) }) }
  const tableaux = bloc.format === 'superset'
    ? [<Enchainement key="superset" groupe={els.map((el, k) => ({ el, code: codes[k] }))} lignes={lignes} notes={notes} noteId={bloc.id} fin="superset" actions={actions}
        ouvrir={ouvrir} actif={!lecture} lecture={lecture} reposer={reposer} />]
    : (() => {
        // séries classiques : l'exercice en cours est le premier qui n'est pas fini
        const enCours = els.findIndex((el) => lignes(el).some((l) => !l.fait))
        return els.map((el, k) => (
          <Enchainement key={el.id} groupe={[{ el, code: els.length > 1 ? codes[k] : '' }]} lignes={lignes} notes={notes} noteId={el.id} fin="exo" actions={actions}
            ouvrir={ouvrir} actif={!lecture && k === enCours} lecture={lecture} reposer={reposer} />
        ))
      })()
  return (
    <div className={`ec-sg-bloc${lecture ? '' : ' avec-horloge'}`}>
      <ListeExos els={els} codes={codes} voirConsignes={voirConsignes} />
      {tableaux}
      {!lecture && <HorlogeRepos prevu={reposDe(els.map((el) => ({ el })))} depart={depart} />}
    </div>
  )
}

function Enchainement({ groupe, lignes, notes, noteId, fin, actions, ouvrir, actif, lecture, reposer }) {
  const [alerte, setAlerte] = useState('')
  const [ouverte, setOuverte] = useState(-1) // série faite rouverte pour la corriger
  const nb = Math.max(0, ...groupe.map(({ el }) => lignes(el).length))
  const serieFaite = (t) => groupe.every(({ el }) => !lignes(el)[t] || lignes(el)[t].fait)
  const actuelle = Array.from({ length: nb }, (_, t) => t).find((t) => !serieFaite(t)) ?? -1
  const toutFait = nb > 0 && actuelle < 0
  const rpeDe = (el) => lignes(el).map((l) => l.rpe).find((v) => !vide(v))
  // super set : le RPE de chaque exercice, « A1 7 · A2 8 »
  const rpe = groupe.length > 1
    ? groupe.filter(({ el }) => rpeDe(el)).map(({ el }) => texteRpe(rpeDe(el))).join(' · ')
    : (rpeDe(groupe[0].el) ? texteRpe(rpeDe(groupe[0].el)) : '')
  const note = notes[noteId] ?? ''
  const sansCharge = groupe.every(({ el }) => !chargeANoterSerie(el))
  const valider = (t) => {
    // le coaché écrit ce qu'il a fait : répétitions (ou durée) obligatoires, la charge peut rester vide (poids du corps)
    const manque = groupe.find(({ el }) => { const l = lignes(el)[t]; return l && vide(enDuree(el) ? (l.duree || l.reps) : l.reps) })
    if (manque) { setAlerte(`${manque.el.id}-${t}`); document.getElementById(`st-${manque.el.id}-${t}`)?.focus(); return }
    setAlerte('')
    groupe.forEach(({ el }) => { if (lignes(el)[t] && !lignes(el)[t].fait) actions.terminerSerie(el, t) })
    if (Array.from({ length: nb }, (_, k) => k).every((k) => k === t || serieFaite(k))) ouvrir(fin === 'exo' ? { type: 'exo', id: noteId } : { type: 'superset' })
    else reposer(groupe) // repos avant la série suivante (Marie, 24 novembre 2026)
  }
  // correction d'une série faite (Marie, 14 décembre 2026) : le rond jaune garde la série faite avec les nouveaux chiffres
  const corriger = (t) => {
    const manque = groupe.find(({ el }) => { const l = lignes(el)[t]; return l && vide(enDuree(el) ? (l.duree || l.reps) : l.reps) })
    if (manque) { setAlerte(`${manque.el.id}-${t}`); document.getElementById(`st-${manque.el.id}-${t}`)?.focus(); return }
    setAlerte(''); setOuverte(-1)
  }
  // les cases d'un exercice pour une série (série en cours, ou série faite rouverte)
  const cases = (el, t) => {
    const l = lignes(el)[t]
    const duree = enDuree(el)
    const cle = duree ? 'duree' : 'reps'
    const precedente = t > 0 ? lignes(el)[t - 1] : null
    return (
      <>
        <span className={`ec-st-kg${el.parCote ? ' est-par-main' : ''}`}>
          <input id={`st-${el.id}-${t}`} className={`ec-st-champ${alerte === `${el.id}-${t}` ? ' est-a-remplir' : ''}`} type="text" inputMode={duree ? 'text' : 'numeric'} autoComplete="off"
            aria-label={`${el.nom}, série ${t + 1}, ${duree ? nomMesure(el).toLowerCase() : 'répétitions faites'}${el.parCote ? ' par côté' : ''}`} value={l[cle] ?? ''}
            placeholder={precedente?.[cle] || String(el.reps ?? '').trim() || (duree ? (nomMesure(el) === 'Distance' ? 'm' : 's') : '')}
            onFocus={(ev) => ev.target.select()} onChange={(ev) => { setAlerte(''); actions.valeur(el, t, cle, ev.target.value) }} />
          {el.parCote && <small aria-hidden="true">par côté</small>}
        </span>
        {!sansCharge && (!chargeANoterSerie(el) ? <span className="ec-st-champ est-neutre" aria-hidden="true">–</span> : (
          // « par main » sous la case des kilos, au moment de remplir (Marie, 26 novembre 2026)
          <span className={`ec-st-kg${chargeParMainEl(el) ? ' est-par-main' : ''}`}>
            <input className="ec-st-champ" type="text" inputMode="decimal" autoComplete="off" aria-label={`${el.nom}, série ${t + 1}, kilos${chargeParMainEl(el) ? ' par main' : ''}`}
              value={l.charge ?? ''} placeholder={precedente?.charge || String(el.charge ?? '').trim()} onFocus={(ev) => ev.target.select()} onChange={(ev) => actions.valeur(el, t, 'charge', ev.target.value)} />
            {chargeParMainEl(el) && <small aria-hidden="true">par main</small>}
          </span>
        ))}
      </>
    )
  }
  const sansCode = groupe.every(({ code }) => !code) // un seul exercice dans le bloc
  const libMesure = groupe.some(({ el }) => !enDuree(el)) ? 'Reps' : nomMesure(groupe[0].el)
  // « Par côté » coché : écrit en tête de colonne, ou à côté du chiffre si le super set mélange les deux (Marie, 18 décembre 2026)
  const toutCote = groupe.every(({ el }) => el.parCote)
  const cote = (el, t) => (el.parCote && !toutCote && t && t !== '–' ? `${t} /côté` : t)
  return (
    <div className="ec-sg-groupe">
      <div className={`ec-sg${sansCharge ? ' sans-charge' : ''}${sansCode ? ' sans-code' : ''}`} role="table" aria-label={`Séries : ${groupe.map(({ el }) => el.nom).join(', ')}`}>
        <div className="ec-sg__tete" role="row"><span role="columnheader">Série</span>{!sansCode && <span aria-hidden="true" />}<span role="columnheader">{libMesure}{toutCote ? " par côté" : ""}</span>{!sansCharge && <span role="columnheader">Kg</span>}<span aria-hidden="true" /></div>
        {Array.from({ length: nb }, (_, t) => t).map((t) => {
          const faite = serieFaite(t)
          const enCours = actif && t === actuelle
          const corrige = !lecture && faite && ouverte === t
          const etat = lecture ? (faite ? 'est-faite' : 'est-sautee') : enCours ? 'est-cours' : faite ? 'est-faite' : 'est-avenir'
          const lignesSerie = groupe.map(({ el, code }, k) => {
            const l = lignes(el)[t]
            if (!l) return null
            return (
              <div key={el.id} className="ec-sg__ligne" role="group" aria-label={`Série ${t + 1}, ${el.nom}`}>
                {code && <span className={`ec-sg__code est-rang${k % 3}`}>{code}</span>}
                {enCours || corrige ? cases(el, t) : (
                  <>
                    <span className="ec-sg__val">{cote(el, faite ? texteMesure(el, l) : lecture ? '–' : prevuMesure(el))}</span>
                    {!sansCharge && <span className="ec-sg__val">{faite ? texteKg(l) : lecture ? '–' : prevuKg(el)}</span>}
                  </>
                )}
              </div>
            )
          })
          return (
            <div key={t} className={`ec-sg__serie ${etat}`} role="row" aria-current={enCours ? 'step' : undefined}>
              {faite && !lecture
                ? <button type="button" className="ec-sg__n" onClick={() => setOuverte(corrige ? -1 : t)} aria-expanded={corrige} aria-label={corrige ? `Fermer la série ${t + 1}` : `Série ${t + 1} faite. Toucher pour corriger`}>{t + 1}</button>
                : <span className="ec-sg__n">{t + 1}</span>}
              {faite && !lecture && !corrige
                // toute la ligne d'une série faite se touche pour la corriger, pas seulement son numéro (Marie, 14 décembre 2026)
                ? <button type="button" className="ec-sg__lignes est-bouton" onClick={() => setOuverte(t)} aria-label={`Corriger la série ${t + 1}`}>{lignesSerie}</button>
                : <div className="ec-sg__lignes">{lignesSerie}</div>}
              {enCours
                ? <button type="button" className="ec-sg__ok" onClick={() => valider(t)} aria-label={`Série ${t + 1} terminée`}><Coche taille={20} /></button>
                : corrige
                  ? <button type="button" className="ec-sg__ok" onClick={() => corriger(t)} aria-label={`Série ${t + 1} corrigée`}><Coche taille={20} /></button>
                  : faite && !lecture ? <button type="button" className="ec-sg__fait est-touchable" onClick={() => setOuverte(t)} aria-label={`Série ${t + 1} faite. Toucher pour corriger`}><Coche taille={20} /></button>
                    : faite ? <span className="ec-sg__fait" aria-label="faite"><Coche taille={20} /></span> : <span />}
            </div>
          )
        })}
      </div>
      {alerte && <p className="ec-st-alerte" role="alert">Notez le nombre de répétitions faites.</p>}
      {lecture && (rpe || note) && (
        <p className="ec-st-relu">{rpe && <span>RPE {rpe}</span>}{note && <span>{note}</span>}</p>
      )}
      {!lecture && toutFait && (
        <div className="ec-st-pastilles">
          {/* une seule bulle « RPE » : elle ouvre l'effort et la note (Marie, 23 novembre 2026) */}
          <button type="button" className={rpe || note ? 'est-rempli' : ''} onClick={() => ouvrir(fin === 'exo' ? { type: 'exo', id: noteId, correction: true } : { type: 'superset', correction: true })}>{rpe ? `RPE ${rpe}` : 'RPE'}</button>
        </div>
      )}
    </div>
  )
}

// ---------- L'horloge de repos des séries (Marie, 10 décembre 2026) ----------
// Une petite horloge toujours en bas à droite (− 15 s, + 15 s, Passer pendant le repos) ; après chaque série cochée,
// la grande horloge monte du bas et le repos démarre tout seul (le repos écrit par Marie, sinon la durée d'avant).
// La flèche la réduit ; toucher la petite la rouvre. Avant de lancer, on règle la durée en glissant le rond.
// À la fin : une vibration et un bip, puis l'horloge redescend.
const bornerRepos = (s) => Math.min(MAX_REPOS, Math.max(PAS_REPOS, Math.round(s / PAS_REPOS) * PAS_REPOS))

function HorlogeRepos({ prevu, depart }) {
  const [duree, setDuree] = useState(() => (prevu ? bornerRepos(prevu) : lireRepos()))
  const [fin, setFin] = useState(null) // heure de fin quand le repos tourne
  const [grand, setGrand] = useState(false)
  const [, battre] = useState(0)
  const cadran = useRef(null)
  const glisse = useRef(false)
  useEffect(() => {
    if (!depart) return
    const d = depart.prevu ? bornerRepos(depart.prevu) : lireRepos()
    setDuree(d); setFin(Date.now() + d * 1000); setGrand(true)
  }, [depart])
  useEffect(() => {
    if (!fin) return undefined
    const id = setInterval(() => {
      battre((n) => n + 1)
      if (Date.now() >= fin) { clearInterval(id); alerter(); setFin(null); setGrand(false) }
    }, 250)
    return () => clearInterval(id)
  }, [fin])
  useEffect(() => {
    if (!grand) return undefined
    const echap = (e) => { if (e.key === 'Escape') setGrand(false) }
    window.addEventListener('keydown', echap)
    return () => window.removeEventListener('keydown', echap)
  }, [grand])
  const reste = fin ? Math.max(0, (fin - Date.now()) / 1000) : duree
  const frac = Math.max(0, Math.min(1, reste / (fin ? duree : MAX_REPOS)))
  const regler = (ev) => {
    const b = cadran.current?.getBoundingClientRect()
    if (!b) return
    const x = ev.clientX - (b.left + b.width / 2), y = ev.clientY - (b.top + b.height / 2)
    let a = Math.atan2(x, -y) / (2 * Math.PI)
    if (a < 0) a += 1
    setDuree(bornerRepos(a * MAX_REPOS))
  }
  const lancer = () => { preparerSon(); garderRepos(duree); setFin(Date.now() + duree * 1000) }
  const ajuster = (d) => setFin((f) => Math.max(Date.now() + 1000, f + d * 1000))
  const passer = () => { setFin(null); setGrand(false) }
  const boutons = fin && (
    <>
      <button type="button" className="ec-hr__pas" onClick={() => ajuster(-15)}>− 15 s</button>
      <button type="button" className="ec-hr__pas" onClick={() => ajuster(15)}>+ 15 s</button>
      <button type="button" className="ec-hr__pas" onClick={passer}>Passer</button>
    </>
  )
  return (
    <>
      {grand && (
        <>
          <div className="ec-hr__voile" onClick={() => setGrand(false)} aria-hidden="true" />
          <section className="ec-hr__feuille" role="dialog" aria-label="Repos">
            <span className="ec-hr__poignee" aria-hidden="true" />
            <button type="button" className="ec-hr__reduire" onClick={() => setGrand(false)} aria-label="Réduire l’horloge">
              <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M6 9l6 6 6-6" /></svg>
            </button>
            <div ref={cadran} className={`ec-st-repos__cadran${fin ? '' : ' est-reglable'}`}
              onPointerDown={(ev) => { if (fin) return; glisse.current = true; ev.currentTarget.setPointerCapture?.(ev.pointerId); regler(ev) }}
              onPointerMove={(ev) => { if (glisse.current) regler(ev) }}
              onPointerUp={() => { glisse.current = false }} onPointerCancel={() => { glisse.current = false }}>
              <DessinCadran frac={frac} fin={fin} />
              <div className="ec-st-repos__temps" aria-live={fin ? 'off' : 'polite'}><b>{mmss(reste)}</b></div>
              {!fin && <input className="sr-only" type="range" min={PAS_REPOS} max={MAX_REPOS} step={PAS_REPOS} value={duree} aria-label="Durée du repos en secondes" onChange={(e) => setDuree(Number(e.target.value))} />}
            </div>
            <div className="ec-hr__boutons">{fin ? boutons : <button type="button" className="ec-hr__pas est-jaune" onClick={lancer}>Lancer ▶</button>}</div>
          </section>
        </>
      )}
      {!grand && (
        <div className={`ec-hr__petite${fin ? ' est-lancee' : ''}`}>
          <button type="button" className="ec-hr__mini" onClick={() => setGrand(true)} aria-label={`Repos ${mmss(reste)}. Agrandir l’horloge`}>
            <svg viewBox="0 0 48 48" aria-hidden="true"><circle cx="24" cy="24" r="20" fill="none" stroke="#efebe4" strokeWidth="4" />
              {fin && frac > 0 && <path d={arcDe(frac, 24, 20)} fill="none" stroke="var(--ec-vermillon, #ff4a1c)" strokeWidth="4" strokeLinecap="round" />}</svg>
            <b>{mmss(reste)}</b>
          </button>
          {boutons}
        </div>
      )}
    </>
  )
}

// l'arc d'une horloge ronde (centre c, rayon r) pour la part de temps qui reste
function arcDe(frac, c, r) {
  if (frac >= 0.9999) return `M${c} ${c - r} A${r} ${r} 0 1 1 ${c - 0.01} ${c - r}`
  const ang = frac * 2 * Math.PI - Math.PI / 2
  return `M${c} ${c - r} A${r} ${r} 0 ${frac > 0.5 ? 1 : 0} 1 ${(c + r * Math.cos(ang)).toFixed(1)} ${(c + r * Math.sin(ang)).toFixed(1)}`
}

// le cadran de la grande horloge : 60 traits, l'anneau, l'arc (jaune pour régler, vermillon quand le repos tourne)
function DessinCadran({ frac, fin }) {
  const R = 92, C = 110
  const ang = frac * 2 * Math.PI - Math.PI / 2
  return (
    <svg viewBox="0 0 220 220" aria-hidden="true">
      {Array.from({ length: 60 }, (_, i) => {
        const a = (i / 60) * 2 * Math.PI - Math.PI / 2, r2 = i % 5 ? 101 : 97
        return <line key={i} x1={C + 105 * Math.cos(a)} y1={C + 105 * Math.sin(a)} x2={C + r2 * Math.cos(a)} y2={C + r2 * Math.sin(a)} stroke="#cfc9be" strokeWidth={i % 5 ? 1 : 2} />
      })}
      <circle cx={C} cy={C} r={R} fill="none" stroke="#efebe4" strokeWidth="14" />
      {frac > 0 && <path d={arcDe(frac, C, R)} fill="none" stroke={fin ? 'var(--ec-vermillon, #ff4a1c)' : 'var(--ec-jaune, #f2c230)'} strokeWidth="14" strokeLinecap="round" />}
      {!fin && <circle cx={C + R * Math.cos(ang)} cy={C + R * Math.sin(ang)} r="13" fill="#fff" stroke="#161514" strokeWidth="3" />}
    </svg>
  )
}

// ---------- Chronomètre de repos entre deux séries (Marie, 24 novembre 2026) ----------
// Une horloge ronde : on glisse le rond pour régler la durée (de 15 s en 15 s, jusqu'à 10 min), puis « Lancer ».
// Par défaut : le repos écrit par Marie sur l'exercice ; sinon 3 min la première fois, ensuite la durée choisie la fois d'avant.
// À la fin : une vibration et un bip, dans l'application installée seulement.

const CLE_REPOS = 'rima-repos-duree'
const MAX_REPOS = 600
const PAS_REPOS = 15
const lireRepos = () => { try { const v = parseInt(localStorage.getItem(CLE_REPOS), 10); return v >= PAS_REPOS && v <= MAX_REPOS ? v : 180 } catch { return 180 } }
const garderRepos = (v) => { try { localStorage.setItem(CLE_REPOS, String(v)) } catch { /* rien */ } }
const mmss = (s) => { const n = Math.max(0, Math.ceil(s)); return `${Math.floor(n / 60)}:${String(n % 60).padStart(2, '0')}` }

// fin du repos, dans l'application installée seulement (pas dans le navigateur) : une vibration (Android) et un bip
// (Marie, 24 novembre 2026). Le son est préparé au moment de « Lancer » : iPhone ne joue un son qu'après un toucher.
let sonRepos = null
function preparerSon() {
  if (!installee()) return
  try {
    const Ctx = window.AudioContext || window.webkitAudioContext
    if (!Ctx) return
    if (!sonRepos || sonRepos.state === 'closed') sonRepos = new Ctx()
    sonRepos.resume?.()
  } catch { /* rien */ }
}
function alerter() {
  if (!installee()) return
  try { navigator.vibrate?.([300, 120, 300]) } catch { /* rien */ }
  try {
    const ctx = sonRepos
    if (!ctx) return
    ctx.resume?.()
    ;[0, 0.3, 0.6].forEach((t) => {
      const o = ctx.createOscillator(), g = ctx.createGain()
      o.type = 'sine'; o.frequency.value = 880; o.connect(g); g.connect(ctx.destination)
      const d = ctx.currentTime + t
      g.gain.setValueAtTime(0.0001, d)
      g.gain.exponentialRampToValueAtTime(0.5, d + 0.02)
      g.gain.exponentialRampToValueAtTime(0.0001, d + 0.22)
      o.start(d); o.stop(d + 0.25)
    })
  } catch { /* rien */ }
}

function ChronoRepos({ avant, prevu, finir, titre, auto = false }) {
  const [duree, setDuree] = useState(() => (prevu ? Math.min(MAX_REPOS, Math.max(PAS_REPOS, Math.round(prevu / PAS_REPOS) * PAS_REPOS)) : lireRepos()))
  const [fin, setFin] = useState(() => (auto ? Date.now() + (prevu ? Math.min(MAX_REPOS, Math.max(PAS_REPOS, Math.round(prevu / PAS_REPOS) * PAS_REPOS)) : lireRepos()) * 1000 : null)) // heure de fin quand le repos est lancé
  const [, battre] = useState(0)
  const cadran = useRef(null)
  const glisse = useRef(false)
  useEffect(() => {
    if (!fin) return undefined
    const id = setInterval(() => {
      battre((n) => n + 1)
      if (Date.now() >= fin) { clearInterval(id); alerter(); finir(true) }
    }, 250)
    return () => clearInterval(id)
  }, [fin]) // eslint-disable-line react-hooks/exhaustive-deps
  const reste = fin ? (fin - Date.now()) / 1000 : duree
  const total = fin ? duree : MAX_REPOS
  const frac = Math.max(0, Math.min(1, reste / total))
  const regler = (ev) => {
    const b = cadran.current?.getBoundingClientRect()
    if (!b) return
    const x = ev.clientX - (b.left + b.width / 2), y = ev.clientY - (b.top + b.height / 2)
    let a = Math.atan2(x, -y) / (2 * Math.PI)
    if (a < 0) a += 1
    const v = Math.min(MAX_REPOS, Math.max(PAS_REPOS, Math.round((a * MAX_REPOS) / PAS_REPOS) * PAS_REPOS))
    setDuree(v)
  }
  const lancer = () => { preparerSon(); garderRepos(duree); setFin(Date.now() + duree * 1000) }
  const ajuster = (d) => setFin((f) => Math.max(Date.now() + 1000, f + d * 1000))
  const R = 92, C = 110
  const ang = frac * 2 * Math.PI - Math.PI / 2
  const px = C + R * Math.cos(ang), py = C + R * Math.sin(ang)
  const arc = frac >= 0.9999
    ? `M${C} ${C - R} A${R} ${R} 0 1 1 ${C - 0.01} ${C - R}`
    : `M${C} ${C - R} A${R} ${R} 0 ${frac > 0.5 ? 1 : 0} 1 ${px.toFixed(1)} ${py.toFixed(1)}`
  return (
    <section className="ec-st-carte ec-st-repos" aria-label={titre ?? `Repos avant la série ${avant}`}>
      <p className="ec-st-repos__titre">{titre ?? `Repos avant la série ${avant}`}</p>
      <div ref={cadran} className={`ec-st-repos__cadran${fin ? '' : ' est-reglable'}`}
        onPointerDown={(ev) => { if (fin) return; glisse.current = true; ev.currentTarget.setPointerCapture?.(ev.pointerId); regler(ev) }}
        onPointerMove={(ev) => { if (glisse.current) regler(ev) }}
        onPointerUp={() => { glisse.current = false }} onPointerCancel={() => { glisse.current = false }}>
        <svg viewBox="0 0 220 220" aria-hidden="true">
          {Array.from({ length: 60 }, (_, i) => {
            const a = (i / 60) * 2 * Math.PI - Math.PI / 2, r2 = i % 5 ? 101 : 97
            return <line key={i} x1={C + 105 * Math.cos(a)} y1={C + 105 * Math.sin(a)} x2={C + r2 * Math.cos(a)} y2={C + r2 * Math.sin(a)} stroke="#cfc9be" strokeWidth={i % 5 ? 1 : 2} />
          })}
          <circle cx={C} cy={C} r={R} fill="none" stroke="#efebe4" strokeWidth="14" />
          {frac > 0 && <path d={arc} fill="none" stroke={fin ? 'var(--ec-vermillon, #ff4a1c)' : 'var(--ec-jaune, #f2c230)'} strokeWidth="14" strokeLinecap="round" />}
          {!fin && <circle cx={px} cy={py} r="13" fill="#fff" stroke="#161514" strokeWidth="3" />}
        </svg>
        <div className="ec-st-repos__temps" aria-live={fin ? 'off' : 'polite'}>
          <b>{mmss(reste)}</b>
          <small>{fin ? `sur ${mmss(duree)}` : 'glissez pour régler'}</small>
        </div>
        {!fin && (
          <input className="sr-only" type="range" min={PAS_REPOS} max={MAX_REPOS} step={PAS_REPOS} value={duree} aria-label="Durée du repos en secondes" onChange={(e) => setDuree(Number(e.target.value))} />
        )}
      </div>
      {fin ? (
        <div className="ec-st-repos__boutons">
          <button type="button" className="ec-st-pas" onClick={() => ajuster(-15)}>− 15 s</button>
          <button type="button" className="ec-st-pas" onClick={() => ajuster(15)}>+ 15 s</button>
          <button type="button" className="ec-st-pas" onClick={() => finir(false)}>Passer</button>
        </div>
      ) : (
        <div className="ec-st-repos__boutons">
          <button type="button" className="ec-st-pas" onClick={() => finir(false)}>Passer</button>
          <button type="button" className="ec-st-pas est-jaune" onClick={lancer}>Lancer ▶</button>
        </div>
      )}
    </section>
  )
}

// Minuteur d'un AMRAP (Marie, 25 novembre 2026) : « Démarrer » lance le compte à rebours de la durée du bloc ;
// à la fin, un message, une vibration et un bip (application installée), puis on note ses tours complets.
function MinuteurBloc({ secondes, surFin }) {
  const [fin, setFin] = useState(null)
  const [fini, setFini] = useState(false)
  const [pause, setPause] = useState(null) // secondes restantes pendant une pause (Marie, 27 novembre 2026)
  const terminer = () => { setFin(null); setPause(null); setFini(true); surFin?.() }
  const [, battre] = useState(0)
  useEffect(() => {
    if (!fin) return undefined
    const id = setInterval(() => {
      battre((n) => n + 1)
      if (Date.now() >= fin) { clearInterval(id); alerter(); terminer() }
    }, 250)
    return () => clearInterval(id)
  }, [fin])
  const reste = pause ?? (fin ? (fin - Date.now()) / 1000 : secondes)
  const frac = Math.max(0, Math.min(1, reste / secondes))
  const R = 92, C = 110
  const ang = frac * 2 * Math.PI - Math.PI / 2
  const px = C + R * Math.cos(ang), py = C + R * Math.sin(ang)
  const arc = frac >= 0.9999
    ? `M${C} ${C - R} A${R} ${R} 0 1 1 ${C - 0.01} ${C - R}`
    : `M${C} ${C - R} A${R} ${R} 0 ${frac > 0.5 ? 1 : 0} 1 ${px.toFixed(1)} ${py.toFixed(1)}`
  return (
    <div className="ec-st-repos ec-st-minuteur">
      <div className="ec-st-repos__cadran">
        <svg viewBox="0 0 220 220" aria-hidden="true">
          {Array.from({ length: 60 }, (_, i) => {
            const a = (i / 60) * 2 * Math.PI - Math.PI / 2, r2 = i % 5 ? 101 : 97
            return <line key={i} x1={C + 105 * Math.cos(a)} y1={C + 105 * Math.sin(a)} x2={C + r2 * Math.cos(a)} y2={C + r2 * Math.sin(a)} stroke="#cfc9be" strokeWidth={i % 5 ? 1 : 2} />
          })}
          <circle cx={C} cy={C} r={R} fill="none" stroke="#efebe4" strokeWidth="14" />
          {frac > 0 && !fini && <path d={arc} fill="none" stroke={fin ? 'var(--ec-vermillon, #ff4a1c)' : 'var(--ec-jaune, #f2c230)'} strokeWidth="14" strokeLinecap="round" />}
        </svg>
        <div className="ec-st-repos__temps" aria-live="off">
          <b>{fini ? '0:00' : mmss(reste)}</b>
          <small>{fini ? 'terminé' : pause !== null ? 'en pause' : fin ? `sur ${mmss(secondes)}` : 'durée du bloc'}</small>
        </div>
      </div>
      {fini
        ? <p className="ec-st-minuteur__fini" role="status"><b>Temps écoulé !</b> Notez vos tours complets.</p>
        : (
          <div className="ec-st-repos__boutons">
            {fin || pause !== null
              ? (
                <>
                  {pause !== null
                    ? <button type="button" className="ec-st-pas ec-st-demarrer" onClick={() => { setFin(Date.now() + pause * 1000); setPause(null) }}>Reprendre ▶</button>
                    : <button type="button" className="ec-st-pas" onClick={() => { setPause(Math.max(0, (fin - Date.now()) / 1000)); setFin(null) }}>Pause</button>}
                  <button type="button" className="ec-st-pas" onClick={terminer}>Arrêter</button>
                </>
              )
              : <button type="button" className="ec-st-pas ec-st-demarrer" onClick={() => { preparerSon(); setFin(Date.now() + secondes * 1000) }}>Démarrer ▶</button>}
          </div>
        )}
    </div>
  )
}

// Chrono d'un bloc Fractionné (Marie, 27 novembre 2026), en cercle comme le repos entre les séries :
// « Démarrer », puis effort et repos s'enchaînent tout seuls (exercice par exercice, tour par tour, repos entre les tours).
// Un bip à chaque changement (application installée), Pause et Reprendre seulement ; à la fin, le bloc est fait.
function bip() {
  if (!installee()) return
  try { navigator.vibrate?.(150) } catch { /* rien */ }
  try {
    const ctx = sonRepos
    if (!ctx) return
    const o = ctx.createOscillator(), g = ctx.createGain(), d = ctx.currentTime
    o.type = 'sine'; o.frequency.value = 660; o.connect(g); g.connect(ctx.destination)
    g.gain.setValueAtTime(0.0001, d); g.gain.exponentialRampToValueAtTime(0.4, d + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, d + 0.2)
    o.start(d); o.stop(d + 0.22)
  } catch { /* rien */ }
}

function MinuteurFractionne({ bloc, surEtape, fini }) {
  const etapes = etapesChrono(bloc)
  const emom = bloc.format === 'emom'
  const toutes = emom && toursEmom(bloc) !== null // EMOM « Toutes les » : chaque tour = tous les exercices
  const els = bloc.elements ?? []
  const tours = etapes.length ? etapes[etapes.length - 1].tour : 0
  const [indice, setIndice] = useState(-1) // -1 : pas encore lancé
  const [fin, setFin] = useState(null) // heure de fin de l'étape en cours
  const [pause, setPause] = useState(null) // secondes restantes pendant une pause
  const [, battre] = useState(0)
  const etape = etapes[indice]
  const aller = (i) => {
    if (i >= etapes.length) { alerter(); setFin(null); setIndice(etapes.length); surEtape(null); fini(); return }
    bip(); setIndice(i); setPause(null); setFin(Date.now() + etapes[i].secondes * 1000)
    // pendant le repos, aucun exercice en couleur : seulement pendant l'effort (Marie, 16 décembre 2026)
    // EMOM « Toutes les » : aucun exercice surligné, l'encart noir dit de les enchaîner (Marie, 23 décembre 2026)
    surEtape(etapes[i].type === 'effort' ? etapes[i].exo : null)
  }
  useEffect(() => {
    if (!fin) return undefined
    const id = setInterval(() => {
      battre((n) => n + 1)
      if (Date.now() >= fin) { clearInterval(id); aller(indice + 1) }
    }, 250)
    return () => clearInterval(id)
  }, [fin, indice]) // eslint-disable-line react-hooks/exhaustive-deps
  if (!etapes.length) return null
  const total = etape ? etape.secondes : etapes[0].secondes
  const reste = pause ?? (fin ? (fin - Date.now()) / 1000 : total)
  const frac = Math.max(0, Math.min(1, reste / total))
  const effort = etape?.type === 'effort'
  const R = 92, C = 110
  const ang = frac * 2 * Math.PI - Math.PI / 2
  const px = C + R * Math.cos(ang), py = C + R * Math.sin(ang)
  const arc = frac >= 0.9999
    ? `M${C} ${C - R} A${R} ${R} 0 1 1 ${C - 0.01} ${C - R}`
    : `M${C} ${C - R} A${R} ${R} 0 ${frac > 0.5 ? 1 : 0} 1 ${px.toFixed(1)} ${py.toFixed(1)}`
  const nom = (i) => els[i]?.nom ?? ''
  const libelle = toutes ? 'Avant le top' : emom ? (etape ? 'Minute en cours' : 'Par minute') : !etape ? 'Effort' : effort ? 'Effort' : etape.type === 'tour' ? 'Repos entre les tours' : 'Repos'
  const titre = toutes ? (etape ? `Tour ${etape.tour} : tous les exercices` : 'Prêt ?') : !etape ? `Prêt ? ${nom(0)} pour commencer` : effort ? nom(etape.exo) : `Ensuite : ${nom(etape.exo)}`
  return (
    <div className={`ec-st-repos ec-st-minuteur ec-st-fract${effort ? ' est-effort' : etape ? ' est-repos' : ''}`}>
      <p className="ec-st-fract__tour">{emom && !toutes
        ? (etape ? `Minute ${etape.tour} sur ${tours}` : `${tours} minute${tours > 1 ? 's' : ''} · ${els.length} exercice${els.length > 1 ? 's' : ''}`)
        : (etape ? `Tour ${etape.tour} sur ${tours}` : `${tours} tour${tours > 1 ? 's' : ''} · ${els.length} exercice${els.length > 1 ? 's' : ''}`)}</p>
      {/* pas de phrase sous « Tour 1 sur 3 » (Marie, 27 novembre 2026) : l'exercice en cours est surligné dans la liste */}
      <p className="sr-only" aria-live="polite">{titre}</p>
      <div className="ec-st-repos__cadran">
        <svg viewBox="0 0 220 220" aria-hidden="true">
          {Array.from({ length: 60 }, (_, i) => {
            const a = (i / 60) * 2 * Math.PI - Math.PI / 2, r2 = i % 5 ? 101 : 97
            return <line key={i} x1={C + 105 * Math.cos(a)} y1={C + 105 * Math.sin(a)} x2={C + r2 * Math.cos(a)} y2={C + r2 * Math.sin(a)} stroke="#cfc9be" strokeWidth={i % 5 ? 1 : 2} />
          })}
          <circle cx={C} cy={C} r={R} fill="none" stroke="#efebe4" strokeWidth="14" />
          {frac > 0 && <path d={arc} fill="none" stroke={effort ? 'var(--ec-vermillon, #ff4a1c)' : 'var(--ec-jaune, #f2c230)'} strokeWidth="14" strokeLinecap="round" />}
        </svg>
        <div className="ec-st-repos__temps" aria-live="off">
          <b>{mmss(reste)}</b>
          <small>{pause !== null ? 'en pause' : libelle}</small>
        </div>
      </div>
      <div className="ec-st-repos__boutons">
        {indice < 0
          ? <button type="button" className="ec-st-pas ec-st-demarrer" onClick={() => { preparerSon(); aller(0) }}>Démarrer ▶</button>
          : (
            <>
              {pause !== null
                ? <button type="button" className="ec-st-pas ec-st-demarrer" onClick={() => { setFin(Date.now() + pause * 1000); setPause(null) }}>Reprendre ▶</button>
                : <button type="button" className="ec-st-pas" onClick={() => { setPause(Math.max(0, (fin - Date.now()) / 1000)); setFin(null) }}>Pause</button>}
              {/* une fois lancé : seulement Pause / Reprendre, ni « Passer » ni « Arrêter » (Marie, 27 novembre 2026) */}
            </>
          )}
      </div>
    </div>
  )
}

// ---------- Tours chronométrés (Marie, 1er décembre 2026 : le WOD de Julie) ----------
// « Démarrer », puis tout s'enchaîne : exercice chronométré (le chrono monte, « Fini » note le temps), exercice en durée
// (compte à rebours, puis le coaché note ses mètres ou ses répétitions), repos entre les tours (compte à rebours).
// Chaque résultat est enregistré tout de suite : en quittant puis en revenant, on reprend au premier exercice non noté.
function ToursChrono({ bloc, resultat, actions, voirConsignes, ouvrir, lecture, blocFait }) {
  const els = bloc.elements ?? []
  const r = resultat ?? {}
  const etapes = etapesTours(bloc)
  const n = nbTours(bloc)
  const [indice, setIndice] = useState(() => etapeAReprendre(bloc, r))
  const [debut, setDebut] = useState(null) // heure de départ de l'exercice en cours (corrigée des pauses)
  const [pause, setPause] = useState(null) // millisecondes déjà faites pendant une pause
  const [saisie, setSaisie] = useState(false) // compte à rebours fini : le coaché note son résultat
  const [valeur, setValeur] = useState('')
  const [nombre, setNombre] = useState('') // « Sans chrono » d'un exercice chronométré : mètres ou répétitions
  const [, battre] = useState(0)
  const etape = indice >= 0 ? etapes[indice] : null
  const el = etape?.type === 'exo' ? els[etape.exo] : null
  useEffect(() => {
    if (!debut) return undefined
    const id = setInterval(() => {
      battre((x) => x + 1)
      if (etape?.mode === 'compte' && Date.now() - debut >= etape.secondes * 1000) { clearInterval(id); alerter(); setDebut(null); setSaisie(true) }
    }, 250)
    return () => clearInterval(id)
  }, [debut, indice]) // eslint-disable-line react-hooks/exhaustive-deps
  // lancer = false : l'exercice suivant attend « Démarrer », le temps d'aller à la machine (Marie, 4 décembre 2026)
  const aller = (i, lancer = true) => {
    setSaisie(false); setValeur(''); setPause(null)
    if (i >= etapes.length || i < 0) { setIndice(-1); setDebut(null); blocFait(); return }
    setIndice(i)
    if (etapes[i].type === 'repos' || !lancer) { setDebut(null); return }
    bip(); setDebut(Date.now())
  }
  // le dernier résultat part avec « bloc fait » : deux écritures de suite liraient un état pas encore à jour
  const noter = (v, n = '') => {
    const val = { [cleTour(etape.tour, el.id)]: String(v), ...(n ? { [cleNombre(etape.tour, el.id)]: n } : {}) }
    if (indice + 1 >= etapes.length) { setSaisie(false); setValeur(''); setPause(null); setIndice(-1); setDebut(null); blocFait(val); return }
    actions.blocValeurs(bloc.id, val); aller(indice + 1, false)
  }
  const ecoule = pause ?? (debut ? Date.now() - debut : 0)
  const affiche = etape?.mode === 'compte' ? Math.max(0, etape.secondes - ecoule / 1000) : ecoule / 1000
  const [tete, ...entre] = resumeFormat(bloc).split(' - ')
  const compte = etape?.mode === 'compte'
  // le cercle : la part de temps qui reste (compte à rebours) ou la minute qui tourne (chrono qui monte)
  const frac = compte ? Math.max(0, Math.min(1, affiche / etape.secondes)) : debut || pause !== null ? (affiche % 60) / 60 || 0.0001 : 0

  return (
    <section className="ec-st-circuit ec-tours" aria-label={resumeFormat(bloc)}>
      {/* même présentation que l'AMRAP, l'EMOM et le Fractionné (Marie, 23 décembre 2026) */}
      <p className="ec-st-format"><b>{tete}</b>{entre.length > 0 && <span>{entre.join(' - ')}</span>}</p>
      <ListeExos els={els} codes={els.map((_, k) => `${bloc.lettre}${k + 1}`)} voirConsignes={voirConsignes} actif={el && !etape.exos ? etape.exo : null} />
      {!lecture && etape && (etape.type === 'repos'
        ? <ChronoRepos key={indice} titre={`Repos avant le tour ${etape.tour}`} prevu={etape.secondes} auto finir={() => aller(indice + 1, false)} />
        : (
          <div className={`ec-st-repos ec-st-minuteur ec-st-fract ec-tours__direct${debut ? ' est-effort est-lance' : ''}`}>
            <p className="ec-st-fract__tour">Tour {etape.tour} sur {n}</p>
            {/* exercices enchaînés : un seul chrono pour le tour, aucun exercice en rouge (Marie, 26 décembre 2026) */}
            {etape.exos && <p className="ec-tours__aide">Enchaînez {etape.exos.length > 2 ? `${bloc.lettre}${etape.exos[0] + 1} à ${bloc.lettre}${etape.exos[etape.exos.length - 1] + 1}` : etape.exos.map((i) => `${bloc.lettre}${i + 1}`).join(' et ')}, puis « Fini »</p>}
            <p className="sr-only" aria-live="polite">{etape.exos ? `Tour ${etape.tour} : enchaînez les exercices` : el.nom}</p>
            {saisie ? (
              <form className="ec-tours__saisie" onSubmit={(ev) => {
                ev.preventDefault()
                if (saisie === 'temps') { if (lireTemps(valeur) !== null) noter(lireTemps(valeur), nombre.trim()) } else if (valeur.trim()) noter(valeur.trim())
              }}>
                {/* chronométré noté sans chrono : son temps, puis ses mètres ou ses répétitions (Marie, 4 décembre 2026) */}
                {saisie === 'temps' ? (
                  <>
                    <label htmlFor={`tours-${bloc.id}`}>Combien de temps ?</label>
                    <input id={`tours-${bloc.id}`} className="ec-st-champ" type="text" autoComplete="off" autoFocus placeholder="min:s" value={valeur} onChange={(ev) => setValeur(ev.target.value)} />
                    {!etape.exos && (
                      <>
                        <label htmlFor={`tours-${bloc.id}-n`}>{questionTours(el)}</label>
                        <input id={`tours-${bloc.id}-n`} className="ec-st-champ" type="text" inputMode="decimal" autoComplete="off" value={nombre} onChange={(ev) => setNombre(ev.target.value)} />
                      </>
                    )}
                  </>
                ) : (
                  <>
                    <label htmlFor={`tours-${bloc.id}`}>{questionTours(el)}</label>
                    <input id={`tours-${bloc.id}`} className="ec-st-champ" type="text" inputMode={el.mesure === 'duree' ? 'text' : 'decimal'} autoComplete="off" autoFocus
                      placeholder={el.mesure === 'duree' ? 'min:s' : ''} value={valeur} onChange={(ev) => setValeur(ev.target.value)} />
                  </>
                )}
                <button type="submit" className="ec-st__gros" disabled={saisie === 'temps' ? lireTemps(valeur) === null : !valeur.trim()}>Valider <Coche taille={18} /></button>
              </form>
            ) : (
              <>
                <div className="ec-st-repos__cadran">
                  <DessinCadran frac={frac} fin />
                  <div className="ec-st-repos__temps" aria-live="off">
                    <b>{hms(affiche)}</b>
                    <small>{pause !== null ? 'en pause' : compte ? (debut ? 'avant la fin' : `pendant ${mmss(etape.secondes)}`) : 'chronométré'}</small>
                  </div>
                </div>
                <div className="ec-st-repos__boutons">
                  {!debut && pause === null
                    ? (
                      <>
                        <button type="button" className="ec-st-pas ec-st-demarrer" onClick={() => { preparerSon(); aller(indice) }}>Démarrer ▶</button>
                        {/* fait en différé : on note son résultat sans le chrono (Marie, 4 décembre 2026) */}
                        <button type="button" className="ec-st-pas" onClick={() => { setValeur(''); setNombre(etape.exos ? '' : String(el.reps ?? '').replace(/[^\d,.]/g, '')); setSaisie(etape.mode === 'chrono' ? 'temps' : 'main') }}>Sans chrono</button>
                      </>
                    )
                    : (
                      <>
                        {pause !== null
                          ? <button type="button" className="ec-st-pas ec-st-demarrer" onClick={() => { setDebut(Date.now() - pause); setPause(null) }}>Reprendre ▶</button>
                          : <button type="button" className="ec-st-pas" onClick={() => { setPause(Date.now() - debut); setDebut(null) }}>Pause</button>}
                        {etape.mode === 'chrono' && <button type="button" className="ec-st-pas ec-st-demarrer" onClick={() => noter(Math.round(ecoule / 1000))}>Fini <Coche taille={16} /></button>}
                      </>
                    )}
                </div>
              </>
            )}
          </div>
        ))}
      {(lecture || Object.keys(r).some((k) => /^t\d+_/.test(k))) && <TableauTours bloc={bloc} resultat={r} />}
      {lecture && (r.rpe || r.note) && <p className="ec-st-relu">{r.rpe && <span>RPE {texteRpe(r.rpe)}</span>}{r.note && <span>{r.note}</span>}</p>}
      {!lecture && r.fait && (
        <div className="ec-st-pastilles">
          <button type="button" className={vide(r.rpe) && vide(r.note) ? '' : 'est-rempli'} onClick={() => ouvrir({ type: 'bloc', correction: true })}>{vide(r.rpe) ? 'RPE' : `RPE ${texteRpe(r.rpe)}`}</button>
        </div>
      )}
    </section>
  )
}

// Continu, Intervalles : sans allure notée, on garde celle calculée avec le temps et la distance (23 novembre 2026)
function allureCalculee(bloc, r) {
  if ((bloc.format !== 'continu' && bloc.format !== 'intervalles') || !vide(r?.allure)) return {}
  const a = allureVitesse(r?.distance, r?.temps).allure
  return a === '–' ? {} : { allure: a.replace(' /km', '') }
}

// ---------- EMOM, AMRAP, TABATA, HIIT, Continu, Intervalles ----------

const PHRASES = { emom: 'Au début de chaque minute :', amrap: 'Un maximum de tours :', tabata: 'Enchaînez :', hiit: 'Enchaînez :' }

function Chrono({ bloc, resultat, lignes, actions, voirConsignes, ouvrir, lecture, alerte, effacerAlerte, blocFait }) {
  const els = bloc.elements ?? []
  const r = resultat ?? {}
  const [fractFini, setFractFini] = useState(false) // fin du chrono (Fractionné, EMOM, TABATA)
  const avecCharges = els.some((el) => avecChargeSeule(bloc, el))
  const [actif, setActif] = useState(null) // Fractionné : exercice en cours dans le chrono
  const minutes = (secondesSaisie(bloc.duree, 'min') ?? NaN) / 60
  const [amrapFini, setAmrapFini] = useState(false)
  const fract = bloc.format === 'fractionne'
  // EMOM, TABATA, HIIT, Fractionné : le même chrono, qui enchaîne tout seul (Marie, 28 novembre 2026)
  const enChrono = ['fractionne', 'emom', 'tabata', 'hiit'].includes(bloc.format) && etapesChrono(bloc).length > 0
  // Fractionné : en gris sous le titre, le repos entre les tours, comme « Un maximum de tours : » de l'AMRAP (Marie, 27 novembre 2026)
  const titre = fract ? resumeFormat({ ...bloc, reposTour: '' }) : resumeFormat(bloc)
  const phrase = fract ? (texteRepos(bloc.reposTour) && `${texteRepos(bloc.reposTour)} de repos entre chaque tour`)
    // EMOM « Toutes les » : l'ordre des exercices écrit en clair (Marie, 23 décembre 2026)
    : bloc.format === 'emom' && toursEmom(bloc) !== null ? `À chaque top : ${els.map((_, k) => `${bloc.lettre}${k + 1}`).join(' puis ')}, puis repos jusqu’au top suivant` : PHRASES[bloc.format]
  // AMRAP avec un minuteur : « Tours complets » se note à la fin du chrono, pas pendant (Marie, 27 novembre 2026)
  const avecMinuteur = !lecture && bloc.format === 'amrap' && minutes > 0 && !r.fait
  const voirResultat = enChrono && !lecture && !r.fait ? fractFini || !vide(r.resultat) : !avecMinuteur || amrapFini || alerte || !vide(r.resultat)
  // la charge de chaque exercice : à la fin du chrono (AMRAP, Fractionné), tout de suite sans chrono (EMOM, TABATA)
  const voirCharges = lecture || r.fait || (bloc.format === 'amrap' || enChrono ? voirResultat : true)
  const commeSeries = bloc.format !== 'continu' && bloc.format !== 'intervalles'
  const codes = els.map((_, k) => `${bloc.lettre}${k + 1}`)
  // fin du chrono : les cases encore vides à remplir en jaune, pour voir où écrire (Marie, 23 décembre 2026)
  const aNoter = (v) => (!lecture && !r.fait && voirResultat && vide(v) ? ' est-a-noter' : '')
  return (
    <section className={commeSeries ? 'ec-st-circuit' : 'ec-st-carte ec-st-carte--activite'} aria-label={resumeFormat(bloc)}>
      {commeSeries ? (
        <>
          {/* circuits (AMRAP, EMOM, TABATA, Fractionné) comme le Renforcement (Marie, 15 décembre 2026) : le format dans l'encart
              noir, la carte des exercices avec leurs codes et vignettes, puis les charges dans une carte à part */}
          {/* le titre sur une ligne, dans l'encart noir (Marie, 15 décembre 2026) */}
          <p className="ec-st-format"><b>{titre}</b>{phrase && <span>{phrase.replace(/\s*:\s*$/, '')}</span>}</p>
          <ListeExos els={els} codes={codes} voirConsignes={voirConsignes} actif={actif}
            kg={voirCharges && avecCharges ? (el) => avecChargeSeule(bloc, el) && (
              <label className="ec-st-kg">
                <input className={`ec-st-champ${aNoter(lignes(el)[0]?.charge)}`} type="text" inputMode="decimal" autoComplete="off" aria-label={`${el.nom} : charge en kg${chargeParMainEl(el) ? ' par main' : ''}`}
                  value={lignes(el)[0]?.charge ?? ''} placeholder={lecture ? '' : fr(el.charge ?? '')} readOnly={lecture}
                  onFocus={(ev) => ev.target.select()} onChange={(ev) => actions.chargeSeule(el.id, ev.target.value)} />
                <span aria-hidden="true">{chargeParMainEl(el) ? 'kg/main' : 'kg'}</span>
              </label>
            ) : null} />
        </>
      ) : (<>
      <div className="ec-st-noir">
          <span>{titre}</span>
          {phrase && <p>{phrase}</p>}
        </div>
        <ul className="ec-st-exos">
          {els.map((el, k) => (
            <li key={el.id} className={`${actif === k ? 'est-actif' : ''}${voirCharges && avecChargeSeule(bloc, el) ? ' avec-charge' : ''}`}>
              <button type="button" onClick={() => voirConsignes(el)} aria-label={`${el.nom} : voir les photos et consignes`}>
                {/* toujours une vignette, avec son code dans le coin, comme en séries (Marie, 4 décembre 2026) */}
                <span className="ec-st-mini">
                  {(el.photos ?? []).filter(Boolean)[0]
                    ? <PhotoStockee chemin={el.photos.filter(Boolean)[0]} alt="" />
                    : <span className="ec-st-photo__vide">Photos à venir</span>}
                  <span className="ec-st-code">{bloc.lettre}{k + 1}</span>
                </span>
                {/* le matériel sous le nom, comme en Renforcement (Marie, 27 novembre 2026) */}
                {voirCharges && avecChargeSeule(bloc, el)
                  // avec la case de charge à droite : ce qui est prévu passe sous le nom, avec le matériel
                  ? <span className="ec-st-exos__nom"><b>{el.nom}</b><small>{[materielDe(el), lignesExercice(el, false).prescription].filter(Boolean).join(' · ')}</small></span>
                  : <><span className="ec-st-exos__nom"><b>{el.nom}</b>{materielDe(el) && <small>{materielDe(el)}</small>}</span><em>{lignesExercice(el, false).prescription}</em></>}
              </button>
              {voirCharges && avecChargeSeule(bloc, el) && (
                <label className="ec-st-kg">
                  <input className="ec-st-champ" type="text" inputMode="decimal" autoComplete="off" aria-label={`${el.nom} : charge en kg`}
                    value={lignes(el)[0]?.charge ?? ''} placeholder={lecture ? '' : fr(el.charge ?? '')} readOnly={lecture}
                    onFocus={(ev) => ev.target.select()} onChange={(ev) => actions.chargeSeule(el.id, ev.target.value)} />
                  <span aria-hidden="true">kg</span>
                </label>
              )}
            </li>
          ))}
        </ul>
      </>)}
      {/* le minuteur en bas, en cercle comme le chrono de repos (Marie, 25 novembre 2026) */}
      {avecMinuteur && <MinuteurBloc secondes={Math.round(minutes * 60)} surFin={() => setAmrapFini(true)} />}
      {/* Fractionné : le chrono enchaîne effort et repos, exercice par exercice, tour par tour (Marie, 27 novembre 2026) */}
      {!lecture && enChrono && !r.fait && !fractFini && <MinuteurFractionne bloc={bloc} surEtape={setActif} fini={() => { setActif(null); if (avecCharges || champsResultat(bloc).length) setFractFini(true); else blocFait() }} />}
      <div className="ec-st-resultat">
        {voirResultat && champsResultat(bloc).map((c) => c.choix ? (
          <div key={c.cle} className="ec-st-top">
            <p className="ec-st-feuille__lab" id={`res-${bloc.id}-${c.cle}-lab`}>{c.label}</p>
            <div id={`res-${bloc.id}-${c.cle}`} tabIndex={-1} className={`ec-st-top__choix${alerte ? ' est-a-remplir' : ''}`} role="radiogroup" aria-labelledby={`res-${bloc.id}-${c.cle}-lab`}>
              {c.choix.map((v) => (
                <button key={v} type="button" role="radio" aria-checked={String(r[c.cle] ?? '') === v} disabled={lecture}
                  onClick={() => { effacerAlerte?.(); actions.blocValeurs(bloc.id, { [c.cle]: v }) }}>{v === 'tous' ? 'Tous finis' : `Tour ${v}`}</button>
              ))}
            </div>
          </div>
        ) : (
          <label key={c.cle}>
            <span>{c.label}</span>
            <input id={`res-${bloc.id}-${c.cle}`} className={`ec-st-champ${alerte && c.cle === 'resultat' ? ' est-a-remplir' : aNoter(r[c.cle])}`} type="text" inputMode={c.mode ?? 'numeric'} autoComplete="off" value={r[c.cle] ?? ''} readOnly={lecture}
              placeholder={c.cle === 'allure' && allureVitesse(r.distance, r.temps).allure !== '–' ? allureVitesse(r.distance, r.temps).allure.replace(' /km', '') : c.aide}
              onFocus={(ev) => ev.target.select()} onChange={(ev) => { effacerAlerte?.(); actions.blocValeurs(bloc.id, { [c.cle]: ev.target.value }) }} />
          </label>
        ))}
      </div>
      {alerte && <p className="ec-st-alerte" role="alert">{champsResultat(bloc)[0]?.choix ? 'Choisissez le tour où vous n’avez pas fini avant le top, ou « Tous finis ».' : 'Notez le nombre de tours complets.'}</p>}
      {fractFini && !r.fait && (avecCharges || champsResultat(bloc).length > 0) && <p className="ec-st-minuteur__fini" role="status"><b>Terminé !</b> {champsResultat(bloc)[0]?.choix ? (avecCharges ? 'Répondez à la question et notez vos charges.' : 'Répondez à la question ci-dessous.') : [champsResultat(bloc)[0]?.label.toLowerCase(), avecCharges && 'charges'].filter(Boolean).length ? `Notez vos ${[champsResultat(bloc)[0]?.label.toLowerCase(), avecCharges && 'charges'].filter(Boolean).join(' et vos ')}.` : ''}</p>}
      {lecture && (r.rpe || r.note) && <p className="ec-st-relu">{r.rpe && <span>RPE {texteRpe(r.rpe)}</span>}{r.note && <span>{r.note}</span>}</p>}
      {!lecture && r.fait && (
        <div className="ec-st-pastilles">
          <button type="button" className={vide(r.rpe) && vide(r.note) ? '' : 'est-rempli'} onClick={() => ouvrir({ type: 'bloc', correction: true })}>{vide(r.rpe) ? 'RPE' : `RPE ${texteRpe(r.rpe)}`}</button>
        </div>
      )}
    </section>
  )
}

// ---------- Bulle du bas : effort ressenti et note ----------

// Échelle de l'effort ressenti, donnée par Marie (22 novembre 2026)
const ECHELLE = [
  ['0', 'Aucun effort'], ['1', 'Très très facile'], ['2', 'Très facile'], ['3', 'Facile'], ['4', 'Effort modéré'], ['5', 'Moyen'],
  ['6', 'Un peu dur'], ['7', 'Dur'], ['8', 'Très dur'], ['9', 'Très très dur'], ['10', 'Maximal'],
]
// les répétitions qu'il reste en réserve, pour choisir son RPE plus facilement (Marie, 16 décembre 2026)
const RESERVE = {
  6: 'Plus que 4 répétitions en réserve', 7: 'Plus que 3 répétitions en réserve', 8: 'Plus que 2 répétitions en réserve',
  9: 'Plus qu’1 répétition en réserve', 10: 'Plus aucune répétition en réserve',
}
const reserve = (v) => (v === '' || v == null ? '' : RESERVE[v] ?? '+ que 5 répétitions en réserve')

// une échelle 0 … 10 (une par exercice dans un super set)
// plus de « Facile / Maximal » : chaque chiffre a sa définition (Marie, 16 décembre 2026)
function EchelleRpe({ id, titre, valeur, changer, nom = false }) {
  return (
    <>
      <p className={`ec-st-feuille__lab${nom ? ' ec-st-rpe__nom' : ''}`} id={id}>{titre}</p>
      {/* l'échelle de Marie (22 novembre 2026) : 0 aucun effort … 10 maximal, chaque chiffre avec sa couleur */}
      <div className="ec-st-rpe" role="radiogroup" aria-labelledby={id}>
        {ECHELLE.map(([v, texte]) => (
          <button key={v} type="button" role="radio" className={`rpe-${v}`} aria-checked={String(valeur) === v} aria-label={`${v} : ${texte}, ${reserve(v).toLowerCase()}`}
            onClick={() => changer(String(valeur) === v ? '' : v)}>{v}</button>
        ))}
      </div>
      <p className={`ec-st-rpe__texte${valeur !== '' ? ` rpe-${valeur}` : ''}`} aria-live="polite">
        {valeur !== '' && valeur != null && <><b>{ECHELLE.find(([v]) => v === String(valeur))?.[1] ?? ''}</b><span>{reserve(String(valeur))}</span></>}
      </p>
    </>
  )
}

function FeuilleEffort({ feuille, bloc, lignes, notes, resultat, actions, libSuivant, fermer, blocSuivant }) {
  const ref = useRef(null)
  const els = bloc.elements ?? []
  const el = els.find((e) => e.id === feuille.id)
  // valeurs de départ : ce qui est déjà noté. Un exercice (séries) ou tout le bloc (biset, EMOM…) : un seul effort, une seule note.
  const premierRpe = (liste) => liste.flatMap((e) => lignes(e).map((l) => l.rpe)).find((v) => !vide(v)) ?? ''
  const depart = feuille.type === 'exo' ? { rpe: premierRpe([el]), note: notes[el.id] ?? '' }
    : feuille.type === 'superset' ? { rpe: premierRpe(els), note: notes[bloc.id] ?? '' }
      : feuille.type === 'bloc' ? { rpe: resultat?.rpe ?? '', note: resultat?.note ?? '' }
        : { rpe: '', note: notes[feuille.id] ?? '' }
  const [rpe, setRpe] = useState(String(depart.rpe ?? ''))
  // super set : un effort par exercice, ce n'est pas le même (Marie, 7 décembre 2026)
  const parExo = feuille.type === 'superset' && els.length > 1
  const departExos = Object.fromEntries(els.map((e) => [e.id, String(premierRpe([e]))]))
  const [rpes, setRpes] = useState(departExos)
  const [note, setNote] = useState(String(depart.note ?? ''))
  useEffect(() => {
    const d = ref.current
    if (d && !d.open) d.showModal()
    return () => { if (d?.open) d.close() }
  }, [])

  const blocFini = els.every((e) => lignes(e).every((l) => l.fait))
  const correction = !!feuille.correction
  const bouton = correction ? 'Enregistrer' : feuille.type === 'exo' && !blocFini ? 'Enregistrer' : `${libSuivant} ›`
  const avecRpe = feuille.type !== 'note'

  const enregistrer = () => {
    if (feuille.type === 'exo') {
      if (String(rpe) !== String(depart.rpe ?? '')) actions.rpeExercice(el, rpe)
      if (note !== String(depart.note ?? '')) actions.note(el.id, note)
    } else if (feuille.type === 'superset') {
      els.forEach((e) => { if (rpes[e.id] !== departExos[e.id]) actions.rpeExercice(e, rpes[e.id]) })
      if (note !== String(depart.note ?? '')) actions.note(bloc.id, note)
    } else if (feuille.type === 'bloc') {
      actions.blocValeurs(bloc.id, { rpe, note })
    } else {
      actions.note(feuille.id, note)
    }
  }
  const valider = () => {
    enregistrer()
    fermer()
    // bloc terminé : on passe au bloc suivant
    if (!correction && (feuille.type !== 'exo' || blocFini)) blocSuivant()
  }

  return (
    <dialog ref={ref} className="ec-tuto ec-st-feuille" aria-label={avecRpe ? 'Effort ressenti et note' : 'Note'} onClose={fermer}
      onClick={(e) => { if (e.target === e.currentTarget) fermer() }}>
      <div className="ec-tuto__corps">
        <span className="ec-tuto__poignee" aria-hidden="true" />
        {avecRpe && !parExo && <EchelleRpe id="st-rpe" titre="Effort ressenti (RPE)" valeur={rpe} changer={setRpe} />}
        {parExo && els.map((e) => (
          <EchelleRpe key={e.id} id={`st-rpe-${e.id}`} titre={e.nom} valeur={rpes[e.id]} nom
            changer={(v) => setRpes((r) => ({ ...r, [e.id]: v }))} />
        ))}
        <label className="ec-st-feuille__lab" htmlFor="st-note">Note</label>
        <textarea id="st-note" className="ec-st-note" rows={2} value={note} placeholder="Facultatif" onChange={(e) => setNote(e.target.value)} />
        <div className="ec-st-feuille__boutons">
          <button type="button" className="ec-st-pas" onClick={fermer}>{correction ? 'Annuler' : 'Passer'}</button>
          <button type="button" className="ec-st-pas est-jaune" onClick={valider}>{bouton}</button>
        </div>
      </div>
    </dialog>
  )
}
