// Cómo crece un territorio. De los contornos de dos fechas salen los caminos de las columnas y el momento
// en que la tinta alcanza cada lugar. Es pura cuenta sobre una cuadrícula: también corre sin navegador.
import { clamp, dot, place, rad, vec } from './mapa.js'

export const PASOS = 96
const cerca = (lon, centro) => lon + Math.round((centro - lon) / 360) * 360

// Tierra y mar de todo el planeta, a un tercio de grado. Se calcula una vez.
const ANCHO = 1080,
  ALTO = 540
export function suelo(paises) {
  const m = new Uint8Array(ANCHO * ALTO),
    g = { w: -180, n: 90, sx: 360 / ANCHO, sy: 180 / ALTO, cols: ANCHO, rows: ALTO }
  for (const r of paises) for (const s of r.box[0] < -180 || r.box[2] > 180 ? [-360, 0, 360] : [0]) rellena(m, g, r, () => s)
  return (lat, lon) => m[clamp(Math.floor((90 - lat) / g.sy), 0, ALTO - 1) * ANCHO + ((Math.floor((lon + 180) / g.sx) % ANCHO) + ANCHO) % ANCHO] === 1
}

// Rellena una región en la cuadrícula, renglón por renglón. «vuelta» acomoda cada polígono junto al centro.
function rellena(m, g, region, vuelta = (p) => cerca((p.w + p.e) / 2, g.medio) - (p.w + p.e) / 2) {
  for (const p of region.polygons) {
    const giro = vuelta(p),
      alto = clamp(Math.floor((g.n - p.n) / g.sy), 0, g.rows - 1),
      bajo = clamp(Math.ceil((g.n - p.s) / g.sy), 0, g.rows - 1),
      cruces = Array.from({ length: bajo - alto + 1 }, () => [])
    for (const r of p.rings)
      for (let i = 0, j = r.length - 2; i < r.length; j = i, i += 2) {
        const a = (g.n - r[j + 1]) / g.sy - 0.5,
          b = (g.n - r[i + 1]) / g.sy - 0.5
        if (a === b) continue
        const desde = Math.max(alto, Math.ceil(Math.min(a, b))),
          hasta = Math.min(bajo, Math.ceil(Math.max(a, b)) - 1)
        for (let y = desde; y <= hasta; y++) cruces[y - alto].push((r[j] + ((y - a) / (b - a)) * (r[i] - r[j]) + giro - g.w) / g.sx)
      }
    cruces.forEach((x, k) => {
      x.sort((a, b) => a - b)
      for (let i = 0; i + 1 < x.length; i += 2)
        for (let c = Math.max(0, Math.ceil(x[i] - 0.5)); c < x[i + 1] - 0.5 && c < g.cols; c++) m[(alto + k) * g.cols + c] = 1
    })
  }
}

// Cuadrícula que cubre las regiones y los lugares de una campaña.
function malla(regiones, lugares, mucho = 150) {
  let s = 90,
    n = -90
  const tramos = []
  const suma = (w, sur, e, norte) => {
    s = Math.min(s, sur)
    n = Math.max(n, norte)
    const giro = Math.floor(w / 360) * 360
    tramos.push([w - giro, e - giro])
  }
  for (const r of regiones) for (const p of r.polygons) suma(p.w, p.s, p.e, p.n)
  for (const [lat, lon] of lugares) suma(lon, lat, lon, lat)
  // El hueco más ancho alrededor del planeta queda fuera: así los imperios del Pacífico no se parten.
  tramos.sort((a, b) => a[0] - b[0])
  let fin = Math.max(...tramos.map((t) => t[1])) - 360,
    hueco = -1,
    w = 0
  for (const [a, b] of tramos) {
    if (a - fin > hueco) {
      hueco = a - fin
      w = a
    }
    fin = Math.max(fin, b)
  }
  let e = w + 360 - Math.max(0, hueco)
  const orilla = Math.max(0.4, Math.max(e - w, n - s) * 0.07)
  const holgura = Math.min(orilla, (360 - (e - w)) / 2)
  w -= holgura
  e += holgura
  s = Math.max(-85, s - orilla)
  n = Math.min(85, n + orilla)
  const c = Math.max(0.25, Math.cos(((n + s) / 2) * rad)),
    k = Math.max((e - w) * c, n - s) / mucho,
    cols = Math.max(12, Math.ceil(((e - w) * c) / k)),
    rows = Math.max(12, Math.ceil((n - s) / k))
  return { w, s, e, n, cols, rows, sx: (e - w) / cols, sy: (n - s) / rows, medio: (w + e) / 2 }
}
const celda = (g, lat, lon) =>
  clamp(Math.floor((g.n - lat) / g.sy), 0, g.rows - 1) * g.cols + clamp(Math.floor((cerca(lon, g.medio) - g.w) / g.sx), 0, g.cols - 1)
