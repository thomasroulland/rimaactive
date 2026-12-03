// Réduction des photos dans le navigateur avant envoi (JPEG, 1600 px de côté au plus).
const TYPES = ['image/jpeg', 'image/png', 'image/webp']
const MAX_OCTETS = 20 * 1024 * 1024

function refus(code) {
  const e = new Error(code)
  e.code = code
  return e
}

// Image dans un cadre largeur/hauteur = `format` : la photo entière, centrée, fond rose-beige clair autour (comme les illustrations).
export function cadre(largeur, hauteur, format) {
  if (!format) return { w: largeur, h: hauteur, x: 0, y: 0, l: largeur, t: hauteur }
  const w = Math.max(largeur, Math.round(hauteur * format))
  const h = Math.max(hauteur, Math.round(w / format))
  return { w, h, x: Math.round((w - largeur) / 2), y: Math.round((h - hauteur) / 2), l: largeur, t: hauteur }
}

// Renvoie un Blob JPEG. Rejette Error('format') ou Error('taille') (avec error.code identique).
// `format` (ex. 4 / 3, photos d'exercices) : la photo entière est posée au centre d'un cadre à ce format.
export async function reduireImage(fichier, { cote = 1600, qualite = 0.82, format = null } = {}) {
  if (!TYPES.includes(fichier.type)) throw refus('format')
  if (fichier.size > MAX_OCTETS) throw refus('taille')

  const { source, largeur, hauteur, liberer } = await ouvrir(fichier)
  try {
    const c0 = cadre(largeur, hauteur, format)
    const echelle = Math.min(1, cote / Math.max(c0.w, c0.h))
    const w = Math.max(1, Math.round(c0.w * echelle))
    const h = Math.max(1, Math.round(c0.h * echelle))
    const [x, y, l, t] = [c0.x, c0.y, c0.l, c0.t].map((v) => Math.round(v * echelle))
    const fond = format ? '#f4ede8' : '#fff' // les PNG transparents deviennent blancs en JPEG

    if (typeof OffscreenCanvas !== 'undefined') {
      const c = new OffscreenCanvas(w, h)
      const ctx = c.getContext('2d')
      ctx.fillStyle = fond
      ctx.fillRect(0, 0, w, h)
      ctx.drawImage(source, x, y, l, t)
      return await c.convertToBlob({ type: 'image/jpeg', quality: qualite })
    }
    const c = document.createElement('canvas')
    c.width = w
    c.height = h
    const ctx = c.getContext('2d')
    ctx.fillStyle = fond
    ctx.fillRect(0, 0, w, h)
    ctx.drawImage(source, x, y, l, t)
    return await new Promise((resolve, reject) =>
      c.toBlob((b) => (b ? resolve(b) : reject(refus('format'))), 'image/jpeg', qualite))
  } finally {
    liberer()
  }
}

// createImageBitmap (orientation EXIF respectée), repli sur <img>
async function ouvrir(fichier) {
  if (typeof createImageBitmap === 'function') {
    try {
      const bmp = await createImageBitmap(fichier, { imageOrientation: 'from-image' })
      return { source: bmp, largeur: bmp.width, hauteur: bmp.height, liberer: () => bmp.close?.() }
    } catch { /* repli ci-dessous */ }
  }
  const url = URL.createObjectURL(fichier)
  try {
    const img = new Image()
    img.src = url
    await img.decode().catch(() => { throw refus('format') })
    return { source: img, largeur: img.naturalWidth, hauteur: img.naturalHeight, liberer: () => URL.revokeObjectURL(url) }
  } catch (e) {
    URL.revokeObjectURL(url)
    throw e
  }
}
