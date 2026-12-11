import { useEffect, useId, useMemo, useState } from 'react'
import { aujourdhuiIso } from '../donnees/calculs.js'
import { dateComplete } from '../donnees/progression.js'
import {
  ACTIVITES, ZONES, bilanActivite, en500, enVitesse, nettoyerSortie, nomActivite, nomZone, resumeSortie,
  sortiesDesSeances, texteAllure, texteDistance, distanceTotale, texteTemps, trameDe,
} from '../donnees/allure.js'
import { ajouterSortie, ecouterMesSorties, supprimerSortie } from '../depots.js'
import { messageErreur } from '../erreurs.js'
import { Coupe } from './MaProgression.jsx'

// Onglet « Allure » de Ma progression (Thomas, 11 décembre 2026) : course, rameur, SkiErg, vélo… notés librement,
// en continu ou en fractionné (LIIT, Seuil, HIIT, SIT). L'allure se calcule toute seule. Pour chaque activité : les
// records, la courbe des dernières sorties continues, puis la liste. Les séances de course de Marie faites s'y ajoutent.
// `lecture` : côté coach, sans formulaire ni suppression.
const vide = () => ({ date: aujourdhuiIso(), activite: 'course', zone: '', forme: 'continu', distance: '', duree: '', reps: '', effortDistance: '', effortDuree: '', recup: '', rpe: '', note: '' })
const MOIS = ['janv.', 'févr.', 'mars', 'avr.', 'mai', 'juin', 'juil.', 'août', 'sept.', 'oct.', 'nov.', 'déc.']
const jourMois = (iso) => (iso ? `${Number(iso.slice(8)) === 1 ? '1er' : Number(iso.slice(8))} ${MOIS[Number(iso.slice(5, 7)) - 1]}` : '')

export default function MesSorties({ uid, seances, programmes, lecture = false }) {
  const [sorties, setSorties] = useState(null)
  const [erreurChargement, setErreurChargement] = useState(false)
  const [ouvert, setOuvert] = useState(false)
  useEffect(() => ecouterMesSorties(uid, setSorties, () => { setSorties([]); setErreurChargement(true) }), [uid])
  const toutes = useMemo(() => [...(sorties ?? []), ...sortiesDesSeances(seances, programmes)]
    .sort((a, b) => (b.date || '').localeCompare(a.date || '') || String(a.id).localeCompare(String(b.id))), [sorties, seances, programmes])
  const activites = ACTIVITES.filter((a) => toutes.some((s) => s.activite === a.id))

  return (
    <div className="ec-al">
      {!lecture && (ouvert
        ? <Formulaire uid={uid} fermer={() => setOuvert(false)} />
        : (
          <div className="ec-al__intro">
            <p className="ec-petit">Course, rameur, SkiErg, vélo, vélo elliptique : notez vos sorties, l’allure se calcule toute seule.</p>
            <button type="button" className="ec-bouton ec-bouton--seul" onClick={() => setOuvert(true)}>Ajouter une sortie</button>
          </div>
        ))}
      {erreurChargement && <p className="ec-petit ec-erreur-texte" role="alert">Impossible de charger les sorties. Vérifiez votre connexion.</p>}
      {sorties !== null && toutes.length === 0 && (
        <p className="ec-vide">{lecture ? 'Aucune sortie notée pour l’instant.' : 'Vos sorties apparaîtront ici : la première, et l’allure de chacune.'}</p>
      )}
      {activites.map((a) => <CarteActivite key={a.id} bilan={bilanActivite(toutes, a.id)} />)}
      {toutes.length > 0 && <Liste sorties={toutes} uid={uid} lecture={lecture} />}
    </div>
  )
}