const lugar = (g, i) => [g.n - (Math.floor(i / g.cols) + 0.5) * g.sy, g.w + ((i % g.cols) + 0.5) * g.sx]

// Reparte los valores de «v» hacia sus vecinas: cada paso cuesta «c». Dos idas y vueltas bastan.
function reparte(v, g, c) {
  const { cols, rows } = g,
    d = c * Math.SQRT2
  for (let vez = 0; vez < 2; vez++) {
    for (let y = 0, i = 0; y < rows; y++)
      for (let x = 0; x < cols; x++, i++) {
        let a = v[i]
        if (x && v[i - 1] + c < a) a = v[i - 1] + c
        if (y) {
          if (v[i - cols] + c < a) a = v[i - cols] + c
          if (x && v[i - cols - 1] + d < a) a = v[i - cols - 1] + d
          if (x < cols - 1 && v[i - cols + 1] + d < a) a = v[i - cols + 1] + d
        }
        v[i] = a
      }
    for (let y = rows - 1, i = rows * cols - 1; y >= 0; y--)
      for (let x = cols - 1; x >= 0; x--, i--) {
        let a = v[i]
        if (x < cols - 1 && v[i + 1] + c < a) a = v[i + 1] + c
        if (y < rows - 1) {
          if (v[i + cols] + c < a) a = v[i + cols] + c
          if (x < cols - 1 && v[i + cols + 1] + d < a) a = v[i + cols + 1] + d
          if (x && v[i + cols - 1] + d < a) a = v[i + cols - 1] + d
        }
        v[i] = a
      }
  }
  return v
}

// Camino más barato desde un punto a todos los demás. Cruzar el mar cuesta distinto que ir por tierra.
function caminos(g, origen, tierra, mar) {
  const { cols, rows } = g,
    n = cols * rows,
    costo = new Float32Array(n).fill(Infinity),
    antes = new Int32Array(n).fill(-1),
    pila = [origen]
  costo[origen] = 0
  // Montículo binario ordenado por costo.
  const sube = (k) => {
    const x = pila[k]
    while (k) {
      const p = (k - 1) >> 1
      if (costo[pila[p]] <= costo[x]) break
      pila[k] = pila[p]
      k = p
    }
    pila[k] = x
  }
  const saca = () => {
    const top = pila[0],
      x = pila.pop()
    if (pila.length) {
      let k = 0
      for (;;) {
        let h = 2 * k + 1
        if (h >= pila.length) break
        if (h + 1 < pila.length && costo[pila[h + 1]] < costo[pila[h]]) h++
        if (costo[pila[h]] >= costo[x]) break
        pila[k] = pila[h]
        k = h
      }
      pila[k] = x
    }
    return top
  }
  const listo = new Uint8Array(n)
  while (pila.length) {
    const i = saca()
    if (listo[i]) continue
    listo[i] = 1
    const x = i % cols,
      y = (i - x) / cols
    for (let dy = -1; dy <= 1; dy++)
      for (let dx = -1; dx <= 1; dx++) {
        if ((!dx && !dy) || x + dx < 0 || x + dx >= cols || y + dy < 0 || y + dy >= rows) continue
        const j = i + dy * cols + dx,
          t = costo[i] + (dx && dy ? Math.SQRT2 : 1) * (tierra[j] ? 1 : mar) + (tierra[i] !== tierra[j] ? 1.6 : 0)
        if (t < costo[j]) {
          costo[j] = t
          antes[j] = i
          pila.push(j)
          sube(pila.length - 1)
        }
      }
  }
  return { costo, antes }
}

