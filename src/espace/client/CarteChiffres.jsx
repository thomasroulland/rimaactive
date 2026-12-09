import { valeurChiffre } from '../donnees/chiffres.js'

// Carte noire de « Ma progression » (proposition A, Marie, 25 novembre 2026) : le premier chiffre en grand,
// les deux autres en dessous. Les 3 chiffres sont choisis par Marie pour chaque coaché (26 novembre 2026).
// Aussi montrée en aperçu dans la fiche du coaché, côté coach.
export default function CarteChiffres({ cles, ctx, etiquette }) {
  const [grand, ...petits] = cles.map((c) => ({ cle: c, ...valeurChiffre(c, ctx) }))
  // plus de « — » (Marie, 1er décembre 2026) : sans données, une phrase qui dit quand le chiffre arrivera
  return (
    <section className="ec-prog-noire" aria-label="Chiffres clés">
      <p className="ec-prog-noire__lab">{etiquette}</p>
      {grand.valeur === '—'
        ? <p className="ec-prog-noire__sous ec-prog-noire__attente">{grand.libelle}</p>
        : <>
          <p className="ec-prog-noire__grand">{grand.valeur}{grand.cle === 'seances' ? <small> {grand.libelle}</small> : grand.unite && <small>{grand.unite}</small>}</p>
          {grand.cle !== 'seances' && <p className="ec-prog-noire__sous">{grand.libelle}</p>}
        </>}
      {grand.barre !== undefined && <span className="ec-prog-noire__barre" aria-hidden="true"><span style={{ width: `${Math.round(grand.barre * 100)}%` }} /></span>}
      <div className="ec-prog-noire__duo">
        {petits.map((c) => (
          c.valeur === '—'
            ? <p key={c.cle} className="est-attente"><span>{c.libelle}</span></p>
            : <p key={c.cle}><b>{c.valeur}{c.unite && ` ${c.unite}`}</b><span>{c.libelle}</span></p>
        ))}
      </div>
    </section>
  )
}
