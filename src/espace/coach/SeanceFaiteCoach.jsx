import { comparerSeance, detailSeries, bilanSeance } from '../donnees/ecarts.js'
import { nomBloc } from '../donnees/programme.js'
import { enDuree, estEnSeries, resumeFormat, fr, parCote, texteDuree, texteRepos } from '../donnees/seances.js'
import { frNombre } from '../donnees/resume.js'
import PhotoStockee from './PhotoStockee.jsx'
import { groupesTours, tableauTours } from '../donnees/tours.js'

// Séance faite, vue du coach (maquette de Thomas, 16 novembre 2026) : la même page que la création de séance, en lecture seule.
// À gauche le bilan (séries, effort, ressenti, commentaire pour le coaché) ; à droite les blocs, une ligne par exercice avec
// ce que le coaché a fait, le prévu en petit dessous quand c'est différent, et un verdict. Un clic sur la ligne ouvre le détail série par série.

const VERDICTS = {
  prevu: ['Comme prévu', 'ok'], plus: ['Plus lourd', 'pl'], moins: ['Moins', 'mo'], 'pas-fait': ['Pas fait', 'pas'], retire: ['Retiré', 'pas'],
}

function Pastille({ statut }) {
  const [texte, cl] = VERDICTS[statut] ?? VERDICTS.prevu
  return <span className={`sf-verdict sf-verdict--${cl}`}><i aria-hidden="true" />{texte}</span>
}

// Un exercice en séries (30 novembre 2026, Marie) : en face, ce qu'elle avait programmé et ce que la personne a fait.
// Le RPE est noté une fois par exercice (toutes les séries) : il s'affiche une seule fois.
function LigneSerie({ el, code, lignes, verdict, photo, note = '' }) {
  const detail = detailSeries(el, lignes)
  const rpe = detail.map((d) => d.rpe).find(Boolean) ?? ''
  const duree = enDuree(el)
  const mesure = duree ? texteDuree(el.reps, el) : String(el.reps ?? '').trim()
  const charge = String(el.charge ?? '').trim()
  const programme = [
    [parCote(el, String(el.series ?? '').trim() && mesure ? `${String(el.series).trim()} × ${mesure}` : mesure), charge && `${fr(charge)} kg`].filter(Boolean).join(' · '),
    [String(el.rpe ?? '').trim() && `RPE ${el.rpe}`, String(el.tempo ?? '').trim() && `tempo ${el.tempo}`, texteRepos(el.repos) && `repos ${texteRepos(el.repos)}`].filter(Boolean).join(' · '),
  ]
  return (
    <li className="sf-ligne">
      <div className="sf-ligne__principal sf-ligne__principal--duo">
        <PhotoStockee chemin={photo} alt="" classe="espace-vignette" />
        <p className="sf-ligne__nom"><span className="es2-code" aria-hidden="true">{code}</span> {el.nom}</p>
        <Pastille statut={verdict} />
      </div>
      <div className="sf-duo">
        <div className="sf-duo__case">
          <p className="sf-duo__lib">Programmé</p>
          <p className="sf-duo__gros">{programme[0] || '—'}</p>
          {programme[1] && <p className="sf-duo__petit">{programme[1]}</p>}
        </div>
        <div className="sf-duo__case sf-duo__case--fait">
          <p className="sf-duo__lib">Fait</p>
          {detail.some((d) => d.etat !== 'non-faite')
            ? <p className="sf-duo__series">{detail.map((d) => <span key={d.n} className={`sf-serie sf-serie--${d.etat}`}>{d.etat === 'non-faite' ? 'non faite' : d.fait || 'fait'}</span>)}</p>
            : <p className="sf-duo__gros">Pas fait</p>}
          {rpe && <p className="sf-duo__petit"><b>RPE {rpe}</b></p>}
        </div>
      </div>
      {note && <p className="sf-detail__note">« {note} »</p>}
    </li>
  )
}

