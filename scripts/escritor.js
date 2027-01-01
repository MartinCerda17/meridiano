// Las otras dos caras de src/codec.js: escribir un bloque y contar para entrenar la tabla.
import { PASO, PROBABLE, SIZE, Y } from '../src/codec.js'
function arbol(c, bits, v) {
  let n = 1
  for (let i = bits - 1; i >= 0; i--) n = n * 2 + this.bit(c + n, (v >> i) & 1)
  return n
}
export class Escritor {
  arbol = arbol
  sale = []
  crudos = []
  low = 0
  r = 0xffffffff
  cache = 0
  pend = 1
  cur = 0
  libre = 8
  constructor(tabla) {
    this.p = tabla.slice()
  }
  get largo() {
    return this.sale.length + this.crudos.length
  }
  corre() {
    if (this.low < 0xff000000 || this.low >= 0x100000000) {
      const lleva = this.low >= 0x100000000 ? 1 : 0
      let t = this.cache
      do {
        this.sale.push((t + lleva) & 255)
        t = 255
      } while (--this.pend)
      this.cache = Math.floor(this.low / 0x1000000) & 255
    }
    this.pend++
    this.low = (this.low % 0x1000000) * 256
  }
  normal() {
    while (this.r < 0x1000000) {
      this.r = (this.r << 8) >>> 0
      this.corre()
    }
  }
  bit(x, y) {
    const p = this.p[x],
      m = Math.imul(this.r >>> 12, p >>> 4) >>> 0
    y = y ? 1 : 0
    if (y) {
      this.r = m
      this.p[x] = p + ((65535 - p) >> PASO)
    } else {
      this.low += m
      this.r = (this.r - m) >>> 0
      this.p[x] = p - (p >> PASO)
    }
    this.normal()
    return y
  }
  igual(n, v) {
    if (!(v >= 0 && v < n)) throw Error('Valor fuera de rango: ' + v + ' de ' + n)
    const u = Math.floor(this.r / n)
    this.low += v * u
    this.r = u
    this.normal()
    return v
  }
  crudo(n, v) {
    if (!(v >= 0 && v < 2 ** n)) throw Error('No cabe: ' + v + ' en ' + n + ' bits')
    for (let i = n - 1; i >= 0; i--) {
      this.cur |= (Math.floor(v / 2 ** i) % 2) << --this.libre
      if (!this.libre) {
        this.crudos.push(this.cur)
        this.cur = 0
        this.libre = 8
      }
    }
    return v
  }
  fin() {
    for (let i = 0; i < 5; i++) this.corre()
    if (this.libre < 8) this.crudos.push(this.cur)
    const a = this.sale.slice(1) // el primer byte siempre es cero
    while (a.length > 4 && !a.at(-1)) a.pop()
    return Uint8Array.from([a.length & 255, (a.length >> 8) & 255, a.length >> 16, ...a, ...this.crudos])
  }
}
export class Contador {
  constructor(n) {
    this.n = new Float64Array(2 * n)
  }
  bit(x, y) {
    y = y ? 1 : 0
    this.n[2 * x + y]++
    return y
  }
  arbol = arbol
  igual = (n, v) => v
  crudo = (n, v) => v
}
// De conteos a un byte por contexto, el nivel más cercano de la escala de probabilidades.
export const niveles = (n) =>
  Uint8Array.from({ length: n.length / 2 }, (_, i) => {
    const p = (65536 * (n[2 * i + 1] + 0.4)) / (n[2 * i] + n[2 * i + 1] + 0.8)
    let l = 128
    if (n[2 * i] + n[2 * i + 1] === 0) return l
    const mejor = (m) => m >= 1 && m < 256 && Math.abs(PROBABLE[m] - p) < Math.abs(PROBABLE[l] - p)
    while (mejor(l + 1)) l++
    while (mejor(l - 1)) l--
    return l
  })
// Frecuencias en octavos de octava; 0 es «nunca».
export const enOctavos = (x, minimo) => Uint8Array.from(x, (v) => (v ? Math.min(255, 1 + Math.max(0, Math.round(8 * Math.log2(v / minimo)))) : 0))

