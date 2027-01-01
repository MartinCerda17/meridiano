// Códec de los bloques de comercio. Cada casilla (quién, a quién, qué) lleva hasta ocho años y se guarda con
// un codificador aritmético: un dato esperado cuesta casi nada y uno raro cuesta más. Lo esperado sale de
// una tabla que entrena scripts/aligerar.mjs y que viaja en indice.bin.
//
//   archivo: uint24 tamaño · parte aritmética · dígitos sueltos
//
// «io» lee (Lector, aquí) o escribe y entrena (Escritor y Contador, en scripts/escritor.js). Por eso la
// descripción del formato es una sola. «fuente» solo existe al escribir.
// Todo el cálculo usa enteros o sumas, productos y divisiones: da lo mismo en cualquier navegador.
export const SIZE = 226
export const Y = 8
// Potencias de una razón, multiplicando: así dan lo mismo en todos los motores.
const escala = (razon, n) => {
  const t = new Float64Array(n).fill(1)
  for (let i = 1; i < n; i++) t[i] = t[i - 1] * razon
  return t
}
const DIEZ = escala(10, 16),
  POW = escala(2, 54)
const tope = (x, a, b) => (x < a ? a : x > b ? b : x)
// Media octava en la que cae x
const media = (x) => {
  const n = x < 1e6 ? (x * 1024 + 1) | 0 : 1e9,
    e = 31 - Math.clz32(n)
  return e ? 2 * e + ((n >> (e - 1)) & 1) : 0
}

// ——— Montos ———
// Un monto es su cuarto de octava (nivel) y su lugar entre los montos posibles de ese tramo.
const piso = (l) => POW[l >> 2] * (1 + (l & 3) / 4)
function nivel(v) {
  const L = v < 2147483648 ? 31 - Math.clz32(v) : 51 - Math.clz32(v / 1048576)
  return 4 * L + Math.floor((v / POW[L]) * 4) - 4
}
const digitos = (v) => {
  let e = 1
  while (e < 15 && v >= DIEZ[e]) e++
  return e
}
// cifras[e]: cuántas cifras significativas conserva un monto de e dígitos. 15 es exacto.
// Con «bits» se corta en binario, como hacía el índice entre países de la edición anterior.
export function regla({ cifras, bits }) {
  const cuantos = new Float64Array(192),
    crudos = new Int8Array(192),
    ini = new Float64Array(192),
    dig = new Uint8Array(192),
    base = [0, 0],
    F = (e) => Math.min(e, cifras[e])
  let rango, monto, redondea, lugar, valor
  if (bits) {
    for (let l = 0; l < 180; l++) {
      crudos[l] = Math.max(0, Math.min(l >> 2, bits) - 2)
      cuantos[l] = POW[crudos[l]]
    }
    const ancho = (l) => POW[Math.max(0, (l >> 2) - Math.max(2, bits))]
    rango = (v, l) => (l < 8 ? 0 : Math.floor((v - piso(l)) / ancho(l)))
    monto = (l, r) => (l >> 2 <= bits ? Math.ceil(piso(l)) + r : piso(l) + (r + 0.5) * ancho(l))
    redondea = (v) => monto(nivel(v), rango(v, nivel(v)))
  } else {
    for (let e = 1; e < 15; e++) base[e + 1] = base[e] + 9 * DIEZ[F(e) - 1]
    // El número de orden de un monto entre todos los posibles, y de regreso
    lugar = (x) => {
      x = Math.ceil(x)
      const e = digitos(x)
      return base[e] + Math.ceil(x / DIEZ[e - F(e)]) - DIEZ[F(e) - 1]
    }
    for (let l = 0; l < 180; l++) {
      ini[l] = lugar(piso(l))
      cuantos[l] = lugar(piso(l + 1)) - ini[l]
      dig[l] = digitos(Math.ceil(piso(l)))
      let k = 0
      while (POW[k] < cuantos[l]) k++
      crudos[l] = POW[k] === cuantos[l] ? k : -1
    }
    valor = (i, e = 1) => {
      while (i >= base[e + 1]) e++
      return (i - base[e] + DIEZ[F(e) - 1]) * DIEZ[e - F(e)]
    }
    rango = (v, l) => lugar(v) - ini[l]
    monto = (l, r) => valor(r + ini[l], dig[l])
    redondea = (v) => {
      const e = digitos(v),
        u = DIEZ[e - F(e)]
      return u === 1 ? v : Math.round(v / u) * u
    }
  }
  return { cuantos, crudos, rango, monto, redondea, nivel, lugar, valor }
}

