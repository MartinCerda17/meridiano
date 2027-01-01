import { EDICION, indice } from '../src/flujos.js'
import { regla } from '../src/codec.js'
import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { existsSync, readFileSync } from 'node:fs'
import { gunzipSync } from 'node:zlib'
import { unfold } from '../src/series.js'
import { tidy } from '../scripts/series.mjs'
import atlas from '../src/cronicas.js'
import { pieces } from '../src/piezas.js'
import { zonas } from '../src/zonas.js'

// Comprueba lo que recibe el visitante frente a los archivos editables.
const text = (f) => readFileSync(f, 'utf8'),
  json = (f) => JSON.parse(text(f)),
  site = {}
const html = text('docs/index.html')
// Cada archivo lleva su huella en la dirección: si no coincide, falta compilar.
const linked = new Map(
  [...(html + text('docs/atlas/datos.js')).matchAll(/((?:atlas|epocas)\/[a-z]+\.js)\?v=([0-9a-f]{8})/g)].map((m) => [m[1], m[2]]),
)
assert.deepEqual([...linked.keys()].sort(), [
  ...['app', 'datos', 'escena', 'objetos', 'placas', 'tierra'].map((k) => 'atlas/' + k + '.js'),
  'epocas/tierras.js',
])
for (const [file, mark] of linked)
  assert.equal(
    createHash('sha1').update(readFileSync('docs/' + file)).digest('hex').slice(0, 8),
    mark,
    file + ' no coincide con la portada. Corre npm run build',
  )
for (const file of ['atlas/datos.js', 'epocas/tierras.js']) new Function('window', text('docs/' + file))(site)
globalThis.D = site.D
D.countries = unfold(D.countries)
const world = json('datos/mundo.json').countries
// Lo que alcanza a verse en pantalla. Un «-0» se guarda como cero.
const shown = (v) => (v == null ? null : tidy(v) + 0)
assert.deepEqual(Object.keys(D.countries), Object.keys(world))
for (const [id, c] of Object.entries(world)) {
  const { s, ...sheet } = c,
    { s: now, ...mine } = D.countries[id]
  assert.deepEqual(mine, sheet, 'Hay cambios pendientes de compilar en ' + id)
  assert.deepEqual(Object.keys(now), Object.keys(s), id)
  for (const k in s) {
    assert.equal(now[k][0], s[k][0], id + ' ' + k)
    assert.deepEqual(now[k].slice(1).map(shown), s[k].slice(1).map(shown), id + ' ' + k)
  }
}
const { all, R, links, titles, units } = await import('../src/datos.js')
assert.equal(all.filter((c) => c.main).length, 197)
const picture = (name) => assert(existsSync('docs/objetos/' + name + '.webp'), 'Falta la miniatura ' + name + '. Corre npm run miniaturas')
let total = 0
for (const c of all) {
  assert(!Object.hasOwn(c, 'trade'), 'El archivo público no incluye descargas de WITS')
  assert(existsSync('docs/banderas/' + c.iso + '.svg'), c.id + ' sin bandera')
  assert.ok(c.p.length === 2 && Math.abs(c.p[0]) <= 90 && Math.abs(c.p[1]) <= 180, c.id + ' sin coordenadas válidas')
  for (const [k, [first, ...series]] of Object.entries(c.s)) {
    assert(titles[k] && units[k], k)
    assert(Number.isInteger(first) && first >= 2000 && first + series.length - 1 <= 2025, k)
    assert(Number.isFinite(series.at(-1)), c.id + ' ' + k)
    for (const value of series) {
      if (value === null) continue
      assert(Number.isFinite(value), c.id + ' ' + k)
      total++
    }
  }
  assert(links(c).every(Boolean), c.id)
}
for (const r of Object.values(R)) {
  picture(r.obj)
  for (const [id] of r.ranks) assert(D.countries[id], id)
}
picture('battery')
// Historia: cada relato con sus fotografías, su pieza y sus contornos.
const shapes = new Set(site.ATLAS_HISTORICO.features.map((f) => f.properties.id))
for (const a of atlas) {
  assert(pieces[a.id], a.id)
  picture('epoca-' + a.id)
  // Las culturas con zona dibujada a mano aún no tienen fotografías: dicen en qué museo están sus piezas.
  assert(a.refs.length >= 2 && (a.photos.length >= 2 || a.museum.length >= 2), a.id)
  a.photos.forEach((_, i) => {
    for (const folder of ['', 'mini/']) assert(existsSync('docs/epocas/' + folder + a.id + i + '.webp'), a.id + i)
  })
  a.trip.forEach((e, i) => {
    assert(e.year !== 0 && (!i || a.trip[i - 1].year < e.year), a.id + ' ' + e.year)
    for (const k of e.geo) assert(shapes.has(k) || zonas[k], a.name + ' ' + k)
  })
}
// Comercio: el índice comprimido frente a los catálogos de cada año.
const crudo = new Uint8Array(readFileSync('docs/flujos/' + EDICION + '/indice.bin')),
  largo = new DataView(crudo.buffer, crudo.byteOffset).getUint32(0, true),
  index = indice(new Uint8Array(gunzipSync(crudo.subarray(4, 4 + largo)))).mundo(crudo.subarray(4 + largo)),
  { redondea } = regla(index.reglas.mundo),
  codes = index.codes.match(/.{6}/g),
  at = new Map(codes.map((c, i) => [c, i]))
assert.deepEqual(index.ids, json('datos/comercio.json').ids)
assert.deepEqual(index.breaks, json('datos/cambios.json'))
for (let y = 2017; y <= 2024; y++)
  for (const [code, name, , , , usd] of json('datos/' + (y === 2024 ? 'comercio' : 'serie' + y) + '.json').products) {
    const i = at.get(code)
    assert.equal(index.world[i][y - 2017], redondea(usd), code + ' ' + y)
    if (name) assert.equal((y < 2022 && index.old[i]) || index.names[i], name, code)
  }
console.log(all.length, 'fichas,', Object.keys(R).length, 'temas,', total, 'observaciones,', atlas.length, 'historias y', codes.length, 'productos verificados.')
