// Reparte el planisferio entre las placas tectónicas. Se calcula al compilar para que el navegador
// no tenga que dibujar ni leer lienzos. Cada punto guarda dos placas:
//   1. la suya, extendida hacia el mar cercano para no recortar la costa
//   2. la vecina más próxima, que rellena las grietas cuando dos bloques se separan
import { plates, owner, cuts, young } from '../src/placas-datos.js'
import { unpack, vec, dot } from '../src/mapa.js'
import { pack } from './arcos.mjs'

export const W = 2048,
  H = 1024
const SEA = 17,
  CRACK = 34

export function plateMap(geo, byNumber) {
  const { countries } = unpack(pack(geo)),
    index = new Map(plates.map((p, i) => [p.id, i + 1])),
    ids = new Uint8Array(W * H)
  const inside = (c, lon, lat) => {
    const [, , w, e, s, n] = c
    if (!Array.isArray(w)) return lon >= w && lon <= e && lat >= s && lat <= n
    let hit = false
    for (let i = 0, j = w.length - 1; i < w.length; j = i++)
      if (w[i][1] > lat !== w[j][1] > lat && lon < ((w[j][0] - w[i][0]) * (lat - w[i][1])) / (w[j][1] - w[i][1]) + w[i][0])
        hit = !hit
    return hit
  }
  const codes = { Kosovo: 'UNK', 'N. Cyprus': 'CYP', Somaliland: 'SOM' }
  for (const region of countries) {
    const code = byNumber.get(region.id) || codes[region.name]
    if (!code || young.includes(code)) continue
    const base = index.get(owner[code] || 302),
      mine = cuts.filter((c) => c[0] === code)
    // Relleno por renglones con la regla par e impar.
    for (const { rings, s, n } of region.polygons)
      for (let y = Math.max(0, Math.floor(((90 - n) / 180) * H)); y <= Math.min(H - 1, Math.ceil(((90 - s) / 180) * H)); y++) {
        const lat = 90 - ((y + 0.5) / H) * 180,
          xs = []
        for (const r of rings)
          for (let i = 0, j = r.length - 2; i < r.length; j = i, i += 2)
            if (r[i + 1] > lat !== r[j + 1] > lat)
              xs.push(((r[j] - r[i]) * (lat - r[i + 1])) / (r[j + 1] - r[i + 1]) + r[i])
        xs.sort((a, b) => a - b)
        for (let k = 0; k + 1 < xs.length; k += 2)
          for (let x = Math.ceil(((xs[k] + 180) / 360) * W - 0.5); x <= Math.floor(((xs[k + 1] + 180) / 360) * W - 0.5); x++) {
            const u = ((x % W) + W) % W,
              cut = mine.find((c) => inside(c, ((u + 0.5) / W) * 360 - 180, lat))
            ids[y * W + u] = cut ? (cut[1] ? index.get(cut[1]) : 0) : base
          }
      }
  }
  // Un hecho por anillos: primero la placa más cercana y luego la segunda distinta.
  const first = ids.slice(),
    second = new Uint8Array(W * H)
  const near = [
    [1, 0],
    [-1, 0],
    [0, 1],
    [0, -1],
  ]
  const cost = (y) => 1 / Math.max(0.2, Math.cos((0.5 - (y + 0.5) / H) * Math.PI))
  function grow(from, limit, write) {
    let front = from
    for (let step = 0; step < limit && front.length; step++) {
      const next = []
      for (const [i, id, spent] of front) {
        const y = (i / W) | 0,
          x = i % W
        for (const [dx, dy] of near) {
          const v = y + dy,
            total = spent + (dx ? 1 / cost(y) : 1)
          if (v < 0 || v >= H || total > limit) continue
          const j = v * W + ((x + dx + W) % W)
          if (write(j, id)) next.push([j, id, total])
        }
      }
      front = next
    }
  }
  const land = []
  for (let i = 0; i < ids.length; i++) if (ids[i]) land.push([i, ids[i], 0])
  grow(land, SEA, (j, id) => !first[j] && ((first[j] = id), true))
  const seeds = []
  for (let i = 0; i < ids.length; i++) if (ids[i]) seeds.push([i, ids[i], 0])
  grow(seeds, CRACK, (j, id) => first[j] !== id && !second[j] && !!first[j] && ((second[j] = id), true))
  // Círculo que encierra a cada placa, para descartarla de un vistazo.
  const N = plates.length + 1,
    sum = Array.from({ length: N }, () => [0, 0, 0]),
    at = (i) => vec([90 - ((((i / W) | 0) + 0.5) / H) * 180, (((i % W) + 0.5) / W) * 360 - 180])
  for (let i = 0; i < first.length; i += 3) {
    const v = at(i),
      k = cost((i / W) | 0)
    for (const id of [first[i], second[i]]) if (id) v.forEach((c, n) => (sum[id][n] += c / k))
  }
  const caps = sum.map((s) => {
    const l = Math.hypot(...s) || 1
    return [...s.map((c) => c / l), 1]
  })
  for (let i = 0; i < first.length; i++)
    for (const id of [first[i], second[i]]) if (id) caps[id][3] = Math.min(caps[id][3], dot(at(i), caps[id]))
  return {
    caps: caps.flatMap((c, i) => (i ? [...c.slice(0, 3), c[3] - 0.004] : [0, 0, 0, 2])).map((n) => +n.toFixed(4)),
    maps: [first, second].map(squeeze),
  }
}
// Cada renglón se resta del anterior; casi todo queda en ceros y se guarda por tramos.
function squeeze(a) {
  const out = []
  let run = 0,
    last = 0
  const flush = () => {
    let n = run
    out.push(last)
    while (n > 127) {
      out.push((n & 127) | 128)
      n >>>= 7
    }
    out.push(n)
  }
  for (let i = 0; i < a.length; i++) {
    const v = a[i] ^ (i >= W ? a[i - W] : 0)
    if (v === last) run++
    else {
      flush()
      last = v
      run = 1
    }
  }
  flush()
  return Buffer.from(out).toString('base64')
}
