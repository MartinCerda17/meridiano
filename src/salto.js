// El paso a las otras salas del museo, sin pantalla de carga: la sala se prepara desde que alguien da señales
// de ir allá, un velo cubre el cambio de página y «atrás» encuentra todo como estaba.
const FOLDER = { museo: 'MuseoDeMundos', espacio: 'Espacio', mesozoico: 'Mesozoico', botanica: 'Botanica', meridiano: 'Meridiano' },
  SITE = 'https://martincerda17.github.io/',
  local = location.protocol === 'file:',
  calm = matchMedia('(prefers-reduced-motion: reduce)').matches
// En el museo publicado las salas son vecinas. Con doble clic son carpetas hermanas, y desde un servidor
// de esta sala sola se va a la publicada.
const next = /\/meridiano\/(index\.html)?$/.test(location.pathname),
  // La portada vive en la raíz del museo.
  folder = (name) => (local ? '../../' + FOLDER[name] + '/docs/' : (next ? '../' : SITE) + (name === 'museo' ? '' : name + '/'))
export const room = (name, hash = '') => folder(name) + (local ? 'index.html' : '') + (hash && '#' + hash)
export const inside = (name, file) => folder(name) + file

// Chrome abre la sala por adelantado sin mostrarla. Los demás, al menos, la descargan.
const asked = new Set()
export function ready(url, only = '') {
  const thrifty = navigator.connection?.saveData
  if (local || thrifty || asked.has(url)) return
  asked.add(url)
  const full = new URL(url, location.href).href
  if (HTMLScriptElement.supports?.('speculationrules')) {
    // Con poca memoria se descarga nada más.
    const how = only || (navigator.deviceMemory < 4 ? 'prefetch' : 'prerender')
    document.getElementById('salto')?.remove()
    const el = Object.assign(document.createElement('script'), { type: 'speculationrules', id: 'salto' })
    el.textContent = JSON.stringify({ [how]: [{ urls: [full], eagerness: 'immediate' }] })
    document.head.append(el)
  } else document.head.append(Object.assign(document.createElement('link'), { rel: 'prefetch', href: full.split('#')[0] }))
}
// Una fotografía de la otra sala, para enseñarla antes de llegar.
const pictures = new Map()
export function picture(url) {
  if (!pictures.has(url)) {
    const img = Object.assign(new Image(), { src: url, alt: '' })
    pictures.set(url, img.decode().then(() => img, () => (pictures.delete(url), null)))
  }
  return pictures.get(url)
}

// Lo que hay que deshacer si alguien regresa con «atrás», o si al final no se fue.
let gone = 0,
  undo = []
export const onReturn = (fn) => undo.push(fn)
function back() {
  const list = undo
  undo = []
  for (const fn of list) fn()
}
export function go(url) {
  clearTimeout(gone)
  gone = setTimeout(back, 12000)
  location.assign(url)
}
for (const type of ['pagehide', 'pageshow'])
  addEventListener(type, (e) => {
    if (!e.persisted) return
    clearTimeout(gone)
    document.getElementById('salto')?.remove()
    asked.clear()
    back()
  })
// Lo que cuenta el tiempo espera a que la página se vea de verdad.
export const seen = (fn) => (document.prerendering ? document.addEventListener('prerenderingchange', fn, { once: true }) : fn())
export const wait = (ms) => new Promise((ok) => setTimeout(ok, calm ? 0 : ms))

// ---------- salir al espacio y volver ----------
const root = document.documentElement,
  body = document.body
// El globo sale volando hasta quedar pequeño, al centro, igual que como lo recibe la sala Espacio.
export function sky({ G, before = () => {} }) {
  let leaving = false
  const deg = (v) => (+v.toFixed(1) || 0).toFixed(1)
  function address() {
    const { lat, lon } = G.spot()
    return room('espacio', 'meridiano/' + deg(lat) + ',' + deg(lon))
  }
  async function leave() {
    if (leaving) return
    leaving = true
    const url = address()
    if (calm) return go(url)
    ready(url)
    before()
    const { lat, lon } = G.spot(),
      zoom = G.state().zoom
    body.classList.add('fuera')
    onReturn(() => {
      leaving = false
      body.classList.remove('fuera')
      G.home(Math.max(1, zoom))
    })
    G.bare(true)
    await G.voyage({ lat, lon, ...G.small() }, { ms: 1150 })
    go(url)
  }
  // De regreso: el globo aparece del tamaño con el que se dejó el espacio y se acerca hasta su lugar.
  async function arrive(lat, lon) {
    const shows = () => root.classList.remove('llega', 'cruce')
    if (calm) {
      G.aim(lat, lon, 1, 1)
      return shows()
    }
    leaving = true
    body.classList.add('fuera')
    G.bare(true)
    const at = { lat, lon, ...G.small() }
    await G.voyage(at, { from: at, ms: 1 })
    await Promise.race([G.photo, wait(1600)])
    for (let i = 0; i < 2; i++) await new Promise(requestAnimationFrame)
    shows()
    await wait(120)
    body.classList.remove('fuera')
    G.bare(false)
    await G.voyage({ lat, lon, ...G.usual() }, { ms: 1500 })
    G.home()
    leaving = false
  }
  return { address, leave, arrive, prepare: () => ready(address()) }
}

// ---------- bajar a un valle de Mesozoico ----------
// La cámara cae hacia el punto del mapa, cruza las nubes y sale al paisaje: la misma imagen con la que abre la otra sala.
export async function descend({ G, at, url, photo, era }) {
  if (calm) return go(url)
  const pic = picture(photo),
    box = document.createElement('div'),
    ms = 1900
  box.id = 'bajada'
  box.dataset.era = era
  box.innerHTML = '<div class="tierra"></div><div class="bruma"></div>'
  body.append(box)
  const land = box.firstChild,
    zoom = G.state().zoom
  pic.then((img) => {
    if (!img) return
    land.append(img)
    img.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 260 })
  })
  body.classList.add('fuera')
  onReturn(() => {
    box.remove()
    body.classList.remove('fuera')
    G.home(zoom)
  })
  land.animate(
    [
      { opacity: 0, scale: 1.7, offset: 0 },
      { opacity: 0, scale: 1.6, offset: 0.5, easing: 'cubic-bezier(.2,.6,.3,1)' },
      { opacity: 1, scale: 1.14, offset: 0.78, easing: 'ease-out' },
      { opacity: 1, scale: 1, offset: 1 },
    ],
    { duration: ms, fill: 'both' },
  )
  box.lastChild.animate(
    [
      { opacity: 0, scale: 1, offset: 0 },
      { opacity: 0, scale: 1.05, offset: 0.22, easing: 'ease-in' },
      { opacity: 1, scale: 1.7, offset: 0.55 },
      { opacity: 0.85, scale: 2.1, offset: 0.66, easing: 'ease-out' },
      { opacity: 0, scale: 3.2, offset: 1 },
    ],
    { duration: ms, fill: 'both' },
  )
  const fall = G.voyage({ lat: at[0], lon: at[1], u: innerWidth / 2, v: innerHeight / 2, R: G.usual(24).R }, { ms: ms * 0.72, curve: (k) => k ** 1.6 })
  await Promise.all([fall, wait(ms), Promise.race([pic, wait(ms + 1200)])])
  go(url)
}
