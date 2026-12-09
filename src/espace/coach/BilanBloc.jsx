// « Bilan du bloc » (maquette A validée par Marie, 8 décembre 2026) : tout ce que la personne a fait sur un programme,
// exercice par exercice et semaine par semaine, pour analyser le bloc et préparer le suivant.
import { Fragment } from 'react'
import { Link, useParams } from 'react-router-dom'
import { useCoache } from './EnteteCoache.jsx'
import { bilanBloc, rpeNombre } from '../donnees/bilanBloc.js'
import { fr } from '../donnees/seances.js'
import { Trophee } from '../client/FinDeSeance.jsx'
import { frNombre } from '../donnees/resume.js'
import { ajoutJours, aujourdhuiIso } from '../donnees/calculs.js'

const dateCourte = (iso) => new Date(`${iso}T12:00:00`).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' })
const classeRpe = (v) => { const n = Math.round(rpeNombre(v)); return n ? `bb-rpe bb-rpe--${Math.min(10, n)}` : 'bb-rpe' }
const tonnes = (kg) => (kg >= 10000 ? `${fr(Math.round(kg / 100) / 10)} t` : `${frNombre(kg)} kg`)

function Case({ c, passee }) {
  // séance pas faite : « non faite » une fois sa semaine passée, sinon « pas encore faite »
  if (c.fait === null) return passee ? <span className="bb-manque">non faite</span> : <span className="bb-vide">pas encore faite</span>
  if (c.pasFaite) return <span className="bb-manque">non faite</span>
  if (c.autre) return <b className={c.manque ? 'bb-manque' : ''}>{c.fait}</b>
  return (
    <b>
      {c.fait.map((f, i) => (
        <span key={i}>{i > 0 && '-'}<span className={f.manque ? 'bb-manque' : ''}>{f.texte}{f.charge && ` × ${f.charge}`}</span></span>
      ))}
      {c.chargeCommune && <> · <span className={c.chargeMoins ? 'bb-manque' : ''}>{c.chargeCommune} kg</span></>}
      {c.seriesManquees > 0 && <span className="bb-manque"> ({c.seriesManquees} série{c.seriesManquees > 1 ? 's' : ''} en moins)</span>}
    </b>
  )
}