function CarteActivite({ bilan }) {
  const { activite, recordAllure: ra, plusLongue: pl, recordFract: rf, points, nb, total } = bilan
  const records = [
    ra && { nom: enVitesse(activite) ? 'Plus rapide' : 'Meilleure allure', val: texteAllure(activite, ra.distance, ra.duree), quand: `${texteDistance(ra.distance)}, ${jourMois(ra.date)}` },
    pl && distanceTotale(pl) > 0 && { nom: 'Plus longue', val: texteDistance(distanceTotale(pl)), quand: jourMois(pl.date) },
    rf && { nom: 'Fractionné', val: texteAllure(activite, rf.effortDistance, rf.effortDuree), quand: `${rf.reps} × ${texteDistance(rf.effortDistance)}, ${jourMois(rf.date)}` },
  ].filter(Boolean)
  // sans distance (SIT au temps, par exemple) : la dernière sortie, pour que la carte ne reste pas vide
  if (!records.length && bilan.derniere) records.push({ nom: 'Dernière sortie', val: resumeSortie(bilan.derniere), quand: jourMois(bilan.derniere.date) })
  return (
    <section className="ec-prog2__carte ec-al__carte" aria-label={nomActivite(activite)}>
      <div className="ec-ch2__tete">
        <h2 className="ec-ch2__nom">{nomActivite(activite)}</h2>
        <p className="ec-ch2__gain">{nb} sortie{nb > 1 ? 's' : ''}{total > 0 ? ` · ${texteDistance(total)} en tout` : ''}</p>
      </div>
      {points.length > 1 && <CourbeAllure activite={activite} points={points} />}
      {records.length > 0 && (
        <ul className="ec-al__records">
          {records.map((r) => (
            <li key={r.nom}><span className="ec-al__rnom">{r.nom}</span><b>{r.val}</b><span className="ec-al__rquand">{r.quand}</span></li>
          ))}
        </ul>
      )}
    </section>
  )
}

// La courbe de l'allure des dernières sorties continues : plus haut = plus rapide (vélo : la vitesse)
function CourbeAllure({ activite, points }) {
  const L = 340; const marge = 30
  const val = (p) => (enVitesse(activite) ? p.vitesse : -p.allure)
  const v = points.map(val)
  const min = Math.min(...v); const max = Math.max(...v)
  const x = (i) => marge + (i * (L - 2 * marge)) / (points.length - 1)
  const y = (p) => (max === min ? 52 : 80 - ((val(p) - min) / (max - min)) * 52)
  const lib = (p) => (enVitesse(activite) ? String(Math.round(p.vitesse * 10) / 10).replace('.', ',') : texteTemps(p.allure))
  const avecCoupes = points.some((p) => p.record)
  const unite = enVitesse(activite) ? 'km/h' : en500(activite) ? 'allure pour 500 m' : 'allure au km'
  return (
    <svg className="ec-ch2__courbe" viewBox={`0 0 ${L} ${avecCoupes ? 146 : 112}`} role="img"
      aria-label={`${unite} : ${points.map((p) => `${jourMois(p.date)} ${lib(p)}${p.record ? ', record' : ''}`).join(' ; ')}`}>
      <polyline points={points.map((p, i) => `${x(i)},${y(p)}`).join(' ')} fill="none" stroke="#ff4a1c" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
      {points.map((p, i) => (
        <g key={i}>
          <circle cx={x(i)} cy={y(p)} r="5" fill="#ff4a1c" />
          <text x={x(i)} y={y(p) - 12} textAnchor="middle" className="ec-ch2__val">{lib(p)}</text>
          <text x={x(i)} y="106" textAnchor="middle" className="ec-ch2__date">{jourMois(p.date)}</text>
          {p.record && (
            <g transform={`translate(${x(i)} 130)`}>
              <circle r="12" fill="#f2c230" />
              <g transform="translate(-8 -8) scale(0.667)" fill="none" stroke="#161514" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
                <path d="M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0V4z" /><path d="M17 5h3v2a3 3 0 0 1-3 3M7 5H4v2a3 3 0 0 0 3 3" />
              </g>
            </g>
          )}
        </g>
      ))}
    </svg>
  )
}