// Curva suave por varios puntos de la esfera, con pasos del mismo tamaño.
function curva(puntos, pasos = PASOS) {
  const p = puntos.map(vec),
    fino = [],
    corte = []
  for (let i = 0; i < p.length - 1; i++) {
    const a = p[Math.max(0, i - 1)],
      b = p[i],
      c = p[i + 1],
      d = p[Math.min(p.length - 1, i + 2)],
      n = 14,
      // Las tangentes se acortan según cada tramo para que la curva no haga rizos.
      l = Math.hypot(b[0] - c[0], b[1] - c[1], b[2] - c[2]) || 1e-9,
      la = Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]) || l,
      ld = Math.hypot(d[0] - c[0], d[1] - c[1], d[2] - c[2]) || l
    corte.push(fino.length)
    for (let k = 0; k < n; k++) {
      const t = k / n,
        t2 = t * t,
        t3 = t2 * t
      fino.push(
        unidad(
          [0, 1, 2].map((q) => {
            const m0 = ((c[q] - a[q]) * l) / (l + la),
              m1 = ((d[q] - b[q]) * l) / (l + ld)
            return (2 * t3 - 3 * t2 + 1) * b[q] + (t3 - 2 * t2 + t) * m0 + (3 * t2 - 2 * t3) * c[q] + (t3 - t2) * m1
          }),
        ),
      )
    }
  }
  corte.push(fino.length)
  fino.push(p.at(-1))
  const largo = [0]
  for (let i = 1; i < fino.length; i++) largo.push(largo[i - 1] + Math.acos(clamp(dot(fino[i], fino[i - 1]), -1, 1)))
  const total = largo.at(-1) || 1e-6,
    xyz = new Float32Array((pasos + 1) * 3)
  for (let i = 0, j = 0; i <= pasos; i++) {
    const s = (total * i) / pasos
    while (j < largo.length - 2 && largo[j + 1] < s) j++
    const t = clamp((s - largo[j]) / (largo[j + 1] - largo[j] || 1), 0, 1)
    xyz.set(unidad(fino[j].map((v, q) => v + (fino[j + 1][q] - v) * t)), i * 3)
  }
  return { xyz, total, en: corte.map((c) => largo[c] / total) }
}
const unidad = (v) => {
  const l = Math.hypot(...v) || 1
  return v.map((c) => c / l)
}

// Una campaña conocida: lugares en orden, cada uno [nombre, lat, lon, año, 1 si el tramo que sale de ahí va en barco].
function conocida(c) {
  const { xyz, total, en } = curva(c.lugares.map((p) => [p[1], p[2]])),
    mar = new Float32Array(PASOS + 1)
  for (let i = 0; i <= PASOS; i++) {
    const k = clamp(en.findLastIndex((s) => s <= i / PASOS + 1e-6), 0, c.lugares.length - 2)
    mar[i] = c.lugares[k][4] ? 1 : 0
  }
  return {
    xyz,
    total,
    mar: suaviza(mar),
    tropa: c.tropa,
    nombres: c.lugares.map((p, i) => ({ nombre: p[0], lat: p[1], lon: p[2], año: p[3], en: en[i] })).filter((p) => p.nombre),
  }
}
const suaviza = (v) => v.map((x, i) => ((v[i - 1] ?? x) + x + (v[i + 1] ?? x)) / 3)