export function TableauTours({ bloc, resultat }) {
  const lignes = tableauTours(bloc, resultat)
  const els = bloc.elements ?? []
  return (
    <table className="sf-tours">
      {/* exercices enchaînés : une seule colonne « Temps du tour » (Marie, 26 décembre 2026) */}
      <thead><tr><th scope="col">Tour</th>{groupesTours(bloc).map(({ exos }) => {
        const el = els[exos[0]]
        return <th key={el.id} scope="col">{exos.length > 1 ? 'Temps du tour' : `${el.nom}${String(el.reps ?? '').trim() ? ` · ${texteDuree(el.reps, el)}` : ''}`}</th>
      })}</tr></thead>
      <tbody>{lignes.map((l) => <tr key={l.tour}><th scope="row">{l.tour}</th>{l.valeurs.map((v, i) => <td key={i}>{v || '—'}</td>)}</tr>)}</tbody>
    </table>
  )
}

// Circuits et formats chronométrés (refait le 9 décembre 2026, Marie) : la même disposition que les exercices en séries,
// « Programmé » à gauche (le format, puis les exercices), « Fait » à droite (tours, charges notées, RPE du bloc, note).
function LigneAutre({ bloc, ligne, series, resultat }) {
  const r = resultat ?? {}
  const els = bloc.elements ?? []
  const prevuEl = (el) => [String(el.reps ?? '').trim() && (enDuree(el) ? texteDuree(el.reps, el) : `${String(el.reps).trim()} rép.`),
    String(el.charge ?? '').trim() && `${fr(String(el.charge).trim())} kg`].filter(Boolean).join(' · ')
  // les charges notées par le coaché, exercice par exercice (Marie, 27 novembre 2026)
  const charges = els.map((el) => [el.id, el.nom, String(series?.[el.id]?.[0]?.charge ?? '').trim()]).filter(([, , c]) => c)
  const rpe = String(r.rpe ?? '').trim()
  const note = String(r.note ?? '').trim()
  const fait = ligne.statut === 'pas-fait' ? 'Pas fait' : ligne.fait === 'validé' ? 'Fait en entier' : ligne.fait
  return (
    <li className="sf-ligne sf-ligne--circuit">
      <div className="sf-duo">
        <div className="sf-duo__case">
          <p className="sf-duo__lib">Programmé</p>
          <p className="sf-duo__gros">{resumeFormat(bloc)}</p>
          {els.length > 0 && (
            <ul className="sf-circuit">{els.map((el) => <li key={el.id}><b>{el.nom}</b>{prevuEl(el) && <span>{prevuEl(el)}</span>}</li>)}</ul>
          )}
        </div>
        <div className="sf-duo__case sf-duo__case--fait">
          <p className="sf-duo__lib sf-duo__lib--verdict">Fait <Pastille statut={ligne.statut} /></p>
          <p className="sf-duo__gros">{fait}</p>
          {ligne.ecart && ligne.statut === 'moins' && <p className="sf-duo__petit">{ligne.ecart}</p>}
          {charges.length > 0 && <p className="sf-duo__series sf-circuit__charges">{charges.map(([id, n, c]) => <span key={id} className="sf-serie">{n} · {fr(c)} kg</span>)}</p>}
          {rpe && <p className="sf-duo__petit"><b>RPE {fr(rpe)}</b></p>}
        </div>
      </div>
      {note && <p className="sf-detail__note">« {note} »</p>}
      {/* Tours chronométrés : le détail tour par tour (temps des exercices chronométrés, mètres ou répétitions notés) */}
      {bloc.format === 'tours' && <TableauTours bloc={bloc} resultat={resultat} />}
    </li>
  )
}

