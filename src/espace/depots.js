// Lectures et écritures Firestore / API de l'espace. Parties utilisateurs (tâche 6).
import { addDoc, collection, deleteDoc, doc, limit, onSnapshot, orderBy, query, where, updateDoc, setDoc, getDoc, getDocs, serverTimestamp, writeBatch } from 'firebase/firestore'
import { ref, uploadBytes, deleteObject, getDownloadURL } from 'firebase/storage'
import { sendPasswordResetEmail } from 'firebase/auth'
import { auth, db, stockage } from './firebase.js'
import { semaineCourante, aujourdhuiIso } from './donnees/calculs.js'
import { reduireImage } from './donnees/photos.js'
import { contenuNotes, contenuFin, contenuCorrection } from './donnees/seances.js'
import { idBrouillon, sansBrouillons, versBrouillon } from './donnees/brouillon.js'

// Appelle une route /api/... avec le jeton du coach. Renvoie { statut, donnees } ; ne lève que si le réseau échoue.
export async function appelerApi(chemin, corps) {
  const jeton = await auth.currentUser?.getIdToken()
  if (!jeton) { const e = new Error('non-connecte'); e.code = 'auth/requires-recent-login'; throw e }
  const reponse = await fetch(chemin, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${jeton}` },
    body: JSON.stringify(corps),
  })
  let donnees = null
  try { donnees = await reponse.json() } catch { /* 204 : pas de corps */ }
  return { statut: reponse.status, donnees }
}

// Programme « en cours » d'un client : le programme publié dont le début est le plus récent
export function programmeEnCours(programmes, aujourdhui) {
  const publies = programmes.filter((p) => p.statut === 'publié')
  if (publies.length === 0) return null
  const passes = publies.filter((p) => p.debut <= aujourdhui).sort((a, b) => b.debut.localeCompare(a.debut))
  const p = passes[0] ?? publies.sort((a, b) => a.debut.localeCompare(b.debut))[0]
  const nb = p.semaines?.length ?? 0
  return { id: p.id, nom: p.nom, debut: p.debut, nbSemaines: nb, semaine: semaineCourante(p.debut, aujourdhui, nb) }
}

// Écoute en direct la liste des clients et leur programme en cours.
// rappel([{ uid, prenom, nom, email, statut, nbProgrammes, programme: null | { nom, semaine, nbSemaines, debut } }])
export function ecouterClients(rappel, erreur) {
  let clients = null
  let programmes = null
  const emettre = () => {
    if (!clients || !programmes) return
    const aujourdhui = aujourdhuiIso()
    rappel(
      clients
        .map((c) => {
          const siens = programmes.filter((p) => p.client === c.uid)
          return { ...c, nbProgrammes: siens.length, programme: programmeEnCours(siens, aujourdhui) }
        })
        .sort((a, b) => `${a.prenom} ${a.nom}`.localeCompare(`${b.prenom} ${b.nom}`, 'fr')),
    )
  }
  const arretClients = onSnapshot(
    query(collection(db, 'utilisateurs'), where('role', '==', 'client')),
    (s) => { clients = s.docs.map((d) => ({ uid: d.id, ...d.data() })); emettre() },
    erreur,
  )
  const arretProgrammes = onSnapshot(
    collection(db, 'programmes'),
    (s) => { programmes = s.docs.map((d) => ({ id: d.id, ...d.data() })); emettre() },
    erreur,
  )
  return () => { arretClients(); arretProgrammes() }
}

// Crée le compte puis envoie l'e-mail « choisissez votre mot de passe ».
// Renvoie { uid } ou, si l'adresse existe déjà, { dejaInvite: true, uid }.
export async function inviterClient({ prenom, nom, email }) {
  const { statut, donnees } = await appelerApi('/api/inviter', { prenom, nom, email })
  if (statut === 409) return { dejaInvite: true, uid: donnees?.uid }
  if (statut === 400) { const e = new Error('champs'); e.code = 'api/champs'; throw e }
  if (statut !== 201) { const e = new Error('api'); e.code = `api/${statut}`; throw e }
  // l'e-mail du site (lien de 7 jours) est parti ; sinon (envoi pas encore configuré) l'e-mail Firebase, lien d'une heure
  if (!donnees?.envoye) await sendPasswordResetEmail(auth, email.trim().toLowerCase())
  return { uid: donnees.uid }
}

// Relance (bouton « Relancer l'invitation ») : nouvel e-mail avec un nouveau lien de 7 jours ; l'ancien lien ne marche plus.
export async function renvoyerInvitation(uid, email) {
  const { statut, donnees } = await appelerApi('/api/relancer-invitation', { uid })
  if (statut === 409) { const e = new Error('deja-actif'); e.code = 'api/deja-actif'; throw e }
  if (statut !== 200) { const e = new Error('api'); e.code = `api/${statut}`; throw e }
  if (!donnees?.envoye) await sendPasswordResetEmail(auth, (donnees?.email ?? email).trim().toLowerCase())
  return { email: donnees?.email ?? email }
}

// Le client accepte l'accord : les règles n'autorisent que ces deux champs, une seule fois.
export async function donnerAccord(uid) {
  await updateDoc(doc(db, 'utilisateurs', uid), { accordSante: serverTimestamp(), statut: 'actif' })
}

export async function supprimerClient(uid) {
  const { statut, donnees } = await appelerApi('/api/supprimer-client', { uid })
  if (statut !== 204) {
    const e = new Error('api')
    e.code = donnees?.code === 'configuration' ? 'api/configuration' : `api/${statut}`
    throw e
  }
}

// ---------- Banque d'exercices (tâche 7) ----------
const urls = new Map()

// Écoute en direct la banque : rappel([{ id, nom, consignes, muscles, photos, retire, majLe }]) triée par nom.
export function ecouterExercices(rappel, erreur) {
  return onSnapshot(
    collection(db, 'exercices'),
    (s) => rappel(
      s.docs
        .map((d) => ({ id: d.id, ...d.data() }))
        .sort((a, b) => (a.nom || '').localeCompare(b.nom || '', 'fr')),
    ),
    erreur,
  )
}

// Identifiant d'une future fiche : à créer une seule fois par formulaire pour qu'un nouvel essai reprenne le même dossier.
export function nouvelIdExercice() {
  return doc(collection(db, 'exercices')).id
}

// Crée ou met à jour une fiche. `exercice.photos` = chemins Storage conservés (dans l'ordre) ;
// `nouvellesPhotos` = fichiers à réduire puis ajouter à la suite. Une photo qui n'est plus dans
// `photos` n'est PAS supprimée de Storage : les programmes en gardent une copie du chemin.
// Si l'envoi ou l'enregistrement échoue, les fichiers envoyés pendant cet essai sont supprimés.
// Renvoie l'identifiant (celui de `exercice.id`, ou un nouveau).
export async function enregistrerExercice(exercice, nouvellesPhotos = []) {
  const id = exercice.id ?? nouvelIdExercice()

  // réduire d'abord (refus « format » / « taille » avant tout envoi)
  const reduites = []
  for (const f of nouvellesPhotos) reduites.push(await reduireImage(f, { format: 4 / 3 })) // photos d'exercices en 4:3, entières

  const envoyees = []
  try {
    for (const blob of reduites) {
      const chemin = `exercices/${id}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.jpg`
      await uploadBytes(ref(stockage, chemin), blob, { contentType: 'image/jpeg' })
      envoyees.push(chemin)
    }
    await setDoc(doc(db, 'exercices', id), {
      nom: exercice.nom.trim(),
      categorie: exercice.categorie ?? '',
      materiel: exercice.materiel ?? 'À préciser',
      execution: (exercice.execution ?? '').trim(),
      consignes: (exercice.consignes ?? '').trim(),
      erreurs: (exercice.erreurs ?? '').trim(),
      video: (exercice.video ?? '').trim(),
      muscles: exercice.muscles ?? [],
      musclesSecondaires: exercice.musclesSecondaires ?? [],
      lateralites: exercice.lateralites ?? [],
      mesure: ['duree', 'distance'].includes(exercice.mesure) ? exercice.mesure : 'reps',
      halteres: ['1', '2'].includes(String(exercice.halteres ?? '')) ? String(exercice.halteres) : '',
      photos: [...(exercice.photos ?? []), ...envoyees],
      retire: exercice.retire ?? false,
      majLe: serverTimestamp(),
    })
    // les programmes et modèles qui utilisent déjà cet exercice reprennent ses photos, consignes et muscles
    // (sinon ils gardaient la copie faite le jour de l'ajout, sans les photos ajoutées ensuite)
    await propagerExercice(id, {
      nom: exercice.nom.trim(),
      consignes: (exercice.consignes ?? '').trim(),
      muscles: exercice.muscles ?? [],
      musclesSecondaires: exercice.musclesSecondaires ?? [],
      lateralites: exercice.lateralites ?? [],
      photos: [...(exercice.photos ?? []), ...envoyees],
    }).catch(() => { /* la fiche est enregistrée ; la mise à jour des programmes se refera au prochain enregistrement */ })
  } catch (e) {
    for (const chemin of envoyees) {
      try { await deleteObject(ref(stockage, chemin)) } catch { /* déjà absent */ }
    }
    if (e?.code === 'permission-denied') throw e
    const erreur = new Error('envoi')
    erreur.code = 'envoi'
    throw erreur
  }
  return id
}

// Supprimer définitivement une fiche. Ses photos restent dans Storage : les programmes qui utilisent
// déjà l'exercice en gardent une copie (nom, consignes, chemins des photos) et ne changent pas.
// Photos d'exercices encore montrées par un programme ou un modèle (copiées dans leurs séances) : on ne les efface pas.
async function photosUtilisees() {
  const [p, m] = await Promise.all([getDocs(collection(db, 'programmes')), getDocs(collection(db, 'modeles'))])
  const vues = new Set()
  const fouiller = (v) => {
    if (typeof v === 'string') { if (v.startsWith('exercices/')) vues.add(v) } else if (Array.isArray(v)) v.forEach(fouiller)
    else if (v && typeof v === 'object') Object.values(v).forEach(fouiller)
  }
  for (const d of [...p.docs, ...m.docs]) fouiller(d.data())
  return vues
}

// Supprime une fiche de la banque pour de bon, avec ses photos pour libérer de la place (27 novembre 2026),
// sauf celles qu'un programme ou un modèle montre encore. `garder` : photos à garder, déjà calculées (suppression en série).
export async function supprimerExercice(id, photos = [], garder = null) {
  await deleteDoc(doc(db, 'exercices', id))
  const vues = garder ?? (photos.length ? await photosUtilisees() : new Set())
  for (const chemin of photos) {
    if (vues.has(chemin)) continue
    try { await deleteObject(ref(stockage, chemin)) } catch { /* déjà absente */ }
  }
}

// Les exercices archivés (case retirée de la banque le 26 novembre 2026) : Marie les supprime tous d'un coup.
export async function supprimerExercicesArchives(exercices) {
  const garder = await photosUtilisees()
  for (const e of exercices) await supprimerExercice(e.id, e.photos ?? [], garder)
}

// ---------- Réglages du coach (14 novembre 2026) ----------
export function ecouterReglages(rappel, erreur) {
  return onSnapshot(doc(db, 'reglages', 'coach'), (d) => rappel(d.exists() ? d.data() : null), erreur)
}
export function enregistrerReglages(reglages) {
  return setDoc(doc(db, 'reglages', 'coach'), reglages, { merge: true })
}
// Renomme une catégorie ou un matériel dans toutes les fiches de la banque (champ 'categorie' ou 'materiel')
export async function renommerDansBanque(champ, ancien, nouveau) {
  const docs = await getDocs(query(collection(db, 'exercices'), where(champ, '==', ancien)))
  for (const d of docs.docs) await updateDoc(doc(db, 'exercices', d.id), { [champ]: nouveau })
}

// Renomme un muscle dans les fiches (muscles principaux et secondaires)
export async function renommerMuscleDansBanque(ancien, nouveau) {
  for (const champ of ['muscles', 'musclesSecondaires']) {
    const docs = await getDocs(query(collection(db, 'exercices'), where(champ, 'array-contains', ancien)))
    for (const d of docs.docs) {
      const liste = (d.data()[champ] ?? []).map((m) => (m === ancien ? nouveau : m))
      await updateDoc(doc(db, 'exercices', d.id), { [champ]: [...new Set(liste)] })
    }
  }
}

// Met à jour la copie d'un exercice dans tous les programmes et modèles qui l'utilisent (coach seulement).
export async function propagerExercice(exoId, champs) {
  for (const nom of ['programmes', 'modeles']) {
    const docs = await getDocs(collection(db, nom))
    for (const d of docs.docs) {
      let change = false
      const semaines = (d.data().semaines ?? []).map((w) => ({
        ...w,
        seances: (w.seances ?? []).map((se) => ({
          ...se,
          blocs: (se.blocs ?? []).map((b) => ({
            ...b,
            elements: (b.elements ?? []).map((el) => {
              if (el.exoId !== exoId) return el
              const nouveau = { ...el, ...champs }
              if (champs.lateralites && !champs.lateralites.includes(el.lateralite)) nouveau.lateralite = champs.lateralites[0] ?? ''
              if (JSON.stringify(nouveau) !== JSON.stringify(el)) change = true
              return nouveau
            }),
          })),
        })),
      }))
      if (change) await updateDoc(doc(db, nom, d.id), { semaines })
    }
  }
}

// « Retirer » : l'exercice sort de la banque, ses fichiers restent (les programmes gardent leur copie des chemins).

// Adresse affichable d'une photo (mise en mémoire le temps de la session).
// Hors ligne (19 novembre 2026) : les adresses déjà obtenues sont aussi gardées dans le téléphone ; sans réseau on reprend
// celle-ci, et l'image elle-même vient du cache de l'application (voir vite.config.js).
const CLE_URLS = 'rima-urls-photos'
function urlsGardees() { try { return JSON.parse(localStorage.getItem(CLE_URLS) || '{}') } catch { return {} } }
function garderUrl(chemin, url) {
  try {
    const t = urlsGardees(); t[chemin] = url
    const cles = Object.keys(t); if (cles.length > 800) cles.slice(0, cles.length - 800).forEach((c) => delete t[c])
    localStorage.setItem(CLE_URLS, JSON.stringify(t))
  } catch { /* stockage plein ou bloqué : tant pis, en ligne cela marche quand même */ }
}
export function urlPhoto(chemin) {
  if (!urls.has(chemin)) {
    const gardee = urlsGardees()[chemin]
    const demande = (typeof navigator !== 'undefined' && navigator.onLine === false && gardee)
      ? Promise.resolve(gardee)
      : getDownloadURL(ref(stockage, chemin)).then((u) => { garderUrl(chemin, u); return u })
    urls.set(chemin, demande.catch((e) => { urls.delete(chemin); if (gardee) return gardee; throw e }))
  }
  return urls.get(chemin)
}

// Garde dans le téléphone les photos d'un programme (en ligne seulement), pour pouvoir faire ses séances sans réseau
export function garderPhotosProgramme(programme) {
  if (!programme || typeof navigator === 'undefined' || navigator.onLine === false) return
  const chemins = new Set()
  for (const w of programme.semaines ?? []) for (const se of w.seances ?? []) for (const b of se.blocs ?? []) for (const el of b.elements ?? []) for (const ph of el.photos ?? []) if (ph) chemins.add(ph)
  let i = 0
  const suivant = () => {
    const lot = [...chemins].slice(i, i + 4); i += 4
    if (!lot.length) return
    Promise.allSettled(lot.map((c) => urlPhoto(c).then((u) => fetch(u, { mode: 'no-cors' }).catch(() => {})))).then(() => setTimeout(suivant, 300))
  }
  setTimeout(suivant, 2500) // après l'affichage de la page
}

// ---------- Programmes (tâche 8) ----------

// Profil d'un utilisateur (null s'il n'existe pas)
export async function lireProfil(uid) {
  const d = await getDoc(doc(db, 'utilisateurs', uid))
  return d.exists() ? { uid: d.id, ...d.data() } : null
}

// Écoute les programmes d'un client, du plus récent au plus ancien (date de début, puis mise à jour).
export function ecouterProgrammes(clientUid, rappel, erreur) {
  return onSnapshot(
    query(collection(db, 'programmes'), where('client', '==', clientUid)),
    (s) => rappel(
      s.docs
        .map((d) => ({ id: d.id, ...d.data() }))
        .sort((a, b) => (b.debut || '').localeCompare(a.debut || '')
          || (b.majLe?.toMillis?.() ?? 0) - (a.majLe?.toMillis?.() ?? 0)),
    ),
    erreur,
  )
}

// Identifiant d'un futur programme : créé une seule fois, pour qu'un nouvel essai écrive le même document.
export function nouvelIdProgramme() {
  return doc(collection(db, 'programmes')).id
}

// Crée (`creation: true`, en brouillon) ou met à jour un programme (`programme.id` obligatoire).
// Une mise à jour n'écrit jamais `statut` : seul publierProgramme le change, pour qu'un onglet resté
// ouvert sur un ancien brouillon ne dé-publie pas le programme.
export async function enregistrerProgramme(programme, { creation = false } = {}) {
  // majLe : remplacé par l’heure du serveur ; annonceLe : seulement écrit par « Envoyer à … » (cloche du coaché)
  const { id, majLe, statut, annonceLe, ...donnees } = programme // eslint-disable-line no-unused-vars
  const ref = doc(db, 'programmes', id)
  if (creation) await setDoc(ref, { ...donnees, statut: statut ?? 'brouillon', majLe: serverTimestamp() })
  else await updateDoc(ref, { ...donnees, majLe: serverTimestamp() })
}

export async function publierProgramme(id) {
  await updateDoc(doc(db, 'programmes', id), { statut: 'publié', majLe: serverTimestamp(), annonceLe: serverTimestamp() })
  // notification « nouveau programme » au coaché (une seule fois par programme, voir api/notifier-programme.js) ;
  // un échec n'empêche pas la publication
  appelerApi('/api/notifier-programme', { programme: id, type: 'nouveau' }).catch(() => {})
}

// « Envoyer à … » : le coaché voit « Marie a mis à jour … » dans sa cloche (annonceLe, 11 décembre 2026 : « Enregistrer »
// ne change pas ce champ, donc ne sonne pas) et reçoit la notification « programme modifié » (au plus une par heure).
export async function notifierModification(id) {
  await updateDoc(doc(db, 'programmes', id), { annonceLe: serverTimestamp() })
  appelerApi('/api/notifier-programme', { programme: id, type: 'modifie' }).catch(() => {})
}

// Séances déjà faites (séance faite « terminée ») : elles ne se modifient plus. Renvoie un Set d'identifiants de séance.
const requeteVerrous = (programmeId) => query(
  collection(db, 'seancesFaites'),
  where('programme', '==', programmeId),
  where('statut', '==', 'terminée'),
)
export async function seancesVerrouillees(programmeId) {
  const s = await getDocs(requeteVerrous(programmeId))
  return new Set(s.docs.map((d) => d.data().seance))
}

// Même chose en direct : une séance terminée pendant que l'éditeur est ouvert se verrouille aussitôt.
export function ecouterVerrous(programmeId, rappel, erreur) {
  return onSnapshot(requeteVerrous(programmeId), (s) => rappel(new Set(s.docs.map((d) => d.data().seance))), erreur)
}

// ---------- Espace client (tâche 9) ----------

// Écoute tous les programmes publiés du client, du plus récent au plus ancien (date de début, puis mise à jour).
// La requête doit filtrer client ET statut, sinon les règles la refusent.
export function ecouterMesProgrammes(uid, rappel, erreur) {
  return onSnapshot(
    query(collection(db, 'programmes'), where('client', '==', uid), where('statut', '==', 'publié')),
    (s) => {
      const tous = s.docs
        .map((d) => ({ id: d.id, ...d.data() }))
        .sort((a, b) => (b.debut || '').localeCompare(a.debut || '')
          || (b.majLe?.toMillis?.() ?? 0) - (a.majLe?.toMillis?.() ?? 0))
      rappel(tous)
    },
    erreur,
  )
}

// Écoute les séances faites du client, avec `enAttente: true` tant qu'une modification n'est pas arrivée au serveur
// (réseau coupé : elle est gardée sur le téléphone et part au retour du réseau).
export function ecouterMesSeances(uid, rappel, erreur) {
  return onSnapshot(
    query(collection(db, 'seancesFaites'), where('client', '==', uid)),
    { includeMetadataChanges: true },
    (s) => rappel(s.docs.map((d) => ({ id: d.id, ...d.data(), enAttente: d.metadata.hasPendingWrites }))),
    erreur,
  )
}

const refSeance = (programmeId, seanceId) => doc(db, 'seancesFaites', `${programmeId}_${seanceId}`)
const baseSeance = (programmeId, seanceId) => ({
  client: auth.currentUser?.uid, programme: programmeId, seance: seanceId, date: aujourdhuiIso(), majLe: serverTimestamp(),
})

// Note les séries pendant la séance (fusion). La promesse ne se résout qu'au retour du serveur :
// ne pas l'attendre pour mettre l'écran à jour (le cache hors ligne l'applique tout de suite).
export function noterSeance(programmeId, seanceId, donnees) {
  return setDoc(refSeance(programmeId, seanceId), contenuNotes(baseSeance(programmeId, seanceId), donnees), { merge: true })
}

// Le coaché corrige une séance déjà faite : ses notes, et le jour où il l'a faite (8 décembre 2026) ; statut et heure de fin restent
export function corrigerSeance(programmeId, seanceId, donnees) {
  const contenu = contenuCorrection(donnees, aujourdhuiIso())
  if (Object.keys(contenu).length === 0) return Promise.resolve()
  return setDoc(refSeance(programmeId, seanceId), contenu, { merge: true })
}

// « Fin de séance » : { effort, ressenti, commentaire, distance, temps } (+ `series`, `notes`, `blocs` facultatifs,
// pour enregistrer d'un coup les séries pré-remplies jamais touchées). Refusée par les règles si la séance est déjà terminée.
export function terminerSeance(programmeId, seanceId, fin) {
  return setDoc(refSeance(programmeId, seanceId), contenuFin(baseSeance(programmeId, seanceId), fin), { merge: true })
}


// Remet à zéro une séance commencée (pas terminée) : le coaché depuis sa séance, le coach depuis la fiche (22 novembre 2026)
export function effacerSeanceEnCours(id) {
  return deleteDoc(doc(db, 'seancesFaites', id))
}
export const effacerMaSeance = (programmeId, seanceId) => deleteDoc(refSeance(programmeId, seanceId))

// ---------- Fiche client côté coach (tâche 10) ----------

// Écoute toutes les séances faites d'un client, de la plus récente à la plus ancienne.
export function ecouterSeancesClient(uid, rappel, erreur) {
  return onSnapshot(
    query(collection(db, 'seancesFaites'), where('client', '==', uid)),
    (s) => rappel(
      s.docs
        .map((d) => ({ id: d.id, ...d.data() }))
        .sort((a, b) => (b.date || '').localeCompare(a.date || '') || a.id.localeCompare(b.id)),
    ),
    erreur,
  )
}

// Le coach ne peut changer que `commentaireCoach` (et `majLe`) d'une séance faite : les règles le vérifient.
// `majLe` n'est pas touché (13 novembre 2026) : il garde l'heure à laquelle le client a fini sa séance, affichée au coach.
export function commenterSeance(id, texte) {
  return updateDoc(doc(db, 'seancesFaites', id), { commentaireCoach: String(texte ?? '').trim() })
}

// ---------- Photo de profil du coaché ----------

// Réduit la photo, l'envoie sous clients/{uid}/profil/, la rattache au profil puis supprime l'ancienne.
// Rejette Error('format') ou Error('taille') avant tout envoi ; Error('envoi') si l'envoi échoue.
export async function changerAvatar(uid, fichier) {
  const blob = await reduireImage(fichier)
  const chemin = `clients/${uid}/profil/avatar-${Date.now()}.jpg`
  const ancien = (await getDoc(doc(db, 'utilisateurs', uid))).data()?.avatar ?? null
  try {
    await uploadBytes(ref(stockage, chemin), blob, { contentType: 'image/jpeg' })
    await updateDoc(doc(db, 'utilisateurs', uid), { avatar: chemin })
  } catch (e) {
    try { await deleteObject(ref(stockage, chemin)) } catch { /* pas envoyée */ }
    if (e?.code === 'permission-denied' || e?.code === 'storage/unauthorized') throw Object.assign(new Error('permission-denied'), { code: 'permission-denied' })
    throw Object.assign(new Error('envoi'), { code: 'envoi' })
  }
  if (ancien && ancien !== chemin) {
    urls.delete(ancien)
    try { await deleteObject(ref(stockage, ancien)) } catch { /* déjà absent */ }
  }
}

export async function retirerAvatar(uid) {
  const ancien = (await getDoc(doc(db, 'utilisateurs', uid))).data()?.avatar ?? null
  await updateDoc(doc(db, 'utilisateurs', uid), { avatar: null })
  if (ancien) {
    urls.delete(ancien)
    try { await deleteObject(ref(stockage, ancien)) } catch { /* déjà absent */ }
  }
}

// ---------- Mesures et photos de progression du coaché ----------

// Écoute les mesures du client, de la plus récente à la plus ancienne.
export function ecouterMesMesures(uid, rappel, erreur) {
  return onSnapshot(
    collection(db, 'utilisateurs', uid, 'mesures'),
    (s) => rappel(
      s.docs
        .map((d) => ({ id: d.id, ...d.data() }))
        .sort((a, b) => (b.date || '').localeCompare(a.date || '') || a.id.localeCompare(b.id)),
    ),
    erreur,
  )
}

// `mesure` : résultat de nettoyerMesures (date 'AAAA-MM-JJ', poids… nombres ou null). Pas de mise à jour possible : on ajoute ou on supprime.
export function ajouterMesure(uid, mesure) {
  return addDoc(collection(db, 'utilisateurs', uid, 'mesures'), { ...mesure, creeLe: serverTimestamp() })
}

export function supprimerMesure(uid, id) {
  return deleteDoc(doc(db, 'utilisateurs', uid, 'mesures', id))
}

// ---------- Sorties (onglet « Allure » : course, rameur, SkiErg, vélo… notés librement, 11 décembre 2026) ----------
export function ecouterMesSorties(uid, rappel, erreur) {
  return onSnapshot(
    collection(db, 'utilisateurs', uid, 'sorties'),
    (s) => rappel(s.docs.map((d) => ({ id: d.id, ...d.data() })).sort((a, b) => (b.date || '').localeCompare(a.date || '') || a.id.localeCompare(b.id))),
    erreur,
  )
}
// `sortie` : résultat de nettoyerSortie (donnees/allure.js). Pas de mise à jour : on ajoute ou on supprime, comme les mesures.
export function ajouterSortie(uid, sortie) {
  return addDoc(collection(db, 'utilisateurs', uid, 'sorties'), { ...sortie, creeLe: serverTimestamp() })
}
export function supprimerSortie(uid, id) {
  return deleteDoc(doc(db, 'utilisateurs', uid, 'sorties', id))
}

export function ecouterMesPhotos(uid, rappel, erreur) {
  return onSnapshot(
    collection(db, 'utilisateurs', uid, 'photos'),
    (s) => rappel(
      s.docs
        .map((d) => ({ id: d.id, ...d.data() }))
        .sort((a, b) => (a.date || '').localeCompare(b.date || '') || a.id.localeCompare(b.id)),
    ),
    erreur,
  )
}

// Réduit la photo, l'envoie sous clients/{uid}/progression/, puis crée le document.
// Rejette Error('format') ou Error('taille') avant tout envoi ; refuse tout de suite sans réseau ; Error('envoi') si l'envoi échoue.
// Le fichier n'est supprimé que s'il est parti et que le document est refusé (jamais en bloquant l'écran).
export async function ajouterPhoto(uid, fichier, date) {
  const blob = await reduireImage(fichier)
  if (typeof navigator !== 'undefined' && navigator.onLine === false) {
    throw Object.assign(new Error('auth/network-request-failed'), { code: 'auth/network-request-failed' })
  }
  const fichierRef = ref(stockage, `clients/${uid}/progression/${date}-${Date.now()}.jpg`)
  try {
    await uploadBytes(fichierRef, blob, { contentType: 'image/jpeg' })
  } catch (e) {
    if (e?.code === 'storage/unauthorized') throw Object.assign(new Error('permission-denied'), { code: 'permission-denied' })
    throw Object.assign(new Error('envoi'), { code: 'envoi' })
  }
  const nettoyer = () => { deleteObject(fichierRef).catch(() => {}) }
  const doc_ = addDoc(collection(db, 'utilisateurs', uid, 'photos'), { date, chemin: fichierRef.fullPath, creeLe: serverTimestamp() })
  doc_.catch(nettoyer) // refus tardif (réseau coupé entre-temps) : le fichier orphelin est retiré
  // On n'attend le serveur que quelques secondes : hors ligne, le document part au retour du réseau.
  const refus = await Promise.race([
    doc_.then(() => null, (e) => e),
    new Promise((r) => setTimeout(() => r(null), 5000)),
  ])
  if (refus) {
    if (refus.code === 'permission-denied') throw Object.assign(new Error('permission-denied'), { code: 'permission-denied' })
    throw Object.assign(new Error('envoi'), { code: 'envoi' })
  }
}

// Supprime le document puis le fichier (un fichier déjà absent n'est pas une erreur). Hors ligne, la promesse
// n'est tenue qu'au retour du réseau : ne pas l'attendre pour mettre l'écran à jour.
export async function supprimerPhoto(uid, photo) {
  await deleteDoc(doc(db, 'utilisateurs', uid, 'photos', photo.id))
  urls.delete(photo.chemin)
  try { await deleteObject(ref(stockage, photo.chemin)) } catch { /* déjà absent */ }
}

// ---------- Mes coachés : activité récente (13 novembre 2026) ----------

// Toutes les séances terminées de tous les coachés (lecture réservée au coach par les règles), les plus récentes d'abord.
export function ecouterSeancesTerminees(rappel, erreur) {
  return onSnapshot(
    query(collection(db, 'seancesFaites'), where('statut', '==', 'terminée')),
    (s) => rappel(
      s.docs
        .map((d) => ({ id: d.id, ...d.data() }))
        .sort((a, b) => (b.date || '').localeCompare(a.date || '') || (b.majLe?.toMillis?.() ?? 0) - (a.majLe?.toMillis?.() ?? 0)),
    ),
    erreur,
  )
}

// Tous les programmes (coach) : titres des séances et dates de fin
export function ecouterTousProgrammes(rappel, erreur) {
  return onSnapshot(collection(db, 'programmes'), (s) => rappel(s.docs.map((d) => ({ id: d.id, ...d.data() }))), erreur)
}

// ---------- Gestion d'un programme par le coach (13 novembre 2026) ----------
export function decalerProgramme(id, debut) {
  return updateDoc(doc(db, 'programmes', id), { debut, majLe: serverTimestamp() })
}
// Le programme repasse en brouillon : le coaché ne le voit plus (les règles ne lui montrent que les programmes publiés)
export function depublierProgramme(id) {
  return updateDoc(doc(db, 'programmes', id), { statut: 'brouillon', majLe: serverTimestamp() })
}
// Les séances déjà faites restent (elles apparaissent comme « Séance retirée du programme » dans le suivi)
export function supprimerProgramme(id) {
  return deleteDoc(doc(db, 'programmes', id))
}

// Dernière visio avec un coaché, notée par le coach sur le profil du coaché ({ date, semaine })
export function noterVisio(uid, visio) {
  return updateDoc(doc(db, 'utilisateurs', uid), { derniereVisio: visio })
}

// ---------- Fiche coaché (maquette coach, 13 novembre 2026) : bilans visio, notes privées, profil sportif ----------
const listeDe = (uid, nom, rappel, erreur) => onSnapshot(
  collection(db, 'utilisateurs', uid, nom),
  (s) => rappel(s.docs.map((d) => ({ id: d.id, ...d.data() }))
    .sort((a, b) => (b.date || '').localeCompare(a.date || '') || (b.creeLe?.toMillis?.() ?? 0) - (a.creeLe?.toMillis?.() ?? 0))),
  erreur,
)
// Comptes rendus des visios (coach seulement). La plus récente devient « derniereVisio » du profil (liste Mes coachés).
export function ecouterBilans(uid, rappel, erreur) { return listeDe(uid, 'bilans', rappel, erreur) }
// Un bilan peut avoir un PDF joint (14 novembre 2026) : rangé dans Storage `bilans/{uid}/…`, lisible par le coach seulement.
export const PDF_MAX = 10 * 1024 * 1024
export async function ajouterBilan(uid, bilan, derniere, pdf = null) {
  let fichier = null
  if (pdf) {
    if (pdf.type !== 'application/pdf') { const e = new Error('pdf'); e.code = 'pdf-format'; throw e }
    if (pdf.size > PDF_MAX) { const e = new Error('pdf'); e.code = 'pdf-taille'; throw e }
    const chemin = `bilans/${uid}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.pdf`
    await uploadBytes(ref(stockage, chemin), pdf, { contentType: 'application/pdf' })
    fichier = { chemin, nom: pdf.name }
  }
  try {
    await addDoc(collection(db, 'utilisateurs', uid, 'bilans'), { ...bilan, pdf: fichier, creeLe: serverTimestamp() })
  } catch (e) {
    if (fichier) { try { await deleteObject(ref(stockage, fichier.chemin)) } catch { /* déjà absent */ } }
    throw e
  }
  if (derniere) await updateDoc(doc(db, 'utilisateurs', uid), { derniereVisio: derniere })
}
export function urlPdf(chemin) { return getDownloadURL(ref(stockage, chemin)) }
export async function supprimerBilan(uid, id, derniere, pdf = null) {
  await deleteDoc(doc(db, 'utilisateurs', uid, 'bilans', id))
  if (pdf?.chemin) { try { await deleteObject(ref(stockage, pdf.chemin)) } catch { /* déjà absent */ } }
  await updateDoc(doc(db, 'utilisateurs', uid), { derniereVisio: derniere ?? null })
}
// Notes privées du coach (le coaché ne les voit pas)
export function ecouterNotesCoach(uid, rappel, erreur) { return listeDe(uid, 'notesCoach', rappel, erreur) }
export function ajouterNoteCoach(uid, texte, date) {
  return addDoc(collection(db, 'utilisateurs', uid, 'notesCoach'), { texte, date, creeLe: serverTimestamp() })
}
export function supprimerNoteCoach(uid, id) { return deleteDoc(doc(db, 'utilisateurs', uid, 'notesCoach', id)) }
// Objectif et 1RM du coaché, renseignés par le coach sur son profil
export function majProfilSportif(uid, champs) { return updateDoc(doc(db, 'utilisateurs', uid), champs) }

// En ligne ou présentiel (30 novembre 2026) : choisi par Marie dans la fiche du coaché
export function changerFormule(uid, formule) { return majProfilSportif(uid, { formule }) }

// Dernière mesure et dernière photo ajoutées (millisecondes, 0 si aucune) : le point jaune de « Mes coachés »
export async function derniersAjouts(uid) {
  const dernier = async (sous) => {
    const s = await getDocs(query(collection(db, 'utilisateurs', uid, sous), orderBy('creeLe', 'desc'), limit(1)))
    return s.docs[0]?.data().creeLe?.toMillis?.() ?? 0
  }
  const [mesure, photo] = await Promise.all([dernier('mesures'), dernier('photos')])
  return { mesure, photo }
}

// ---------- Modèles de programmes (page « Programmes », maquette coach) ----------
export function ecouterModeles(rappel, erreur) {
  return onSnapshot(collection(db, 'modeles'), (s) => rappel(s.docs.map((d) => ({ id: d.id, ...d.data() }))
    .sort((a, b) => (a.nom || '').localeCompare(b.nom || '', 'fr'))), erreur)
}
// Un seul modèle, rendu sous forme de liste (l'éditeur de programme attend une liste)
export function ecouterModele(id, rappel, erreur) {
  return onSnapshot(doc(db, 'modeles', id), (d) => rappel(d.exists() ? [{ id: d.id, ...d.data() }] : []), erreur)
}
export function nouvelIdModele() { return doc(collection(db, 'modeles')).id }
export async function enregistrerModele(modele, { creation = false } = {}) {
  const { id, majLe, ...donnees } = modele // eslint-disable-line no-unused-vars
  const ref = doc(db, 'modeles', id)
  if (creation) await setDoc(ref, { ...donnees, majLe: serverTimestamp() })
  else await updateDoc(ref, { ...donnees, majLe: serverTimestamp() })
}
export function supprimerModele(id) { return deleteDoc(doc(db, 'modeles', id)) }
// Modèles de séance (genre « seance ») et anciens modèles de programme (sans genre), séparés
export function ecouterModelesSeance(rappel, erreur) {
  return ecouterModeles((liste) => rappel(liste.filter((m) => m.genre === 'seance')), erreur)
}

// ---------- Brouillon d'un programme déjà envoyé (30 novembre 2026) : coach seulement, voir donnees/brouillon.js ----------
export function ecouterBrouillon(programmeId, rappel, erreur) {
  return onSnapshot(doc(db, 'modeles', idBrouillon(programmeId)), (d) => rappel(d.exists() ? { id: d.id, ...d.data() } : null), erreur)
}
export function enregistrerBrouillon(programme) {
  return setDoc(doc(db, 'modeles', idBrouillon(programme.id)), { ...versBrouillon(programme), majLe: serverTimestamp() })
}
export function supprimerBrouillon(programmeId) {
  return deleteDoc(doc(db, 'modeles', idBrouillon(programmeId)))
}
// Modèles de programme (23 novembre 2026, de retour à côté des modèles de séance) : genre « programme », ou sans genre (anciens)
export function ecouterModelesProgramme(rappel, erreur) {
  return ecouterModeles((liste) => rappel(sansBrouillons(liste).filter((m) => m.genre !== 'seance')), erreur)
}


// « Noter en présentiel » (1er décembre 2026) : Marie écrit la séance d'un coaché par la fonction serveur, qui vérifie
// qu'elle est bien la coach (les règles Firestore ne laissent écrire une séance faite qu'à son coaché).
export async function ecrirePresentiel(client, programmeId, seanceId, action, donnees) {
  const { statut, donnees: d } = await appelerApi('/api/seance-presentiel', { client, programme: programmeId, seance: seanceId, action, donnees })
  if (statut >= 300) {
    const e = new Error(d?.code ?? 'serveur')
    e.code = statut === 409 || statut === 403 ? 'permission-denied' : (d?.code ?? 'serveur')
    throw e
  }
}

// Bilan initial et bilans de fin de bloc (3 décembre 2026) : un document figé de la collection des bilans (coach seulement)
export function enregistrerBilanFige(uid, bilan) {
  return addDoc(collection(db, 'utilisateurs', uid, 'bilans'), { ...bilan, creeLe: serverTimestamp() })
}
export function supprimerBilanFige(uid, id) {
  return deleteDoc(doc(db, 'utilisateurs', uid, 'bilans', id))
}
