import * as T from 'three'
import { worn } from './texturas.js'
import { culture } from './vitrina-culturas.js'
// Modelos de las piezas descritas en piezas.js.
export function exhibit(id, tools) {
  const turn = culture(id, tools)
  if (turn) return turn
  const { group, mat, mesh, box, cyl, ball, ring, steel, gold, dark, rand } = tools
  const copper = worn(mat(0xb06f35, 0.92, 0.33), 'metal', 0.6),
    bronze = worn(mat(0x9a7b3c, 0.93, 0.36), 'metal'),
    leather = worn(mat(0x64321d, 0.02, 0.72), 'cuero'),
    wood = worn(mat(0x8b5231, 0.02, 0.56), 'madera'),
    plank = worn(mat(0x7d4c2e, 0.02, 0.6), 'tabla'),
    iron = worn(mat(0x3d3a40, 0.9, 0.38), 'hierro'),
    jade = worn(mat(0x1c8d86, 0.05, 0.42), 'mosaico'),
    red = worn(mat(0x8f2416, 0.03, 0.58), 'pintura')
  worn(gold, 'metal', 0.45)
  worn(steel, 'acero')
  worn(dark, 'hierro', 0.7)
  const pi = Math.PI,
    tau = 2 * pi,
    { sin, cos } = Math
  function line(points, r, m) {
    const curve = new T.CatmullRomCurve3(points.map(([x, y, z]) => new T.Vector3(x, y, z || 0)))
    return mesh(new T.TubeGeometry(curve, Math.max(16, points.length * 2), r, 10, false), m)
  }
  function cut(points, m, depth = 0.08, z = 0) {
    const g = new T.Shape(points.map((a) => new T.Vector2(...a)))
    const o = mesh(
      new T.ExtrudeGeometry(g, {
        depth,
        bevelEnabled: true,
        bevelThickness: 0.015,
        bevelSize: 0.012,
        bevelSegments: 3,
      }),
      m,
      0,
      0,
      z - depth / 2,
    )
    return o
  }
  function lathe(points, m) {
    m.side = T.DoubleSide
    return mesh(
      new T.LatheGeometry(
        points.map((p) => new T.Vector2(...p)),
        96,
      ),
      m,
    )
  }
  function handle(y, h, r = 0.106) {
    cyl(r, h, leather, 0, y)
    for (let i = 0; i <= 10; i++)
      ring(r, 0.009, i === 0 || i === 10 ? gold : wood, 0, y + h * (i / 10 - 0.5), 0)
  }
  function circle(r, t, m, z) {
    const o = ring(r, t, m, 0, 0, z)
    o.rotation.x = 0
    return o
  }
  function stud(r, n, z, size = 0.036, m = gold) {
    for (let i = 0; i < n; i++) ball(size, m, r * cos((i * tau) / n), r * sin((i * tau) / n), z)
  }
  if (id === 'mongol' || id === 'otomano') {
    const rich = id === 'otomano'
    const profile = rich
      ? [
          [1, -0.66],
          [1.04, -0.53],
          [1.04, -0.34],
          [1.05, -0.13],
          [1, 0.14],
          [0.88, 0.4],
          [0.64, 0.67],
          [0.4, 0.91],
          [0.22, 1.1],
          [0.1, 1.27],
          [0, 1.29],
        ]
      : [
          [1, -0.56],
          [0.983, -0.26],
          [0.92, 0.04],
          [0.76, 0.35],
          [0.55, 0.53],
          [0.31, 0.69],
          [0.13, 0.75],
          [0, 0.78],
        ]
    const o = lathe(profile, rich ? bronze : worn(mat(0x7a6458, 0.92, 0.36), 'metal'))
    const n = rich ? 32 : 8
    for (let i = 0; i < n; i++) {
      const a = (i * tau) / n
      line(
        profile
          .slice(1, -1)
          .map(([r, h]) => [
            r * sin(a + h * (rich ? 0.23 : 0.012)),
            h,
            r * cos(a + h * (rich ? 0.23 : 0.012)),
          ]),
        rich ? 0.019 : 0.015,
        rich ? gold : iron,
      )
      ball(0.033, rich ? gold : copper, 1.007 * sin(a), -0.403, 1.007 * cos(a))
    }
    if (rich) {
      ring(1.044, 0.023, gold, 0, -0.335, 0)
      ring(0.104, 0.017, gold, 0, 1.268, 0)
      ball(0.096, gold, 0, 1.329, 0)
      for (let i = 0; i < 32; i++) {
        const a = ((i + 0.5) * tau) / 32
        ball(0.036, gold, 1.05 * sin(a), -0.5, 1.05 * cos(a))
      }
    } else {
      ring(0.17, 0.042, copper, 0, 0.75, 0)
      ball(0.106, iron, 0, 0.77, 0)
      for (let i = 0; i < 42; i++) {
        const a = (i * tau) / 42
        ball(0.019, copper, 1.002 * sin(a), -0.504, 1.002 * cos(a))
      }
    }
    ring(1, 0.034, copper, 0, profile[0][1], 0)
    return [0.19, -0.52, 0]
  }
  if (id === 'romano') {
    const z = (x) => 0.18 - 0.39 * x * x
    const g = new T.BoxGeometry(1.67, 2.55, 0.098, 32, 1, 1),
      v = g.attributes.position
    for (let i = 0; i < v.count; i++) v.setZ(i, v.getZ(i) + z(v.getX(i)))
    g.computeVertexNormals()
    mesh(g, red)
    for (const s of [-1, 1]) {
      line(
        Array.from({ length: 23 }, (_, i) => {
          let x = (i / 11 - 1) * 0.838
          return [x, 1.27 * s, z(x)]
        }),
        0.045,
        copper,
      )
      box(0.059, 2.54, 0.12, copper, 0.835 * s, 0, z(0.835))
      for (let k = 0; k < 15; k++) ball(0.022, gold, s * 0.74, k * 0.168 - 1.17, z(0.74) + 0.055)
      for (const t of [-1, 1])
        for (let i = 0; i < 4; i++) {
          let x = (0.33 + i * 0.076) * s,
            y = t * (0.36 - i * 0.074)
          line(
            [
              [x * 0.46, y, 0.227],
              [x * 0.95, y * 1.38, z(x) + 0.08],
              [x * 1.14, y * 1.45 + 0.24 * t, z(x * 1.14) + 0.08],
            ],
            0.025,
            gold,
          )
        }
      cut(
        [
          [-0.045, 0.34],
          [0.15, 0.77],
          [0.024, 0.74],
          [0.06, 1.158],
          [-0.166, 0.602],
          [-0.024, 0.64],
        ],
        gold,
        0.014,
        0.236,
      ).rotation.z = s === 1 ? 0 : pi
    }
    box(0.58, 0.59, 0.08, copper, 0, 0, 0.24)
    ball(0.23, steel, 0, 0, 0.269)
    line(
      [
        [-0.26, 0, 0.12],
        [-0.22, 0, -0.062],
        [0.22, 0, -0.062],
        [0.26, 0, 0.12],
      ],
      0.048,
      leather,
    )
  } else if (id === 'espanol') {
    const points = []
    for (let i = 0; i <= 100; i++) {
      const a = (i * tau) / 100
      points.push([1.16 * cos(a), sin(a) * (0.88 + 0.44 * Math.abs(sin(2 * a)))])
    }
    cut(points, leather)
    for (const side of [-1, 1]) {
      line(
        points.map(([x, y]) => [x * 0.95, y * 0.95, 0.05 * side]),
        0.024,
        copper,
      )
      const X = 0.48 * side
      for (let k = 0; k < 3; k++) {
        const o = circle(0.29 + 0.069 * k, 0.012, k === 0 ? gold : wood, 0.07)
        o.position.x = X
      }
      for (let i = 0; i < 9; i++) {
        const a = (i * tau) / 9
        const o = ball(0.079, copper, X + 0.166 * cos(a), 0.166 * sin(a), 0.069)
        o.scale.set(1.47, 0.46, 0.24)
        o.rotation.z = a
      }
      line(
        [
          [X, 0.34, -0.05],
          [X, 0.22, -0.24],
          [X, -0.22, -0.24],
          [X, -0.34, -0.05],
        ],
        0.047,
        wood,
      )
    }
  } else if (id === 'grecia' || id === 'maya') {
    const maya = id === 'maya'
    const shell = lathe(
      [
        [0, 0.342],
        [0.3, 0.32],
        [0.54, 0.27],
        [0.79, 0.152],
        [0.945, 0],
        [1.12, 0],
        [1.12, -0.05],
        [0.92, -0.045],
        [0.76, 0.083],
        [0.51, 0.195],
        [0.26, 0.245],
        [0, 0.252],
      ],
      maya ? jade : bronze,
    )
    shell.rotation.x = pi / 2
    circle(1.11, 0.032, copper, 0)
    circle(0.935, 0.02, gold, 0.012)
    stud(1.025, 48, 0.028, 0.024)
    if (maya) {
      circle(0.7, 0.047, red, 0.221)
      circle(0.43, 0.066, copper, 0.31)
      ball(0.229, gold, 0, 0, 0.32).scale.z = 0.4
      stud(0.55, 12, 0.284, 0.063, red)
      for (let i = -4; i < 5; i++)
        line(
          [
            [i * 0.17, -0.77, 0],
            [i * 0.18, -1.1, -0.02],
            [i * 0.18, -1.44 + (0.16 * Math.abs(i)) / 4, 0],
          ],
          0.045,
          i % 2 ? red : copper,
        )
    } else {
      for (let i = 0; i < 16; i++) {
        const a = (i * tau) / 16
        const o = cut(
          [
            [-0.048, 0.154],
            [0, 0.73],
            [0.048, 0.154],
          ],
          worn(mat(0x34281b, 0.14, 0.53), 'pintura'),
          0.016,
          0.383,
        )
        o.rotation.set(-0.22 * cos(a), -0.22 * sin(a), a, 'ZXY')
      }
      ball(0.123, gold, 0, 0, 0.366)
    }
    for (const x of [0, 0.77])
      line(
        [
          [x, 0.31, 0.11],
          [x, 0.21, -0.105],
          [x, -0.21, -0.105],
          [x, -0.31, 0.11],
        ],
        0.044,
        leather,
      )
  } else if (id === 'britanico') {
    for (const s of [-1, 1]) {
      const o = cut(
        [
          [-0.97, -0.52],
          [-0.88, 0.14],
          [0.39, 0.14],
          [0.53, -0.07],
          [0.84, -0.07],
          [1, -0.52],
        ],
        plank,
        0.122,
        s * 0.359,
      )
      for (const x of [-0.63, 0.69]) {
        cyl(0.247, 0.16, plank, x, -0.59, 0.522 * s).rotation.x = pi / 2
        cyl(0.083, 0.205, copper, x, -0.59, 0.546 * s).rotation.x = pi / 2
        ball(0.052, iron, x, -0.18, 0.43 * s)
      }
    }
    box(1.85, 0.134, 0.79, plank, 0, -0.476, 0)
    const gun = lathe(
      [
        [0, -1.25],
        [0.126, -1.21],
        [0.085, -1.04],
        [0.25, -0.92],
        [0.318, -0.72],
        [0.3, -0.29],
        [0.229, 0.76],
        [0.23, 1.11],
        [0.265, 1.21],
        [0.265, 1.35],
        [0.164, 1.35],
        [0.164, 1.03],
        [0, 1.03],
      ],
      iron,
    )
    gun.rotation.z = -1.49
    gun.position.y = 0.264
    for (const x of [-0.818, -0.63, -0.18, 0.049, 1.132, 1.258]) {
      const o = ring(x < 0 ? 0.308 : 0.251, 0.024, x < 0 ? copper : dark, x, 0.264 + 0.079 * x, 0)
      // El aro abraza el tubo: su eje sigue la inclinación del cañón.
      o.rotation.set(0, 0, 0)
      o.quaternion.setFromUnitVectors(new T.Vector3(0, 0, 1), new T.Vector3(sin(1.49), cos(1.49), 0))
    }
    for (const x of [-0.55, 0.54]) cyl(0.048, 1.2, iron, x, -0.584, 0).rotation.x = pi / 2
    return [0.29, -0.59, 0]
  } else if (id === 'mali' || id === 'persa') {
    const recurved = id === 'persa'
    const path = recurved
      ? [
          [0.32, -1.31],
          [0.18, -1.09],
          [-0.18, -0.92],
          [-0.394, -0.54],
          [-0.295, 0],
          [-0.394, 0.54],
          [-0.18, 0.92],
          [0.18, 1.09],
          [0.32, 1.31],
        ]
      : [
          [0.31, -1.31],
          [-0.07, -0.89],
          [-0.26, 0],
          [-0.07, 0.89],
          [0.31, 1.31],
        ]
    line(path, 0.046, wood)
    line([path[0], path.at(-1)], 0.009, 0xd6c5a5)
    for (let i = -7; i <= 7; i++)
      ring(0.052, 0.018, i % 3 ? leather : copper, recurved ? -0.298 : -0.26, i * 0.028, 0)
    if (!recurved) {
      cyl(0.166, 1.49, leather, 0.77, -0.12)
      for (const y of [-0.82, -0.68, 0.55, 0.435]) ring(0.171, 0.021, copper, 0.77, y, 0)
      for (let i = 0; i < 6; i++) {
        const h = 0.76 + rand() * 0.27,
          x = 0.77 + 0.124 * cos(i * 1.05),
          z = 0.124 * sin(i * 1.05)
        cyl(0.012, 0.51, wood, x, h, z)
        box(0.07, 0.149, 0.02, i % 2 ? red : copper, x, h + 0.171, z)
      }
    }
    return [0.09, -0.24, -0.24]
  } else if (id === 'inca') {
    cyl(0.084, 2.04, wood, 0, -0.121)
    handle(-0.75, 0.68)
    const p = Array.from({ length: 12 }, (_, i) => {
      const a = (i * pi) / 6,
        r = i % 2 ? 0.248 : 0.556
      return [cos(a) * r, sin(a) * r]
    })
    const head = cut(p, bronze, 0.174)
    head.rotation.x = pi / 2
    head.position.y = 0.784
    cyl(0.13, 0.16, copper, 0, 0.944)
    ring(0.137, 0.02, gold, 0, 0.86, 0)
    return [0.62, -0.31, -0.51]
  } else if (id === 'mexica') {
    box(0.506, 1.91, 0.112, wood, 0, 0.32, 0, 0.043)
    handle(-0.938, 0.661, 0.079)
    ball(0.103, leather, 0, -1.296, 0)
    for (const s of [-1, 1])
      for (let i = 0; i < 9; i++) {
        const o = cut(
          [
            [0.23, 0],
            [0.34, 0.015],
            [0.36, 0.178],
            [0.23, 0.19],
          ],
          worn(mat(i % 2 ? 0x12171d : 0x17141b, 0.1, 0.1), 'obsidiana'),
          0.015,
        )
        o.position.y = -0.54 + i * 0.197
        o.scale.x = s
      }
    for (let k = 0; k < 5; k++) circle(0.084, 0.012, copper, 0.07).position.y = k * 0.303 - 0.29
  } else if (id === 'egipto') {
    handle(-0.94, 0.627)
    cut(
      [
        [-0.099, -0.622],
        [-0.099, -0.137],
        [0.08, 0.028],
        [0.199, 0.34],
        [0.187, 0.66],
        [0.092, 1],
        [-0.057, 1.33],
        [0.259, 1.061],
        [0.383, 0.79],
        [0.412, 0.39],
        [0.351, 0.133],
        [0.101, -0.164],
        [0.101, -0.622],
      ],
      bronze,
      0.073,
    )
    line(
      [
        [0.037, -0.56, 0.053],
        [0.037, -0.166, 0.053],
        [0.236, 0.167, 0.053],
        [0.286, 0.61, 0.053],
        [0.147, 1.008, 0.053],
      ],
      0.019,
      gold,
    )
    cyl(0.146, 0.061, gold, 0, -0.61)
    ball(0.133, bronze, 0, -1.276, 0)
  } else {
    const jian = id === 'han'
    if (jian) {
      handle(-1, 0.49)
      cyl(0.14, 0.084, bronze, 0, -1.266)
      box(0.43, 0.084, 0.156, copper, 0, -0.722, 0, 0.027)
      for (const s of [-1, 1])
        cut(
          [
            [0, -0.69],
            [s * 0.09, -0.69],
            [s * 0.061, 1.04],
            [0, 1.35],
          ],
          s > 0 ? steel : dark,
          0.057,
        )
    } else {
      cyl(0.052, 1.84, wood, 0, -0.4)
      cyl(0.077, 0.245, copper, 0, 0.46)
      cut(
        [
          [0, 0.481],
          [-0.15, 0.71],
          [-0.089, 1],
          [0, 1.36],
          [0.089, 1],
          [0.15, 0.71],
        ],
        bronze,
        0.068,
      )
      line(
        [
          [0, 0.521, 0.05],
          [0, 0.851, 0.05],
          [0, 1.272, 0.05],
        ],
        0.02,
        copper,
      )
    }
  }
  return [0.124, -0.38, ['mexica', 'han', 'sumeria', 'egipto'].includes(id) ? -0.39 : -0.043]
}