// ——— Lector ———
export const PASO = 7
export class Lector {
  constructor(b, tabla) {
    this.b = b
    this.p = tabla.slice()
    this.w = this.fin = 3 + (b[0] | (b[1] << 8) | (b[2] << 16))
    if (this.fin > b.length) throw Error('Bloque de comercio incompleto')
    this.i = 7
    this.r = 0xffffffff
    this.c = ((b[3] << 24) | (b[4] << 16) | (b[5] << 8) | b[6]) >>> 0
    this.cur = this.q = 0
  }
  sigue() {
    do {
      this.c = ((this.c << 8) | (this.i < this.fin ? this.b[this.i] : 0)) >>> 0
      this.i++
      this.r = (this.r << 8) >>> 0
    } while (this.r < 0x1000000)
  }
  bit(x) {
    const p = this.p[x],
      m = Math.imul(this.r >>> 12, p >>> 4) >>> 0
    let y
    if (this.c < m) {
      this.r = m
      this.p[x] = p + ((65535 - p) >> PASO)
      y = 1
    } else {
      this.c = (this.c - m) >>> 0
      this.r = (this.r - m) >>> 0
      this.p[x] = p - (p >> PASO)
      y = 0
    }
    if (this.r < 0x1000000) this.sigue()
    return y
  }
  // Un número de varios bits, del más alto al más bajo. Es el paso que más se repite: trabaja con
  // variables sueltas porque así tarda la mitad que llamando a «bit».
  arbol(x, bits) {
    const P = this.p,
      b = this.b,
      fin = this.fin
    let r = this.r,
      c = this.c,
      i = this.i,
      n = 1
    while (bits-- > 0) {
      const p = P[x + n],
        m = Math.imul(r >>> 12, p >>> 4) >>> 0
      if (c < m) {
        r = m
        P[x + n] = p + ((65535 - p) >> PASO)
        n = n * 2 + 1
      } else {
        c = (c - m) >>> 0
        r = (r - m) >>> 0
        P[x + n] = p - (p >> PASO)
        n *= 2
      }
      while (r < 0x1000000) {
        c = ((c << 8) | (i < fin ? b[i] : 0)) >>> 0
        i++
        r = (r << 8) >>> 0
      }
    }
    this.r = r
    this.c = c
    this.i = i
    return n
  }
  // Uno de n valores igual de probables (n ≤ 4096)
  igual(n) {
    // Un archivo dañado pide repartir entre cero; seguir dejaría la página dando vueltas sin fin.
    if (!(n > 0)) throw Error('Bloque de comercio dañado')
    const u = Math.floor(this.r / n),
      v = Math.min(n - 1, Math.floor(this.c / u))
    this.c = (this.c - v * u) >>> 0
    this.r = u
    if (this.r < 0x1000000) this.sigue()
    return v
  }
  crudo(n) {
    let v = 0
    while (n > 0) {
      if (!this.q) {
        if (this.w >= this.b.length) throw Error('Bloque de comercio incompleto')
        this.cur = this.b[this.w++]
        this.q = 8
      }
      const k = n < this.q ? n : this.q
      v = v * (1 << k) + ((this.cur >> (this.q - k)) & ((1 << k) - 1))
      this.q -= k
      n -= k
    }
    return v
  }
}

// ——— Modelo ———
// Contextos: casillas, filas, años, primer monto, montos siguientes, lo que queda fuera, y cuántos, cuánto y
// total de cada economía.
const Q = 26,
  R = 11,
  A = 12
export const CEL = 0,
  FIL = CEL + Q * R * R,
  MAS = FIL + 32,
  UNO = MAS + A * 256,
  SIG = UNO + 16 * 256,
  OTR = SIG + 36 * 256,
  CUA = OTR + 32 + 256,
  SUM = CUA + 100 * 16,
  TOT = SUM + 27 * 256,
  CONTEXTOS = TOT + 512 + 16
const CUENTA = [0, 0, 1, 1, 2, 2, 2, 3, 3],
  VOL = (v) => (v < 2 ? 1 : v < 4 ? 2 : v < 8 ? 3 : v < 14 ? 4 : 5),
  UNOS = Uint8Array.from({ length: 256 }, (_, m) => m.toString(2).replace(/0/g, '').length)

