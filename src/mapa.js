// Geometría del mapa: arcos compactos, países y la cuenta de la esfera.
export const rad = Math.PI / 180
export const clamp = (v, a, b) => Math.max(a, Math.min(b, v))
export const vec = ([lat, lon]) => {
  const c = Math.cos(lat * rad)
  return [c * Math.cos(lon * rad), c * Math.sin(lon * rad), Math.sin(lat * rad)]
}
export const place = ([x, y, z]) => [Math.asin(clamp(z, -1, 1)) / rad, Math.atan2(y, x) / rad]
export const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2]
export const angle = (p, q) => Math.acos(clamp(dot(vec(p), vec(q)), -1, 1))
// Camino más corto entre dos puntos. Devuelve vectores unitarios.
export function route(p, q) {
  const a = vec(p),
    b = vec(q),
    w = Math.acos(clamp(dot(a, b), -1, 1)),
    s = Math.sin(w)
  const at = (t) => {
    if (s < 1e-6) return a
    const m = Math.sin((1 - t) * w) / s,
      n = Math.sin(t * w) / s
    return [a[0] * m + b[0] * n, a[1] * m + b[1] * n, a[2] * m + b[2] * n]
  }
  at.distance = w
  return at
}

// Los arcos llegan como diferencias en enteros de longitud variable.
export function unpack({ packed, scale, translate, shapes }) {
  const text = atob(packed)
  let at = 0
  const number = () => {
    let n = 0,
      s = 0,
      c
    do {
      c = text.charCodeAt(at++)
      n |= (c & 127) << s
      s += 7
    } while (c > 127)
    return n
  }
  const delta = () => {
    const n = number()
    return (n >>> 1) ^ -(n & 1)
  }
  const arcs = Array.from({ length: number() }, () => {
    const a = new Float64Array(number() * 2)
    let x = 0,
      y = 0
    for (let i = 0; i < a.length; i += 2) {
      a[i] = (x += delta()) * scale[0] + translate[0]
      a[i + 1] = (y += delta()) * scale[1] + translate[1]
    }
    return a
  })
  const ring = (ids) => {
    const out = []
    for (const id of ids) {
      const a = arcs[id < 0 ? ~id : id],
        n = a.length / 2
      for (let i = out.length ? 1 : 0; i < n; i++) {
        const k = (id < 0 ? n - 1 - i : i) * 2
        out.push(a[k], a[k + 1])
      }
    }
    return out
  }
  return {
    arcs,
    countries: shapes.map(([id, name, polygons]) => new Region(() => polygons.map((p) => p.map(ring)), id, name)),
  }
}

// Una región: polígonos con anillos [lon, lat, lon, lat, …]
export class Region {
  constructor(polygons, id = '', name = '') {
    this.id = id
    this.name = name
    this.make = typeof polygons === 'function' ? polygons : () => polygons
  }
  static from(geometry) {
    const list = geometry.type === 'Polygon' ? [geometry.coordinates] : geometry.coordinates
    // Algunos puntos traen también una altura, que aquí no se usa.
    return new Region(() => list.map((p) => p.map((r) => r.flatMap(([lon, lat]) => [lon, lat]))))
  }
  // Los contornos que cruzan el antimeridiano se desenrollan alrededor de su parte más grande.
  get polygons() {
    if (this.list) return this.list
    let main,
      best = -1
    const list = this.make().map((rings) => {
      let w = Infinity,
        e = -Infinity,
        s = Infinity,
        n = -Infinity
      for (const r of rings) {
        let turn = 0
        // La Antártida rodea el polo: su contorno se cierra por el borde inferior del mapa.
        for (let i = 2; i < r.length; i += 2)
          if (r[i + 1] < -80 && Math.abs(r[i] - r[i - 2]) > 180) {
            r.splice(i, 0, r[i - 2], -90, r[i], -90)
            i += 4
          }
        for (let i = 0; i < r.length; i += 2) {
          const lon = r[i]
          if (i) {
            const d = lon + turn - r[i - 2]
            if (Math.abs(d) > 180 && r[i + 1] > -80) turn -= Math.sign(d) * 360
          }
          r[i] = lon + turn
          if (r[i] < w) w = r[i]
          if (r[i] > e) e = r[i]
          if (r[i + 1] < s) s = r[i + 1]
          if (r[i + 1] > n) n = r[i + 1]
        }
      }
      const p = { rings, w, e, s, n },
        size = (e - w) * (n - s)
      if (size > best) {
        best = size
        main = (w + e) / 2
      }
      return p
    })
    for (const p of list) {
      const shift = Math.round((main - (p.w + p.e) / 2) / 360) * 360
      if (!shift) continue
      p.w += shift
      p.e += shift
      for (const r of p.rings) for (let i = 0; i < r.length; i += 2) r[i] += shift
    }
    return (this.list = list)
  }
  get box() {
    return (this.edges ??= this.polygons.reduce(
      (b, p) => [Math.min(b[0], p.w), Math.min(b[1], p.s), Math.max(b[2], p.e), Math.max(b[3], p.n)],
      [Infinity, Infinity, -Infinity, -Infinity],
    ))
  }
  contains(lon, lat) {
    const [w, s, e, n] = this.box
    if (lat < s || lat > n) return false
    for (let x = lon - 360; x <= e; x += 360) {
      if (x < w) continue
      for (const p of this.polygons) {
        if (x < p.w || x > p.e || lat < p.s || lat > p.n) continue
        let inside = false
        for (const r of p.rings)
          for (let i = 0, j = r.length - 2; i < r.length; j = i, i += 2)
            if (r[i + 1] > lat !== r[j + 1] > lat && x < ((r[j] - r[i]) * (lat - r[i + 1])) / (r[j + 1] - r[i + 1]) + r[i])
              inside = !inside
        if (inside) return true
      }
    }
    return false
  }
  // Traza la región en un lienzo donde un grado mide «sx» por «sy» y la esquina es (oeste, norte).
  trace(c, west, north, sx, sy, shift = 0) {
    for (const { rings } of this.polygons)
      for (const r of rings) {
        for (let i = 0; i < r.length; i += 2) {
          const x = (r[i] + shift - west) * sx,
            y = (north - r[i + 1]) * sy
          if (i) c.lineTo(x, y)
          else c.moveTo(x, y)
        }
        c.closePath()
      }
  }
  get lines() {
    return this.polygons.flatMap((p) => p.rings)
  }
}

