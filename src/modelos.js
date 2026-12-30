import { exhibit } from './vitrina.js'
import * as T from 'three'
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
let renderer, env, scene, cam, model, frame, control, baseSize
const tau = Math.PI * 2
function dispose() {
  cancelAnimationFrame(frame)
  if (model) {
    model.traverse((o) => {
      o.geometry?.dispose()
      o.material?.dispose()
    })
    scene.remove(model)
    model = null
  }
  if (control) control.abort()
}
export function stop() {
  dispose()
  renderer?.domElement.remove()
}
function init() {
  if (renderer) return
  renderer = new T.WebGLRenderer({ antialias: true, alpha: true })
  // Revisar cada programa obliga al navegador a detenerse hasta que termina de compilarlo.
  renderer.debug.checkShaderErrors = false
  renderer.toneMapping = T.ACESFilmicToneMapping
  renderer.toneMappingExposure = 1.18
  scene = new T.Scene()
  cam = new T.PerspectiveCamera(32, 1, 0.04, 60)
  cam.position.z = 6.2
  const pm = new T.PMREMGenerator(renderer),
    e = new RoomEnvironment()
  env = pm.fromScene(e, 0.035)
  scene.environment = env.texture
  scene.environmentIntensity = 1.1
  e.dispose()
  pm.dispose()
  scene.add(new T.HemisphereLight(0xfff6ed, 0x546695, 1))
  function light(col, x, y, z, power) {
    const l = new T.DirectionalLight(col, power)
    l.position.set(x, y, z)
    scene.add(l)
  }
  light(0xfff1dd, -4, 6, 5, 2.35)
  light(0xc6dfff, 3, 2, -3, 4)
  light(0xffc787, -2, -1, -3, 2)
}
function make(type) {
  let seed = 27 + Array.from(type).reduce((n, s) => n + s.charCodeAt(0), 0)
  const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647
  let group = new T.Group()
  const mat = (color, m = 0.25, r = 0.4, opts = {}) =>
    new T.MeshStandardMaterial({ color, metalness: m, roughness: r, ...opts })
  const mesh = (geo, m, x = 0, y = 0, z = 0, g = group) => {
    let o = new T.Mesh(geo, m.isMaterial ? m : mat(m))
    o.position.set(x, y, z)
    g.add(o)
    return o
  }
  const box = (w, h, d, m, x = 0, y = 0, z = 0, b = 0.014, g = group) =>
    mesh(b ? new RoundedBoxGeometry(w, h, d, 2, b) : new T.BoxGeometry(w, h, d), m, x, y, z, g)
  const cyl = (r, h, m, x = 0, y = 0, z = 0, n = 48, b = r, g = group) =>
    mesh(new T.CylinderGeometry(r, b, h, n), m, x, y, z, g)
  const ball = (r, m, x, y, z) => mesh(new T.SphereGeometry(r, 24, 16), m, x, y, z)
  const ring = (r, t, m, x, y, z) => {
    let o = mesh(new T.TorusGeometry(r, t, 12, 64), m, x, y, z)
    o.rotation.x = Math.PI / 2
    return o
  }
  const steel = mat(0xbccbd8, 0.85, 0.24),
    dark = mat(0x263545, 0.63, 0.33),
    gold = mat(0xf1b349, 0.75, 0.21),
    white = mat(0xf4efe5, 0.27, 0.32),
    blue = mat(0x338ddd, 0.6, 0.3),
    red = mat(0xba4323, 0.5, 0.32)
  let angle = [0.32, -0.45, 0],
    animated
  const ores = {
    copper: [0xc45a2a, 0.87, 0.31],
    gold: [0xffbc27, 0.91, 0.25],
    nickel: [0xb7ab95, 0.88, 0.31],
    cobalt: [0x4657b0, 0.68, 0.32],
    iron: [0x884738, 0.69, 0.44],
    rare: [0x7c9575, 0.58, 0.35],
    bauxite: [0xb6532e, 0.25, 0.71],
    coal: [0x2b313b, 0.46, 0.3],
    tin: [0x9aadb5, 0.8, 0.31],
  }
  if(type.startsWith('epoca-')){
    angle=exhibit(type.slice(6),{group,mat,mesh,box,cyl,ball,ring,steel,gold,dark,rand})
  } else if (type === 'crystal' || type === 'potash') {
    const colors =
      type === 'crystal'
        ? [0xae91f4, 0x8273dc, 0xe6e6ff, 0x9fccfc, 0xb69efa]
        : [0xef946e, 0xffbeb2, 0xffb578, 0xe58d75, 0xffe7c8]
    function crystal(x, z, r, h, rx, rz, i) {
      let geo = new T.CylinderGeometry(r * 0.93, r, h, 6, 2),
        pos = geo.attributes.position
      let vert = [],
        color = []
      let col = new T.Color(colors[i % 5]),
        off = rand() * 6
      function vertex(j, k) {
        const a = (j * tau) / 6 + off,
          t = k === 2 ? 0 : r * (k === 1 ? 0.89 : 1)
        return [
          Math.cos(a) * t + (k === 2 ? r * 0.23 : 0),
          k === 2 ? h + r * 1.18 : k === 1 ? h + Math.sin(a + 0.6) * 0.09 : 0,
          Math.sin(a) * t,
        ]
      }
      function tri(a, b, c, s1, s2, s3) {
        vert.push(...a, ...b, ...c)
        for (let s of [s1, s2, s3]) color.push(col.r * s, col.g * s, col.b * s)
      }
      for (let j = 0; j < 6; j++) {
        let a = vertex(j, 0),
          b = vertex(j + 1, 0),
          c = vertex(j, 1),
          d = vertex(j + 1, 1),
          f = vertex(j, 2)
        let k = 0.53 + rand() * 0.52
        tri(a, c, b, 0.14, k, 0.2)
        tri(b, c, d, 0.2, k, k * 1.2)
        tri(c, f, d, k, 1.45, k * 0.92)
        tri(a, b, [0, 0, 0], 0.2, 0.1, 0.1)
      }
      const shape = new T.BufferGeometry()
      shape.setAttribute('position', new T.Float32BufferAttribute(vert, 3))
      shape.setAttribute('color', new T.Float32BufferAttribute(color, 3))
      shape.computeVertexNormals()
      geo.dispose()
      const o = mesh(
        shape,
        mat(0xffffff, 0.38, 0.16, { vertexColors: true, side: T.DoubleSide }),
        x,
        0,
        z,
      )
      o.rotation.set(rx, 0, rz)
      let lines = new T.LineSegments(
        new T.EdgesGeometry(shape, 22),
        new T.LineBasicMaterial({ color: 0xf7f6ff, transparent: true, opacity: 0.44 }),
      )
      o.add(lines)
    }
    crystal(0, -0.1, 0.37, 1.94, -0.12, -0.13, 0)
    for (let i = 0; i < 11; i++) {
      let a = (i * tau) / 11,
        r = 0.35 + rand() * 0.22
      crystal(
        r * Math.cos(a),
        r * Math.sin(a),
        0.18 + rand() * 0.17,
        0.64 + rand() * 0.91,
        0.47 * Math.sin(a),
        -0.61 * Math.cos(a),
        i,
      )
    }
    for (let i = 0; i < 29; i++) {
      let a = (i * tau) / 29
      crystal(
        0.63 * Math.cos(a),
        0.63 * Math.sin(a),
        0.08 + rand() * 0.145,
        0.16 + rand() * 0.52,
        0.94 * Math.sin(a),
        -0.92 * Math.cos(a),
        i,
      )
    }
    angle = [0.21, -0.18, -0.07]
  } else if (ores[type]) {
    let [rgb, m, r] = ores[type]
    let lumps = type === 'copper' ? 88 : 42
    for (let i = 0; i < lumps; i++) {
      let a = rand() * tau,
        f = rand() * 2 - 1,
        t = i ? Math.pow(rand(), 0.52) : 0,
        k = i ? 0.065 + rand() ** 1.7 * 0.38 : 0.89
      let x = Math.cos(a) * Math.sqrt(1 - f * f),
        z = Math.sin(a) * Math.sqrt(1 - f * f)
      let geo = new T.DodecahedronGeometry(k, i === 0 ? 4 : i < 12 ? 2 : 1),
        pos = geo.attributes.position,
        clr = new T.Color(rgb).multiplyScalar(0.28 + rand() * 0.67),
        colors = []
      for (let j = 0; j < pos.count; j++) {
        let [u, v, w] = [pos.getX(j), pos.getY(j), pos.getZ(j)]
        const amp =
          1 +
          0.126 * Math.sin(13 * u + 2) * Math.sin(10 * v + 15 * w) +
          0.093 * Math.sin(31 * w + 9 * v) * Math.sin(17 * v + 7 * u) +
          0.046 * Math.sin(u * 95 + 42 * v) * Math.sin(w * 67)
        pos.setXYZ(j, u * amp * 1.25, v * amp * 0.89, w * amp)
        let k = 0.64 + Math.abs(Math.sin(7 * v + 3 * u) * Math.cos(7 * w)) * 1.6
        colors.push(k * clr.r, k * clr.g, k * clr.b)
      }
      geo.setAttribute('color', new T.Float32BufferAttribute(colors, 3))
      geo.computeVertexNormals()
      const o = mesh(
        geo,
        mat(0xffffff, m, r, { flatShading: true, vertexColors: true }),
        x * t * 1.27,
        f * t * 0.85,
        z * t,
      )
      o.rotation.set(rand(), rand(), rand())
    }
    angle = [0.24, -0.55, 0.19]
  } else if (type === 'silver' || type === 'graphite' || type === 'steel') {
    if (type === 'silver') {
      for (let i = 0; i < 3; i++)
        for (let j = 0; j < 3 - i; j++) {
          let o = cyl(
            0.37,
            0.42,
            mat(0xe3efff, 0.89, 0.195),
            0,
            0.43 * i,
            (j - 1 + i / 2) * 0.69,
            4,
            0.48,
          )
          o.scale.x = 3.08
          o.rotation.y = Math.PI / 4
          for (let n of [-1, 1])
            box(0.086, 0.006, 0.236, steel, n * 0.15, i * 0.43 + 0.212, (j - 1 + i / 2) * 0.69, 0.006)
        }
    } else if (type === 'steel') {
      for (let i = 0; i < 3; i++) {
        for (let j of [-1, 1]) box(3, 0.08, 0.62, steel, 0, j * 0.4, (i - 1) * 0.71)
        box(3, 0.8, 0.07, steel, 0, 0, (i - 1) * 0.71)
      }
    } else
      for (let i = 0; i < 13; i++) {
        let t = cyl(1.1, 0.113, dark, 0, 0.128 * i, 0, 6)
        t.rotation.y = i * 0.051
      }
    angle = [0.51, -0.55, 0.06]
  } else if (type === 'chip') {
    box(2.2, 0.16, 2.2, mat(0x114038, 0.5, 0.32))
    for (let j = 0; j < 4; j++) {
      let g = new T.Group()
      group.add(g)
      g.rotation.y = (j * tau) / 4
      for (let i = 0; i < 17; i++) {
        const x = (i - 8) * 0.116
        box(0.054, 0.06, 0.4, gold, x, -0.04, 1.21, 0.01, g)
        box(0.057, 0.185, 0.052, gold, x, -0.115, 1.31, 0.008, g)
        box(0.027, 0.012, 0.32, gold, x, 0.085, 0.915, 0.0, g)
      }
    }
    box(1.66, 0.14, 1.66, dark, 0, 0.15)
    box(1.45, 0.06, 1.45, steel, 0, 0.25)
    box(1.31, 0.042, 1.31, mat(0x061b35, 0.58, 0.16), 0, 0.3)
    for (let i = 0; i < 7; i++)
      for (let j = 0; j < 7; j++) {
        let x = 0.178 * (i - 3),
          z = 0.178 * (j - 3)
        box(
          0.155,
          0.02,
          0.154,
          mat([0x1376af, 0x5fb1cf, 0x2f52a1, 0x6650cd][Math.floor(rand() * 4)], 0.52, 0.2),
          x,
          0.33,
          z,
          0,
        )
        for (let k = 0; k < 3; k++) box(0.014, 0.012, 0.1, gold, x - 0.04 + k * 0.04, 0.343, z, 0)
      }
    angle = [0.6, 0.58, 0]
  } else if (type === 'solar') {
    const g = new T.Group()
    group.add(g)
    g.rotation.x = 0.54
    box(2.86, 0.086, 1.92, steel, 0, 0, 0, 0.015, g)
    const cell = mat(0x163e91, 0.41, 0.17)
    for (let i = 0; i < 9; i++)
      for (let j = 0; j < 6; j++) {
        let x = (i - 4) * 0.311,
          z = (j - 2.5) * 0.31
        box(0.295, 0.034, 0.292, cell, x, 0.055, z, 0.014, g)
        for (let k of [-1, 0, 1]) box(0.003, 0.004, 0.284, steel, x + k * 0.075, 0.073, z, 0, g)
      }
    for (let x of [-0.81, 0.81]) {
      box(0.11, 1, 0.11, steel, x, -0.5)
      box(0.41, 0.1, 0.69, dark, x, -1)
    }
    angle = [0.38, -0.47, 0]
  } else if (type === 'oil' || type === 'gas') {
    for (let i = 0; i < 3; i++) {
      let x = [-0.69, 0.65, 0][i],
        z = [-0.28, -0.28, 0.6][i],
        h = [1.76, 1.56, 1.38][i],
        col = type === 'gas' ? blue : dark
      cyl(0.55, h, col, x, h / 2, z)
      for (let y of [0, 0.29, 0.72, 1]) ring(0.545, 0.032, steel, x, h * y, z)
      cyl(0.554, 0.45, type === 'gas' ? white : gold, x, 0.5 * h, z)
      cyl(0.092, 0.048, steel, x + 0.3, h + 0.02, z)
    }
  } else if (type === 'wind') {
    for (let i = 0; i < 3; i++) {
      let x = [-1, 0, 1][i],
        y = [1.85, 2.43, 1.67][i],
        z = [-0.52, 0.1, -0.93][i]
      cyl(0.036, y, white, x, y / 2, z, 22, 0.09)
      cyl(0.18, 0.1, dark, x, 0, z)
      ball(0.123, white, x, y, z)
      for (let j = 0; j < 3; j++) {
        let a = (j * tau) / 3 + i * 1.1
        let o = cyl(
          0.014,
          0.91,
          white,
          x - 0.46 * Math.sin(a),
          y + 0.46 * Math.cos(a),
          z + 0.09,
          9,
          0.076,
        )
        o.rotation.z = a
      }
    }
  } else if (type === 'battery') {
    for (let i = 0; i < 5; i++) {
      cyl(0.68 - i * 0.076, 0.94 - i * 0.078, [dark, blue, gold, steel, red][i], 0, 0.27 * i)
      ring(0.68 - i * 0.076, 0.023, white, 0, 0.47 + 0.23 * i, 0)
    }
    cyl(0.264, 0.124, steel, 0, 1.45)
    ring(0.69, 0.042, steel, 0, -0.44, 0)
    angle = [0.27, -0.3, -0.44]
  } else if (type === 'grain' || type === 'tree' || type === 'food') {
    if (type === 'food') {
      for (let i = 0; i < 5; i++) {
        let a = (i * tau) / 5,
          x = Math.cos(a) * 0.77,
          z = Math.sin(a) * 0.77,
          y = i * 0.137
        ball(0.62, i % 2 ? red : gold, x, y, z)
        cyl(0.042, 0.3, dark, x, y + 0.65, z)
        ball(0.192, 0x87ba43, x + 0.1, y + 0.7, z).scale.set(1.8, 0.33, 0.82)
      }
    } else
      for (let i = 0; i < 5; i++) {
        let x = (i - 2) * 0.38,
          z = 0.28 * Math.sin(i * 3.8),
          h = 1 + rand() * 0.93
        cyl(0.04, h, gold, x, h / 2, z)
        for (let j = 0; j < 9; j++) {
          if (type === 'tree') {
            cyl(
              0.02,
              0.84,
              mat([0x2f754e, 0x46a270, 0x85bc72][j % 3]),
              x,
              h * 0.34 + j * h * 0.13,
              z,
              9,
              0.52 - 0.034 * j,
            )
            continue
          }
          for (let k of [-1, 1]) {
            let u = ball(0.092, gold, x + k * 0.092, h * 0.65 + 0.13 * j, z)
            u.scale.set(1, 2, 0.86)
            u.rotation.z = -k * 0.66
          }
        }
      }
  } else if (type === 'hydro') {
    box(2.9, 0.65, 1.22, blue, 0, 0.34, -0.63)
    for (let i = -3; i <= 3; i++) {
      box(0.43, 1.52, 0.62, steel, i * 0.44, 0.75, 0)
      box(0.23, 0.14, 0.7, dark, i * 0.44, 1.22, 0)
      box(0.26, 0.116, 1.49, blue, i * 0.44, 0.62, 0.7).rotation.x = 0.97
    }
    box(3, 0.11, 1, blue, 0, 0, 1.41)
  } else if (type === 'nuclear') {
    for (let x of [-0.7, 0.7]) {
      let points = []
      for (let j = 0; j < 36; j++) {
        let y = j / 35
        points.push(new T.Vector2(0.414 + 0.494 * (y - 0.67) ** 2, y * 1.85))
      }
      mesh(new T.LatheGeometry(points, 48), mat(0xc4cbd0, 0.1, 0.65, { side: T.DoubleSide }), x, 0, 0)
      ring(0.47, 0.036, red, x, 1.85, 0)
      cyl(0.63, 0.16, dark, x, 0)
    }
  } else if (type === 'cargo') {
    box(3, 0.55, 1.1, dark)
    box(2.95, 0.18, 1.01, red, 0, -0.29)
    box(0.57, 0.94, 1, white, -1.14, 0.7)
    box(0.56, 0.19, 1.07, blue, -1.12, 0.86)
    for (let i = 0; i < 3; i++)
      for (let j = 0; j < 2; j++)
        for (let k = 0; k < 2; k++)
          box(
            0.68,
            0.39,
            0.48,
            [red, gold, blue][(i + j + k) % 3],
            -0.45 + i * 0.72,
            0.49 + 0.42 * j,
            0.51 * k - 0.25,
          )
  } else if (type === 'plane') {
    let body = ball(0.215, white, 0, 0, 0)
    body.scale.z = 7
    box(2.92, 0.07, 0.47, white, 0, 0, -0.1)
    box(1.12, 0.055, 0.34, blue, 0, 0.11, -1.19)
    box(0.055, 0.58, 0.289, blue, 0, 0.29, -1.19)
    for (let i of [-1, 1]) cyl(0.145, 0.49, blue, i * 0.74, -0.166, 0.1).rotation.x = Math.PI * 0.5
    angle = [0.6, -0.6, -0.2]
  } else if (type === 'lab') {
    const pts = [
      [-0.6, 0.67, 0],
      [0.5, 0.06, 0.56],
      [0.18, -0.82, -0.56],
      [-0.78, -0.72, 0.64],
      [0.85, 0.8, -0.36],
    ]
    for (let [x, y, z] of pts) {
      ball(0.35, x < 0 ? red : blue, x, y, z)
      let v = new T.Vector3(x, y, z),
        b = cyl(0.085, v.length(), steel, x / 2, y / 2, z / 2)
      b.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), v.normalize())
    }
    ball(0.48, dark, 0, 0, 0)
  } else {
    box(2.6, 0.12, 2.3, dark)
    for (let i = 0; i < 3; i++)
      for (let j = 0; j < 3; j++) {
        let h = type === 'city' ? 0.68 + rand() * 2 : 0.55 + rand() * 0.44,
          x = (i - 1) * 0.795,
          z = (j - 1) * 0.695
        box(0.68, h, 0.61, i % 2 ? steel : blue, x, h / 2, z)
        for (let k = 0.22; k < h; k += 0.24) box(0.57, 0.07, 0.64, gold, x, k, z, 0)
        if (type === 'factory' && j === 0) {
          cyl(0.14, 1.22, red, x, h + 0.55, z)
          cyl(0.146, 0.24, white, x, h + 0.92, z)
        }
      }
  }
  let bounds = new T.Box3().setFromObject(group),
    center = bounds.getCenter(new T.Vector3())
  group.position.sub(center)
  let shell = new T.Group()
  shell.add(group)
  shell.rotation.set(...angle, 'XYZ')
  let size = new T.Box3().setFromObject(shell).getSize(new T.Vector3())
  baseSize = 2.77 / Math.max(size.x, size.y)
  shell.scale.setScalar(baseSize)
  scene.add(shell)
  model = shell
}
export function thumbnails(types) {
  init()
  dispose()
  renderer.setSize(320, 320, false)
  cam.aspect = 1
  cam.updateProjectionMatrix()
  const results = {}
  for (let t of types) {
    make(t)
    renderer.render(scene, cam)
    results[t] = renderer.domElement.toDataURL('image/webp', 0.95)
    dispose()
  }
  return results
}
export async function showModel(el, type, wanted = () => true) {
  init()
  dispose()
  // El modelo se arma y sus materiales se compilan sin detener la página.
  await new Promise((ok) => setTimeout(ok, 30))
  if (!wanted()) return null
  make(type)
  model.visible = true
  await renderer.compileAsync(scene, cam)
  if (!wanted()) return null
  const cvs = renderer.domElement
  el.appendChild(cvs)
  control = new AbortController()
  const listen = (obj, key, fn) => obj.addEventListener(key, fn, { signal: control.signal })
  function fit() {
    let w = el.clientWidth,
      h = el.clientHeight
    renderer.setSize(
      w * Math.min(2, devicePixelRatio + 0.45),
      h * Math.min(2, devicePixelRatio + 0.45),
      false,
    )
    cam.aspect = w / h
    cam.updateProjectionMatrix()
  }
  fit()
  listen(window, 'resize', fit)
  let drag,
    auto = !matchMedia('(prefers-reduced-motion: reduce)').matches,
    mag = 1,
    last = performance.now()
  listen(cvs, 'pointerdown', (e) => {
    drag = e
    cvs.setPointerCapture(e.pointerId)
    auto = false
  })
  listen(cvs, 'pointermove', (e) => {
    if (!drag) return
    model.rotation.y += (e.clientX - drag.clientX) * 0.012
    model.rotation.x += (e.clientY - drag.clientY) * 0.012
    drag = e
  })
  for (let name of ['pointerup', 'pointercancel']) listen(cvs, name, () => (drag = null))
  function zoom(f) {
    mag = Math.max(0.55, Math.min(2.15, mag * f))
  }
  listen(cvs, 'wheel', (e) => {
    e.preventDefault()
    zoom(Math.exp(-e.deltaY * 0.0014))
  })
  function draw(t) {
    if (auto) model.rotation.y += Math.min(38, t - last) * 0.00033
    last = t
    model.scale.setScalar(baseSize * mag * Math.min(1, cam.aspect))
    renderer.render(scene, cam)
    frame = requestAnimationFrame(draw)
  }
  frame = requestAnimationFrame(draw)
  return { zoom, toggle: () => (auto = !auto) }
}