function numero(io, v) {
  const k = io.crudo(5, v ? 32 - Math.clz32(v) : 0)
  return k ? io.crudo(k, v) : 0
}
const arbol = (io, c, bits, v) => io.arbol(c, bits, v) - (1 << bits)
function digitosDe(io, g, l, v) {
  const k = g.crudos[l]
  if (k >= 0) return k ? io.crudo(k, v) : 0
  const n = g.cuantos[l]
  if (n <= 4096) return io.igual(n, v)
  let j = 1
  while (n > 4096 * POW[j]) j++
  return io.igual(Math.ceil(n / POW[j]), Math.floor(v / POW[j])) * POW[j] + io.crudo(j, v % POW[j])
}
function monto(io, g, c, p, v) {
  const lv = v ? nivel(v) : 0,
    l = p + arbol(io, c, 8, (lv - p + 128) & 255) - 128
  return [l, g.monto(l, digitosDe(io, g, l, v ? g.rango(v, l) : 0))]
}
// Registros menores que no se listan: cuántos y cuánto suman por año.
function otros(io, g, fuente) {
  const r = new Float64Array(2 * Y)
  if (!io.bit(OTR, fuente?.hayOtros)) return r
  for (let y = 0; y < Y; y++) {
    const n = fuente ? fuente.otros[y] : 0,
      k = arbol(io, OTR, 4, n ? 32 - Math.clz32(n) : 0)
    if (!k) continue
    r[y] = POW[k - 1] + (k > 1 ? io.crudo(k - 1, n % POW[k - 1]) : 0)
    r[Y + y] = monto(io, g, OTR + 32, 64, fuente ? fuente.otros[Y + y] : 0)[1]
  }
  return r
}
// Años y montos de una casilla. Devuelve el nivel medio.
function serie(io, g, anios, clase, previsto, valores, at, fuente) {
  const real = fuente ? fuente.mask : 0
  let mask = 0,
    n = 1
  for (let y = 0; y < Y; y++) {
    let b = 0
    if ((anios >> y) & 1) b = mask || anios >> (y + 1) ? io.bit(MAS + clase * 256 + n, (real >> y) & 1) : 1
    mask |= b << y
    n = n * 2 + b
  }
  const veces = CUENTA[UNOS[mask]] * 4 + (clase >> 2)
  let antes = 0,
    suma = 0,
    vol = 0,
    k = 0
  for (let y = 0; y < Y; y++) {
    if (!((mask >> y) & 1)) continue
    const v = fuente ? fuente.valores[fuente.at + y] : 0,
      p = k ? Math.floor((antes * 2 + suma / k) / 3 + 0.5) : previsto,
      c = k ? SIG + ((k === 1 ? 0 : VOL(vol / (k - 1))) * 6 + tope((p >> 4) - 2, 0, 5)) * 256 : UNO + veces * 256,
      lv = fuente ? nivel(v) : 0,
      l = p + arbol(io, c, 8, (lv - p + 128) & 255) - 128
    valores[at + y] = g.monto(l, digitosDe(io, g, l, fuente ? g.rango(v, l) : 0))
    if (k) vol += Math.abs(l - antes)
    antes = l
    suma += l
    k++
  }
  return suma / k
}
export class Columnas {
  constructor(n) {
    this.vistas = new Float64Array(n)
    this.esperadas = new Float64Array(n)
    this.suma = new Float64Array(n)
    this.cuantas = new Float64Array(n)
  }
}
// «frec» es la frecuencia de cada par de economías entre todos los productos. Se recorre de la economía
// que más comercia a la que menos, para que lo visto al principio sirva de pista.
export function forma(frec) {
  const ancho = new Float64Array(SIZE),
    alto = new Float64Array(SIZE),
    orden = (x) => Array.from(x.keys()).sort((a, b) => x[b] - x[a] || a - b)
  for (let a = 0; a < SIZE; a++)
    for (let b = 0; b < SIZE; b++) {
      ancho[a] += frec[a * SIZE + b]
      alto[b] += frec[a * SIZE + b]
    }
  return { frec, ancho, total: ancho.reduce((a, b) => a + b), filas: orden(ancho), columnas: orden(alto) }
}
// El total entre todos los pares va en trozos, por exportador, para no ocupar la pantalla de una sola vez.
export const TROZOS = 6
export const trozos = (frec) =>
  Array.from({ length: TROZOS }, (_, i) => forma(frec.map((q, k) => (Math.floor((Math.floor(k / SIZE) * TROZOS) / SIZE) === i ? q : 0))))
