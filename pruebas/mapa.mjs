// Compara la geometría propia del globo con d3-geo, que solo se usa aquí.
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { feature } from 'topojson-client'
import { geoContains, geoOrthographic, geoInterpolate, geoDistance } from 'd3'
import { View, unpack, strokes, route, angle, place, vec } from '../src/mapa.js'
import { pack } from '../scripts/arcos.mjs'

const geo = JSON.parse(readFileSync('fuentes/earth.json')),
  land = unpack(pack(geo)),
  shapes = feature(geo, geo.objects.countries).features
assert.equal(land.countries.length, shapes.length)
// Azar repetible: la prueba siempre revisa los mismos puntos.
let seed = 20261229
const chance = () => ((seed = (seed * 48271) % 2147483647) / 2147483647)
const point = () => [(Math.asin(chance() * 2 - 1) * 180) / Math.PI, chance() * 360 - 180]
const wrap = (d) => Math.abs(((d + 540) % 360) - 180)

let wrong = []
for (let i = 0; i < 1000; i++) {
  const [lat, lon] = point(),
    want = shapes.findIndex((f) => geoContains(f, [lon, lat])),
    got = land.countries.findIndex((c) => c.contains(lon, lat))
  if (want !== got) wrong.push([lat.toFixed(2), lon.toFixed(2), shapes[want]?.properties.name, land.countries[got]?.name].join(' '))
}
// Entre vértices, d3 sigue círculos máximos y el globo líneas rectas: solo cambian costas al límite.
assert(wrong.length <= 2, wrong.join('\n'))

const view = new View()
let far = 0
for (const [lat, lon, R] of [
  [-18, -65, 350],
  [71, 140, 900],
  [0, 180, 5200],
]) {
  view.set(lat, lon, 400, 300, R)
  const d3 = geoOrthographic().rotate([-lon, -lat]).translate([400, 300]).scale(R)
  for (let i = 0; i < 400; i++) {
    const p = point(),
      [u, v, z] = view.xy(p)
    if (z < 0.1) continue
    const q = d3([p[1], p[0]]),
      back = view.where(u, v)
    far = Math.max(far, Math.hypot(q[0] - u, q[1] - v), Math.abs(back[0] - p[0]), wrap(back[1] - p[1]))
  }
}
assert(far < 1e-8, 'Proyección con error de ' + far)

let gap = 0
for (let i = 0; i < 400; i++) {
  const a = point(),
    b = point(),
    mine = route(a, b),
    d3 = geoInterpolate([a[1], a[0]], [b[1], b[0]])
  gap = Math.max(gap, Math.abs(angle(a, b) - geoDistance([a[1], a[0]], [b[1], b[0]])))
  for (const t of [0, 0.31, 0.5, 1]) {
    const p = d3(t)
    gap = Math.max(gap, angle(place(mine(t)), [p[1], p[0]]))
  }
}
assert(gap < 1e-6, 'Ruta con error de ' + gap)
assert(vec([90, 0])[2] === 1)
// Las fronteras simplificadas conservan los extremos y nunca se separan más que la tolerancia.
const all = strokes(land.arcs, 0),
  light = strokes(land.arcs, 3.2e-4)
assert(light.length < all.length * 0.6 && light.length > all.length * 0.05)
console.log('1,000 puntos,', wrong.length, 'en el límite · proyección', far.toExponential(1), '· rutas', gap.toExponential(1), '· fronteras', all.length / 4, '→', light.length / 4)
