import { useEffect, useRef, useState } from 'react'
import { enIntervalles, estEnSeries, resumeFormat } from '../donnees/seances.js'
import { LETTRES, NOM_BLOC_MAX, nomBloc } from '../donnees/programme.js'
import useReglages from './useReglages.js'
import { familleDe, formatsDuType, nomType, typeAChoisir } from '../donnees/reglages.js'
import PhotoStockee from './PhotoStockee.jsx'
import ChoixExercice, { TYPE_GLISSE } from './ChoixExercice.jsx'

// glisser un bloc (ou un exercice dans son bloc) pour changer l'ordre
const TYPE_BLOC = 'application/x-rimaactive-bloc'
const TYPE_EXO = 'application/x-rimaactive-exo-bloc'
import { chargeParMainEl, libelleMateriel } from '../donnees/banque.js'
import { chargeDepuisPct, lirePct } from '../donnees/chargesMax.js'
import { frNombre } from '../donnees/resume.js'
import { IconeCorbeille, IconePoints } from './Icones.jsx'

export const FORMATS = [
  ['series', 'Séries classiques'],
  ['superset', 'Superset (enchaîner)'],
  ['emom', 'EMOM'],
  ['amrap', 'AMRAP'],
  ['tabata', 'TABATA'],
  ['fractionne', 'Fractionné'],
  ['tours', 'Tours chronométrés'],
  ['hiit', 'HIIT'],
  ['continu', 'Continu'],
  ['intervalles', 'Intervalles classiques'],
]
// blocs « Continu » et « Intervalles » (23 novembre 2026) : l'exercice est l'activité (course, vélo, rameur…),
// sans répétitions ni charge ; les réglages sont ceux du bloc
const estActivite = (format) => format === 'continu' || format === 'intervalles'
const ZONES = ['1', '2', '3', '4', '5']

// réglages proposés quand on choisit TABATA, HIIT ou Fractionné (maquette de Marie) : travail, repos, tours
// Fractionné (Marie, 27 novembre 2026) : effort et repos libres, par exemple 30 s / 30 s en 3 tours
// TABATA, HIIT, Fractionné : le bloc se fait en temps de travail, pas de répétitions par exercice (Marie, 16 décembre 2026)
const EN_TEMPS = new Set(['tabata', 'hiit', 'fractionne'])
// EMOM, AMRAP, TABATA, HIIT, Fractionné : RPE et tempo par exercice, comme en séries (Marie, 16 décembre 2026)
const AVEC_RPE_TEMPO = new Set(['emom', 'amrap', 'tabata', 'hiit', 'fractionne'])
const REGLAGES_FORMAT = { tabata: { travail: '20', repos: '10', tours: '8' }, hiit: { travail: '40', repos: '20', tours: '6' }, fractionne: { travail: '30', repos: '30', tours: '3' } }

// Zone cardiaque visée (1 à 5) pour les blocs Continu et Intervalles
function ChoixZone({ id, valeur, changer }) {
  return (
    <div className="champ-groupe espace-param">
      <label htmlFor={id}>Zone</label>
      <select id={id} className="champ" value={valeur ?? ''} onChange={(e) => changer(e.target.value)}>
        <option value="">–</option>
        {ZONES.map((z) => <option key={z} value={z}>Zone {z}</option>)}
      </select>
    </div>
  )
}

function Champ({ id, label, valeur, changer, large, mode, multiligne, indice, aide, classe = '' }) {
  return (
    <div className={`champ-groupe espace-param${large ? ' espace-param--large' : ''}${classe ? ` ${classe}` : ''}`}>
      <label htmlFor={id}>{label}</label>
      {multiligne
        ? <textarea id={id} className="champ" rows={3} value={valeur ?? ''} onChange={(e) => changer(e.target.value)} />
        : <input id={id} className="champ" autoComplete="off" inputMode={mode} value={valeur ?? ''} placeholder={indice}
          aria-describedby={aide ? `${id}-aide` : undefined} onChange={(e) => changer(e.target.value)} />}
      {aide && <span id={`${id}-aide`} className="espace-param__aide">{aide}</span>}
    </div>
  )
}

// Idées de noms pour un bloc (le nom est facultatif : sans nom, le bloc s'appelle « Bloc A »)
const IDEES_NOMS = ['Échauffement', 'Force', 'Cardio', 'Gainage', 'Mobilité', 'Retour au calme']