// Caminos calculados: del núcleo al centro de cada zona nueva.
function calculadas(g, nuevo, viejo, tierra, sede, mar) {
  const n = g.cols * g.rows,
    lejos = new Float32Array(n),
    hondo = new Float32Array(n)
  let hay = false
  for (let i = 0; i < n; i++) {
    lejos[i] = viejo[i] ? 0 : Infinity
    hondo[i] = nuevo[i] && !viejo[i] ? Infinity : 0
    hay ||= viejo[i] === 1
  }
  if (!hay) lejos[celda(g, ...sede)] = 0
  reparte(lejos, g, 1)
  reparte(hondo, g, 1)
  const metas = [],
    minimo = Math.max(g.cols, g.rows) * 0.17,
    libre = Float32Array.from(lejos)
  for (let vez = 0; vez < 5; vez++) {
    let mejor = -1,
      top = 0
    for (let i = 0; i < n; i++) {
      if (hondo[i] < 1) continue
      const v = Math.min(libre[i], 60) * Math.sqrt(Math.min(hondo[i], 9))
      if (v > top) {
        top = v
        mejor = i
      }
    }
    if (mejor < 0 || (metas.length && libre[mejor] < minimo)) break
    metas.push(mejor)
    const d = new Float32Array(n).fill(Infinity)
    d[mejor] = 0
    reparte(d, g, 1)
    for (let i = 0; i < n; i++) libre[i] = Math.min(libre[i], d[i])
  }
  const origen = celda(g, ...sede),
    { antes } = caminos(g, origen, tierra, mar)
  return metas.map((meta) => {
    let paso = []
    for (let i = meta; i >= 0; i = antes[i]) paso.push(lugar(g, i))
    paso.reverse()
    paso[0] = [sede[0], cerca(sede[1], g.medio)]
    if (paso.length < 3) paso = [paso[0], paso.at(-1)]
    // Se liman los dientes de la cuadrícula.
    for (let vez = 0; vez < 6; vez++) paso = paso.map((p, i) => (i && i < paso.length - 1 ? [0, 1].map((q) => (paso[i - 1][q] + 2 * p[q] + paso[i + 1][q]) / 4) : p))
    const salto = Math.max(1, Math.floor(paso.length / 14)),
      pocos = paso.filter((_, i) => i % salto === 0 || i === paso.length - 1)
    const { xyz, total } = curva(pocos),
      agua = new Float32Array(PASOS + 1)
    for (let i = 0; i <= PASOS; i++) {
      const [lat, lon] = place([xyz[i * 3], xyz[i * 3 + 1], xyz[i * 3 + 2]])
      agua[i] = tierra[celda(g, lat, lon)] ? 0 : 1
    }
    return { xyz, total, mar: suaviza(suaviza(agua)), nombres: [] }
  })
}

