import { Region, vec, dot, angle, route, clamp } from './mapa.js'
import { ink } from './globo.js'
import { WAVE } from './motor.js'
import { piece } from './carga.js'

// Los contornos históricos son una colección aparte (GPL v3) que se descarga al entrar a Historia.
const features = new Map()
// Un esquema se trazó con pocas rectas. Sus esquinas se redondean para que no parezca una frontera exacta;
// las costas, con puntos muy juntos, quedan igual.
const soft = (g) => ({ type: 'MultiPolygon', coordinates: (g.type === 'Polygon' ? [g.coordinates] : g.coordinates).map((p) => p.map(rounded)) })
function rounded(ring) {
  const out = [],
    n = ring.length - 1
  for (let i = 0; i < n; i++) {
    const a = ring[(i + n - 1) % n],
      b = ring[i],
      c = ring[i + 1],
      p = Math.hypot(a[0] - b[0], a[1] - b[1]),
      q = Math.hypot(c[0] - b[0], c[1] - b[1]),
      r = Math.min(p, q) / 2
    if (r < 0.04) out.push(b)
    else
      for (let k = 0; k <= 6; k++) {
        const t = k / 6,
          u = ((1 - t) ** 2 * r) / p,
          v = (t ** 2 * r) / q
        out.push([b[0] + (a[0] - b[0]) * u + (c[0] - b[0]) * v, b[1] + (a[1] - b[1]) * u + (c[1] - b[1]) * v])
      }
  }
  out.push(out[0])
  return out
}
let loading
export const notes = (id) => features.get(id)?.nota
export const ready = () => features.size > 0
export function load() {
  return (loading ??= piece('ATLAS_HISTORICO')
    .then(({ features: list }) => {
      for (const { properties: p, geometry: g } of list)
        features.set(p.id, { ...p, region: Region.from(p.base == null || /esquema/.test(p.nota) ? soft(g) : g) })
    })
    .catch((e) => {
      loading = null
      throw e
    }))
}
export const region = (id) => features.get(id)?.region

const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches
const FRONT = 1750,
  FADE = 620
// Territorios sobre el globo. Al cambiar de fecha el nuevo avanza desde el lugar del hecho.
export function territories(G) {
  const cache = new Map()
  let current = null,
    previous = null,
    start = -1e9,
    length = 1,
    front = [0, 0, 1, 0],
    parts = []
  const key = (list) => list.map((p) => p.join('')).join('|')
  function get(list) {
    const known = list.filter(([id]) => features.has(id))
    if (!known.length) return null
    const k = key(known)
    let a = cache.get(k)
    if (a) cache.delete(k)
    else a = G.area(known.map(([id, color]) => [region(id), color]))
    cache.set(k, a)
    if (cache.size > 7)
      for (const [name, old] of cache)
        if (old !== current && old !== previous && old !== a) {
          G.release(old)
          cache.delete(name)
          break
        }
    return a
  }
  // «parts» es [[contorno, color], …]. Sin «site» un mapa se funde con el siguiente.
  function show(list, site, wait = 0) {
    if (key(list) === key(parts) && current) return
    const first = !current && !parts.length
    parts = list
    previous = current
    current = get(list)
    length = reduced ? 1 : site ? FRONT : FADE
    start = performance.now() + (reduced ? 0 : wait)
    if (site) {
      const c = vec(site)
      let far = 0.05
      for (const a of [current, first ? null : previous])
        if (a) for (let i = 0; i < a.points.length; i += 16) far = Math.max(far, Math.acos(clamp(dot(c, a.points.subarray(i, i + 3)), -1, 1)))
      front = [...c, Math.min(far, 2.4)]
    } else front = [0, 0, 1, 0]
    G.paint()
  }
  const phase = () => clamp((performance.now() - start) / length, 0, 1)
  return {
    show,
    // Deja listo el siguiente mapa mientras no pasa nada más.
    prepare: (list) => get(list) && G.paint(),
    refresh() {
      if (parts.length && !current) {
        const list = parts
        parts = []
        show(list)
      }
    },
    clear() {
      parts = []
      current = previous = null
      for (const a of cache.values()) G.release(a)
      cache.clear()
    },
    busy: () => phase() < 1,
    phase,
    scene(s, now) {
      const t = phase(),
        cream = ink('#fff4d2')
      if (t === 1) previous = null
      for (const [a, channel] of [
        [current, [0, 0, 1, 0]],
        [previous, [0, 0, 0, 1]],
      ])
        if (a) s.lines.push({ data: a.lines, width: 1.05, channel })
      const u = s.uniforms
      u.rim = 1
      u.spread = t
      u.front = front
      if (current) {
        s.line0 = [...cream.slice(0, 3), 0.92]
        Object.assign(u, { ink0: [1, 1, 1, 0.62], z0: current.tex, box0: current.box, shine0: [1, 1, 1, 1.25] })
      }
      if (previous) {
        s.line1 = [...cream.slice(0, 3), 0.92]
        Object.assign(u, { ink1: [1, 1, 1, 0.62], z1: previous.tex, box1: previous.box, shine1: [1, 1, 1, 1.25] })
      }
    },
  }
}

// Camino entre dos paradas: un arco bajo con una estela que llega antes que el frente.
export function campaign(G) {
  const A = new Float32Array(128),
    B = new Float32Array(128)
  let time = 0,
    last = 0,
    born = 0,
    path = false,
    tint = null,
    rest = 0
  const motion = {
    on: false,
    draw(view, t) {
      time += clamp(t - last, 0, 60)
      last = t
      const k = reduced ? 1 : clamp((t - born) / 900, 0, 1),
        grown = 1 - (1 - k) ** 3
      A.set([1.5, 0.9, 0.02, 1 / 3600])
      B.set([grown * 1.02, 1, 0, 0.42])
      G.M.live(view, { A, B, time, still: reduced, order: path ? [0] : [], tint })
      // Se detiene al cerrar una onda para no dejar un círculo a medias.
      if (reduced || (t > rest && time % WAVE < 120)) motion.on = false
    },
  }
  return {
    set(from, to, color, extra = []) {
      path = !!from && angle(from, to) > 0.037
      const c = ink(color).slice(0, 3)
      tint = [...c, ...c.map((v) => v * 0.45 + 0.55), ...c.map((v) => v * 0.7 + 0.3)]
      if (path) {
        const way = route(from, to),
          points = []
        for (let n = 0; n <= 48; n++) {
          const r = 1 + Math.min(0.09, way.distance * 0.16) * Math.sin((Math.PI * n) / 48)
          points.push(...way(n / 48).map((v) => v * r))
        }
        G.M.flows([points])
      } else G.M.flows([])
      G.M.marks([...(to ? [...vec(to), 0, 1, 0.96, 0.85, 1.15] : []), ...extra])
      born = performance.now()
      this.wake()
      G.animate(motion)
    },
    // Las señales se detienen tras unos segundos para no gastar batería.
    wake(ms = 9000) {
      rest = performance.now() + ms
      motion.on = !reduced
      G.wake()
    },
    clear() {
      motion.on = false
      G.M.flows([])
      G.M.marks([])
      G.animate(null)
    },
  }
}
