// Piezas que se descargan la primera vez que hacen falta. Son scripts comunes, así que la página
// también abre con doble clic. El archivo «NOMBRE» deja su contenido en window.NOMBRE.
const waiting = {}
export function piece(name) {
  return (waiting[name] ??= new Promise((ok, fail) => {
    if (window[name]) return ok(window[name])
    const s = document.createElement('script')
    s.src = D.pieces[name]
    s.onload = () => (window[name] ? ok(window[name]) : s.onerror())
    s.onerror = () => {
      delete waiting[name]
      s.remove()
      fail(Error('No se pudo descargar ' + D.pieces[name]))
    }
    document.head.append(s)
  }))
}
// Trabajo que puede esperar a que el navegador esté libre.
export const later = (fn, timeout = 4000) =>
  window.requestIdleCallback ? requestIdleCallback(fn, { timeout }) : setTimeout(fn, 900)
