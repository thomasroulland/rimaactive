// Bilans du coaché (Marie, 3 décembre 2026) : le bilan initial reprend son Word « Bilan initial coaching sportif »
// (6 parties et 6 questions santé), rempli par Marie au premier échange puis figé ; un bilan court à chaque fin de bloc
// (6 points validés pendant l'entretien). Rangés dans utilisateurs/{uid}/bilans (coach seulement), avec `genre`.
import { regularite } from './calculs.js'

// [clé, question, sorte] ; sorte : 'texte' (une ligne), 'long' (quelques lignes), 'note' (sur 10)
export const BILAN_INITIAL = [
  { titre: '1. Lui / Elle', questions: [['age', 'Âge', 'texte'], ['metier', 'Métier (assis, debout, physique)', 'texte'], ['formule', 'Formule sélectionnée', 'texte'], ['lieu', 'Lieu d’entraînement', 'texte']] },
  { titre: '2. Son projet', questions: [['objectif', 'Objectif concret et mesurable', 'long'], ['mesure', 'Comment mesurer ses progrès', 'long'], ['echeance', 'Échéance particulière', 'texte']] },
  { titre: '3. Son sport', questions: [['activites', 'Activités actuelles (quoi, fréquence)', 'long'], ['passe', 'Passé sportif', 'long']] },
  { titre: '4. Son corps', questions: [['zone', 'Zone qui gêne (où, depuis quand)', 'long'], ['zoneNote', 'Gêne sur 10', 'note'], ['blessure', 'Ancienne blessure ou opération', 'long'], ['suivi', 'Suivi(e) par un professionnel de santé', 'texte']] },
  { titre: '5. Sa semaine d’entraînement', questions: [['nbSeances', 'Nombre de séances souhaitées', 'texte'], ['creneaux', 'Jours et créneaux', 'texte'], ['autres', 'Autres activités planifiées', 'texte'], ['materiel', 'Matériel à disposition', 'long']] },
  { titre: '6. Son adhérence', questions: [['aime', 'Exercices qu’il/elle aime', 'long'], ['deteste', 'Exercices qu’il/elle déteste', 'long'], ['motive', 'Ce qui le/la motive', 'long'], ['sommeil', 'Sommeil sur 10', 'note'], ['stress', 'Stress sur 10', 'note'], ['energie', 'Énergie générale sur 10', 'note']] },
]
export const QUESTIONS_SANTE = [
  ['cardiaque', 'Problème cardiaque, hypertension ou maladie chronique ?'],
  ['poitrine', 'Douleur dans la poitrine au repos ou à l’effort ?'],
  ['vertiges', 'Vertiges ou perte de connaissance ?'],
  ['medicaments', 'Médicaments ou traitements en cours ?'],
  ['articulations', 'Problème d’os, d’articulation, de muscle, de ligament ou de tendon ?'],
  ['grossesse', 'Enceinte ou accouchement dans les 12 derniers mois ?'],
]
// Bilan de fin de bloc : les 6 points (le % de séances faites est calculé)
export const BILAN_FIN_BLOC = [
  ['objectif', 'Objectif : où en est-il ?', 'long'],
  ['zone', 'Zone qui gêne', 'long'], ['zoneNote', 'Gêne sur 10', 'note'],
  ['aime', 'Exercices aimés', 'long'], ['deteste', 'Exercices détestés', 'long'],
  ['sommeil', 'Sommeil sur 10', 'note'], ['stress', 'Stress sur 10', 'note'], ['energie', 'Énergie sur 10', 'note'],
  ['changer', 'Ce qu’on change pour le bloc suivant', 'long'],
]

// Séances faites sur un bloc, en % (séances comptées du programme, terminées) : { faites, prevues, pct }
export function tauxSeances(programme, seances) {
  const faites = new Set((seances ?? []).filter((s) => s.statut === 'terminée' && s.programme === programme?.id).map((s) => s.seance))
  const r = regularite(programme, faites)
  const prevues = r.reduce((t, x) => t + x.prevues, 0)
  const nb = r.reduce((t, x) => t + x.faites, 0)
  return { faites: nb, prevues, pct: prevues ? Math.round((nb / prevues) * 100) : 0 }
}

// Une note sur 10 valide : '' ou un entier de 0 à 10
export const noteValide = (v) => String(v ?? '').trim() === '' || /^(10|[0-9])$/.test(String(v).trim())

// Nettoie les réponses saisies (textes coupés, notes vérifiées, santé : 'oui' | 'non' | '')
export function reponsesPropres(reponses, questions) {
  const out = {}
  for (const [cle, , sorte] of questions) {
    const v = String(reponses?.[cle] ?? '').trim().slice(0, 2000)
    out[cle] = sorte === 'note' ? (noteValide(v) ? v : '') : v
  }
  return out
}
export const questionsInitial = () => BILAN_INITIAL.flatMap((p) => p.questions)