export default function SeanceFaiteCoach({ seance, sf, prenom, banque, rpeVise, semaine, numero, commenter }) {
  const cmp = comparerSeance(seance, sf)
  const parCle = new Map(cmp.lignes.map((l) => [l.cle, l]))
  const bilan = bilanSeance(seance, sf)
  const blocs = seance.blocs ?? []
  const date = sf?.date ? new Date(`${sf.date}T12:00:00`).toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' }) : ''
  // en rouge seulement au-dessus d'un RPE prévu noté (« 7-8 » : la borne haute)
  const vise = Math.max(...String(rpeVise ?? '').replace(',', '.').split('-').map(Number).filter((x) => !Number.isNaN(x) && x > 0), 0)
  const rpeHaut = (v) => vise > 0 && v > vise
  const rpeSeance = bilan.rpeMoyen ?? (Number.isFinite(sf?.effort) ? sf.effort : null)
  const photoDe = (e) => e.photos?.[0] || (banque ?? []).find((x) => x.id === e.exoId)?.photos?.[0]

  return (
    <div className="espace-seance es2 sf">
      <aside className="sf-bilan" aria-label="Bilan de la séance">
        <h2>Bilan de la séance</h2>
        {/* en haut, bien visibles : RPE et commentaire de la séance (30 novembre 2026, Marie) */}
        <dl className="sf-bilan__liste">
          {/* une seule ligne : moyenne des RPE notés pendant la séance / RPE visé par Marie (18 décembre 2026) ;
              séances plus anciennes sans RPE d'exercice : l'effort noté à la fin */}
          {rpeSeance !== null && (
            <div className={rpeHaut(rpeSeance) ? 'est-haut' : ''}>
              <dt>RPE moyen de la séance</dt><dd>{fr(rpeSeance)}<small>{` / ${rpeVise ? fr(rpeVise) : '10'}`}</small></dd>
            </div>
          )}
        </dl>
        {(sf?.ressenti || sf?.commentaire) && (
          <div className="sf-bilan__mot">
            {/* le ressenti en clair, pas seulement dans la petite ligne (sinon la case jaune paraît vide) */}
            <em>{prenom || 'Le coaché'}</em>
            {sf.ressenti && <p className="sf-bilan__ressenti">Ressenti : {sf.ressenti}</p>}
            {sf.commentaire && <p>« {sf.commentaire} »</p>}
          </div>
        )}
        {/* plus de « Votre commentaire pour … » : Marie écrit par WhatsApp ou message (30 novembre 2026) */}
      </aside>

      <section className="es2__seance" aria-label="Ce qui était prévu et ce qui a été fait">
        <div className="sf-tete">
          <p className="sf-tete__infos">{[`Faite ${date}`.trim(), semaine ? `semaine ${semaine}` : '', seance.lieu, seance.duree ? `${seance.duree} min prévues` : ''].filter(Boolean).join(' · ')}</p>
        </div>
        {blocs.map((b) => {
          const serie = estEnSeries(b.format)
          return (
            <section key={b.id} className="es2-bloc sf-bloc" aria-labelledby={`sfb-${b.id}`} data-format="series">
              <div className="es2-bloc__tete">
                <div className="es2-nom"><h2 id={`sfb-${b.id}`} className="es2-nom__titre"><span className="es2-lettre" aria-hidden="true">{b.lettre}</span>{nomBloc(b)}</h2></div>
                <span className="sf-lecture">🔒 lecture seule</span>
              </div>
              <ol className="es2-lignes">
                {serie
                  ? (b.elements ?? []).map((el, i) => (
                    <LigneSerie key={el.id} el={el} code={`${b.lettre}${i + 1}`} lignes={sf?.series?.[el.id] ?? []} verdict={parCle.get(el.id)?.statut ?? 'pas-fait'} photo={photoDe(el)} note={String(sf?.notes?.[el.id] ?? '').trim()} />
                  ))
                  : parCle.get(b.id) && <LigneAutre bloc={b} ligne={parCle.get(b.id)} series={sf?.series} resultat={sf?.blocs?.[b.id]} />}
              </ol>
            </section>
          )
        })}
        {cmp.lignes.some((l) => l.statut === 'retire') && (
          <p className="espace-aide">{cmp.lignes.filter((l) => l.statut === 'retire').length} exercice(s) noté(s) par {prenom || 'le coaché'} ont été retirés du programme depuis.</p>
        )}
        {(() => {
          // pas de « 0 kg soulevés » pour une séance sans charges (circuit, cardio) : 1er décembre 2026
          const kg = Math.round(Object.values(sf?.series ?? {}).flat().reduce((t, x) => t + ((x?.fait !== false ? (parseFloat(String(x?.charge).replace(',', '.')) || 0) * (parseFloat(String(x?.reps).replace(',', '.')) || 0) : 0)), 0))
          return <p className="sf-total">{[numero ? `Séance ${numero}` : '', kg > 0 ? `${frNombre(kg)} kg soulevés` : ''].filter(Boolean).join(' · ')}</p>
        })()}
      </section>
    </div>
  )
}