function Liste({ sorties, uid, lecture }) {
  const [aSupprimer, setASupprimer] = useState(null)
  const [erreur, setErreur] = useState('')
  // les meilleures allures de chaque activité, pour la coupe dans la liste
  const meilleures = useMemo(() => {
    const m = new Map()
    for (const a of ACTIVITES) { const b = bilanActivite(sorties, a.id); if (b.recordAllure) m.set(b.recordAllure.id, true) }
    return m
  }, [sorties])
  const supprimer = (s) => {
    if (aSupprimer !== s.id) { setASupprimer(s.id); return }
    setASupprimer(null)
    supprimerSortie(uid, s.id).catch((err) => setErreur(messageErreur(err?.code)))
  }
  return (
    <section aria-labelledby="titre-sorties" className="ec-prog2__bloc">
      <h2 id="titre-sorties" className="ec-prog2__lab">{lecture ? 'Sorties' : 'Mes sorties'}</h2>
      {erreur && <p className="ec-petit ec-erreur-texte" role="alert">{erreur}</p>}
      <ul className="ec-al__liste">
        {sorties.map((s) => (
          <li key={s.id} className="ec-al__ligne">
            <span className="ec-al__corps">
              <span className="ec-al__titre">
                {nomActivite(s.activite)}{s.zone ? ` · ${nomZone(s.zone)}` : ''}{(s.forme === 'fractionne' || s.intervalles) && !s.zone ? ' · Fractionné' : ''}
                {meilleures.get(s.id) && <span className="ec-coupe ec-al__coupe" title="Meilleure allure"><Coupe taille={14} /></span>}
              </span>
              <span className="ec-al__meta">{dateComplete(s.date)}{s.programmee ? ` · séance de Marie${s.titre ? ` « ${s.titre} »` : ''}` : ''}</span>
              <span className="ec-al__resume">{resumeSortie(s)}{s.rpe !== null && s.rpe !== undefined && !Number.isNaN(s.rpe) ? ` · RPE ${String(s.rpe).replace('.', ',')}` : ''}</span>
              {s.note && <span className="ec-histo__note">« {s.note} »</span>}
            </span>
            {!lecture && !s.programmee && (
              <button type="button" className={`ec-lien ec-lien--petit${aSupprimer === s.id ? ' ec-lien--danger' : ''}`} onClick={() => supprimer(s)}
                aria-label={aSupprimer === s.id ? 'Confirmer la suppression' : `Supprimer la sortie du ${dateComplete(s.date)}`}>
                {aSupprimer === s.id ? 'Confirmer' : 'Supprimer'}
              </button>
            )}
          </li>
        ))}
      </ul>
    </section>
  )
}