// Éditeur d'une séance (maquette B de Thomas, 15 novembre 2026) : la banque d'exercices à gauche, la séance à droite,
// un exercice par ligne (séries, reps, charge, repos), le reste dans « ⋯ », des blocs que l'on peut renommer.
// `verrou` : séance faite, tout est en lecture seule.
export default function EditeurSeance({ seance, numero, semaine, verrou, attente, exercices, rm, avant = null, nbSemaines = 1, remplacer, majSeance, majBloc, majElement, retirer, ajouter, ajouterBloc, supprimerBloc, deplacerBloc, deplacerElement }) {
  const ids = (cle) => `se-${seance.id}-${cle}`
  const blocs = seance.blocs ?? []
  const lettres = blocs.map((b) => b.lettre)
  const prochaine = LETTRES[lettres.length]
  const { types } = useReglages()
  const [survol, setSurvol] = useState(null) // lettre du bloc au-dessus duquel on glisse un exercice
  // glisser un bloc pour changer l'ordre (18 novembre 2026) : index du bloc tenu, et place où il tomberait
  const [blocTenu, setBlocTenu] = useState(null)
  const [placeBloc, setPlaceBloc] = useState(null)
  // glisser un exercice dans son bloc pour changer l'ordre (20 novembre 2026) : { bi, ei } tenu, et { bi, ei } où il tomberait
  const [exoTenu, setExoTenu] = useState(null)
  const [aRemplacer, setARemplacer] = useState(null) // exercice à remplacer (étape 3)
  const [infos, setInfos] = useState(false) // téléphone : infos de la séance dépliées
  const [ajoutDans, setAjoutDans] = useState(null) // téléphone : fenêtre « Ajouter un exercice » ouverte sur ce bloc
  const [placeExo, setPlaceExo] = useState(null)
  const finExo = () => { setExoTenu(null); setPlaceExo(null) }
  const glisserExo = (bi, ei) => ({
    onDragOver: (ev) => {
      if (!exoTenu || exoTenu.bi !== bi || ![...ev.dataTransfer.types].includes(TYPE_EXO)) return
      ev.preventDefault(); ev.stopPropagation()
      const r = ev.currentTarget.getBoundingClientRect()
      const place = ev.clientY < r.top + r.height / 2 ? ei : ei + 1
      if (placeExo?.bi !== bi || placeExo?.ei !== place) setPlaceExo({ bi, ei: place })
    },
    onDrop: (ev) => {
      if (!exoTenu || exoTenu.bi !== bi || ![...ev.dataTransfer.types].includes(TYPE_EXO)) return
      ev.preventDefault(); ev.stopPropagation()
      const place = placeExo?.bi === bi ? placeExo.ei : ei
      deplacerElement?.(bi, exoTenu.ei, place > exoTenu.ei ? place - 1 : place)
      finExo()
    },
  })
  // un exercice créé dans la banque va dans le dernier bloc (ou crée le bloc A)
  const dernier = lettres[lettres.length - 1] ?? 'A'
  const nbExos = blocs.reduce((t, b) => t + (b.elements ?? []).length, 0)
  const nbSeries = blocs.reduce((t, b) => t + (b.elements ?? []).reduce((u, e) => u + (estEnSeries(b.format) ? (parseInt(e.series, 10) || 0) : 0), 0), 0)

  const pourDeposer = (lettre) => ({
    onDragOver: (ev) => { if ([...ev.dataTransfer.types].includes(TYPE_GLISSE)) { ev.preventDefault(); setSurvol(lettre) } },
    onDragLeave: (ev) => { if (!ev.currentTarget.contains(ev.relatedTarget)) setSurvol(null) },
    onDrop: (ev) => {
      ev.preventDefault(); setSurvol(null)
      const exo = (exercices ?? []).find((x) => x.id === ev.dataTransfer.getData(TYPE_GLISSE))
      if (exo) ajouter(lettre, exo)
    },
  })
  const glisserBloc = (bi) => ({
    onDragOver: (ev) => {
      if (blocTenu === null || ![...ev.dataTransfer.types].includes(TYPE_BLOC)) return
      ev.preventDefault()
      const r = ev.currentTarget.getBoundingClientRect()
      setPlaceBloc(ev.clientY < r.top + r.height / 2 ? bi : bi + 1)
    },
    onDrop: (ev) => {
      if (blocTenu === null || ![...ev.dataTransfer.types].includes(TYPE_BLOC)) return
      ev.preventDefault()
      const vers = placeBloc === null ? bi : (placeBloc > blocTenu ? placeBloc - 1 : placeBloc)
      deplacerBloc?.(blocTenu, vers)
      setBlocTenu(null); setPlaceBloc(null)
    },
  })

  const echauf = seance.type === 'echauffement'
  return (
    <div className="espace-seance es2">
      <div className="es2__seance">
        {verrou && (attente
          ? <p className="espace-verrou" role="status">Vérification des séances déjà faites…</p>
          : <p className="espace-verrou espace-verrou--fort">Séance faite : non modifiable</p>)}
        {/* téléphone : les infos de la séance tiennent sur une ligne, un toucher les déplie (Marie, 18 décembre 2026) */}
        <button type="button" className="es2-infos" aria-expanded={infos} aria-controls={ids('infos')} onClick={() => setInfos((o) => !o)}>
          <span>{[nomType(seance.type, types), !echauf && seance.lieu, seance.type === 'course' ? seance.distance : null, !echauf && String(seance.rpe ?? '').trim() ? `RPE visé ${seance.rpe}` : null].filter(Boolean).map((t, i) => <span key={i}>{i > 0 && ' · '}{i === 0 ? <b>{t}</b> : t}</span>)}</span>
          <svg viewBox="0 0 256 256" width="18" height="18" fill="currentColor" aria-hidden="true"><path d={infos ? 'M212.24,100.24l-80,80a6,6,0,0,1-8.48,0l-80-80a6,6,0,0,1,8.48-8.48L128,167.51l75.76-75.75a6,6,0,0,1,8.48,8.48Z' : 'M225.9,74.78,181.21,30.09a14,14,0,0,0-19.8,0L38.1,153.41a13.94,13.94,0,0,0-4.1,9.9V208a14,14,0,0,0,14,14H92.69a13.94,13.94,0,0,0,9.9-4.1L225.9,94.58a14,14,0,0,0,0-19.8ZM94.1,209.41a2,2,0,0,1-1.41.59H48a2,2,0,0,1-2-2V163.31a2,2,0,0,1,.59-1.41L136,72.48,183.51,120ZM217.41,86.1,192,111.51,144.49,64,169.9,38.58a2,2,0,0,1,2.83,0l44.68,44.69a2,2,0,0,1,0,2.83Z'} /></svg>
          <span className="sr-only">{infos ? 'Replier les infos de la séance' : 'Modifier les infos de la séance'}</span>
        </button>
        <fieldset className="espace-seance__champs" disabled={verrou}>
          <legend className="sr-only">Séance {numero} de la semaine S{semaine}</legend>
          <div id={ids('infos')} className={`espace-carte espace-params espace-params--seance${infos ? '' : ' est-replie'}`}>
            <Champ id={ids('titre')} label="Titre" large valeur={seance.titre} changer={(v) => majSeance('titre', v)} />
            {seance.type !== 'echauffement' && <div className="champ-groupe espace-param">
              {/* le type, parmi ceux du travail choisi avec « + Séance » (Marie, 11 décembre 2026) */}
              <label htmlFor={ids('type')}>Type{familleDe(seance.type) ? ` · ${familleDe(seance.type).nom}` : ''}</label>
              <select id={ids('type')} className={`champ${typeAChoisir(seance.type) ? ' est-a-choisir' : ''}`} value={seance.type} onChange={(e) => majSeance('type', e.target.value)}>
                {typeAChoisir(seance.type) && <option value={seance.type} disabled>Choisir le type…</option>}
                {types.filter((t) => t.id !== 'echauffement' && (!familleDe(seance.type) || familleDe(seance.type).types.includes(t.id))).map((t) => <option key={t.id} value={t.id}>{t.nom}</option>)}
                {!familleDe(seance.type) && !types.some((t) => t.id === seance.type) && <option value={seance.type}>{nomType(seance.type, types)} (ancien type)</option>}
              </select>
            </div>}
            {/* échauffement : ni lieu ni objectif (Marie, 16 décembre 2026) */}
            {!echauf && <Champ id={ids('lieu')} label="Lieu" valeur={seance.lieu} changer={(v) => majSeance('lieu', v)} />}
            {/* RPE visé de la séance, en plus de celui de la semaine (Marie, 14 décembre 2026) ; vide : celui de la semaine */}
            {seance.type !== 'echauffement' && (
              <Champ id={ids('rpe')} label="RPE visé" mode="decimal" indice="–" classe="espace-param--rpe" valeur={seance.rpe} changer={(v) => majSeance('rpe', v)} />
            )}
            {/* plus de case « En présentiel » : le bouton « Noter en présentiel » suffit (Marie, 16 décembre 2026) */}
            {/* plus de durée (18 novembre 2026) ; l'objectif revient sur quelques lignes, pour toutes les séances (Marie, 30 novembre 2026) */}
            {seance.type !== 'course' && !echauf && (
              <Champ id={ids('objectif')} label="Objectif" large multiligne classe="espace-param--objectif" valeur={seance.objectif} changer={(v) => majSeance('objectif', v)} />
            )}
            {seance.type !== 'course' && (
              <p className="es2__resume" aria-live="polite">
                {nbExos} exercice{nbExos > 1 ? 's' : ''} · {nbSeries} série{nbSeries > 1 ? 's' : ''}{blocs.length > 0 && <> · {blocs.length} bloc{blocs.length > 1 ? 's' : ''}</>}
              </p>
            )}
            {seance.type === 'course' && (
              <>
                <Champ id={ids('distance')} label="Distance" valeur={seance.distance} changer={(v) => majSeance('distance', v)} />
                <Champ id={ids('temps')} label="Temps" valeur={seance.temps} changer={(v) => majSeance('temps', v)} />
                <Champ id={ids('consigne')} label="Consigne" large multiligne valeur={seance.consigne} changer={(v) => majSeance('consigne', v)} />
              </>
            )}
          </div>

          {seance.type !== 'course' && (
            <>
              {blocs.length === 0 && (
                <p className="espace-texte">Aucun exercice pour l’instant.</p>
              )}
              {blocs.map((b, bi) => (
                <section key={b.id} className={`es2-bloc${survol === b.lettre ? ' est-depot' : ''}${blocTenu === bi ? ' est-tenu' : ''}${placeBloc === bi && blocTenu !== null && blocTenu !== bi && blocTenu !== bi - 1 ? ' depot-avant' : ''}${placeBloc === bi + 1 && bi === blocs.length - 1 && blocTenu !== null && blocTenu !== bi ? ' depot-apres' : ''}`}
                  aria-labelledby={`bloc-${b.id}`} data-format={estEnSeries(b.format) ? 'series' : 'autre'} data-temps={EN_TEMPS.has(b.format) || undefined} data-echauf={(echauf && estEnSeries(b.format)) || undefined} data-rpe={AVEC_RPE_TEMPO.has(b.format) || undefined}
                  onDragOver={(ev) => { pourDeposer(b.lettre).onDragOver(ev); glisserBloc(bi).onDragOver(ev) }}
                  onDragLeave={pourDeposer(b.lettre).onDragLeave}
                  onDrop={(ev) => { if (blocTenu !== null) glisserBloc(bi).onDrop(ev); else pourDeposer(b.lettre).onDrop(ev) }}>
                  <div className="es2-bloc__tete">
                    {!verrou && blocs.length > 1 && (
                      <span className="es2-bloc__poignee" draggable title="Glisser pour changer l’ordre des blocs" aria-label={`Déplacer le ${nomBloc(b).toLowerCase()}`} role="img"
                        onDragStart={(ev) => {
                          ev.dataTransfer.setData(TYPE_BLOC, b.id); ev.dataTransfer.effectAllowed = 'move'
                          const sec = ev.currentTarget.closest('.es2-bloc'); if (sec) ev.dataTransfer.setDragImage(sec, 24, 24)
                          setBlocTenu(bi)
                        }}
                        onDragEnd={() => { setBlocTenu(null); setPlaceBloc(null) }}>
                        <svg viewBox="0 0 10 16" width="10" height="16" fill="currentColor" aria-hidden="true"><circle cx="2" cy="2" r="1.5" /><circle cx="8" cy="2" r="1.5" /><circle cx="2" cy="8" r="1.5" /><circle cx="8" cy="8" r="1.5" /><circle cx="2" cy="14" r="1.5" /><circle cx="8" cy="14" r="1.5" /></svg>
                      </span>
                    )}
                    <EnteteBloc bloc={b} verrou={verrou} renommer={(v) => majBloc(bi, 'nom', v)} idTitre={`bloc-${b.id}`} />
                    <div className="champ-groupe es2-bloc__format">
                      <label htmlFor={`bloc-${b.id}-format`} className="sr-only">Format du bloc {b.lettre}</label>
                      <select id={`bloc-${b.id}-format`} className="champ" value={b.format} onChange={(e) => {
                        const f = e.target.value
                        majBloc(bi, 'format', f)
                        Object.entries(REGLAGES_FORMAT[f] ?? {}).forEach(([cle, v]) => { if (!b[cle]) majBloc(bi, cle, v) })
                      }}>
                        {/* seulement les formats prévus pour le type de séance (Marie, 23 novembre 2026) ; un bloc déjà créé garde le sien */}
                        {FORMATS.filter(([v]) => formatsDuType(seance.type).includes(v) || v === b.format).map(([v, l]) => <option key={v} value={v}>{l}</option>)}
                      </select>
                    </div>
                    {!verrou && <SupprimerBloc bloc={b} supprimer={() => supprimerBloc(b.id, nomBloc(b))} />}
                  </div>
                  {b.format === 'continu' && (
                    <div className="espace-params espace-params--bloc es2-bloc__reglages">
                      <Champ id={`bloc-${b.id}-duree`} label="Durée" indice="00:00" valeur={b.duree} changer={(v) => majBloc(bi, 'duree', v)} />
                      <Champ id={`bloc-${b.id}-distance`} label="Distance" indice="km" mode="decimal" valeur={b.distance} changer={(v) => majBloc(bi, 'distance', v)} />
                      <Champ id={`bloc-${b.id}-allure`} label="Allure" valeur={b.allure} changer={(v) => majBloc(bi, 'allure', v)} indice="min/km" />
                      <ChoixZone id={`bloc-${b.id}-zone`} valeur={b.zone} changer={(v) => majBloc(bi, 'zone', v)} />
                    </div>
                  )}
                  {b.format === 'intervalles' && (
                    <div className="espace-params espace-params--bloc es2-bloc__reglages">
                      <Champ id={`bloc-${b.id}-repetitions`} label="Répétitions" mode="numeric" valeur={b.repetitions} changer={(v) => majBloc(bi, 'repetitions', v)} />
                      <Champ id={`bloc-${b.id}-effort`} label="Effort" valeur={b.effort} changer={(v) => majBloc(bi, 'effort', v)} indice="00:00 ou m" />
                      <Champ id={`bloc-${b.id}-recup`} label="Récupération" valeur={b.recup} changer={(v) => majBloc(bi, 'recup', v)} indice="00:00" />
                      <Champ id={`bloc-${b.id}-allure`} label="Allure" valeur={b.allure} changer={(v) => majBloc(bi, 'allure', v)} indice="min/km" />
                      <ChoixZone id={`bloc-${b.id}-zone`} valeur={b.zone} changer={(v) => majBloc(bi, 'zone', v)} />
                    </div>
                  )}
                  {/* Tours chronométrés (1er décembre 2026) : nombre de tours et repos entre les tours ; chaque exercice se mesure
                      en distance ou en répétitions (chronométré) ou en durée (compte à rebours, puis le coaché note ses mètres) */}
                  {b.format === 'tours' && (
                    <div className="espace-params espace-params--bloc es2-bloc__reglages">
                      <Champ id={`bloc-${b.id}-tours`} label="Tours" mode="numeric" valeur={b.tours} changer={(v) => majBloc(bi, 'tours', v)} />
                      <Champ id={`bloc-${b.id}-repostour`} label="Repos entre les tours" valeur={b.reposTour} changer={(v) => majBloc(bi, 'reposTour', v)} indice="00:00" />
                      <Champ id={`bloc-${b.id}-reposfin`} label="Repos après le bloc" valeur={b.reposFin} changer={(v) => majBloc(bi, 'reposFin', v)} indice="00:00" />
                      <p className="espace-aide es2-tours__aide">Une distance ou des répétitions (ex. 500 m) : chronométré ; plusieurs à la suite s’enchaînent avec un seul chrono par tour. Un temps (ex. 6 min) : compte à rebours, puis la personne note ce que dit « Se mesure en ».</p>
                    </div>
                  )}
                  {(b.format === 'emom' || b.format === 'amrap' || enIntervalles(b.format)) && (
                    <div className="espace-params espace-params--bloc es2-bloc__reglages">
                      {(b.format === 'emom' || b.format === 'amrap') && (
                        <Champ id={`bloc-${b.id}-duree`} label="Durée" indice="00:00" valeur={b.duree} changer={(v) => majBloc(bi, 'duree', v)} />
                      )}
                      {/* EMOM « Toutes les » (Marie, 20 décembre 2026) : toutes les 2 min, tous les exercices du bloc ; vide = 1 exercice par minute */}
                      {b.format === 'emom' && (
                        <Champ id={`bloc-${b.id}-toutesles`} label="Toutes les" indice="00:00" valeur={b.toutesLes} changer={(v) => majBloc(bi, 'toutesLes', v)} />
                      )}
                      {enIntervalles(b.format) && (
                        <>
                          <Champ id={`bloc-${b.id}-travail`} label={b.format === 'fractionne' ? 'Effort' : 'Travail'} indice="00:00" valeur={b.travail} changer={(v) => majBloc(bi, 'travail', v)} />
                          <Champ id={`bloc-${b.id}-repos`} label="Repos" indice="00:00" valeur={b.repos} changer={(v) => majBloc(bi, 'repos', v)} />
                          <Champ id={`bloc-${b.id}-tours`} label="Tours" mode="numeric" valeur={b.tours} changer={(v) => majBloc(bi, 'tours', v)} />
                          {/* Fractionné : repos à la fin de chaque tour, en plus du repos après le bloc (Marie, 27 novembre 2026) */}
                          {b.format === 'fractionne' && (
                            <Champ id={`bloc-${b.id}-repostour`} label="Repos entre les tours" valeur={b.reposTour} changer={(v) => majBloc(bi, 'reposTour', v)} indice="00:00" />
                          )}
                        </>
                      )}
                      {/* repos avant d'enchaîner le bloc suivant (Marie, 25 novembre 2026), comme le repos des séries en Renforcement */}
                      <Champ id={`bloc-${b.id}-reposfin`} label="Repos après le bloc" valeur={b.reposFin} changer={(v) => majBloc(bi, 'reposFin', v)} indice="00:00" />
                    </div>
                  )}
                  {(b.elements ?? []).length > 0 && (
                    <div className="es2-colonnes" aria-hidden="true">
                      <span />
                      <span className="es2-colonnes__vide" />
                      {estEnSeries(b.format) && <span>Séries</span>}
                      {!estActivite(b.format) && !EN_TEMPS.has(b.format) && <span>Reps / mesure</span>}
                      {/* échauffement : ni charge, ni RPE, ni tempo (Marie, 16 décembre 2026) */}
                      {!estActivite(b.format) && !echauf && <span>Charge</span>}
                      {(estEnSeries(b.format) || AVEC_RPE_TEMPO.has(b.format)) && !echauf && <span>RPE</span>}
                      {(estEnSeries(b.format) || AVEC_RPE_TEMPO.has(b.format)) && !echauf && <span>Tempo</span>}
                      {estEnSeries(b.format) && <span>Repos</span>}
                      <span />
                    </div>
                  )}
                  <ol className="es2-lignes">
                    {(b.elements ?? []).map((el, ei) => (
                      <LigneExo key={el.id} element={el} code={`${b.lettre}${ei + 1}`} series={estEnSeries(b.format)} activite={estActivite(b.format)} enTemps={EN_TEMPS.has(b.format)} echauf={echauf} rpeTempo={AVEC_RPE_TEMPO.has(b.format)} verrou={verrou} rm={rm}
                        maj={(cle, v) => majElement(bi, ei, cle, v)} retirer={() => retirer(el)}
                        avant={avant?.get(el.id)} remplacer={remplacer && !verrou ? () => setARemplacer(el) : null}
                        rang={ei}
                        materiel={(() => {
                          // « 2 KB », « 1 haltère » comme chez le coaché (Marie, 16 décembre 2026)
                          const fiche = (exercices ?? []).find((x) => x.id === el.exoId) ?? {}
                          const m = el.materiel || fiche.materiel
                          return m ? libelleMateriel({ ...fiche, ...el, materiel: m }) : ''
                        })()}
                        parMain={chargeParMainEl({ ...((exercices ?? []).find((x) => x.id === el.exoId) ?? {}), ...el, materiel: el.materiel || (exercices ?? []).find((x) => x.id === el.exoId)?.materiel })}
                        nbDansBloc={(b.elements ?? []).length} monter={ei > 0 ? () => deplacerElement?.(bi, ei, ei - 1) : null}
                        descendre={ei < (b.elements ?? []).length - 1 ? () => deplacerElement?.(bi, ei, ei + 1) : null}
                        tenu={exoTenu?.bi === bi && exoTenu.ei === ei}
                        depot={placeExo?.bi === bi && exoTenu && exoTenu.ei !== ei && exoTenu.ei !== ei - 1 && placeExo.ei === ei ? 'avant'
                          : placeExo?.bi === bi && exoTenu && ei === (b.elements ?? []).length - 1 && exoTenu.ei !== ei && placeExo.ei === ei + 1 ? 'apres' : ''}
                        prendre={(ev) => { ev.dataTransfer.setData(TYPE_EXO, el.id); ev.dataTransfer.effectAllowed = 'move'; const li = ev.currentTarget.closest('.es2-ligne'); if (li) ev.dataTransfer.setDragImage(li, 20, 20); setExoTenu({ bi, ei }) }}
                        lacher={finExo} {...glisserExo(bi, ei)}
                        photo={el.photos?.[0] || (exercices ?? []).find((x) => x.id === el.exoId)?.photos?.[0]} />
                    ))}
                  </ol>
                  {/* plus de bouton « Ajouter » (18 novembre 2026) : on glisse un exercice de la banque dans le bloc */}
                  {!verrou && (
                    <p className="es2-ajouter" aria-hidden="true">
                      <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M12 4v11M7 10l5 5 5-5M5 20h14" /></svg>
                      {survol === b.lettre ? 'Déposez l’exercice ici' : 'Glissez un exercice ici'}
                    </p>
                  )}
                  {/* téléphone : on ne glisse pas, un bouton ouvre la banque en grand (Marie, 18 décembre 2026) */}
                  {!verrou && <button type="button" className="es2-ajout" onClick={() => setAjoutDans(b.lettre)}><svg viewBox="0 0 256 256" width="18" height="18" fill="currentColor" aria-hidden="true"><path d="M222,128a6,6,0,0,1-6,6H134v82a6,6,0,0,1-12,0V134H40a6,6,0,0,1,0-12h82V40a6,6,0,0,1,12,0v82h82A6,6,0,0,1,222,128Z" /></svg> Ajouter un exercice<span className="sr-only"> au {nomBloc(b).toLowerCase()}</span></button>}
                </section>
              ))}
              {!verrou && prochaine && (
                <div className={`es2-nouveau${survol === prochaine ? ' est-depot' : ''}`} {...pourDeposer(prochaine)}>
                  <button type="button" onClick={() => ajouterBloc()}>＋ Nouveau bloc {prochaine}</button>
                  <span>{survol === prochaine ? 'Déposez l’exercice ici pour créer ce bloc' : 'ou glissez un exercice ici'}</span>
                </div>
              )}
              {!verrou && blocs.length === 0 && <button type="button" className="es2-ajout es2-ajout--seul" onClick={() => setAjoutDans(prochaine)}><svg viewBox="0 0 256 256" width="18" height="18" fill="currentColor" aria-hidden="true"><path d="M222,128a6,6,0,0,1-6,6H134v82a6,6,0,0,1-12,0V134H40a6,6,0,0,1,0-12h82V40a6,6,0,0,1,12,0v82h82A6,6,0,0,1,222,128Z" /></svg> Ajouter un exercice</button>}
            </>
          )}
        </fieldset>
      </div>

      {seance.type !== 'course' && !verrou && (
        <aside className="es2__banque" aria-label="Banque d’exercices">
          <ChoixExercice exercices={exercices} ajouter={(exo, lettre) => ajouter(lettre ?? dernier, exo)} laterale cibles={blocs.map((b) => ({ lettre: b.lettre, nom: nomBloc(b) }))} />
        </aside>
      )}
      {ajoutDans && seance.type !== 'course' && (
        <DialogueAjout depart={ajoutDans} blocs={blocs} prochaine={prochaine} exercices={exercices}
          ajouter={(lettre, exo) => ajouter(lettre, exo)} fermer={() => setAjoutDans(null)} />
      )}
      {aRemplacer && (
        <DialogueRemplacer element={aRemplacer} exercices={exercices} nbSemaines={nbSemaines} fermer={() => setARemplacer(null)}
          valider={(exo, partout) => { remplacer(aRemplacer, exo, partout); setARemplacer(null) }} />
      )}
    </div>
  )
}

