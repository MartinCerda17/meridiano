import { route, place, vec, dot, clamp } from './mapa.js'
import { ink } from './globo.js'
const gold = '#ffd184',
  teal = '#68f5dc',
  STEPS = 72
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]
const unit = (v) => {
  const l = Math.hypot(...v) || 1
  return v.map((c) => c / l)
}

// Orienta la vista a un lado del círculo máximo para ver la curvatura del intercambio.
function orientation(path, isolated) {
  const normal = unit(cross(path(0), path(1))),
    zoom = isolated ? clamp(0.69 / Math.sin(path.distance / 2), 0.93, 4) : 0.97,
    offset = ((isolated ? 0.4 : 0.29) / zoom) * (normal[2] > 0 ? -1 : 1)
  return [...place(path(0.5).map((u, n) => u * Math.cos(offset) + normal[n] * Math.sin(offset))), zoom]
}

export function arcs(G, places, onRoute) {
  let paused = matchMedia('(prefers-reduced-motion: reduce)').matches,
    paths = [],
    tags = [],
    time = 0,
    last = 0,
    startAt = 0,
    target,
    hot = null,
    solo = false,
    view = null
  const A = new Float32Array(128),
    B = new Float32Array(128)
  const weight = (ratio) => (solo ? 1.1 : 1) + (solo ? 5.4 : 3.7) * ratio

  function show(rows, main, isolated, imp, steady = false, max = 1, requested = null) {
    const previous = paths
    startAt = time
    hot = null
    solo = isolated
    paths = rows.slice(0, 32).map((row, index) => {
      const from = places[row.a],
        to = places[row.b],
        path = route(from.p, to.p),
        ratio = Math.sqrt(row.v / max),
        before = previous.find((l) => l.row.a === row.a && l.row.b === row.b)
      row.tip = from.name + ' → ' + to.name + ' · ' + row.v.toLocaleString('es-MX') + ' USD'
      const points = []
      for (let n = 0; n <= STEPS; n++) {
        const t = n / STEPS,
          r = 1 + Math.min(0.19, path.distance * 0.22) * Math.sin(Math.PI * t)
        points.push(...path(t).map((c) => c * r))
      }
      return {
        row,
        path,
        points,
        index,
        width: weight(ratio),
        prior: before?.width ?? 0,
        ratio,
        seed: ((row.a * 947 + row.b * 257) % 401) / 401,
      }
    })
    target = paths.length ? orientation(paths[0].path, isolated) : [...(main?.p || [14, 15]), 1]
    if (!paths.length && requested) target = orientation(route(places[requested.a].p, places[requested.b].p), true)
    if (paths.length > 1) {
      const ends = paths.flatMap((p) => [p.path(0), p.path(1)]),
        middle = unit(ends.reduce((s, p) => s.map((c, i) => c + p[i]), [0, 0, 0])),
        far = Math.max(...ends.map((p) => Math.acos(clamp(dot(middle, p), -1, 1))))
      if (far < 0.68) target = [...place(middle), clamp(0.72 / Math.sin(far), 1.05, 3)]
    }
    G.M.flows(paths.map((p) => p.points))
    const marks = [],
      seen = new Set()
    for (const { row } of paths)
      for (const [id, tint] of [
        [row.a, gold],
        [row.b, teal],
      ]) {
        if (seen.has(id)) continue
        seen.add(id)
        marks.push(...vec(places[id].p), (id * 0.618) % 1, ...ink(tint).slice(0, 3), 1)
      }
    G.M.marks(marks)
    G.go(main?.id || null, false)
    G.overlay(project, hit, onRoute, imp)
    G.animate(motion)
    motion.on = !paused && paths.length > 0
    if (!steady) center()
  }
  function center() {
    if (target) G.aim(...target)
  }
  // Etiquetas de los países que participan. Solo cambian cuando se mueve la vista.
  function project(v) {
    view = v
    const { w, h, xy, ctx, sprite, stamp, measure } = v,
      size = w < 520 ? 11 : 12,
      th = w < 520 ? 24 : 28,
      font = '600 ' + size + 'px Inter',
      seen = new Set()
    tags = []
    for (const { row } of paths)
      for (const [id, tint] of [
        [row.a, gold],
        [row.b, teal],
      ]) {
        const [u, v, z] = xy(places[id].p)
        if (z < 0 || seen.has(id) || u < 0 || u > w || v < 0 || v > h) continue
        seen.add(id)
        if (tags.length >= (w < 520 ? 3 : 6)) continue
        const label = places[id].name,
          tw = Math.min(w * 0.46, measure(label, font, '0px') + 22),
          left = u < 85 && v > h - 165 ? 54 : 5,
          tx = clamp(u - tw / 2, left, w - tw - 5)
        for (const ty of [v - th - 13, v + 13, v - th / 2]) {
          if (
            (ty === v - th / 2 && tx < u + 10) ||
            ty < 4 ||
            ty + th > h - 32 ||
            (tx < 215 && ty < 65) ||
            (tx < 52 && ty + th > h - 175) ||
            tags.some(
              (t) => tx < t.tx + t.tw + 5 && tx + tw + 5 > t.tx && ty < t.ty + t.th + 4 && ty + th + 4 > t.ty,
            )
          )
            continue
          tags.push({ label, tx, ty, tw, th, tint, row })
          break
        }
      }
    for (const { label, tx, ty, tw, th, tint } of tags)
      stamp(
        sprite('flujo' + label + tint + Math.round(tw), tw + 4, th + 4, (k) => {
          k.beginPath()
          k.roundRect(2, 2, tw, th, 8)
          k.fillStyle = '#071523f5'
          k.fill()
          k.strokeStyle = tint + 'b0'
          k.lineWidth = 1
          k.stroke()
          k.font = font
          k.textAlign = 'center'
          k.fillStyle = tint
          k.fillText(label, tw / 2 + 2, th / 2 + 2.5, tw - 12)
        }),
        tx - 2,
        ty - 2,
      )
  }
  // Posición en pantalla de un punto del arco. El tercer valor indica si está a la vista.
  function spot(p, n) {
    const m = view.matrix ?? G.view.matrix,
      [a, b, c] = [p.points[n * 3], p.points[n * 3 + 1], p.points[n * 3 + 2]],
      X = m[0] * a + m[3] * b + m[6] * c,
      Y = m[1] * a + m[4] * b + m[7] * c,
      Z = m[2] * a + m[5] * b + m[8] * c
    return [view.x + view.R * X, view.y - view.R * Y, Z >= 0 || X * X + Y * Y > 1]
  }
  function hit(x, y) {
    if (!paths.length || !view) return
    for (const t of tags)
      if (x >= t.tx && x <= t.tx + t.tw && y >= t.ty && y <= t.ty + t.th) return t.row
    let best,
      near = 10
    for (const p of paths)
      for (let n = 0; n <= STEPS; n++) {
        const [u, v, seen] = spot(p, n),
          d = Math.hypot(x - u, y - v)
        if (seen && d < near) {
          best = p.row
          near = d
        }
      }
    return best
  }
  function draw(globe, t) {
    if (!paused) time += clamp(t - last, 0, 70)
    last = t
    const phase = paused ? 1 : Math.min(1, (time - startAt) / 550),
      k = 1 - (1 - phase) ** 3
    paths.forEach(({ row, index, width, prior, ratio, seed }, i) => {
      const high = hot === row
      A[i * 4] = prior + (width - prior) * k + (high ? 1.8 : 0)
      A[i * 4 + 1] = (hot && !high ? 0.17 : high || !index ? 1 : index < 7 ? 0.86 : 0.53) * (prior ? 1 : Math.max(0.04, k))
      A[i * 4 + 2] = seed
      A[i * 4 + 3] = 1 / (5400 - 1200 * ratio)
      B[i * 4] = prior ? 1.02 : k * 1.02
      B[i * 4 + 1] = paused ? 1 : solo ? 2 + Math.round(2 * ratio) : 1 + Math.round(ratio * 2)
      B[i * 4 + 2] = high ? 1 : 0
      B[i * 4 + 3] = high ? 0.95 : index < 6 ? 0.55 : 0.2
    })
    G.M.live(globe, { A, B, time, still: paused, order: paths.map((_, i) => paths.length - 1 - i) })
  }
  const motion = { draw, on: false }
  function clear() {
    paths = []
    tags = []
    motion.on = false
    G.M.flows([])
    G.M.marks([])
    G.animate(null)
    G.overlay(null)
  }
  return {
    show,
    highlight(row) {
      hot = paths.some((p) => p.row === row) ? row : null
      G.paint()
    },
    rescale(max) {
      for (const p of paths) {
        p.ratio = Math.sqrt(p.row.v / max)
        p.width = weight(p.ratio)
      }
      G.paint()
    },
    center,
    clear,
    // Para las pruebas: un punto visible del flujo, su destino y el avance de la animación.
    look: () => ({
      time,
      spot: paths[0] && spot(paths[0], STEPS / 2).slice(0, 2),
      port: paths[0] && [STEPS, STEPS - 7].flatMap((n) => spot(paths[0], n).slice(0, 2)),
      n: paths.length,
    }),
    get paused() {
      return paused
    },
    toggle() {
      paused = !paused
      motion.on = !paused && paths.length > 0
      last = performance.now()
      G.paint()
    },
  }
}