export default function BilanBloc() {
  const { programmeId } = useParams()
  const { client, programmes, seances } = useCoache()
  if (programmes === null || seances === null) return <p className="espace-texte" role="status">Chargement…</p>
  const programme = programmes.find((p) => p.id === programmeId)
  if (!programme) return <p className="espace-texte">Ce programme n’existe plus. <Link to="..">Retour au programme</Link></p>
  const b = bilanBloc(programme, seances, seances)
  const n = b.nbSemaines
  const fin = programme.debut ? ajoutJours(programme.debut, n * 7 - 1) : ''
  const r = b.resume
  const sem = Array.from({ length: n }, (_, i) => i)
  const passee = (i) => Boolean(programme.debut) && ajoutJours(programme.debut, (i + 1) * 7) <= aujourdhuiIso()

  return (
    <div className="bb">
      <div className="bb-tete">
        <div>
          <p className="bb-surtitre">Bilan du bloc</p>
          <h2 className="bb-titre">{programme.nom || 'Programme sans nom'}</h2>
          <p className="bb-dates">{n} semaine{n > 1 ? 's' : ''}{programme.debut ? ` · du ${dateCourte(programme.debut)} au ${dateCourte(fin)}` : ''}</p>
        </div>
        <Link to={`../programme?programme=${programme.id}`} className="lien-souligne">Voir le programme</Link>
      </div>

      <div className="bb-resume">
        {/* le nombre seulement, jamais « sur 9 » ; pas de RPE visé (Marie, 9 décembre 2026) */}
        <div className="bb-chiffre"><p>Séances faites</p><b>{r.faites}</b></div>
        <div className="bb-chiffre"><p>RPE moyen</p><b>{r.rpeMoyen !== null ? fr(r.rpeMoyen) : '–'}</b></div>
        <div className="bb-chiffre"><p>Tonnage total</p><b>{r.tonnage > 0 ? tonnes(r.tonnage) : '–'}</b>
          {r.evolution && <small><span className={r.evolution.pourcent >= 0 ? 'bb-haut' : 'bb-bas'}>{r.evolution.pourcent >= 0 ? '▲' : '▼'} {Math.abs(r.evolution.pourcent)} %</span> de la semaine {r.evolution.de} à la semaine {r.evolution.a}</small>}</div>
        <div className="bb-chiffre"><p>Records battus</p><b className={r.records.length ? 'bb-verm' : ''}>{r.records.length}</b></div>
      </div>

      {r.faites === 0 && <p className="espace-aide">{client.prenom || 'Votre coaché'} n’a pas encore terminé de séance de ce programme.</p>}

      <div className="bb-tableau-cadre">
        <table className="bb-tableau">
          <thead>
            <tr><th scope="col" className="bb-col-exo">Exercice</th><th scope="col" className="bb-col-lab" aria-label="Ligne" />
              {sem.map((i) => <th key={i} scope="col">Semaine {i + 1}</th>)}<th scope="col">Bilan</th></tr>
          </thead>
          {b.lignes.map((l, li) => {
            // plus de ligne « Prévu » ni de RPE visé : ce qui a été fait et le RPE ressenti (Marie, 9 décembre 2026)
            const rangs = l.autre ? ['Fait', 'RPE'] : ['Fait', 'RPE', 'Tonnage']
            const titreSeance = b.seances[l.seance - 1]?.titre
            const nouvelleSeance = li === 0 || b.lignes[li - 1].seance !== l.seance
            return (
              <Fragment key={l.cle}>
              {nouvelleSeance && (
                <tbody className="bb-seance"><tr><th scope="colgroup" colSpan={n + 3}>{titreSeance && /^séance\b/i.test(titreSeance) ? titreSeance : `Séance ${l.seance}${titreSeance ? ` · ${titreSeance}` : ''}`}</th></tr></tbody>
              )}
              <tbody className="bb-groupe">
                {rangs.map((rang, k) => (
                  <tr key={rang}>
                    {k === 0 && <th scope="rowgroup" rowSpan={rangs.length} className="bb-col-exo"><span className="bb-exo">{l.nom}{l.record && <span className="bb-coupe" title="Record battu pendant le bloc"><Trophee /><span className="sr-only"> (record battu)</span></span>}</span>{l.sousTitre && <small>{l.sousTitre}</small>}</th>}
                    <td className="bb-col-lab">{rang}</td>
                    {sem.map((i) => {
                      const cases = l.semaines[i]
                      if (!cases.length) return <td key={i} className="bb-c bb-vide">–</td>
                      return (
                        <td key={i} className="bb-c">
                          {cases.map((c, j) => (
                            <div key={j} className="bb-occ">
                              {rang === 'Fait' && <Case c={c} passee={passee(i)} />}
                              {rang === 'RPE' && (c.rpe ? <span className={classeRpe(c.rpe)}>{fr(c.rpe)}</span> : <span className="bb-vide">–</span>)}
                              {rang === 'Tonnage' && <span className="bb-ton">{c.tonnage > 0 ? `${frNombre(Math.round(c.tonnage))} kg` : '–'}</span>}
                            </div>
                          ))}
                        </td>
                      )
                    })}
                    {k === 0 && (
                      <td rowSpan={rangs.length} className="bb-c bb-bilan">
                        {l.bilan?.charge !== null && l.bilan?.charge !== undefined && <b className={l.bilan.charge >= 0 ? 'bb-haut' : 'bb-bas'}>{l.bilan.charge >= 0 ? '▲ +' : '▼ '}{fr(l.bilan.charge)} kg</b>}
                        {l.bilan?.rpe && <small>RPE {fr(l.bilan.rpe[0])} → {fr(l.bilan.rpe[1])}</small>}
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
              </Fragment>
            )
          })}
        </table>
      </div>

      {b.commentaires.length > 0 && (
        <section className="bb-coms" aria-labelledby="bb-coms">
          <h3 id="bb-coms" className="bb-coms__titre">Ses commentaires</h3>
          <ul>{b.commentaires.map((c, i) => <li key={i}><i>Semaine {c.semaine} · {c.quoi}</i>« {c.texte} »</li>)}</ul>
        </section>
      )}
    </div>
  )
}