// « Semaine 2 : 4 × 8 · 65 kg · RPE 8 », en rouge ce qui est en dessous du programmé (RPE : au-dessus)
function LigneAvant({ avant: a }) {
  const v = (x, rouge) => <span className={rouge ? 'es2-avant__bas' : undefined}>{x}</span>
  const morceaux = [
    a.series.v && a.mesure.v ? <>{v(a.series.v, a.series.bas)} × {v(a.mesure.v, a.mesure.bas)}</> : a.mesure.v ? v(a.mesure.v, a.mesure.bas) : a.series.v ? <>{v(a.series.v, a.series.bas)} séries</> : null,
    a.charge.v ? <>{v(String(a.charge.v).replace(".", ","), a.charge.bas)} kg</> : null,
    a.rpe.v ? <>RPE {v(a.rpe.v, a.rpe.haut)}</> : null,
  ].filter(Boolean)
  return (
    <p className="es2-avant">
      <span>{a.libelle} :</span>
      <b>{morceaux.map((m, i) => <span key={i}>{i > 0 && ' · '}{m}</span>)}</b>
      {a.note && <i>« {a.note} »</i>}
    </p>
  )
}

// Ajouter des exercices au téléphone (Marie, 18 décembre 2026) : comme « Remplacer », mais en plein écran ; on choisit
// le bloc en haut (ou « Nouveau », qui crée le bloc suivant au premier ajout), on touche « + » sur autant d'exercices
// que l'on veut, puis « Terminé ».
function DialogueAjout({ depart, blocs, prochaine, exercices, ajouter, fermer }) {
  const ref = useRef(null)
  const [cible, setCible] = useState(depart)
  const [compte, setCompte] = useState({}) // { lettre: { idExo: nombre } }
  useEffect(() => { const d = ref.current; if (d && !d.open) d.showModal() }, [])
  const lettres = blocs.map((b) => b.lettre)
  // le bloc « Nouveau » choisi reste la cible une fois créé (sa lettre existe alors)
  const nouvelle = !lettres.includes(cible) ? cible : prochaine
  const ici = compte[cible] ?? {}
  const total = Object.values(ici).reduce((t, n) => t + n, 0)
  const nomCible = `bloc ${cible}`
  const ajouterUn = (exo) => {
    ajouter(cible, exo)
    setCompte((c) => ({ ...c, [cible]: { ...(c[cible] ?? {}), [exo.id]: ((c[cible] ?? {})[exo.id] ?? 0) + 1 } }))
  }
  return (
    <dialog ref={ref} className="espace-dialogue es2-ajout-fen" aria-labelledby="ajout-titre" onClose={fermer}>
      <div className="es2-ajout-fen__tete">
        <h2 id="ajout-titre" className="espace-sous-titre">Ajouter un exercice</h2>
        <button type="button" className="es2-ajout-fen__x" aria-label="Fermer" onClick={() => ref.current?.close()}>
          <svg viewBox="0 0 256 256" width="18" height="18" fill="currentColor" aria-hidden="true"><path d="M204.24,195.76a6,6,0,1,1-8.48,8.48L128,136.49,60.24,204.24a6,6,0,0,1-8.48-8.48L119.51,128,51.76,60.24a6,6,0,0,1,8.48-8.48L128,119.51l67.76-67.75a6,6,0,0,1,8.48,8.48L136.49,128Z" /></svg>
        </button>
      </div>
      <div className="es2-ajout-fen__blocs" role="group" aria-label="Dans quel bloc ?">
        <span>Dans le bloc</span>
        {lettres.map((l) => (
          <button key={l} type="button" aria-pressed={cible === l} title={nomBloc(blocs.find((b) => b.lettre === l))} onClick={() => setCible(l)}>{l}</button>
        ))}
        {nouvelle && (
          <button type="button" aria-pressed={cible === nouvelle} onClick={() => setCible(nouvelle)}>{cible === nouvelle ? nouvelle : '+ Nouveau'}</button>
        )}
      </div>
      <div className="es2-ajout-fen__banque">
        <ChoixExercice exercices={exercices} ajouter={ajouterUn} ajoutes={ici} />
      </div>
      <div className="es2-ajout-fen__bas">
        <p aria-live="polite">{total > 0 ? <><b>{total} ajouté{total > 1 ? 's' : ''}</b> au {nomCible}</> : <>Touchez + pour ajouter au {nomCible}</>}</p>
        <button type="button" className="bouton bouton--principal" onClick={() => ref.current?.close()}>Terminé</button>
      </div>
    </dialog>
  )
}

