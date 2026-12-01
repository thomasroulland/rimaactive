// Étape 3 de la refonte (30 novembre 2026, Marie) : sous chaque exercice de l'éditeur de séance, ce que la personne a fait
// la semaine d'avant sur le même exercice, pour programmer la suite. Calcul pur, rien n'est stocké.
import { casesExercice } from './ecarts.js'
import { estEnSeries } from './seances.js'

const nombres = (v) => (String(v ?? '').match(/\d+(?:[.,]\d+)?/g) ?? []).map((x) => parseFloat(x.replace(',', '.')))

// La séance de la semaine d'avant : même place, sinon même titre. En S1 : dernière semaine du bloc précédent.
function seanceAvant({ programme, programmes, s, se }) {
  const actuelle = programme?.semaines?.[s]?.seances?.[se]
  if (!actuelle) return null
  let prog = programme
  let semaine = s - 1
  let libelle = `Semaine ${s}`
  if (s === 0) {
    // le bloc d'avant : publié de préférence (pas une copie restée en brouillon)
    const avant = (programmes ?? []).filter((p) => p.id !== programme.id && p.debut && programme.debut && p.debut < programme.debut)
    const plusRecent = (liste) => liste.reduce((m, p) => (!m || p.debut > m.debut ? p : m), null)
    prog = plusRecent(avant.filter((p) => p.statut === 'publié')) ?? plusRecent(avant)
    if (!prog?.semaines?.length) return null
    semaine = prog.semaines.length - 1
    libelle = `Bloc précédent, semaine ${semaine + 1}`
  }
  const liste = prog.semaines[semaine]?.seances ?? []
  const meme = liste[se] && liste[se].titre === actuelle.titre ? liste[se] : liste.find((x) => x.titre && x.titre === actuelle.titre) ?? liste[se]
  return meme ? { prog, seance: meme, libelle } : null
}

// Map(id de l'exercice de la séance ouverte → { libelle, series, mesure, charge : { v, bas }, rpe : { v, haut }, note })
export function faitSemaineAvant({ programme, programmes, seances, s, se }) {
  const resultat = new Map()
  const avant = seanceAvant({ programme, programmes, s, se })
  if (!avant) return resultat
  const sf = (seances ?? []).filter((x) => x.statut === 'terminée' && x.programme === avant.prog.id && x.seance === avant.seance.id)
    .reduce((m, x) => (!m || (x.date ?? '') > (m.date ?? '') ? x : m), null)
  if (!sf) return resultat
  const precedents = (avant.seance.blocs ?? []).filter((b) => estEnSeries(b.format)).flatMap((b) => b.elements ?? [])
  const actuels = (programme.semaines[s].seances[se].blocs ?? []).filter((b) => estEnSeries(b.format)).flatMap((b) => b.elements ?? [])
  for (const el of actuels) {
    const prec = precedents.find((p) => el.exoId && p.exoId === el.exoId) ?? precedents.find((p) => p.nom && p.nom === el.nom)
    const lignes = (sf.series?.[prec?.id] ?? []).filter((l) => l && l.fait !== false)
    if (!prec || lignes.length === 0) continue
    const [series, mesure, charge] = casesExercice(prec, lignes)
    const rpes = [...new Set(lignes.map((l) => String(l.rpe ?? '').trim()).filter(Boolean))]
    const rpe = rpes.length ? rpes[rpes.length - 1] : ''
    const vise = nombres(prec.rpe)
    resultat.set(el.id, {
      libelle: avant.libelle,
      series: { v: series.fait, bas: series.etat === 'moins' },
      mesure: { v: mesure.fait, bas: mesure.etat === 'moins' },
      charge: { v: charge.fait, bas: charge.etat === 'moins' },
      rpe: { v: rpe, haut: Boolean(rpe && vise.length && nombres(rpe)[0] > Math.max(...vise)) },
      note: String(sf.notes?.[prec.id] ?? '').trim(),
    })
  }
  return resultat
}
