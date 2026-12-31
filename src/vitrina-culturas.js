import * as T from 'three'
import { worn } from './texturas.js'
// Un objeto por cada relato de culturas.js. Todo sale de fórmulas y pocos puntos: no hay modelos que descargar.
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
  if (id === 'alejandro') {
    // Casco de infantería de tipo frigio: la copa termina en una punta que se dobla hacia el frente.
    const shell = worn(mat(0x94602c, 0.9, 0.36), 'metal', 0.35),
      edge = worn(mat(0xb27d3a, 0.92, 0.3), 'metal', 0.2),
      lining = mat(0x2b1a10, 0, 0.95)
    // Cada altura es un aro ovalado: centro hacia el frente (z), alto, ancho y fondo.
    const K = [
        [0, -0.42, 0.74, 0.95], [0, -0.2, 0.765, 0.97], [0, 0.02, 0.77, 0.965], [-0.01, 0.25, 0.73, 0.91], [-0.03, 0.47, 0.63, 0.8], [-0.05, 0.66, 0.5, 0.65],
        [-0.05, 0.83, 0.385, 0.5], [-0.02, 0.99, 0.3, 0.37], [0.05, 1.13, 0.235, 0.27], [0.16, 1.23, 0.185, 0.2], [0.29, 1.27, 0.14, 0.145], [0.41, 1.25, 0.095, 0.095], [0.49, 1.2, 0.05, 0.05], [0.51, 1.18, 0.004, 0.004],
      ],
      spine = new T.CatmullRomCurve3(K.map(([z, y]) => new T.Vector3(0, y, z))),
      size = new T.CatmullRomCurve3(K.map(([, , w, d]) => new T.Vector3(w, d, 0))),
      at = (a, h, out = 0) => {
        const c = spine.getPoint(h), s = size.getPoint(h), t = spine.getTangent(h), w = s.x + out, d = s.y + out
        // El aro se inclina junto con la punta.
        const tilt = Math.atan2(t.z, t.y) * step2(0.45, 0.8, h)
        return [w * sin(a), c.y - d * cos(a) * sin(tilt), c.z + d * cos(a) * cos(tilt)]
      }
    skin((u, v) => at(u * tau, v), shell, 120, 90)
    skin((u, v) => at(u * tau, v * 0.5, -0.03), lining, 60, 20)
    // Nervio que sube por el centro y dos cordones que rodean la copa.
    tube(Array.from({ length: 40 }, (_, i) => at(0, 0.2 + i * 0.0205, 0.004)), 0.02, edge, 110)
    tube(Array.from({ length: 40 }, (_, i) => at(pi, 0.12 + i * 0.0225, 0.004)), 0.02, edge, 110)
    for (const [h, r] of [[0.19, 0.022], [0.225, 0.013]]) tube(Array.from({ length: 64 }, (_, i) => at((i * tau) / 64, h, 0.008)), r, edge, 200, true)
    // Volutas repujadas a los lados.
    for (const s of [-1, 1])
      tube(Array.from({ length: 46 }, (_, i) => { const k = i / 45, q = 0.05 + 0.2 * k, b = k * 3.4 * pi; return at(s * (1.5 + q * cos(b) * 1.5), 0.36 + q * sin(b) * 0.42, 0.012) }), 0.014, edge, 160)
    // Visera al frente y cubrenuca atrás.
    skin((u, v) => { const a = (u - 0.5) * 1.9, [x, y, z] = at(a, 0.09, 0.004), k = v * (0.16 + 0.12 * cos(a * 1.5)); return [x + k * sin(a) * 0.8, y - k * 0.42, z + k * cos(a)] }, shell, 60, 8)
    tube(Array.from({ length: 30 }, (_, i) => { const a = (i / 29 - 0.5) * 1.9, [x, y, z] = at(a, 0.09, 0.004), k = 0.16 + 0.12 * cos(a * 1.5); return [x + k * sin(a) * 0.8, y - k * 0.42, z + k * cos(a)] }), 0.018, edge, 80)
    skin((u, v) => { const a = pi + (u - 0.5) * 2.1, [x, y, z] = at(a, 0.01), k = v * (0.08 + 0.2 * cos((u - 0.5) * 2.4)); return [x + k * 0.62 * sin(a), y - k * 1.5, z + k * 0.62 * cos(a)] }, shell, 60, 8)
    tube(Array.from({ length: 30 }, (_, i) => { const u = i / 29, a = pi + (u - 0.5) * 2.1, [x, y, z] = at(a, 0.01), k = 0.08 + 0.2 * cos((u - 0.5) * 2.4); return [x + k * 0.62 * sin(a), y - k * 1.5, z + k * 0.62 * cos(a)] }), 0.016, edge, 80)
    // Carrilleras: siguen la curva de la cara y se angostan hacia la barbilla.
    for (const s of [-1, 1]) {
      const front = (v) => 0.5 - 0.1 * sin(v * pi * 1.6) - 0.16 * v, back = (v) => 1.62 - 0.92 * v ** 1.35,
        cheek = (u, v, out = 0) => { const a = front(v) + (back(v) - front(v)) * u, k = 1 - 0.17 * v ** 1.6; return [s * (0.755 * k + out) * sin(a), -0.38 - 0.86 * v, (0.95 * k + out) * cos(a)] }
      skin((u, v) => cheek(u, v, 0.01), shell, 26, 34)
      tube([...Array.from({ length: 16 }, (_, i) => cheek(0, i / 15, 0.012)), ...Array.from({ length: 6 }, (_, i) => cheek((i + 1) / 6, 1, 0.012)), ...Array.from({ length: 16 }, (_, i) => cheek(1, 1 - (i + 1) / 16, 0.012))], 0.016, edge, 150)
      for (const u of [0.42, 0.62, 0.82]) ball(0.026, edge, ...cheek(u, 0.03, 0.02))
    }
    return [0.1, -0.72, 0]
  }
  if (id === 'omeya') {
    // Medidas en metros, a escala: octágono de unos 20.6 m por lado y cúpula de 20.4 m de ancho.
    const S = 0.052, low = -1.05, marble = worn(mat(0x8f897f, 0.02, 0.5), 'piedra', 0.35), tile = worn(mat(0x123f6b, 0.05, 0.34), 'barro', 0.25),
      teal = worn(mat(0x1c656c, 0.05, 0.36), 'barro', 0.25), leaf = worn(mat(0xe0a02c, 0.95, 0.24), 'metal', 0.35), lead = worn(mat(0x5b5e62, 0.35, 0.6), 'barro', 0.5),
      cream = mat(0xaca185, 0.02, 0.6), night = mat(0x141c2a, 0.1, 0.35),
      side = 20.6 * S, apo = side * 1.2071, wall = 9.5 * S, lid = 2.6 * S
    mesh(new T.CylinderGeometry(1.62, 1.66, 0.07, 8, 1), stone(0xb3a78f, 0.5), 0, low - 0.035, 0).rotation.y = pi / 8
    mesh(new T.CylinderGeometry(1.52, 1.54, 0.05, 8, 1), stone(0xc8bda6, 0.5), 0, low + 0.02, 0).rotation.y = pi / 8
    const base = low + 0.045
    const octagon = (r, h, m, y) => { const o = mesh(new T.CylinderGeometry(r, r, h, 8, 1), m, 0, y + h / 2, 0); o.rotation.y = pi / 8; return o }
    const R = apo / cos(pi / 8)
    octagon(R, wall * 0.42, marble, base)
    octagon(R, wall * 0.58, tile, base + wall * 0.42)
    octagon(R * 1.004, lid, tile, base + wall)
    octagon(R * 1.012, 0.02, cream, base + wall + lid - 0.012)
    octagon(R * 1.01, 0.016, cream, base + wall * 0.42 - 0.008)
    octagon(R * 1.01, 0.05, teal, base + wall - 0.03)
    // Siete arcos por cara; en los de los extremos no hay ventana. Cuatro puertas miran a los puntos cardinales.
    const arch = (w, h, m, depth) => { const s = new T.Shape(); s.moveTo(-w / 2, 0); s.lineTo(-w / 2, h - w * 0.5); s.quadraticCurveTo(-w / 2, h - w * 0.1, 0, h); s.quadraticCurveTo(w / 2, h - w * 0.1, w / 2, h - w * 0.5); s.lineTo(w / 2, 0); return new T.Mesh(new T.ExtrudeGeometry(s, { depth, bevelEnabled: false, curveSegments: 8 }), m) }
    for (let f = 0; f < 8; f++) {
      const g = new T.Group(); g.rotation.y = (f * pi) / 4; group.add(g)
      const put = (o, x, y, z) => { o.position.set(x, y, z); g.add(o) }
      for (let i = 0; i < 7; i++) {
        const x = (i - 3) * side * 0.134
        put(arch(side * 0.104, wall * 0.52, cream, 0.012), x, base + wall * 0.43, apo - 0.002)
        put(arch(side * 0.084, wall * 0.48, i === 0 || i === 6 ? teal : night, 0.016), x, base + wall * 0.44, apo)
        if (f % 2 || Math.abs(i - 3) > 1) put(arch(side * 0.1, wall * 0.36, worn(mat(0xb3a998, 0.02, 0.5), 'piedra', 0.3), 0.01), x, base + 0.015, apo)
        put(arch(side * 0.085, lid * 0.62, teal, 0.012), x, base + wall + lid * 0.16, apo)
        // Rombos de azulejo entre los arcos y friso claro arriba.
        for (const k of [0, 1]) { const o = box(0.03, 0.03, 0.008, k ? cream : leaf, x + (k ? 0 : side * 0.067), base + wall * (k ? 0.985 : 0.9) + (k ? 0 : 0.012), apo + 0.002, 0, g); o.rotation.z = pi / 4 }
      }
      if (f % 2 === 0) {
        box(side * 0.36, wall * 0.44, 0.13, marble, 0, base + wall * 0.22, apo + 0.06, 0.006, g)
        put(arch(side * 0.17, wall * 0.42, night, 0.01), 0, base, apo + 0.126)
        for (const s of [-1, 1]) for (const x of [0.115, 0.16]) cyl(0.013, wall * 0.36, cream, s * x * side, base + wall * 0.18, apo + 0.145, 14, 0.013, g)
      }
    }
    // Techo de plomo con poca pendiente, tambor con dieciséis ventanas y cúpula dorada.
    const roof = mesh(new T.CylinderGeometry(10.9 * S, R * 0.985, 2.1 * S, 8, 1), lead, 0, base + wall + lid + 1.05 * S, 0); roof.rotation.y = pi / 8
    const y0 = base + wall + lid + 1.7 * S, drum = 5.6 * S, r0 = 10.4 * S
    cyl(r0, drum, tile, 0, y0 + drum / 2, 0, 96)
    ring(r0, 0.016, cream, 0, y0 + drum, 0)
    ring(r0, 0.01, cream, 0, y0 + drum * 0.18, 0)
    cyl(r0 * 1.006, drum * 0.13, teal, 0, y0 + drum * 0.9, 0, 96)
    for (let i = 0; i < 16; i++) {
      const g = new T.Group(); g.rotation.y = ((i + 0.5) * tau) / 16; group.add(g)
      const a = arch(0.115, drum * 0.56, cream, 0.014), b = arch(0.088, drum * 0.51, night, 0.02)
      a.position.set(0, y0 + drum * 0.24, r0 - 0.006); b.position.set(0, y0 + drum * 0.26, r0 - 0.006); g.add(a, b)
    }
    const top = y0 + drum + 0.012, tallD = 12.8 * S,
      dome = (t) => [r0 * 1.02 * (t < 0.2 ? 1 + 0.03 * sin((t / 0.2) * pi * 0.5) : 1.03 * max(0, 1 - ((t - 0.2) / 0.8) ** 1.95) ** 0.56), top + tallD * t]
    lathe(Array.from({ length: 60 }, (_, i) => dome(i / 59)), leaf, 128)
    for (let i = 0; i < 32; i++) { const a = (i * tau) / 32; tube(Array.from({ length: 20 }, (_, k) => { const [r, y] = dome((k / 19) * 0.985); return [cos(a) * r, y, sin(a) * r] }), 0.0055, leaf, 34) }
    cyl(0.012, 0.2, leaf, 0, top + tallD + 0.07, 0, 12)
    for (const [y, r] of [[0.02, 0.034], [0.075, 0.026], [0.12, 0.018]]) ball(r, leaf, 0, top + tallD + y, 0)
    const moon = mesh(new T.TorusGeometry(0.055, 0.009, 8, 40, tau * 0.86), leaf, 0, top + tallD + 0.215, 0); moon.rotation.z = pi / 2 + tau * 0.07
    return [0.3, -0.36, 0]
  }
  if (id === 'mogoles') {
    // Medidas en metros, a escala: plataforma de 95 m por lado, mausoleo de 57 m y 73 m de alto en total.
    const S = 0.033, low = -1.05, white = worn(mat(0xa39c90, 0.02, 0.42), 'piedra', 0.22), line = mat(0x4d4640, 0.02, 0.6), shade = mat(0x6f6961, 0.02, 0.7),
      deep = mat(0x37322e, 0.02, 0.8), brass = worn(mat(0xc79a4a, 0.95, 0.26), 'metal', 0.3), red = stone(0xb0664a, 0.5)
    const pointed = (w, h, spring = 0.55) => { const s = new T.Shape(); s.moveTo(-w / 2, 0); s.lineTo(-w / 2, h * spring); s.bezierCurveTo(-w / 2, h * (spring + 0.25), -w * 0.2, h * 0.93, 0, h); s.bezierCurveTo(w * 0.2, h * 0.93, w / 2, h * (spring + 0.25), w / 2, h * spring); s.lineTo(w / 2, 0); s.closePath(); return s }
    const plate = (shape, depth, m, g, x, y, z) => { const o = new T.Mesh(new T.ExtrudeGeometry(shape, { depth, bevelEnabled: false, curveSegments: 14 }), m); o.position.set(x, y, z); g.add(o); return o }
    // Muro con un arco hundido: el hueco se recorta y al fondo queda otro arco más pequeño.
    const niche = (g, x, y, z, W, H, w, h, deepness) => {
      const wall = new T.Shape(); wall.moveTo(-W / 2, 0); wall.lineTo(W / 2, 0); wall.lineTo(W / 2, H); wall.lineTo(-W / 2, H); wall.closePath()
      wall.holes.push(new T.Path(pointed(w, h).getPoints(14).reverse()))
      plate(wall, deepness, white, g, x, y, z - deepness)
      box(W, H, 0.01, shade, x, y + H / 2, z - deepness - 0.004, 0, g)
      plate(pointed(w * 0.5, h * 0.42), 0.008, deep, g, x, y, z - deepness)
      plate(pointed(w * 0.42, h * 0.27), 0.008, deep, g, x, y + h * 0.5, z - deepness)
      // Marco de inscripciones y contorno del arco.
      const m = min(W * 0.075, 0.03), e = 0.003
      for (const s of [-1, 1]) box(m * 0.55, H - m * 2, 0.006, line, x + s * (W / 2 - m), y + H / 2 - m * 0.4, z + e, 0, g)
      box(W - m * 1.5, m * 0.55, 0.006, line, x, y + H - m, z + e, 0, g)
      const edge = pointed(w * 1.05, h * 1.025).getPoints(14).slice(1, -1)
      const o = tube(edge.map((p) => [x + p.x, y + p.y, z + 0.002]), 0.0045, line, 50); group.remove(o); g.add(o)
    }
    const onion = (r, h, x, y, z, m = white, g = group) => { const P = [[0.9, 0], [0.98, 0.1], [1.04, 0.22], [1.05, 0.34], [1, 0.47], [0.87, 0.6], [0.67, 0.72], [0.44, 0.82], [0.23, 0.9], [0.09, 0.96], [0, 1]],
        c = new T.SplineCurve(P.map(([a, b]) => new T.Vector2(a * r, b * h))), o = lathe(c.getPoints(50).map((p) => [max(0, p.x), p.y]), m, 72); o.position.set(x, y, z); if (g !== group) { group.remove(o); g.add(o) } return o }
    const kiosk = (r, h, x, y, z) => {
      const n = 8
      cyl(r * 1.12, h * 0.05, white, x, y + h * 0.025, z, 8)
      for (let i = 0; i < n; i++) { const a = ((i + 0.5) * tau) / n; cyl(r * 0.085, h * 0.42, white, x + cos(a) * r * 0.86, y + h * 0.26, z + sin(a) * r * 0.86, 10) }
      cyl(r * 0.62, h * 0.4, shade, x, y + h * 0.25, z, 16)
      cyl(r * 1.0, h * 0.09, white, x, y + h * 0.5, z, 32)
      cyl(r * 1.3, h * 0.03, white, x, y + h * 0.47, z, 32)
      onion(r * 0.96, h * 0.42, x, y + h * 0.54, z)
      cyl(r * 0.035, h * 0.16, brass, x, y + h * 1.02, z, 8)
      ball(r * 0.085, brass, x, y + h * 0.99, z)
    }
    box(3.4, 0.05, 3.4, red, 0, low - 0.025, 0, 0.008)
    const P = 95 * S, ph = 6.7 * S
    box(P, ph, P, white, 0, low + ph / 2, 0, 0.008)
    box(P * 1.004, 0.014, P * 1.004, line, 0, low + ph * 0.93, 0, 0)
    for (let f = 0; f < 4; f++) { const g = new T.Group(); g.rotation.y = (f * pi) / 2; group.add(g); for (let i = 0; i < 25; i++) if (f || Math.abs(i - 12) > 1) plate(pointed(P * 0.027, ph * 0.72), 0.004, shade, g, (i - 12) * P * 0.0385, low + ph * 0.08, P / 2) ; if (!f) box(P * 0.1, ph * 0.9, 0.01, shade, 0, low + ph * 0.45, P / 2, 0, g) }
    const y0 = low + ph, W = 57 * S, chamfer = 9.5 * S, H = 25 * S, F = W - chamfer * 2, D = W / 2
    // Cuerpo: un cuadro con las esquinas cortadas, algo más adentro que las fachadas.
    const oct = new T.Shape(), d = D - 0.15, c = d - chamfer; [[-c, -d], [c, -d], [d, -c], [d, c], [c, d], [-c, d], [-d, c], [-d, -c]].forEach(([x, z], i) => (i ? oct.lineTo(x, z) : oct.moveTo(x, z))); oct.closePath()
    const core = mesh(new T.ExtrudeGeometry(oct, { depth: H, bevelEnabled: false }), white, 0, y0, 0); core.rotation.x = -pi / 2
    const lidOct = new T.Shape(); const D2 = D + 0.004, c2 = D - chamfer; [[-c2, -D2], [c2, -D2], [D2, -c2], [D2, c2], [c2, D2], [-c2, D2], [-D2, c2], [-D2, -c2]].forEach(([x, z], i) => (i ? lidOct.lineTo(x, z) : lidOct.moveTo(x, z))); lidOct.closePath()
    const lid = mesh(new T.ExtrudeGeometry(lidOct, { depth: 0.03, bevelEnabled: false }), white, 0, y0 + H - 0.03, 0); lid.rotation.x = -pi / 2
    const portal = F * 0.56, wing = (F - portal) / 2
    for (let f = 0; f < 4; f++) {
      const g = new T.Group(); g.rotation.y = (f * pi) / 2; group.add(g)
      niche(g, 0, y0, D + 0.02, portal, H * 1.24, portal * 0.68, H * 0.98, 0.13)
      box(portal, H * 0.26, 0.11, white, 0, y0 + H * 1.11, D - 0.036 - 0.0, 0, g)
      for (const s of [-1, 1]) {
        for (const k of [0, 1]) niche(g, s * (portal / 2 + wing / 2), y0 + k * H * 0.5, D, wing, H * 0.5, wing * 0.62, H * 0.4, 0.09)
        // Pilaretes que rematan en una flor.
        for (const x of [portal / 2, F / 2]) { cyl(0.011, H * (x < F * 0.4 ? 1.42 : 1.14), white, s * x, y0 + H * (x < F * 0.4 ? 0.71 : 0.57), D + (x < F * 0.4 ? 0.02 : 0), 10, 0.013, g); const b = ball(0.019, white, s * x, y0 + H * (x < F * 0.4 ? 1.44 : 1.16), D + (x < F * 0.4 ? 0.02 : 0)); group.remove(b); g.add(b) }
      }
      const q = new T.Group(); q.rotation.y = pi / 4 + (f * pi) / 2; group.add(q)
      for (const k of [0, 1]) niche(q, 0, y0 + k * H * 0.5, (D + c2) * Math.SQRT1_2, chamfer * Math.SQRT2, H * 0.5, chamfer * 0.86, H * 0.4, 0.09)
    }
    // Tambor, cúpula de cebolla con su loto y remate de metal.
    const dr = 12.6 * S, dy = y0 + H + 0.0
    cyl(dr * 0.97, 10.5 * S, white, 0, dy + 5.2 * S, 0, 96)
    ring(dr * 0.97, 0.012, line, 0, dy + 9.6 * S, 0)
    ring(dr * 0.985, 0.014, white, 0, dy + 10.5 * S, 0)
    onion(dr * 1.04, 25 * S, 0, dy + 10.4 * S, 0)
    const crown = dy + 35.4 * S
    skin((u, v) => { const a = u * tau, r = 0.012 + 0.14 * v ** 0.8 * (0.93 + 0.07 * abs(cos(a * 8))); return [cos(a) * r, crown - 0.028 - 0.082 * v ** 1.9 + 0.012, sin(a) * r] }, white, 128, 10)
    cyl(0.009, 9 * S, brass, 0, crown + 4.2 * S, 0, 12)
    for (const [y, r] of [[0.6, 0.032], [2.2, 0.042], [4, 0.027], [5.4, 0.018]]) ball(r, brass, 0, crown + y * S, 0)
    const moon = mesh(new T.TorusGeometry(0.036, 0.006, 8, 30, pi * 1.25), brass, 0, crown + 7.9 * S, 0); moon.rotation.z = -pi * 1.125
    for (const x of [-1, 1]) for (const z of [-1, 1]) {
      kiosk(4.6 * S, 15.5 * S, x * W * 0.262, y0 + H, z * W * 0.262)
      // Minaretes: tres tramos con balcón y un quiosco arriba.
      const mx = x * (P / 2 - 0.13), mz = z * (P / 2 - 0.13), mh = 34 * S, r = (t) => (2.9 - 1.0 * t) * S
      cyl(r(0) * 1.45, 0.06, white, mx, y0 + 0.03, mz, 8)
      cyl(r(1), mh, white, mx, y0 + mh / 2, mz, 40, r(0))
      for (const t of [0.34, 0.67, 1]) { cyl(r(t) * 1.62, 0.018, white, mx, y0 + mh * t, mz, 32); cyl(r(t) * 1.55, 0.045, white, mx, y0 + mh * t - 0.028, mz, 32, r(t) * 1.02); ring(r(t) * 1.6, 0.004, white, mx, y0 + mh * t + 0.035, mz) }
      kiosk(r(1) * 1.05, 8.6 * S, mx, y0 + mh + 0.008, mz)
    }
    return [0.2, -0.4, 0]
  }
  if (id === 'jemer') {
    // Templo-montaña en tres terrazas. La fachada principal mira al oeste; aquí queda al frente.
    const wall = stone(0x857a66), dark2 = stone(0x625b4e), pale = stone(0x978b73), hole = mat(0x15130f, 0, 0.95), grass = stone(0x4d5c2c, 0.6), low = -0.95
    // Torre en forma de botón de loto, con planta de esquinas recortadas y nueve pisos.
    const tower = (x, y, z, R, H) => {
      const foot = 0.24
      skin((u, v) => {
        const a = u * tau, body = v < foot, t = body ? 0 : (v - foot) / (1 - foot), n = 9, k = t * n, q = k - Math.floor(k),
          r = R * (body ? 1 : (1 - t ** 2.3) ** 0.78 * (1.09 - 0.05 * t) * (1 - 0.13 * q)),
          ca = abs(cos(a)), sa = abs(sin(a)), sq = 1 / (ca ** 5 + sa ** 5) ** 0.2,
          cut = 1 - 0.085 * max(0, sin(a * 4 - pi / 2)) ** 2 + 0.03 * abs(sin(a * 14)) * (body ? 0 : 1 - q)
        return [x + cos(a) * r * sq * cut, y + H * v, z + sin(a) * r * sq * cut]
      }, wall, 112, 110)
      for (let i = 0; i < 4; i++) {
        const a = (i * pi) / 2, o = box(R * 0.75, H * foot * 1.02, R * 0.5, wall, x + sin(a) * R * 0.92, y + H * foot * 0.5, z + cos(a) * R * 0.92, 0.004); o.rotation.y = a
        const p = mesh(new T.ConeGeometry(R * 0.56, H * 0.13, 4, 1), pale, x + sin(a) * R * 0.98, y + H * (foot + 0.055), z + cos(a) * R * 0.98); p.rotation.y = a + pi / 4; p.scale.set(1, 1, 1)
        const e = box(R * 0.34, H * foot * 0.62, 0.01, hole, x + sin(a) * (R * 1.172), y + H * foot * 0.33, z + cos(a) * (R * 1.172), 0); e.rotation.y = a
      }
      for (let i = 0; i < 3; i++) cyl(R * (0.13 - i * 0.035), H * 0.03, pale, x, y + H * (1 + i * 0.022), z, 16)
    }
    // Galería: muro con pilares y techo de bóveda a lo largo de un rectángulo.
    const run = (x0, z0, x1, z1, y, h, w) => {
      const L = Math.hypot(x1 - x0, z1 - z0), g = new T.Group(); g.position.set((x0 + x1) / 2, y, (z0 + z1) / 2); g.rotation.y = -Math.atan2(z1 - z0, x1 - x0); group.add(g)
      box(L + w, h, w * 0.62, wall, 0, h / 2, 0, 0.002, g)
      box(L + w, h * 0.12, w * 1.12, dark2, 0, h * 0.06, 0, 0.002, g)
      const bow = new T.Shape(); bow.moveTo(-w * 0.62, 0); bow.bezierCurveTo(-w * 0.6, h * 0.5, -w * 0.16, h * 0.7, 0, h * 0.86); bow.bezierCurveTo(w * 0.16, h * 0.7, w * 0.6, h * 0.5, w * 0.62, 0); bow.closePath()
      const o = new T.Mesh(new T.ExtrudeGeometry(bow, { depth: L + w, bevelEnabled: false, curveSegments: 8 }), dark2); o.rotation.y = pi / 2; o.position.set(-(L + w) / 2, h, 0); g.add(o)
      const n = Math.round(L / (w * 0.62)), P = new T.InstancedMesh(new T.BoxGeometry(w * 0.14, h * 0.9, w * 0.14), pale, n * 2), H2 = new T.InstancedMesh(new T.BoxGeometry(w * 0.34, h * 0.66, 0.004), hole, n * 2), M = new T.Matrix4()
      for (let i = 0; i < n; i++) for (const s of [0, 1]) { const px = (i / (n - 1) - 0.5) * L; P.setMatrixAt(i * 2 + s, M.makeTranslation(px, h * 0.5, (s * 2 - 1) * w * 0.5)); H2.setMatrixAt(i * 2 + s, M.makeTranslation(min(L / 2, px + w * 0.31), h * 0.46, (s * 2 - 1) * w * 0.314)) }
      g.add(P, H2)
    }
    const court = (a, b, y, h, w, z = 0) => { run(-a, z - b, a, z - b, y, h, w); run(-a, z + b, a, z + b, y, h, w); run(-a, z - b, -a, z + b, y, h, w); run(a, z - b, a, z + b, y, h, w) }
    // Escalera con alfardas, pegada a una terraza.
    const stairs = (x, z, a, y, h, w, out) => { const g = new T.Group(); g.position.set(x, y, z); g.rotation.y = a; group.add(g); const n = 12; for (let i = 0; i < n; i++) box(w, h / n, out * (1 - i / n), pale, 0, (h * (i + 0.5)) / n, (out * (1 - i / n)) / 2, 0, g); for (const s of [-1, 1]) for (let k = 0; k < 3; k++) box(w * 0.16, (h * (3 - k)) / 3.2, out * 0.36, dark2, s * w * 0.58, (h * (3 - k)) / 6.4, out * (0.18 + k * 0.33), 0.003, g) }
    const terrace = (a, b, y, h, z = 0) => { for (let i = 0; i < 4; i++) { const k = [0.05, 0.02, 0.028, 0.045][i]; box((a + k) * 2, h / 4 + 0.002, (b + k) * 2, i % 2 ? wall : dark2, 0, y + (h * (i + 0.5)) / 4, z, 0.004) } }
    const water = mat(0x0f2b30, 0, 0.55, { envMapIntensity: 0.35 })
    box(3.55, 0.05, 3.5, water, 0, low - 0.045, 0.03, 0.01)
    box(3.24, 0.06, 3.1, grass, 0, low - 0.02, 0, 0.01)
    box(0.34, 0.035, 0.52, pale, 0, low + 0.03, 1.52, 0.004)
    for (const s of [-1, 1]) for (let i = 0; i < 5; i++) box(0.022, 0.055, 0.022, dark2, s * 0.16, low + 0.06, 1.32 + i * 0.112, 0.002)
    const y1 = low + 0.01, h1 = 0.09, z1 = -0.12
    terrace(1.5, 1.3, y1, h1, z1); court(1.42, 1.22, y1 + h1, 0.085, 0.11, z1)
    const y2 = y1 + h1, h2 = 0.2, z2 = -0.26
    terrace(0.98, 0.86, y2, h2, z2); court(0.9, 0.78, y2 + h2, 0.09, 0.11, z2)
    for (const x of [-1, 1]) for (const z of [-1, 1]) tower(x * 0.9, y2 + h2, z2 + z * 0.78, 0.115, 0.42)
    const y3 = y2 + h2, h3 = 0.36, z3 = -0.3
    terrace(0.58, 0.58, y3, h3, z3); court(0.52, 0.52, y3 + h3, 0.095, 0.1, z3)
    run(-0.5, z3, 0.5, z3, y3 + h3, 0.095, 0.09); run(0, z3 - 0.5, 0, z3 + 0.5, y3 + h3, 0.095, 0.09)
    for (const x of [-1, 1]) for (const z of [-1, 1]) tower(x * 0.52, y3 + h3, z3 + z * 0.52, 0.145, 0.62)
    box(0.42, 0.14, 0.42, dark2, 0, y3 + h3 + 0.07, z3, 0.006)
    tower(0, y3 + h3 + 0.12, z3, 0.2, 0.98)
    for (const x of [-0.36, 0, 0.36]) stairs(x, z3 + 0.6, 0, y3, h3, x ? 0.11 : 0.15, 0.2)
    for (const s of [-1, 1]) for (const z of [-0.36, 0, 0.36]) stairs(s * 0.6, z3 + z, (s * pi) / 2, y3, h3, 0.11, 0.2)
    stairs(0, z2 + 0.88, 0, y2, h2, 0.17, 0.2)
    // Entrada en cruz y tres pórticos al frente.
    run(0, z1 + 1.22, 0, z2 + 0.95, y2, 0.1, 0.12); run(-0.3, z1 + 0.95, 0.3, z1 + 0.95, y2, 0.095, 0.1)
    for (const x of [-0.42, 0, 0.42]) { box(0.19, 0.17, 0.2, wall, x, y1 + h1 + 0.085, z1 + 1.29, 0.005); const p = mesh(new T.ConeGeometry(0.15, 0.13, 4), dark2, x, y1 + h1 + 0.23, z1 + 1.29); p.rotation.y = pi / 4; box(0.075, 0.12, 0.012, hole, x, y1 + h1 + 0.065, z1 + 1.393, 0) }
    stairs(0, z1 + 1.36, 0, y1, h1, 0.2, 0.14)
    return [0.3, -0.42, 0]
  }
  return null
}
const step2 = (a, b, x) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)))
  return t * t * (3 - 2 * t)
}