// Remplacer un exercice (étape 3) : choisir dans la banque, puis dans cette séance ou dans toutes les semaines
function DialogueRemplacer({ element, exercices, nbSemaines, fermer, valider }) {
  const ref = useRef(null)
  const [exo, setExo] = useState(null)
  useEffect(() => { const d = ref.current; if (d && !d.open) d.showModal() }, [])
  return (
    <dialog ref={ref} className="espace-dialogue es2-remplacer" aria-labelledby="remplacer-titre" onClose={fermer}>
      <h2 id="remplacer-titre" className="espace-sous-titre">Remplacer « {element.nom} »</h2>
      {!exo ? (
        <>
          <p className="espace-aide">Choisissez le nouvel exercice. Séries, répétitions, charge, RPE, tempo et repos sont gardés.</p>
          <div className="es2-remplacer__banque"><ChoixExercice exercices={exercices} ajouter={setExo} action="Choisir" /></div>
          <p className="espace-actions"><button type="button" className="bouton bouton--secondaire" onClick={() => ref.current?.close()}>Annuler</button></p>
        </>
      ) : (
        <>
          <p className="espace-texte">« {element.nom} » → <strong>« {exo.nom} »</strong></p>
          <p className="espace-aide">Les séances déjà faites ne changent pas.</p>
          <p className="espace-actions es2-remplacer__choix">
            {nbSemaines > 1 && <button type="button" className="bouton bouton--principal" onClick={() => valider(exo, true)}>Dans toutes les semaines</button>}
            <button type="button" className={`bouton ${nbSemaines > 1 ? 'bouton--secondaire' : 'bouton--principal'}`} onClick={() => valider(exo, false)}>Dans cette séance</button>
            <button type="button" className="lien-souligne" onClick={() => setExo(null)}>Choisir un autre exercice</button>
          </p>
        </>
      )}
    </dialog>
  )
}