const casilla = (q, fila, col) =>
  CEL + (tope(media(q * 64) - 7, 0, Q - 1) * R + tope(media(fila) - 15, 0, R - 1)) * R + tope(media(col) - 15, 0, R - 1)
const claseDe = (q) => tope((media(q * 64) - 9) >> 1, 0, A - 1)

// Un producto: todos sus pares. Devuelve { keys, values, otros } con las llaves en orden.
// Un archivo dañado puede pedir memoria para millones de renglones.
function cabe(n, tope) {
  if (n > tope) throw Error('Bloque de comercio dañado')
  return n
}
export function producto(io, g, { frec, ancho, total, filas, columnas }, anios, fuente) {
  const fuera = otros(io, g, fuente),
    n = cabe(numero(io, fuente?.keys.length), SIZE * SIZE),
    keys = new Uint16Array(n),
    values = new Float64Array(n * Y)
  if (!n) return { keys, values, otros: fuera }
  const centro = io.crudo(8, fuente?.centro),
    rk = n / total,
    col = new Columnas(SIZE),
    hay = new Uint8Array(SIZE * SIZE)
  for (const a of filas) {
    if (!ancho[a]) continue
    if (!io.bit(FIL + tope(media(ancho[a] * rk * 0.25) - 8, 0, 31), fuente?.fila[a])) continue
    let vistas = 0,
      esperadas = 0
    for (const b of columnas) {
      const k = a * SIZE + b,
        q = frec[k]
      if (!q) continue
      const c = casilla(q, (vistas + rk) / (esperadas + 1), (col.vistas[b] + rk) / (col.esperadas[b] + 1)),
        x = io.bit(c, fuente ? fuente.hay[k] : 0)
      hay[k] = x
      vistas += x
      esperadas += q
      col.vistas[b] += x
      col.esperadas[b] += q
    }
  }
  let i = 0
  for (let a = 0; a < SIZE; a++) {
    let suma = 0,
      cuantas = 0
    for (let b = 0; b < SIZE; b++) {
      const k = a * SIZE + b
      if (!hay[k]) continue
      keys[i] = k
      if (fuente) fuente.ir(k)
      const previsto = Math.floor(centro + suma / (cuantas + 2) + col.suma[b] / (col.cuantas[b] + 2) + 0.5),
        d = serie(io, g, anios, claseDe(frec[k] * rk), previsto, values, i++ * Y, fuente) - centro
      suma += d
      cuantas++
      col.suma[b] += d
      col.cuantas[b]++
    }
  }
  if (i !== n) throw Error('Bloque de comercio incompleto')
  return { keys, values, otros: fuera }
}
// Una fila del catálogo: los productos de un par, los de una economía o los del mundo.
// «pop» es la frecuencia relativa de cada producto (media 1) y «col», lo visto en las filas previas del archivo.
export function fila(io, g, { pop, anios }, col, fuente) {
  const P = pop.length,
    fuera = otros(io, g, fuente),
    n = cabe(numero(io, fuente?.keys.length), P),
    keys = new Uint16Array(n),
    values = new Float64Array(n * Y)
  if (!n) return { keys, values, otros: fuera }
  const centro = io.crudo(8, fuente?.centro),
    rk = n / P
  let i = 0,
    vistas = 0,
    esperadas = 0
  for (let k = 0; i < n; k++) {
    if (k === P) throw Error('Bloque de comercio incompleto')
    const q = pop[k] * rk,
      c = casilla(q, (vistas + 2) / (esperadas + 2), (col.vistas[k] + 0.5) / (col.esperadas[k] + 0.5)),
      x = io.bit(c, fuente ? fuente.hay[k] : 0)
    // Los productos vecinos del catálogo suelen ir juntos.
    vistas = vistas * 0.8 + x
    esperadas = esperadas * 0.8 + q
    col.vistas[k] += x
    col.esperadas[k] += q
    if (x) keys[i++] = k
  }
  for (i = 0; i < n; i++) {
    const k = keys[i]
    if (fuente) fuente.ir(k)
    const d =
      serie(io, g, anios[k], claseDe(pop[k] * rk), Math.floor(centro + col.suma[k] / (col.cuantas[k] + 1) + 0.5), values, i * Y, fuente) -
      centro
    col.suma[k] += d
    col.cuantas[k]++
  }
  return { keys, values, otros: fuera }
}

