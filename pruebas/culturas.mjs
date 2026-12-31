// Historia, sin navegador: que cada relato tenga fuentes, hitos en orden, ciudades dentro de su zona
// y campañas que correspondan a dos hitos seguidos.
import assert from 'node:assert/strict'
import { existsSync, readFileSync } from 'node:fs'
import atlas from '../src/cronicas.js'
import culturas from '../src/culturas.js'
import falls from '../src/caidas.js'
import { campañas } from '../src/campanas.js'
import { zonas } from '../src/zonas.js'
import { Region } from '../src/mapa.js'

const abre = (u, que) => assert(/^https?:\/\/[^\s]+\.[^\s]+/.test(u) && new URL(u), que + ': fuente «' + u + '»')
const zona = Object.fromEntries(
  Object.entries(zonas).map(([id, z]) => [id, Region.from({ type: 'MultiPolygon', coordinates: z.figuras.map((f) => [[...f, f[0]]]) })]),
)
// Algunos relatos usan contornos de Historical Basemaps en vez de una zona dibujada a mano.
const tierras = readFileSync('docs/epocas/tierras.js', 'utf8'),
  contornos = Object.fromEntries(JSON.parse(tierras.slice(tierras.indexOf('{'), tierras.lastIndexOf(';'))).features.map((f) => [f.properties.id, f]))
for (const id of Object.keys(contornos)) assert(!zona[id], id + ': es zona y también contorno')
for (const [id, f] of Object.entries(contornos)) zona[id] = Region.from(f.geometry)
assert.equal(culturas.length, 16, 'Dieciséis relatos en culturas.js')
assert.equal(new Set(atlas.map((a) => a.id)).size, atlas.length, 'Dos relatos con el mismo nombre')

for (const a of atlas) {
  assert(a.trip.length >= 4, a.id + ': pocos hitos')
  a.trip.forEach((e, i) => assert(!i || e.year > a.trip[i - 1].year, `${a.id}: ${e.year} no va después de ${a.trip[i - 1]?.year}`))
  assert(a.facts?.length >= 1, a.id + ' sin curiosidades')
  for (const [texto, sitio, u] of a.facts) {
    assert(texto.length > 40 && texto.length < 260 && sitio, a.id + ': curiosidad «' + texto + '»')
    abre(u, a.id)
  }
  for (let i = 0; i < a.photos.length; i++) for (const d of ['', 'mini/']) assert(existsSync(`docs/epocas/${d}${a.id}${i}.webp`), `${a.id}: falta la foto ${i}`)
  assert(falls[a.id], a.id + ' sin final')
}

let hitos = 0,
  sitios = 0
for (const a of culturas) {
  assert(a.trip.length >= 4 && a.trip.length <= 6, a.id + ': de cuatro a seis hitos')
  for (const k of ['name', 'range', 'subtitle', 'arms', 'language', 'food', 'daily', 'power', 'made', 'fall', 'now', 'ask']) assert(a[k]?.length > 3, `${a.id} sin «${k}»`)
  for (const k of ['food', 'daily', 'power', 'made', 'arms', 'language', 'fall', 'now']) {
    assert(a.fuentes[k]?.length, `${a.id}: «${k}» sin fuente`)
    a.fuentes[k].forEach((u) => abre(u, a.id + ' ' + k))
  }
  assert(a.museum.length && existsSync(`docs/objetos/epoca-${a.id}.webp`), a.id + ' sin pieza')
  a.museum.forEach(([, , u]) => abre(u, a.id + ' museo'))
  const suyas = [...new Set(a.trip.flatMap((e) => e.geo))]
  for (const e of a.trip) {
    assert(e.fuente?.length, `${a.id} ${e.year} sin fuente`)
    e.fuente.forEach((u) => abre(u, a.id + ' ' + e.year))
    e.geo.forEach((id) => assert(zonas[id]?.nota ?? contornos[id]?.properties.nota, `${a.id}: zona ${id}`))
    hitos++
  }
  for (const [name, lat, lon] of a.cities) {
    assert(suyas.some((id) => zona[id].contains(lon, lat)), `${a.id}: ${name} queda fuera de sus zonas`)
    sitios++
  }
}

let rutas = 0
for (const [clave, lista] of Object.entries(campañas)) {
  const [id, de, a] = clave.split(' '),
    trip = atlas.find((x) => x.id === id)?.trip,
    i = trip?.findIndex((e) => e.year === +a)
  assert(i > 0 && trip[i - 1].year === +de, clave + ': no son dos hitos seguidos')
  for (const c of lista) {
    assert(c.nombre && c.lugares.length > 1, clave + ' sin nombre o sin camino')
    abre(c.fuente[1], clave)
    for (const [nombre, lat, lon] of c.lugares) assert(Math.abs(lat) <= 85 && Math.abs(lon) <= 180, `${clave}: ${nombre}`)
    rutas++
  }
}
console.log(`${atlas.length} relatos; ${culturas.length} culturas con ${hitos} hitos y ${sitios} ciudades dentro de su zona; ${rutas} rutas con fuente`)