// Nom du bloc : la lettre dans un carré noir, le nom à côté ; un clic sur le crayon le rend modifiable (Entrée valide, Échap annule)
function EnteteBloc({ bloc, verrou, renommer, idTitre }) {
  const [edition, setEdition] = useState(false)
  const [brouillon, setBrouillon] = useState('')
  const ouvrir = () => { setBrouillon(bloc.nom ?? ''); setEdition(true) }
  const valider = (v = brouillon) => { renommer(String(v).replace(/\s+/g, ' ').trim().slice(0, NOM_BLOC_MAX)); setEdition(false) }
  if (edition) {
    return (
      <div className="es2-nom es2-nom--edition">
        <div className="es2-nom__ligne">
          <span className="es2-lettre" aria-hidden="true">{bloc.lettre}</span>
          <label className="sr-only" htmlFor={`${idTitre}-nom`}>Nom du bloc {bloc.lettre}</label>
          <input id={`${idTitre}-nom`} className="es2-nom__saisie" autoFocus maxLength={NOM_BLOC_MAX} autoComplete="off" value={brouillon} placeholder={`Bloc ${bloc.lettre}`}
            title="Entrée pour valider, Échap pour annuler"
            onChange={(e) => setBrouillon(e.target.value)}
            onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); valider() } if (e.key === 'Escape') { e.preventDefault(); setEdition(false) } }} />
          <button type="button" className="es2-nom__rond es2-nom__rond--ok" aria-label="Valider le nom" title="Valider" onClick={() => valider()}>
            <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5" /></svg>
          </button>
          <button type="button" className="es2-nom__rond" aria-label="Annuler" title="Annuler" onClick={() => setEdition(false)}>
            <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" /></svg>
          </button>
        </div>
        <ul className="es2-idees" aria-label="Idées de noms">
          {IDEES_NOMS.map((n) => <li key={n}><button type="button" onClick={() => valider(n)}>{n}</button></li>)}
        </ul>
      </div>
    )
  }
  return (
    <div className="es2-nom">
      <h2 id={idTitre} className="es2-nom__titre"><span className="es2-lettre" aria-hidden="true">{bloc.lettre}</span>{nomBloc(bloc)}</h2>
      {!verrou && (
        <button type="button" className="es2-crayon" onClick={ouvrir} aria-label={`Renommer le bloc ${bloc.lettre}`} title="Renommer le bloc">
          <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M4 20h4L19 9a2.8 2.8 0 0 0-4-4L4 16v4zM13.5 6.5l4 4" /></svg>
        </button>
      )}
    </div>
  )
}

