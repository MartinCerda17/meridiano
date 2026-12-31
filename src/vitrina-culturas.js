import * as T from 'three'
import { worn } from './texturas.js'
// Un objeto por cada cultura sin fotografías. Todo sale de fórmulas y pocos puntos: no hay modelos que descargar.
export function culture(id, { group, mat, mesh, box, cyl, ball, ring, rand }) {
  const pi = Math.PI,
    tau = 2 * pi,
    { sin, cos, abs, exp, max, min } = Math,
    // La luz del estudio es fuerte: la piedra se pinta más oscura de como se ve.
    stone = (c = 0x8d8476, k = 1) => worn(mat(new T.Color(c).multiplyScalar(0.42), 0.02, 0.9), 'piedra', k),
    clay = (c, r = 0.55) => worn(mat(c, 0.03, r), 'barro'),
    bronze = worn(mat(0xb07a3a, 0.9, 0.34), 'metal'),
    wood = worn(mat(0x8b5a35, 0.02, 0.6), 'madera'),
    plank = worn(mat(0x7a4d2d, 0.02, 0.62), 'tabla'),
    rope = mat(0xc9ae7e, 0, 0.9),
    cloth = (c) => mat(c, 0, 0.88, { side: T.DoubleSide })
  const tube = (points, r, m, n = 0, closed = false) =>
    mesh(
      new T.TubeGeometry(new T.CatmullRomCurve3(points.map(([x, y, z]) => new T.Vector3(x, y, z || 0)), closed), n || max(12, points.length * 3), r, 8, closed),
      m,
    )
  const lathe = (points, m, n = 96) => {
    m.side = T.DoubleSide
    return mesh(new T.LatheGeometry(points.map((p) => new T.Vector2(...p)), n), m)
  }
  const flat = (points, m, depth, z = 0, bevel = 0.012) => {
    const o = mesh(
      new T.ExtrudeGeometry(new T.Shape(new T.SplineCurve(points.map((p) => new T.Vector2(...p))).getPoints(points.length * 5)), {
        depth, bevelEnabled: bevel > 0, bevelThickness: bevel, bevelSize: bevel, bevelSegments: 3,
      }),
      m,
    )
    o.position.z = z
    return o
  }
  // Superficie de cuadrícula: f(u, v) da el punto; u y v van de 0 a 1.
  function skin(f, m, nu = 48, nv = 16) {
    const p = [],
      k = []
    for (let i = 0; i <= nu; i++) for (let j = 0; j <= nv; j++) p.push(...f(i / nu, j / nv))
    for (let i = 0; i < nu; i++)
      for (let j = 0; j < nv; j++) {
        const a = i * (nv + 1) + j
        k.push(a, a + 1, a + nv + 1, a + 1, a + nv + 2, a + nv + 1)
      }
    const g = new T.BufferGeometry()
    g.setAttribute('position', new T.Float32BufferAttribute(p, 3))
    g.setIndex(k)
    g.computeVertexNormals()
    m.side = T.DoubleSide
    return mesh(g, m)
  }
  // Casco de barco: eslora, manga, y qué tanto suben el borde y la quilla en las puntas.
  function hull({ long, wide, deep, rise, keel = 0.3, fine = 2.4, z = 0, m = plank, seams = 4 }) {
    const at = (u, v) => {
      const e = abs(2 * u - 1),
        top = rise * e ** 3.2,
        low = -deep + keel * e ** 4 + top * e ** 6,
        w = wide * (1 - e ** fine) ** 0.75,
        s = 2 * v - 1
      return [(u - 0.5) * long * (1 + 0.05 * abs(s)), low + (top - low) * abs(s) ** 1.7, z + w * sin((s * pi) / 2)]
    }
    skin(at, m, 72, 24)
    for (const s of [-1, 1])
      for (let k = 0; k < seams; k++)
        tube(Array.from({ length: 33 }, (_, i) => at(0.015 + (0.97 * i) / 32, 0.5 + s * (0.5 - k * 0.095))), k ? 0.009 : 0.026, k ? wood : plank, 64)
    return at
  }
  // Vela cuadrada hinchada, en franjas de dos telas.
  function sail(w, h, x, y, colors, belly = 0.24) {
    const n = 8
    for (let k = 0; k < n; k++)
      skin((u, v) => {
        const a = (k + u) / n
        return [x + belly * sin(a * pi) * sin((0.15 + v * 0.8) * pi), y + h * v, (a - 0.5) * w * (1 - 0.08 * v)]
      }, cloth(new T.Color(colors[k % colors.length]).multiplyScalar(0.72)), 6, 12)
    tube([[x, y + h, -w / 2 - 0.08], [x, y + h + 0.01, 0], [x, y + h, w / 2 + 0.08]], 0.026, wood)
  }

  if (id === 'caral') {
    // Bolsa de fibra llena de piedras.
    const rock = stone(0xa59a86)
    for (let i = 0; i < 46; i++) {
      const g = new T.IcosahedronGeometry(0.2 + rand() * 0.13, 1),
        v = g.attributes.position
      for (let k = 0; k < v.count; k++) {
        const q = 1 + 0.16 * sin(v.getX(k) * 19 + i) * cos(v.getY(k) * 17 - i)
        v.setXYZ(k, v.getX(k) * q * 1.12, v.getY(k) * q * 0.86, v.getZ(k) * q)
      }
      g.computeVertexNormals()
      const a = rand() * tau,
        h = rand() * 2 - 1,
        r = 0.68 * Math.sqrt(1 - h * h) * (0.55 + 0.45 * rand())
      mesh(g, rock, cos(a) * r, h * 0.42 - 0.42, sin(a) * r).rotation.set(rand() * 6, rand() * 6, 0)
    }
    const shape = (h) => (h < 0.62 ? 0.98 * sin(pi * (0.09 + 0.78 * (h / 0.62)) ** 0.8) : 0.98 * sin(pi * 0.87 ** 0.8) * (1 - (h - 0.62) / 0.42) + 0.1),
      reed = mat(0xbfa06a, 0, 0.92)
    for (const s of [-1, 1])
      for (let i = 0; i < 20; i++)
        tube(Array.from({ length: 22 }, (_, k) => {
          const h = k / 21, a = (i * tau) / 20 + s * h * 1.7, r = max(0.1, shape(h)) + 0.035 + 0.012 * sin(k * 1.9 + i)
          return [cos(a) * r, -0.98 + h * 1.95, sin(a) * r]
        }), 0.017, reed, 50)
    ring(0.13, 0.045, reed, 0, 0.94, 0)
    ring(0.12, 0.04, reed, 0, 1.01, 0)
    tube([[-0.08, 0.98, 0], [-0.34, 1.32, 0.03], [0, 1.56, 0], [0.34, 1.32, -0.03], [0.08, 0.98, 0]], 0.036, reed, 60)
    return [0.16, -0.3, 0]
  }
  if (id === 'indo') {
    const soap = worn(mat(0x8a7450, 0.02, 0.66), 'barro', 0.8),
      deep = worn(mat(0xb39a6c, 0.02, 0.56), 'barro', 0.4)
    box(2.2, 2.2, 0.44, soap, 0, 0, 0, 0.07)
    // El animal de un solo cuerno, de perfil, mirando a la izquierda.
    flat([[-0.62, 0.12], [-0.72, 0.05], [-0.7, -0.03], [-0.55, -0.02], [-0.44, -0.12], [-0.4, -0.3], [-0.41, -0.82], [-0.29, -0.82], [-0.25, -0.42], [0.2, -0.38], [0.42, -0.42], [0.47, -0.82], [0.6, -0.82],
      [0.62, -0.4], [0.72, -0.1], [0.68, 0.14], [0.5, 0.24], [0.1, 0.2], [-0.16, 0.26], [-0.32, 0.36], [-0.46, 0.33]], deep, 0.05, 0.215, 0.02)
    for (const [a, b] of [[-0.24, 0.015], [0.3, 0.03]])
      flat([[a, -0.38], [a + 0.05, -0.8], [a + 0.15, -0.8], [a + 0.17, -0.36]], deep, 0.022, 0.215 + b * 0.2, 0.012)
    tube([[-0.44, 0.33, 0.25], [-0.55, 0.44, 0.25], [-0.52, 0.6, 0.25], [-0.36, 0.72, 0.25]], 0.032, deep)
    tube([[0.68, 0.1, 0.25], [0.82, -0.06, 0.25], [0.8, -0.44, 0.25], [0.84, -0.6, 0.25]], 0.02, deep)
    for (let k = 0; k < 4; k++) tube([[-0.36 + k * 0.035, 0.24 - k * 0.07, 0.29], [-0.27 + k * 0.03, 0.08 - k * 0.07, 0.3], [-0.29 + k * 0.05, -0.1 - k * 0.05, 0.29]], 0.01, soap)
    ball(0.022, soap, -0.54, 0.17, 0.29)
    // Soporte ritual delante del animal.
    tube([[-0.86, -0.82, 0.23], [-0.86, 0.02, 0.23]], 0.018, deep)
    tube([[-1, -0.32, 0.23], [-0.95, -0.42, 0.25], [-0.86, -0.45, 0.25], [-0.77, -0.42, 0.25], [-0.72, -0.32, 0.23]], 0.024, deep)
    for (let k = 0; k < 3; k++) tube([[-0.98 + k * 0.012, -0.18 + k * 0.07, 0.23], [-0.74 - k * 0.012, -0.18 + k * 0.07, 0.23]], 0.013, deep)
    // Signos sueltos al estilo de los del Indo; no forman un texto.
    const sign = (...p) => p.forEach((q) => tube(q.map(([x, y]) => [x, y, 0.225]), 0.023, deep))
    sign([[-0.86, 0.94], [-0.94, 0.8], [-0.86, 0.66], [-0.78, 0.8], [-0.86, 0.94]], [[-0.92, 0.58], [-0.86, 0.67], [-0.8, 0.58]])
    sign([[-0.56, 0.94], [-0.56, 0.66]], [[-0.46, 0.94], [-0.46, 0.66]])
    sign([[-0.26, 0.92], [-0.24, 0.7], [-0.13, 0.64], [-0.02, 0.7], [0, 0.92]], [[-0.06, 0.92], [0.07, 0.9]])
    sign([[0.24, 0.64], [0.24, 0.94]], [[0.13, 0.86], [0.24, 0.76], [0.35, 0.86]])
    sign([[0.62, 0.95], [0.5, 0.8], [0.62, 0.65], [0.74, 0.8], [0.62, 0.95]], [[0.62, 0.86], [0.62, 0.74]])
    sign([[0.88, 0.94], [0.95, 0.8], [0.88, 0.66]])
    const back = ball(0.34, soap, 0, 0, -0.24)
    back.scale.z = 0.8
    return [0.1, -0.42, 0]
  }
  if (id === 'minoica') {
    // Jarra de estilo Kamares: claro sobre oscuro, con remolinos.
    const dark = clay(0x231f24, 0.4),
      cream = mat(0xf1e4c6, 0, 0.7),
      rust = mat(0xc4592b, 0, 0.65),
      prof = [[0, -1.12], [0.4, -1.12], [0.42, -1.05], [0.5, -0.86], [0.72, -0.5], [0.94, -0.1], [1, 0.22], [0.92, 0.52], [0.68, 0.76], [0.44, 0.88], [0.38, 1], [0.42, 1.12], [0.48, 1.16]],
      spline = new T.SplineCurve(prof.map((p) => new T.Vector2(...p))).getPoints(90),
      R = (y) => {
        const i = spline.findIndex((p) => p.y >= y)
        if (i < 1) return spline[max(0, i)].x
        const a = spline[i - 1], b = spline[i]
        return a.x + ((b.x - a.x) * (y - a.y)) / (b.y - a.y || 1)
      },
      on = (a, y, k = 0.004) => [sin(a) * (R(y) + k), y, cos(a) * (R(y) + k)]
    lathe(spline.map((p) => [p.x, p.y]), dark)
    for (let i = 0; i < 5; i++) {
      const a0 = (i * tau) / 5,
        y0 = 0.12
      for (const s of [0, pi])
        tube(Array.from({ length: 42 }, (_, k) => {
          const t = k / 41, r = 0.03 + 0.4 * t, f = s + t * 5.4
          return on(a0 + (cos(f) * r) / R(y0), y0 + sin(f) * r)
        }), 0.021, s ? rust : cream, 110)
      const dot = ball(0.07, cream, ...on(a0, y0, -0.02))
      dot.scale.set(1, 1, 1)
      tube(Array.from({ length: 20 }, (_, k) => on(a0 + 0.63 + 0.12 * sin(k * 0.33), -0.62 + k * 0.068)), 0.015, cream, 60)
      for (let q = 0; q < 4; q++) ball(0.03, rust, ...on(a0 + 0.63 + (q % 2 ? 0.16 : -0.1), -0.32 + q * 0.27, -0.006))
    }
    for (const y of [-0.92, -0.8, 0.72]) tube(Array.from({ length: 48 }, (_, k) => on((k * tau) / 48, y)), 0.014, y === -0.8 ? rust : cream, 140, true)
    for (const s of [-1, 1]) tube([[s * 0.62, 0.8, 0], [s * 0.86, 0.98, 0], [s * 1.06, 0.78, 0], [s * 0.93, 0.5, 0]], 0.062, dark, 30)
    return [0.14, -0.3, 0]
  }
  if (id === 'olmeca') {
    // Una sola piedra: la cara sale de empujar y hundir la superficie de una esfera.
    const g = new T.SphereGeometry(1, 220, 160),
      v = g.attributes.position,
      step = (a, b, x) => { const t = min(1, max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t) }
    for (let i = 0; i < v.count; i++) {
      const x = v.getX(i), y = v.getY(i), z = v.getZ(i),
        q = (X, Y, sx, sy, k) => k * exp(-(((x - X) / sx) ** 2) - ((y - Y) / sy) ** 2),
        e = abs(x)
      let r = (abs(x) ** 2.7 + abs(y) ** 2.7 + abs(z) ** 2.7) ** (-1 / 2.7)
      const face = step(0.05, 0.4, z),
        side = (X, Y, sx, sy, k) => k * exp(-(((e - X) / sx) ** 2) - ((y - Y) / sy) ** 2)
      let f = q(0, 0.02, 0.085, 0.2, 0.07) + q(0, -0.17, 0.13, 0.085, 0.15) + side(0.13, -0.2, 0.065, 0.055, 0.075)
      f += q(0, -0.415, 0.25, 0.05, 0.12) + q(0, -0.565, 0.22, 0.055, 0.11) - q(0, -0.487, 0.27, 0.017, 0.085) - q(0, -0.31, 0.04, 0.04, 0.02)
      f += side(0.31, 0.1, 0.19, 0.105, -0.075) + side(0.31, 0.085, 0.12, 0.052, 0.085) - side(0.31, 0.085, 0.125, 0.012, 0.018) + side(0.31, 0.23, 0.22, 0.04, 0.05)
      f += side(0.48, -0.24, 0.17, 0.17, 0.05) + q(0, -0.78, 0.22, 0.1, 0.045) - side(0.33, -0.48, 0.07, 0.16, 0.03)
      r += f * face
      // Casco con banda y orejeras.
      const cap = step(0.385, 0.42, y) * (1 - 0 * z)
      r += 0.075 * cap + 0.035 * cap * (1 - step(0.56, 0.59, y)) + 0.022 * cap * step(0.6, 0.62, y) * step(0.1, 0.4, abs(sin(x * 9)))
      r += 0.07 * step(0.7, 0.75, e) * step(-0.52, -0.46, y) * (1 - cap)
      r += 0.008 * sin(x * 31 + y * 17) * sin(y * 23 - z * 29)
      v.setXYZ(i, x * r * 0.93, y * r * 1.06, z * r * 0.86)
    }
    g.computeVertexNormals()
    mesh(g, stone(0x85807a, 1.3))
    for (const s of [-1, 1]) {
      const o = ring(0.12, 0.05, stone(0x85807a), s * 0.95, -0.12, 0.3)
      o.rotation.set(0, (s * pi) / 2.6, 0)
    }
    return [0.06, -0.5, 0]
  }
  if (id === 'cartago') {
    const at = hull({ long: 3.3, wide: 0.36, deep: 0.36, rise: 0.4, keel: 0.16, fine: 3.4 })
    skin((u, v) => { const [x, y, z] = at(0.04 + u * 0.9, 1); return [x, y - 0.07, z * (2 * v - 1)] }, wood, 40, 6)
    // Espolón de bronce, ojo de la proa y popa curva.
    const ram = mesh(new T.ConeGeometry(0.1, 0.4, 4), bronze, 1.92, -0.2, 0)
    ram.rotation.set(pi / 4, 0, -pi / 2)
    const beam = mesh(new T.CylinderGeometry(0.1, 0.13, 0.75, 4), plank, 1.36, -0.2, 0)
    beam.rotation.set(pi / 4, 0, -pi / 2)
    skin((u, v) => [1.25 + 0.47 * u, -0.2 + (0.42 + 0.2 * u) * v, 0], plank, 8, 4)
    for (const s of [-1, 1]) {
      const eye = ball(0.075, mat(0xf2ead6, 0, 0.6), 1.28, 0.03, s * 0.185)
      eye.scale.set(1.3, 0.8, 0.35)
      ball(0.034, mat(0x141414, 0, 0.5), 1.28, 0.03, s * 0.208).scale.z = 0.5
      for (let i = 0; i < 17; i++) {
        const x = -1.08 + i * 0.128, y = i % 2 ? -0.02 : -0.12
        tube([[x, y, s * 0.3], [x - 0.07, y - 0.21, s * 0.72], [x - 0.13, y - 0.4, s * 1.02]], 0.011, rope, 6)
        const o = box(0.03, 0.2, 0.07, rope, x - 0.14, y - 0.45, s * 1.07, 0.008)
        o.rotation.x = -s * 0.65
      }
    }
    for (let k = 0; k < 4; k++) tube([[-1.55, 0.28, 0], [-1.86, 0.52 + k * 0.05, (k - 1.5) * 0.05], [-1.78, 0.86 + k * 0.06, (k - 1.5) * 0.09], [-1.5 + k * 0.03, 0.95 + k * 0.04, (k - 1.5) * 0.1]], 0.024, plank)
    tube([[1.6, 0.34, 0], [1.76, 0.56, 0], [1.68, 0.76, 0]], 0.036, plank)
    cyl(0.036, 1.75, wood, 0.12, 0.72, 0)
    sail(1.3, 0.95, 0.16, 0.5, [0xe9dcc2, 0x8d3f6b])
    for (const s of [-1, 1]) for (const x of [-1.3, 1.5]) tube([[0.12, 1.58, 0], [x, 0.24, s * 0.12]], 0.007, rope, 4)
    return [0.2, -0.62, 0]
  }
  if (id === 'maurya') {
    const sand = worn(mat(0x8a6d48, 0.06, 0.4), 'piedra', 0.35)
    cyl(0.3, 0.9, sand, 0, -1.25, 0, 64, 0.34)
    // Campana de loto: el borde ondula con los pétalos.
    skin((u, v) => {
      const a = u * tau, h = v, r = 0.32 + 0.3 * sin(min(1, h * 1.1) * pi * 0.5) ** 1.3 - 0.13 * step2(0.88, 1, h), k = 0.94 + 0.09 * abs(sin(a * 8)) ** 0.6 * (0.3 + h)
      return [cos(a) * r * k, -0.16 - h * 0.66, sin(a) * r * k]
    }, sand, 160, 28)
    ring(0.36, 0.05, sand, 0, -0.13, 0)
    cyl(0.58, 0.3, sand, 0, 0.07, 0, 96)
    ring(0.58, 0.028, sand, 0, 0.21, 0)
    ring(0.58, 0.028, sand, 0, -0.07, 0)
    const wheel = (R, x, y, z, turn, m, n = 24) => {
      const g = new T.Group()
      g.position.set(x, y, z)
      g.rotation.y = turn
      group.add(g)
      const add = (geo) => { const o = new T.Mesh(geo, m); g.add(o); return o }
      add(new T.TorusGeometry(R, R * 0.085, 14, 80))
      add(new T.TorusGeometry(R * 0.17, R * 0.07, 12, 32))
      add(new T.SphereGeometry(R * 0.13, 20, 14)).scale.z = 0.7
      for (let i = 0; i < n; i++) {
        const o = add(new T.CylinderGeometry(R * 0.016, R * 0.034, R * 0.78, 8))
        const a = (i * tau) / n
        o.position.set(cos(a) * R * 0.56, sin(a) * R * 0.56, 0)
        o.rotation.z = a + pi / 2
      }
    }
    for (let i = 0; i < 4; i++) wheel(0.105, sin((i * pi) / 2) * 0.585, 0.07, cos((i * pi) / 2) * 0.585, (i * pi) / 2, sand, 12)
    box(0.24, 0.16, 0.16, sand, 0, 0.29, 0, 0.03)
    wheel(0.62, 0, 0.98, 0, 0, sand)
    return [0.12, -0.42, 0]
  }
  if (id === 'teotihuacan') {
    const body = stone(0x9a8468),
      edge = stone(0x7f6a52),
      tiers = [[1.62, 1.4, 0.36], [1.3, 1.1, 0.34], [1.02, 0.84, 0.3], [0.76, 0.58, 0.14], [0.54, 0.4, 0.26]]
    let y = -0.62
    for (const [a, b, h] of tiers) {
      const o = mesh(new T.CylinderGeometry(b * Math.SQRT2, a * Math.SQRT2, h, 4, 1), body, 0, y + h / 2, 0)
      o.rotation.y = pi / 4
      box(b * 2 + 0.03, 0.025, b * 2 + 0.03, edge, 0, y + h, 0, 0.006)
      y += h
    }
    // Escalinata del frente, con sus alfardas.
    let base = -0.62
    tiers.forEach(([a, b, h], k) => {
      const n = Math.round(h / 0.026), w = 0.3 - k * 0.035
      for (let i = 0; i < n; i++) box(w * 2, h / n, 0.12, edge, 0, base + (h * (i + 0.5)) / n, a - ((a - b) * (i + 0.5)) / n + 0.02, 0.003)
      for (const s of [-1, 1]) {
        const l = Math.hypot(h, a - b), o = box(0.055, l + 0.02, 0.08, body, s * (w + 0.03), base + h / 2, (a + b) / 2 + 0.05, 0.006)
        o.rotation.x = -Math.atan2(a - b, h)
      }
      base += h
    })
    box(0.95, 0.24, 0.42, body, 0, -0.5, 1.66, 0.012)
    box(3.9, 0.06, 4, stone(0x6f6a55), 0, -0.65, 0.12, 0.02)
    return [0.42, -0.55, 0]
  }
  if (id === 'aksum') {
    const gray = stone(0x8c8a86, 0.7),
      shade = stone(0x4b4a4c, 0.6),
      floors = 9,
      W = (h) => 0.42 - 0.17 * h
    const top = 1.55, low = -1.45, tall = top - low
    const shaft = mesh(new T.CylinderGeometry(W(1) * Math.SQRT2, W(0) * Math.SQRT2, tall, 4, 1), gray, 0, (top + low) / 2, 0)
    shaft.rotation.y = pi / 4
    shaft.scale.z = 0.72
    for (let i = 1; i < floors; i++) {
      const h = i / floors, y = low + h * tall, w = W(h)
      for (const d of [-0.035, 0.035]) box(w * 2 + 0.045, 0.024, w * 1.44 + 0.045, gray, 0, y + d, 0, 0.005)
      // Cabezas de viga y ventanas falsas.
      for (const s of [-1, 1]) {
        for (let k = 0; k < 5; k++) cyl(0.017, 0.05, gray, (k - 2) * w * 0.42, y, s * (w * 0.72 + 0.018)).rotation.x = pi / 2
        for (const x of [-0.5, 0.5]) {
          box(w * 0.52, 0.16, 0.02, shade, x * w, y + 0.165, s * W(h + 0.055) * 0.72, 0.004)
          box(w * 0.56, 0.018, 0.034, gray, x * w, y + 0.165, s * W(h + 0.055) * 0.72, 0.004)
          box(0.018, 0.17, 0.034, gray, x * w, y + 0.165, s * W(h + 0.055) * 0.72, 0.004)
        }
      }
    }
    for (const s of [-1, 1]) {
      box(0.26, 0.24, 0.03, shade, 0, low + 0.14, s * 0.302, 0.004)
      const o = ring(0.035, 0.009, bronze, 0, low + 0.15, s * 0.325)
      o.rotation.x = 0
    }
    // Remate redondeado.
    const arch = new T.Shape().absarc(0, 0, 0.25, 0, pi)
    mesh(new T.ExtrudeGeometry(arch, { depth: 0.36, bevelEnabled: false, curveSegments: 40 }), gray, 0, top - 0.005, -0.18)
    box(1.35, 0.09, 1.1, stone(0x77705f), 0, low - 0.03, 0, 0.02)
    return [0.1, -0.52, 0]
  }
  if (id === 'abasi') {
    const brick = worn(mat(0x8e6436, 0.01, 0.9), 'ladrillo'),
      turns = 5,
      R = (t) => 0.98 - 0.72 * (t / turns),
      H = (t) => (t < 0 ? -0.74 : -0.72 + 1.72 * (t / turns) ** 0.93)
    box(2.5, 0.2, 2.5, brick, 0, -1.04, 0, 0.01)
    box(2.24, 0.26, 2.24, brick, 0, -0.85, 0, 0.01)
    // Una sola rampa: el muro de afuera y el camino que sube, al revés de las manecillas del reloj.
    const spot = (t, r, y) => [cos(t * tau) * r, y, -sin(t * tau) * r]
    skin((u, v) => { const t = u * turns; return spot(t, R(t) + 0.015 * (1 - v), v ? H(t) : max(-0.74, H(t - 1))) }, brick, 420, 1)
    skin((u, v) => { const t = u * turns; return spot(t, R(t) + (R(min(turns, t + 1)) - R(t)) * v, H(t)) }, brick, 420, 1)
    cyl(0.27, 0.3, brick, 0, 1.11, 0)
    cyl(0.275, 0.03, brick, 0, 1.27, 0)
    const hole = worn(mat(0x2a1d12, 0, 0.95), 'ladrillo')
    for (let i = 0; i < 8; i++) {
      const a = (i * tau) / 8, o = box(0.075, 0.17, 0.02, hole, cos(a) * 0.268, 1.1, sin(a) * 0.268, 0.004)
      o.rotation.y = pi / 2 - a
    }
    for (const s of [-1, 1]) for (let i = 0; i < 9; i++) box(0.13, 0.17, 0.02, hole, -0.94 + i * 0.235, -0.85, s * 1.122, 0.004)
    const ramp = box(1.1, 0.05, 0.3, brick, 1.72, -0.98, 0, 0.006)
    ramp.rotation.z = -0.25
    return [0.3, -0.5, 0]
  }
  if (id === 'vikingos') {
    const at = hull({ long: 3.4, wide: 0.4, deep: 0.34, rise: 0.66, keel: 0.2, fine: 2.3, seams: 5 })
    skin((u, v) => { const [x, , z] = at(0.12 + u * 0.76, 0.86); return [x, -0.13, z * (2 * v - 1)] }, wood, 40, 6)
    for (const s of [-1, 1]) {
      const end = s * 1.72
      tube([[end, 0.56, 0], [end + s * 0.12, 0.86, 0], [end + s * 0.02, 1.12, 0], [end - s * 0.16, 1.1, 0], [end - s * 0.17, 0.96, 0], [end - s * 0.07, 0.95, 0]], 0.034, plank, 40)
      for (let i = 0; i < 13; i++) {
        const u = 0.19 + i * 0.0515, [x, y, z] = at(u, s > 0 ? 0.985 : 0.015),
          o = cyl(0.125, 0.026, mat([0xa63a2a, 0xe0c37a, 0x2f4d63][i % 3], 0.02, 0.7), x, y + 0.02, z + s * 0.035)
        o.rotation.x = pi / 2
        ball(0.036, worn(mat(0xaab0b3, 0.85, 0.35), 'acero'), x, y + 0.02, z + s * 0.055)
        tube([[x + 0.05, y - 0.08, z], [x + 0.02, y - 0.3, z + s * 0.4], [x - 0.02, y - 0.5, z + s * 0.72]], 0.011, rope, 6)
      }
    }
    cyl(0.038, 1.9, wood, 0.04, 0.72, 0)
    sail(1.5, 1.05, 0.08, 0.52, [0xb13a2b, 0xeee2cb], 0.28)
    for (const s of [-1, 1]) tube([[0.04, 1.66, 0], [s * 1.62, 0.62, 0]], 0.008, rope, 4)
    return [0.17, -0.6, 0]
  }
  if (id === 'polinesia') {
    for (const s of [-1, 1]) {
      hull({ long: 3.1, wide: 0.15, deep: 0.27, rise: 0.3, keel: 0.12, fine: 2.8, z: s * 0.42, m: wood, seams: 2 })
      for (const e of [-1, 1]) tube([[e * 1.5, 0.2, s * 0.42], [e * 1.68, 0.4, s * 0.42], [e * 1.7, 0.66, s * 0.42]], 0.035, wood)
    }
    for (let i = 0; i < 7; i++) tube([[-0.96 + i * 0.32, 0.07, -0.58], [-0.96 + i * 0.32, 0.09, 0], [-0.96 + i * 0.32, 0.07, 0.58]], 0.027, plank)
    for (let i = 0; i < 8; i++) box(1.7, 0.026, 0.1, plank, -0.02, 0.12, -0.39 + i * 0.112, 0.006)
    // Casita de hojas.
    skin((u, v) => { const a = v * pi; return [-0.72 + u * 0.55, 0.13 + 0.3 * sin(a), 0.3 * cos(a)] }, worn(mat(0xa58a52, 0, 0.95), 'madera'), 10, 20)
    // Vela en pinza de cangrejo, tejida con hojas.
    const mast = [0.2, 0.12, 0], tack = [0.92, 0.2, 0.02]
    cyl(0.032, 1.35, wood, mast[0], 0.78, 0)
    const lower = (t) => [tack[0] - 1.45 * t - 0.12 * sin(t * pi), tack[1] + 0.36 * t + 0.9 * t ** 2.6, 0.24 * sin(t * pi)],
      upper = (t) => [tack[0] - 0.62 * t ** 1.4 + 0.3 * sin(t * pi), tack[1] + 1.85 * t, 0.1 * sin(t * pi)]
    skin((u, v) => { const a = lower(u), b = upper(u), k = 1 - 0.34 * sin(v * pi) * u ** 6; return a.map((c, i) => tack[i] + (c + (b[i] - c) * v - tack[i]) * k + (i === 2 ? 0.16 * sin(v * pi) * u : 0)) },
      worn(mat(0xd9bd83, 0, 0.9), 'tabla', 0.5), 40, 24)
    for (const f of [lower, upper]) tube(Array.from({ length: 14 }, (_, i) => f(i / 13)), 0.024, wood, 50)
    tube([[mast[0], 1.44, 0], [-1.3, 0.16, 0.36]], 0.008, rope, 4)
    tube([[mast[0], 1.44, 0], [1.4, 0.2, -0.36]], 0.008, rope, 4)
    const paddle = tube([[-1.2, 0.42, 0.2], [-1.62, -0.24, 0.24]], 0.02, wood, 6)
    paddle.castShadow = false
    const blade = box(0.17, 0.4, 0.03, wood, -1.72, -0.4, 0.25, 0.012)
    blade.rotation.z = -0.56
    return [0.2, -0.55, 0]
  }
  if (id === 'purepecha') {
    const slab = stone(0x7d6d62),
      lip = stone(0x5f524b),
      n = 11
    box(3.7, 0.12, 2.7, stone(0x6d6a55), 0, -0.78, 0.1, 0.02)
    for (let i = 0; i < n; i++) {
      const k = i / n, h = 0.125, y = -0.66 + i * h, a = 1.62 - 0.74 * k, b = 0.6 - 0.36 * k, r = 0.72 - 0.34 * k, m = i % 2 ? slab : lip
      box(a * 2, h, b * 2, m, 0, y, -0.5, 0.012)
      box(0.52 - 0.16 * k, h, 0.62, m, 0, y, 0.12 - 0.05 * k, 0.012)
      cyl(r, h, m, 0, y, 0.72, 64)
      ring(r, 0.012, slab, 0, y + h / 2, 0.72)
    }
    // Templo de madera y paja en lo alto de la parte redonda.
    const y = -0.66 + (n - 0.5) * 0.125
    cyl(0.24, 0.2, wood, 0, y + 0.1, 0.72)
    const roof = mesh(new T.ConeGeometry(0.36, 0.44, 40), worn(mat(0xb1925a, 0, 0.95), 'madera'), 0, y + 0.41, 0.72)
    roof.rotation.y = 0.3
    box(0.1, 0.15, 0.03, mat(0x1c1512, 0, 0.9), 0, y + 0.08, 0.95, 0.004)
    return [0.42, -0.62, 0]
  }
  return null
}
const step2 = (a, b, x) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)))
  return t * t * (3 - 2 * t)
}