// Lo que cada economía comercia de un producto, por sentido y año: cuántos socios no se enlistan, cuánto
// suman y el total. Sale de los datos completos: hacer cuentas con montos ya redondeados daría cifras falsas.
export function lados(io, g, { keys, values, otros }, fuente) {
  const cuantos = new Uint8Array(2 * SIZE * Y),
    montos = new Float64Array(2 * SIZE * Y),
    totales = new Float64Array(2 * SIZE * Y),
    socios = new Uint8Array(2 * SIZE * Y)
  for (let i = 0; i < keys.length; i++) {
    const a = Math.floor(keys[i] / SIZE) * Y,
      b = (SIZE + (keys[i] % SIZE)) * Y
    for (let y = 0; y < Y; y++) {
      const v = values[i * Y + y]
      if (!v) continue
      totales[a + y] += v
      totales[b + y] += v
      socios[a + y]++
      socios[b + y]++
    }
  }
  for (let c = 0; c < 2 * SIZE; c++) {
    let antes = 9,
      l = 0
    for (let y = 0; y < Y; y++) {
      const at = c * Y + y,
        enlistado = totales[at]
      if (!enlistado) continue
      if (otros[y]) {
        const n = fuente ? fuente.cuantos[at] : 0,
          k = arbol(io, CUA + (antes * 10 + tope((nivel(enlistado) - 24) >> 3, 0, 9)) * 16, 4, n ? 32 - Math.clz32(n) : 0)
        antes = k
        if (k) {
          cuantos[at] = POW[k - 1] + (k > 1 ? io.crudo(k - 1, n % POW[k - 1]) : 0)
          ;[l, montos[at]] = monto(io, g, SUM + (l ? 18 + k : k) * 256, l || 36 + 4 * k, fuente ? fuente.montos[at] : 0)
        }
      }
      // El total casi siempre es la suma; si el redondeo la movió, se anota cuántos lugares.
      if (socios[at] === 1 && !cuantos[at]) continue
      const p = g.lugar(g.redondea(enlistado + montos[at])),
        x = TOT + (tope(media(socios[at]) >> 1, 10, 13) - 10) * 128 + tope((nivel(enlistado) >> 2) - 8, 0, 31) * 4,
        d = desvio(io, x, TOT + 512, fuente ? g.lugar(fuente.totales[at]) - p : 0)
      totales[at] = g.valor(p + d)
    }
  }
  return { cuantos, montos, totales }
}
function desvio(io, x, largo, d) {
  if (!io.bit(x, d ? 1 : 0)) return 0
  const menos = io.bit(x + 1, d < 0 ? 1 : 0),
    a = Math.abs(d)
  let k = 1
  if (io.bit(x + 2, a > 1 ? 1 : 0)) k = arbol(io, largo, 4, a > 1 ? 32 - Math.clz32(a) : 0)
  const n = k > 1 ? POW[k - 1] + io.crudo(k - 1, a % POW[k - 1]) : 1
  return menos ? -n : n
}

// Las tablas viajan como un byte por dato: el exponente de una razón fija.
const OCTAVO = escala(1.0905077326652577, 256) // 2^(1/8)
export const frecuencias = (bytes, entre) => Float64Array.from(bytes, (l) => (l ? OCTAVO[l - 1] / entre : 0))
// Probabilidades: 128 es la mitad; cada paso multiplica la razón por 2^(1/10).
const DECIMO = escala(1.0717734625362931, 128),
  PROB = Uint16Array.from({ length: 256 }, (_, l) => {
    const r = l >= 128 ? DECIMO[l - 128] : 1 / DECIMO[128 - l > 127 ? 127 : 128 - l]
    return tope(Math.floor((4096 * r) / (1 + r) + 0.5), 1, 4088) * 16
  })
export const probabilidades = (bytes) => Uint16Array.from(bytes, (l) => PROB[l])
export const PROBABLE = PROB