// Un exercice sur une ligne : séries, reps, charge, RPE et tempo visibles (18 novembre 2026), le commentaire juste en dessous ;
// « ⋯ » garde le % du 1RM et « Retirer » (« se mesure en » est sur la ligne depuis le 25 novembre 2026). Repos par exercice revenu le 22 novembre 2026 ; plus de RPE de la semaine en exemple
// (il se juge sur le ressenti global de fin de séance). Haltères : la charge est celle d'un haltère, « par main ».
function LigneExo({ element: el, code, rang = 0, series, activite, enTemps = false, echauf = false, rpeTempo = false, verrou, rm, maj, retirer, avant, remplacer, photo, parMain, materiel, nbDansBloc, monter, descendre, tenu, depot, prendre, lacher, onDragOver, onDrop }) {
  const [plus, setPlus] = useState(false)
  const id = (cle) => `el-${el.id}-${cle}`
  // 1RM de l'exercice (calculé d'après les séances, 1er décembre 2026) : « 75 % » tapé dans la case Charge donne la charge, arrondie à 2,5 kg
  const rm1 = rm?.get?.(el.exoId)?.valeur ?? null
  const changerCharge = (v) => {
    const p = lirePct(v)
    if (p === null) { maj('charge', v); if (el.pct) maj('pct', ''); return }
    maj('pct', frNombre(p))
    maj('charge', rm1 ? frNombre(chargeDepuisPct(rm1, p)) : '')
  }
  const aideCharge = el.pct ? (rm1 ? `${el.pct} % de ${frNombre(rm1)} kg` : 'Pas encore de 1RM : notez la charge') : ''
  const duree = el.mesure === 'duree' || el.mesure === 'distance'
  const distance = el.mesure === 'distance'
  // téléphone (Marie, 18 décembre 2026) : le nom de la case est écrit dedans ; sur ordinateur, les titres de colonnes suffisent
  const ETIQ = { series: 'Séries', reps: distance ? 'Dist.' : duree ? 'Durée' : 'Reps', rpe: 'RPE', tempo: 'Tempo', repos: 'Repos' }
  const cellule = (cle, libelle, mode, indice) => (
    <span className="es2-case">
      <span className="es2-case__lab" aria-hidden="true">{ETIQ[cle]}</span>
      <input id={id(cle)} className="es2-cellule" autoComplete="off" inputMode={mode} aria-label={`${code} ${el.nom}, ${libelle}`} value={el[cle] ?? ''} placeholder={indice} onChange={(e) => maj(cle, e.target.value)} />
    </span>
  )
  return (
    <li className={`es2-ligne${tenu ? ' est-tenu' : ''}${depot ? ` depot-${depot}` : ''}`} onDragOver={onDragOver} onDrop={onDrop}>
      <div className="es2-ligne__principal">
        <PhotoStockee chemin={photo} alt="" classe="espace-vignette" />
        <p className="es2-ligne__nom">
          {!verrou && nbDansBloc > 1 && (
            <span className="es2-ligne__poignee" draggable title="Glisser pour changer l’ordre dans le bloc" onDragStart={prendre} onDragEnd={lacher} aria-hidden="true">
              <svg viewBox="0 0 10 16" width="8" height="13" fill="currentColor"><circle cx="2" cy="2" r="1.5" /><circle cx="8" cy="2" r="1.5" /><circle cx="2" cy="8" r="1.5" /><circle cx="8" cy="8" r="1.5" /><circle cx="2" cy="14" r="1.5" /><circle cx="8" cy="14" r="1.5" /></svg>
            </span>
          )}
          {/* comme chez le coaché (16 décembre 2026) : pas de « A1 » quand l'exercice est seul dans son bloc, et les codes bordés
              de couleur (vermillon, jaune, gris) quand il y en a plusieurs */}
          {nbDansBloc > 1 && <><span className={`es2-code est-rang${rang % 3}`} aria-hidden="true">{code}</span> </>}{el.nom}
          {/* le matériel, pour distinguer deux exercices du même nom (20 novembre 2026) ; plus de muscles (16 décembre 2026) */}
          {(materiel || rm1) && <small>{materiel && <b className="es2-mat">{materiel}</b>}{rm1 && <>{materiel && ' · '}<b className="es2-rm">1RM {frNombre(rm1)} kg</b></>}</small>}
        </p>
        {series && cellule('series', 'séries', 'numeric')}
        {/* répétitions : un nombre ou une fourchette « 8-10 » (le coaché note ce qu'il a fait) */}
        {!activite && !enTemps && cellule('reps', distance ? 'distance en mètres' : duree ? 'durée' : 'répétitions (ex. 10 ou 8-10)', 'text', distance ? 'm' : duree ? '00:00' : undefined)}
        {!activite && !echauf && (
          <span className={`es2-case es2-charge${parMain ? ' es2-charge--main' : ''}`}>
            <span className="es2-case__lab" aria-hidden="true">Charge</span>
            <input id={id('charge')} className="es2-cellule" autoComplete="off" inputMode="text" aria-label={`${code} ${el.nom}, ${parMain ? 'charge d’un haltère, par main, en kilos' : 'charge en kilos'}${rm1 ? ', ou un pourcentage du 1RM (ex. 75 %)' : ''}`}
              aria-describedby={aideCharge ? id('charge-aide') : undefined} value={el.charge ?? ''} placeholder={rm1 ? 'kg ou %' : 'kg'} onChange={(e) => changerCharge(e.target.value)} />
            {aideCharge && <span id={id('charge-aide')} className="es2-charge__pct">{aideCharge}</span>}
            {parMain && <span className="es2-charge__main" aria-hidden="true">par main</span>}
          </span>
        )}
        {(series || rpeTempo) && !echauf && cellule('rpe', 'RPE', 'decimal')}
        {(series || rpeTempo) && !echauf && cellule('tempo', 'tempo (ex. 3-1-1)', 'text')}
        {/* repos après la série, de retour (Marie, 22 novembre 2026) : séries classiques et supersets */}
        {series && cellule('repos', 'repos en minutes et secondes (ex. 01:30)', 'text', "00:00")}
        <button type="button" className="es2-plus" aria-expanded={plus} aria-label={`Plus de réglages pour ${el.nom}`} onClick={() => setPlus((p) => !p)}><IconePoints /></button>
      </div>
      <div className="es2-ligne__note">
        {/* « Se mesure en » visible sur chaque exercice (Marie, 25 novembre 2026), sauf en TABATA, HIIT, Fractionné */}
        {!activite && !enTemps && (
          <label className="es2-mesure" htmlFor={id('mesure')}>
            <span>Se mesure en</span>
            <select id={id('mesure')} value={distance ? 'distance' : duree ? 'duree' : ''} onChange={(e) => maj('mesure', e.target.value)}>
              <option value="">Répétitions</option>
              <option value="duree">Durée</option>
              <option value="distance">Distance</option>
            </select>
          </label>
        )}
        {/* exercice unilatéral (fentes, split squat…) : « par côté » dans la case des répétitions du coaché (Marie, 26 novembre 2026) */}
        {!activite && (
          <label className="es2-cote">
            <input type="checkbox" checked={Boolean(el.parCote)} onChange={(e) => maj('parCote', e.target.checked)} />
            <span>Par côté</span>
          </label>
        )}
        <label className="sr-only" htmlFor={id('commentaire')}>Commentaire pour cet exercice ({code} {el.nom})</label>
        <input id={id('commentaire')} className="es2-note" autoComplete="off" placeholder="Commentaire pour cet exercice" value={el.commentaire ?? ''} onChange={(e) => maj('commentaire', e.target.value)} />
      </div>
      {/* ce que la personne a fait la semaine d'avant sur cet exercice (étape 3, 30 novembre 2026) ; en rouge, en dessous du programmé */}
      {avant && <LigneAvant avant={avant} />}
      {plus && (
        <div className="es2-opt">
          {!verrou && (monter || descendre) && (
            <div className="es2-opt__ordre" role="group" aria-label="Place dans le bloc">
              <button type="button" disabled={!monter} onClick={() => monter?.()}>↑ Monter</button>
              <button type="button" disabled={!descendre} onClick={() => descendre?.()}>↓ Descendre</button>
            </div>
          )}
          {remplacer && <button type="button" className="es2-opt__remplacer" onClick={remplacer}>Remplacer {el.nom}…</button>}
          {!verrou && <button type="button" className="es2-opt__retirer" onClick={retirer}>Retirer {el.nom} de la séance</button>}
        </div>
      )}
    </li>
  )
}

// Corbeille du bloc : un bloc vide part tout de suite ; un bloc avec des exercices demande d'abord confirmation
function SupprimerBloc({ bloc, supprimer }) {
  const [confirme, setConfirme] = useState(false)
  const n = (bloc.elements ?? []).length
  if (confirme) {
    return (
      <span className="es2-bloc__confirme" role="group" aria-label={`Supprimer le ${nomBloc(bloc).toLowerCase()} ?`}>
        <span>Supprimer avec {n} exercice{n > 1 ? 's' : ''} ?</span>
        <button type="button" className="es2-bloc__oui" onClick={supprimer}>Supprimer</button>
        <button type="button" onClick={() => setConfirme(false)}>Garder</button>
      </span>
    )
  }
  return (
    <button type="button" className="es2-bloc__corbeille" aria-label={`Supprimer le ${nomBloc(bloc).toLowerCase()}`} title="Supprimer le bloc" onClick={() => (n === 0 ? supprimer() : setConfirme(true))}>
      <IconeCorbeille />
    </button>
  )
}