// Lo que pide el escritor de una entrada { keys, values, otros }.
export function fuente(g, { keys, values, otros }, ancho) {
  const at = new Int32Array(ancho),
    hay = new Uint8Array(ancho),
    filas = new Uint8Array(SIZE)
  let suma = 0
  keys.forEach((k, i) => {
    at[k] = i * Y
    hay[k] = 1
    if (ancho === SIZE * SIZE) filas[Math.floor(k / SIZE)] = 1
    for (let y = 0; y < Y; y++)
      if (values[i * Y + y]) {
        suma += g.nivel(values[i * Y + y])
        break
      }
  })
  return {
    keys, hay, otros,
    fila: filas,
    valores: values,
    hayOtros: otros?.some(Boolean) ? 1 : 0,
    centro: keys.length ? Math.round(suma / keys.length) : 0,
    mask: 0,
    at: 0,
    ir(k) {
      this.at = at[k]
      this.mask = 0
      for (let y = 0; y < Y; y++) if (values[this.at + y]) this.mask |= 1 << y
    },
  }
}
// Redondea, quita lo menor a «minimo» y lo que «conserva» descarta. Lo que sale se cuenta y se suma por año.
export function recorta(g, { keys, values }, minimo = 0, conserva) {
  const K = [],
    V = [],
    otros = new Float64Array(2 * Y)
  for (let i = 0; i < keys.length; i++) {
    const r = new Array(Y).fill(0),
      si = !conserva || conserva[i]
    for (let y = 0; y < Y; y++) {
      const v = values[i * Y + y]
      if (!v) continue
      if (si && v >= minimo) r[y] = g.redondea(v)
      else {
        otros[y]++
        otros[Y + y] += v
      }
    }
    if (r.some(Boolean)) {
      K.push(keys[i])
      V.push(...r)
    }
  }
  for (let y = 0; y < Y; y++) if (otros[y]) otros[Y + y] = g.redondea(otros[Y + y])
  return { keys: Uint16Array.from(K), values: Float64Array.from(V), otros }
}
// Lo que lleva «lados»: lo que no está en «si» se cuenta y se suma por economía, sentido y año.
export function apartados(g, { keys, values }, si) {
  const cuantos = new Uint8Array(2 * SIZE * Y),
    montos = new Float64Array(2 * SIZE * Y),
    totales = new Float64Array(2 * SIZE * Y)
  keys.forEach((k, i) => {
    for (const c of [Math.floor(k / SIZE), SIZE + (k % SIZE)])
      for (let y = 0; y < Y; y++) {
        const v = values[i * Y + y],
          at = c * Y + y
        totales[at] += v
        if (!v || si[i]) continue
        cuantos[at]++
        montos[at] += v
      }
  })
  const redondea = (x) => x.map((v) => v && g.redondea(v))
  return { cuantos, montos: redondea(montos), totales: redondea(totales) }
}
// Los productos mayores de cada año hasta juntar «parte» de su valor, y cuando menos «n».
export function mayores({ keys, values }, parte, n) {
  const si = new Uint8Array(keys.length)
  for (let y = 0; y < Y; y++) {
    const o = []
    let total = 0,
      junto = 0
    for (let i = 0; i < keys.length; i++)
      if (values[i * Y + y]) {
        o.push(i)
        total += values[i * Y + y]
      }
    o.sort((p, q) => values[q * Y + y] - values[p * Y + y] || p - q)
    for (let j = 0; j < o.length && (j < n || junto < parte * total); j++) {
      si[o[j]] = 1
      junto += values[o[j] * Y + y]
    }
  }
  return si
}
// Las parejas que algún año llegaron a «monto» o a esa «parte» de lo que una de las dos comercia del producto.
export function relevantes({ keys, values }, { monto, parte }) {
  const exp = new Float64Array(SIZE * Y),
    imp = new Float64Array(SIZE * Y),
    si = new Uint8Array(keys.length)
  keys.forEach((k, i) => {
    for (let y = 0; y < Y; y++) {
      exp[Math.floor(k / SIZE) * Y + y] += values[i * Y + y]
      imp[(k % SIZE) * Y + y] += values[i * Y + y]
    }
  })
  keys.forEach((k, i) => {
    for (let y = 0; y < Y; y++) {
      const v = values[i * Y + y]
      if (v && (v >= monto || v >= parte * Math.min(exp[Math.floor(k / SIZE) * Y + y], imp[(k % SIZE) * Y + y]))) si[i] = 1
    }
  })
  return si
}
