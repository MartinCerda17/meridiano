// Prepara los datos y arranca la aplicación.
import { piece } from './carga.js'
import { unfold } from './series.js'
const { D } = window
D.countries = unfold(D.countries)
D.flag = (iso) => 'banderas/' + iso + '.svg'
D.previews = (name) => 'objetos/' + name + '.webp'
D.img = { CHL: 'fotos/chile.webp' }
D.photos = () => piece('TIERRA')
D.plates = () => piece('PLACAS')
const fail = (e) => {
  document.getElementById('error').textContent =
    'Abre el atlas en una versión reciente de Chrome, Edge, Firefox o Safari. ' + e.message
  console.error(e)
}
try {
  require('./main.js')
} catch (e) {
  fail(e)
}
