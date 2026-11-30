// Brouillon d'un programme déjà envoyé (30 novembre 2026, demande de Marie) : ses retouches restent invisibles pour le coaché
// jusqu'à « Envoyer ». Le brouillon est un document de la collection `modeles`, réservée au coach par les règles :
// modeles/brouillon_{idDuProgramme}, avec genre 'brouillon'. Les listes de modèles l'ignorent.

export const idBrouillon = (programmeId) => `brouillon_${programmeId}`
export const estBrouillon = (modele) => modele?.genre === 'brouillon'
export const sansBrouillons = (liste) => (liste ?? []).filter((m) => !estBrouillon(m))

// Copie à enregistrer : seulement ce que Marie retouche (nom, début, semaines)
export function versBrouillon(programme) {
  return { genre: 'brouillon', programme: programme.id, nom: programme.nom ?? '', debut: programme.debut ?? '', semaines: programme.semaines ?? [] }
}

// Texte comparable d'une valeur : clés triées (l'ordre des clés d'un document Firestore n'est pas garanti)
// et blocs vides ignorés (ils ne sont jamais envoyés)
function texteStable(v) {
  if (Array.isArray(v)) return `[${v.map(texteStable).join(',')}]`
  if (v && typeof v === 'object') {
    return `{${Object.keys(v).sort().filter((k) => !(k === 'blocs' && Array.isArray(v[k])))
      .map((k) => `${JSON.stringify(k)}:${texteStable(v[k])}`).join(',')}${Array.isArray(v.blocs) ? `,"blocs":${texteStable(v.blocs.filter((b) => (b.elements ?? []).length > 0))}` : ''}}`
  }
  return JSON.stringify(v ?? null)
}

// Nombre de changements entre le brouillon et la version envoyée : séances ajoutées, retirées ou modifiées (par identifiant),
// une par semaine ajoutée ou retirée, une pour le nom, une pour la date de début. 0 : rien à envoyer.
export function nbChangements(brouillon, envoye) {
  const seances = (p) => {
    const m = new Map()
    for (const w of p?.semaines ?? []) for (const s of w.seances ?? []) m.set(s.id, texteStable(s))
    return m
  }
  const a = seances(brouillon)
  const b = seances(envoye)
  let n = Math.abs((brouillon?.semaines ?? []).length - (envoye?.semaines ?? []).length)
  if ((brouillon?.nom ?? '') !== (envoye?.nom ?? '')) n += 1
  if ((brouillon?.debut ?? '') !== (envoye?.debut ?? '')) n += 1
  for (const [id, s] of a) if (b.get(id) !== s) n += 1
  for (const id of b.keys()) if (!a.has(id)) n += 1
  return n
}
