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

// Nombre de changements entre le brouillon et la version envoyée : séances ajoutées, retirées ou modifiées (par identifiant),
// plus une par semaine ajoutée ou retirée. 0 : rien à envoyer.
export function nbChangements(brouillon, envoye) {
  const seances = (p) => {
    const m = new Map()
    for (const w of p?.semaines ?? []) for (const s of w.seances ?? []) m.set(s.id, JSON.stringify(s))
    return m
  }
  const a = seances(brouillon)
  const b = seances(envoye)
  let n = Math.abs((brouillon?.semaines ?? []).length - (envoye?.semaines ?? []).length)
  for (const [id, s] of a) if (b.get(id) !== s) n += 1
  for (const id of b.keys()) if (!a.has(id)) n += 1
  return n
}