// Reúne todo. «antes» y «ahora» son listas de regiones; «campañas», las conocidas para ese cambio.
// Devuelve null si el territorio casi no crece y no hay viaje que contar.
export function trazo({ antes, ahora, campañas = [], sede, esTierra, mar = 1.5 }) {
  const lugares = campañas.flatMap((c) => c.lugares.map((p) => [p[1], p[2]]))
  if (!antes.length && !ahora.length && !lugares.length) return null
  const g = malla([...antes, ...ahora], [...lugares, sede].filter(Boolean)),
    n = g.cols * g.rows,
    nuevo = new Uint8Array(n),
    viejo = new Uint8Array(n)
  for (const [m, lista] of [
    [nuevo, ahora],
    [viejo, antes],
  ])
    for (const r of lista) rellena(m, g, r)
  let gana = 0,
    pierde = 0,
    area = 0
  for (let i = 0; i < n; i++) {
    const c = Math.cos(lugar(g, i)[0] * rad)
    if (nuevo[i]) area += c
    if (nuevo[i] && !viejo[i]) gana += c
    if (viejo[i] && !nuevo[i]) pierde += c
  }
  const crece = gana / (area || 1)
  let rutas = campañas.map(conocida)
  const ilustrativas = !rutas.length
  if (ilustrativas && crece > 0.045 && gana > pierde && sede) {
    const tierra = new Uint8Array(n)
    for (let i = 0; i < n; i++) tierra[i] = esTierra(...lugar(g, i)) ? 1 : 0
    rutas = calculadas(g, nuevo, viejo, tierra, sede, mar)
  }
  // Varias columnas salen una tras otra.
  const paso = rutas.length > 1 ? Math.min(0.2, 0.5 / (rutas.length - 1)) : 0
  rutas.forEach((r, i) => {
    r.sale = i * paso * (ilustrativas ? 0.45 : 1)
    r.llega = 1 - (rutas.length - 1 - i) * paso * (ilustrativas ? 0.2 : 0.55)
  })
  // Momento en que la tinta llega: detrás de cada columna y, más tarde, desde la frontera de antes.
  const largo = Math.max(g.cols, g.rows),
    llega = new Float32Array(n).fill(9),
    queda = new Float32Array(n)
  for (let i = 0; i < n; i++) if (viejo[i]) llega[i] = rutas.length ? 0.5 : 0
  reparte(llega, g, (rutas.length ? 1.8 : 1) / largo)
  for (const r of rutas)
    for (let k = 0; k <= PASOS; k++) {
      const i = celda(g, ...place([r.xyz[k * 3], r.xyz[k * 3 + 1], r.xyz[k * 3 + 2]])),
        t = r.sale + ((r.llega - r.sale) * k) / PASOS + 0.08
      if (t < llega[i]) llega[i] = t
    }
  reparte(llega, g, 1.25 / largo)
  // Retirada: lo más lejano al territorio que queda se apaga primero.
  let hondo = 0
  for (let i = 0; i < n; i++) queda[i] = nuevo[i] ? 0 : Infinity
  reparte(queda, g, 1)
  for (let i = 0; i < n; i++) if (viejo[i] && queda[i] < 1e6) hondo = Math.max(hondo, queda[i])
  let tarde = 1
  for (let i = 0; i < n; i++) if (nuevo[i] && !viejo[i]) tarde = Math.max(tarde, llega[i])
  const campo = new Uint8Array(n * 2)
  for (let i = 0; i < n; i++) {
    const fijo = nuevo[i] && viejo[i]
    campo[i * 2] = fijo ? 0 : Math.round(clamp(llega[i] / tarde, 0.01, 1) * 255)
    campo[i * 2 + 1] = fijo ? 0 : Math.round(clamp(hondo ? 1 - queda[i] / hondo : 0.5, 0.01, 1) * 255)
  }
  return {
    rutas,
    ilustrativas,
    crece,
    encoge: pierde / (area + pierde || 1),
    tarde,
    campo,
    cols: g.cols,
    rows: g.rows,
    caja: [g.medio * rad, g.n * rad, 1 / ((g.e - g.w) * rad), 1 / ((g.n - g.s) * rad)],
  }
}

// Punto de una ruta en s, de 0 a 1.
export function punto(r, s, out) {
  const x = clamp(s, 0, 1) * PASOS,
    i = Math.min(PASOS - 1, Math.floor(x)),
    t = x - i,
    a = r.xyz
  let l = 0
  for (let q = 0; q < 3; q++) l += (out[q] = a[i * 3 + q] + (a[i * 3 + 3 + q] - a[i * 3 + q]) * t) ** 2
  l = 1 / Math.sqrt(l)
  for (let q = 0; q < 3; q++) out[q] *= l
  return out
}
export const agua = (r, s) => {
  const x = clamp(s, 0, 1) * PASOS,
    i = Math.min(PASOS - 1, Math.floor(x))
  return r.mar[i] + (r.mar[i + 1] - r.mar[i]) * (x - i)
}

// La vista más cerrada donde cabe un grupo de puntos [x, y, z]: centro y radio en radianes.
export function encuadre(puntos) {
  let c = unidad(puntos.reduce((s, p) => s.map((v, q) => v + p[q]), [0, 0, 0]))
  let r = 0
  // Se acerca poco a poco al más lejano: converge al círculo que los rodea.
  for (let i = 0; i < 60; i++) {
    let lejos = puntos[0],
      d = 2
    for (const p of puntos) {
      const k = dot(c, p)
      if (k < d) {
        d = k
        lejos = p
      }
    }
    r = Math.acos(clamp(d, -1, 1))
    const f = 0.5 / (i + 2)
    c = unidad(c.map((v, q) => v + (lejos[q] - v) * f))
  }
  return { centro: place(c), radio: r }
}