function Formulaire({ uid, fermer }) {
  const id = useId()
  const [saisie, setSaisie] = useState(vide)
  const [message, setMessage] = useState({ texte: '', erreur: false })
  const changer = (champ, valeur) => { setSaisie((s) => ({ ...s, [champ]: valeur })); setMessage({ texte: '', erreur: false }) }
  const champ = (c) => (e) => changer(c, e.target.value)
  // LISS et Tempo se courent en continu, LIIT, Seuil, HIIT et SIT en fractionné (on peut changer ensuite)
  const choisirZone = (z) => setSaisie((s) => ({ ...s, zone: s.zone === z ? '' : z, forme: s.zone === z ? s.forme : (ZONES.find((x) => x.id === z)?.forme ?? s.forme) }))
  const fract = saisie.forme === 'fractionne'
  // trame proposée pour le type choisi : un clic remplit les cases, il reste à noter ce qu'on a fait
  const trame = trameDe(saisie.zone, saisie.activite)
  const suivreTrame = () => setSaisie((s) => ({
    ...s, forme: trame.forme, reps: String(trame.reps ?? ''), recup: trame.recup ? texteTemps(trame.recup) : '',
    effortDistance: trame.effortDistance ? String(trame.effortDistance) : '', effortDuree: trame.effortDuree ? texteTemps(trame.effortDuree) : '',
  }))
  const apercu = (() => {
    const r = nettoyerSortie(saisie)
    if (!r.ok) return ''
    const s = r.sortie
    return fract ? texteAllure(s.activite, s.effortDistance, s.effortDuree) : texteAllure(s.activite, s.distance, s.duree)
  })()
  const enregistrer = (e) => {
    e.preventDefault()
    const r = nettoyerSortie(saisie)
    if (!r.ok) { setMessage({ texte: r.erreur, erreur: true }); return }
    ajouterSortie(uid, r.sortie).catch((err) => setMessage({ texte: messageErreur(err?.code), erreur: true }))
    setSaisie(vide())
    setMessage({ texte: navigator.onLine === false ? 'Enregistrée sur votre téléphone, envoyée au retour du réseau.' : 'Sortie enregistrée.', erreur: false })
  }
  const unite = en500(saisie.activite) ? 'm' : 'km'
  return (
    <form className="ec-prog2__carte ec-al__form" onSubmit={enregistrer} noValidate>
      <div className="ec-al__form-tete">
        <h2 className="ec-ch2__nom">Ajouter une sortie</h2>
        <button type="button" className="ec-lien ec-lien--petit" onClick={fermer}>Fermer</button>
      </div>
      <fieldset className="ec-al__groupe">
        <legend className="ec-etiquette">Activité</legend>
        <div className="ec-al__puces">
          {ACTIVITES.map((a) => <button key={a.id} type="button" className="ec-choix" aria-pressed={saisie.activite === a.id} onClick={() => changer('activite', a.id)}>{a.nom}</button>)}
        </div>
      </fieldset>
      <fieldset className="ec-al__groupe">
        <legend className="ec-etiquette">Type de séance <span className="optionnel">(facultatif)</span></legend>
        <div className="ec-al__puces">
          {ZONES.map((z) => <button key={z.id} type="button" className="ec-choix" aria-pressed={saisie.zone === z.id} onClick={() => choisirZone(z.id)} title={z.aide}>{z.nom}</button>)}
        </div>
        {saisie.zone && trame && (
          <div className="ec-al__trame">
            <p><span className="ec-al__trame-lab">Trame {nomZone(saisie.zone)} · {ZONES.find((z) => z.id === saisie.zone)?.aide}</span><b>{trame.texte}</b></p>
            {trame.forme === 'fractionne' && (
              <button type="button" className="ec-lien ec-lien--petit" onClick={suivreTrame}>Remplir avec cette trame</button>
            )}
          </div>
        )}
      </fieldset>
      <div className="ec-al__forme" role="group" aria-label="Forme de la sortie">
        <button type="button" className="ec-choix" aria-pressed={!fract} onClick={() => changer('forme', 'continu')}>En continu</button>
        <button type="button" className="ec-choix" aria-pressed={fract} onClick={() => changer('forme', 'fractionne')}>En fractionné</button>
      </div>
      <div className="ec-mesures-champs">
        <div>
          <label className="ec-etiquette" htmlFor={`${id}-date`}>Date</label>
          <input id={`${id}-date`} className="ec-champ" type="date" value={saisie.date} onChange={champ('date')} />
        </div>
        {fract ? (
          <>
            <div>
              <label className="ec-etiquette" htmlFor={`${id}-reps`}>Répétitions</label>
              <input id={`${id}-reps`} className="ec-champ" type="text" inputMode="numeric" placeholder="8" value={saisie.reps} onChange={champ('reps')} />
            </div>
            <div>
              <label className="ec-etiquette" htmlFor={`${id}-ed`}>Chaque effort (m)</label>
              <input id={`${id}-ed`} className="ec-champ" type="text" inputMode="decimal" placeholder="400" value={saisie.effortDistance} onChange={champ('effortDistance')} />
            </div>
            <div>
              <label className="ec-etiquette" htmlFor={`${id}-et`}>Temps d’un effort</label>
              <input id={`${id}-et`} className="ec-champ" type="text" placeholder="1:30" value={saisie.effortDuree} onChange={champ('effortDuree')} />
            </div>
            <div>
              <label className="ec-etiquette" htmlFor={`${id}-rc`}>Récupération</label>
              <input id={`${id}-rc`} className="ec-champ" type="text" placeholder="1:00" value={saisie.recup} onChange={champ('recup')} />
            </div>
          </>
        ) : (
          <>
            <div>
              <label className="ec-etiquette" htmlFor={`${id}-d`}>Distance ({unite})</label>
              <input id={`${id}-d`} className="ec-champ" type="text" inputMode="decimal" placeholder={unite === 'm' ? '2000' : '8,5'} value={saisie.distance} onChange={champ('distance')} />
            </div>
            <div>
              <label className="ec-etiquette" htmlFor={`${id}-t`}>Temps</label>
              <input id={`${id}-t`} className="ec-champ" type="text" placeholder="45:10" value={saisie.duree} onChange={champ('duree')} />
            </div>
          </>
        )}
        <div>
          <label className="ec-etiquette" htmlFor={`${id}-rpe`}>Effort ressenti (0 à 10)</label>
          <input id={`${id}-rpe`} className="ec-champ" type="text" inputMode="decimal" placeholder="Facultatif" value={saisie.rpe} onChange={champ('rpe')} />
        </div>
      </div>
      <div>
        <label className="ec-etiquette" htmlFor={`${id}-note`}>Note <span className="optionnel">(facultatif)</span></label>
        <textarea id={`${id}-note`} className="ec-champ ec-al__note" rows="2" maxLength={500} value={saisie.note} onChange={champ('note')} />
      </div>
      {apercu && <p className="ec-al__apercu">{fract ? 'Allure des efforts' : enVitesse(saisie.activite) ? 'Vitesse' : 'Allure'} : <b>{apercu}</b></p>}
      <button type="submit" className="ec-bouton ec-bouton--seul">Enregistrer la sortie</button>
      {message.texte && <p className={message.erreur ? 'ec-petit ec-erreur-texte' : 'ec-petit'} role={message.erreur ? 'alert' : 'status'}>{message.texte}</p>}
    </form>
  )
}