// Descarta los puntos que se desvían menos de «tol» radianes. Alcanza para la vista completa.
function thin(a, tol) {
  const n = a.length / 2,
    keep = [0]
  if (n < 4) return a
  let from = 0
  for (let i = 2; i < n; i++) {
    const x0 = a[from * 2],
      y0 = a[from * 2 + 1],
      k = Math.cos(y0 * rad),
      dx = (a[i * 2] - x0) * k,
      dy = a[i * 2 + 1] - y0,
      len = Math.hypot(dx, dy) || 1e-9
    let out = i - from > 24
    for (let j = from + 1; j < i && !out; j++) {
      const px = (a[j * 2] - x0) * k,
        py = a[j * 2 + 1] - y0
      out = Math.abs(px * dy - py * dx) / len > tol / rad || px * dx + py * dy > len * len || px * dx + py * dy < 0
    }
    if (out) {
      keep.push(i - 1)
      from = i - 1
    }
  }
  keep.push(n - 1)
  const out = new Float64Array(keep.length * 2)
  keep.forEach((k, i) => {
    out[i * 2] = a[k * 2]
    out[i * 2 + 1] = a[k * 2 + 1]
  })
  return out
}
// Puntos sobre la esfera para la tarjeta gráfica: x, y, z y 1 si sigue unido al próximo punto.
// Los cortes artificiales del antimeridiano y del polo no se dibujan.
export function strokes(lines, tol = 0) {
  if (tol) lines = lines.map((l) => thin(l, tol))
  const out = new Float32Array(lines.reduce((n, l) => n + l.length / 2, 0) * 4)
  let k = 0
  for (const l of lines)
    for (let i = 0; i < l.length; i += 2) {
      const lon = l[i],
        lat = l[i + 1],
        c = Math.cos(lat * rad)
      out[k++] = c * Math.cos(lon * rad)
      out[k++] = c * Math.sin(lon * rad)
      out[k++] = Math.sin(lat * rad)
      const next = l[i + 2],
        cut =
          (Math.abs(Math.abs(lon) - 180) < 0.01 && Math.abs(Math.abs(next) - 180) < 0.01) ||
          (lat < -89 && l[i + 3] < -89)
      out[k++] = next === undefined || cut ? 0 : 1
    }
  return out
}
export function graticule() {
  const lines = []
  for (let lon = -180; lon < 180; lon += 15) {
    const top = lon % 90 ? 80 : 90,
      l = []
    for (let lat = -top; lat <= top; lat += 2.5) l.push(lon + 1e-3, lat)
    lines.push(l)
  }
  for (let lat = -75; lat <= 75; lat += 15) {
    const l = []
    for (let lon = -180; lon <= 180; lon += 2.5) l.push(lon, lat)
    lines.push(l)
  }
  return strokes(lines)
}

// Proyección ortográfica: el centro del disco mira a (lat, lon).
export class View {
  set(lat, lon, x, y, R) {
    Object.assign(this, { lat, lon, x, y, R })
    const a = lat * rad,
      b = lon * rad
    this.sa = Math.sin(a)
    this.ca = Math.cos(a)
    this.sb = Math.sin(b)
    this.cb = Math.cos(b)
    // Por columnas, como lo espera WebGL.
    const { sa, ca, sb, cb } = this
    this.matrix = [-sb, -sa * cb, ca * cb, cb, -sa * sb, ca * sb, 0, ca, sa]
    return this
  }
  // Pantalla de un punto [lat, lon]. El tercer valor es positivo en la cara visible.
  xy([lat, lon]) {
    const c = Math.cos(lat * rad),
      s = Math.sin(lat * rad),
      d = lon * rad - this.lon * rad,
      k = c * Math.cos(d)
    return [
      this.x + this.R * c * Math.sin(d),
      this.y - this.R * (this.ca * s - this.sa * k),
      this.sa * s + this.ca * k,
    ]
  }
  where(u, v) {
    const X = (u - this.x) / this.R,
      Y = (this.y - v) / this.R,
      r = X * X + Y * Y
    if (r > 1) return
    const Z = Math.sqrt(1 - r)
    return [
      Math.asin(clamp(this.ca * Y + this.sa * Z, -1, 1)) / rad,
      ((Math.atan2(X, this.ca * Z - this.sa * Y) / rad + this.lon + 540) % 360) - 180,
    ]
  }
}
