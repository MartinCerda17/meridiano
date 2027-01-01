// Prepara los datos y arranca la aplicación.
import { piece } from './carga.js'
import { unfold } from './series.js'
import { room } from './salto.js'
const { D } = window
D.countries = unfold(D.countries)
D.flag = (iso) => 'banderas/' + iso + '.svg'
D.previews = (name) => 'objetos/' + name + '.webp'
D.img = { CHL: 'fotos/chile.webp' }
D.photos = () => piece('TIERRA')
D.plates = () => piece('PLACAS')
// Sin el globo nada responde: se quita lo que ya no sirve y queda el aviso, con una salida al museo.
const fail = (e) => {
  const box = document.getElementById('error')
  box.textContent = 'Abre el atlas en una versión reciente de Chrome, Edge, Firefox o Safari. ' + e.message
  box.append(Object.assign(document.createElement('a'), { href: room('museo'), textContent: 'Ir al museo' }))
  document.body.classList.add('fallo')
  document.querySelector('.brand').inert = true
  console.error(e)
}
try {
  require('./main.js')
} catch (e) {
  fail(e)
}
