import { piece } from './carga.js'
// Los modelos 3D viven aparte: la biblioteca que los dibuja solo se descarga al abrir uno.
let ticket = 0
export function stop() {
  ticket++
  window.OBJETOS?.stop()
}
export function showModel(el, type) {
  stop()
  const mine = ticket
  let real,
    zoom = 1
  // La miniatura ocupa el lugar mientras el modelo se arma.
  el.innerHTML = '<img class="poster" alt="" src="' + D.previews(type) + '">'
  const poster = el.firstChild
  poster.onerror = () => poster.remove()
  piece('OBJETOS')
    .then(async (o) => {
      await new Promise((ok) => requestAnimationFrame(() => setTimeout(ok)))
      if (mine !== ticket) return
      real = await o.showModel(el, type, () => mine === ticket)
      if (mine !== ticket || !real) return
      if (zoom !== 1) real.zoom(zoom)
      poster.remove()
    })
    .catch(() => {
      if (mine === ticket) el.insertAdjacentHTML('beforeend', '<p class="empty">No se pudo abrir el modelo.</p>')
    })
  return {
    zoom: (f) => (real ? real.zoom(f) : (zoom *= f)),
    toggle: () => (real ? real.toggle() : true),
  }
}
export const thumbnails = (types) => piece('OBJETOS').then((o) => o.thumbnails(types))
