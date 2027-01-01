// Lectura de los intercambios. Un bloque reúne los ocho años de cada par, así que cambiar de año no
// vuelve a descargar nada. El formato de los bloques está en codec.js.
//
//   indice.bin   uint32 tamaño · gzip { uint32 tamaño · JSON · tablas } · totales mundiales por producto
//   pN.bin       quién le vende a quién, para un grupo de productos; y de cada economía, su total y lo que no se enlista
//   cN.bin       lo que exporta e importa la economía N por producto
//   bN-M.bin     los productos principales que N le vende a cada socio, y cuántos y cuánto suman los demás
//   total.bin    todas las mercancías juntas, entre cada par
import { Lector, Columnas, regla, forma, trozos, producto, fila, lados, frecuencias, probabilidades, CONTEXTOS, SIZE, TROZOS } from './codec.js'
export const YEARS = [2017, 2018, 2019, 2020, 2021, 2022, 2023, 2024]
export { SIZE }
const Y = YEARS.length

export function rows({ keys, values }, year, country = -1, imp = false) {
  const y = YEARS.indexOf(year),
    result = []
  for (let n = 0; n < keys.length; n++) {
    const v = values[n * Y + y]
    if (!v) continue
    const a = Math.floor(keys[n] / SIZE),
      b = keys[n] % SIZE
    if (country < 0 || (imp ? b : a) === country) result.push({ a, b, v })
  }
  return result
}
export function list({ keys, values }, year) {
  const y = YEARS.indexOf(year),
    result = []
  for (let n = 0; n < keys.length; n++) if (values[n * Y + y]) result.push([keys[n], values[n * Y + y]])
  return result
}
// Bloque que contiene la posición n, según las posiciones donde empieza cada archivo.
export const place = (starts, n) => {
  let i = starts.length - 1
  while (i > 0 && starts[i] > n) i--
  return [i, n - starts[i]]
}

// Separa indice.bin, ya sin gzip, en sus datos y tablas.
export function indice(bytes) {
  const n = new DataView(bytes.buffer, bytes.byteOffset).getUint32(0, true),
    data = JSON.parse(new TextDecoder().decode(bytes.subarray(4, 4 + n)))
  let at = 4 + n
  const toma = (k) => bytes.subarray(at, (at += k)),
    P = data.names.length,
    relativa = (octetos) => {
      const f = frecuencias(octetos, 1),
        media = f.reduce((a, b) => a + b, 0) / P
      return f.map((x) => x / media)
    },
    anios = Uint8Array.from(data.scope, (s) => [255, 31, 224][s]),
    octetos = toma(SIZE * SIZE),
    pares = forma(frecuencias(octetos, P)),
    // En el total hay pares que solo intercambian montos pequeños.
    todos = trozos(frecuencias(octetos.map((l) => l || 1), P)),
    [b, exp, imp] = [0, 0, 0].map(() => ({ pop: relativa(toma(P)), anios })),
    [tp, tb, tc] = [0, 0, 0].map(() => probabilidades(toma(CONTEXTOS))),
    g = Object.fromEntries(Object.entries(data.reglas).map(([k, r]) => [k, regla(r)]))
  // Lee las entradas de un archivo en orden y conserva las que ya pasaron.
  const abre = (bytes, tabla, siguiente) => {
    const io = new Lector(bytes, tabla),
      hechas = []
    let roto
    return {
      entry(i) {
        if (i < hechas.length) return hechas[i]
        // Después de un error, lo que sigue del archivo ya no significa nada.
        if (roto) throw roto
        try {
          while (hechas.length <= i) hechas.push(siguiente(io, hechas.length))
        } catch (e) {
          throw (roto = e)
        }
        return hechas[i]
      },
    }
  }
  data.open = (key, bytes) => {
    if (key === 'total') return abre(bytes, tp, (io, i) => producto(io, g.total, todos[i], 255))
    const n = +key.slice(1).split('-')[0]
    if (key[0] === 'p')
      return abre(bytes, tp, (io, i) => {
        const e = producto(io, g.p, pares, anios[data.p[n] + i])
        if (data.corte) e.lados = lados(io, g.p, e)
        return e
      })
    if (key[0] === 'c') return abre(bytes, tc, (io, i) => fila(io, g.c, i ? imp : exp, new Columnas(P)))
    const col = new Columnas(P)
    return abre(bytes, tb, (io) => fila(io, g.b, b, col))
  }
  data.mundo = (bytes) => {
    const pop = new Float64Array(P).fill(1),
      { keys, values } = abre(bytes, tc, (io) => fila(io, g.mundo, { pop, anios }, new Columnas(P))).entry(0)
    data.world = data.names.map(() => new Array(Y).fill(0))
    keys.forEach((k, i) => (data.world[k] = Array.from(values.subarray(i * Y, i * Y + Y))))
    return data
  }
  return data
}

// Cada edición de los datos va en su propia carpeta: así ni el navegador ni GitHub pueden mezclar bloques de dos.
export const EDICION = '2'
async function get(key) {
  const resp = await fetch('flujos/' + EDICION + '/' + key + '.bin')
  if (!resp.ok) throw Error('No se pudo descargar ' + key)
  return new Uint8Array(await resp.arrayBuffer())
}
// Deja que la pantalla se dibuje entre dos cálculos.
const respiro = () => new Promise((ok) => setTimeout(ok))
let index
export const catalog = () =>
  (index ??= get('indice')
    .then(async (bytes) => {
      const n = new DataView(bytes.buffer).getUint32(0, true),
        flat = new Response(new Blob([bytes.subarray(4, 4 + n)]).stream().pipeThrough(new DecompressionStream('gzip')))
      const data = indice(new Uint8Array(await flat.arrayBuffer()))
      await respiro()
      data.mundo(bytes.subarray(4 + n))
      await respiro()
      return series(data)
    })
    .catch((e) => {
      index = null
      throw e
    }))

export function series(data) {
  const { ids, names, old, scope, world, breaks } = data,
    codes = data.codes.match(/.{6}/g),
    order = new Map(codes.map((c, i) => [c, i])),
    ranges = new Set(breaks),
    cache = new Map()
  function pack(key) {
    let hit = cache.get(key)
    if (hit) cache.delete(key)
    else
      hit = get(key)
        .then((bytes) => data.open(key, bytes))
        .catch((e) => {
          cache.delete(key)
          throw e
        })
    // El más reciente queda al final; se conservan 16 bloques.
    cache.set(key, hit)
    if (cache.size > 16) cache.delete(cache.keys().next().value)
    return hit
  }
  const open = async (key, n) => {
    const b = await pack(key)
    try {
      return b.entry(n)
    } catch (e) {
      cache.delete(key)
      throw e
    }
  }
  // Todas las mercancías juntas: se arma una vez, por trozos.
  let general
  const todas = () =>
    (general ??= (async () => {
      const partes = []
      for (let i = 0; i < TROZOS; i++) {
        partes.push(await open('total', i))
        await respiro()
      }
      const keys = new Uint16Array(partes.reduce((n, p) => n + p.keys.length, 0)),
        values = new Float64Array(keys.length * Y)
      let at = 0
      for (const p of partes) {
        keys.set(p.keys, at)
        values.set(p.values, at * Y)
        at += p.keys.length
      }
      return { keys, values }
    })().catch((e) => {
      general = null
      throw e
    }))
  // Cada producto es [código, nombre, posición, total mundial del año].
  const table = new Map(
    YEARS.map((year, y) => {
      const products = []
      codes.forEach((code, i) => {
        if (scope[i] === (year < 2022 ? 2 : 1)) return
        products.push([code, (year < 2022 && old[i]) || names[i], i, world[i][y] || 0])
      })
      return [year, { products, byCode: new Map(products.map((p, n) => [p[0], n])) }]
    }),
  )
  const item = (y, k) => {
    const { products, byCode } = table.get(y)
    return products[byCode.get(k)]
  }
  function available(code, year) {
    if (!code) return YEARS
    return YEARS.filter((y) => item(y, code) && (!ranges.has(code) || year < 2022 === y < 2022))
  }
  // Lo que vende o compra una economía de todo, sumado antes de redondear. Con -1, el mundo.
  const { economia } = data
  const entero = (y, country, imp) => {
    const t = YEARS.indexOf(y)
    return country < 0 ? +economia[0].reduce((n, r) => n + r[t], 0).toPrecision(6) : economia[imp ? 1 : 0][country][t]
  }
  // Cuánto puede moverse un monto por su redondeo, como parte de sí mismo.
  const { cifras } = data.reglas.p
  const holgura = (v) => {
    if (!data.corte || !v) return 0
    const e = String(Math.round(v)).length,
      f = cifras[Math.min(e, 14)]
    return f < e ? (0.5 * 10 ** (e - f)) / v : 0
  }
  // Los intercambios de un producto. «total» es el de la fuente, con lo que no se enlista; «otros» dice cuántos
  // no se enlistan ese año y cuánto suman, y «oculta», si una pareja pudo quedar entre ellos: no está en la lista
  // de ningún año, y a los dos países les falta alguien en este.
  const ninguno = { n: 0, v: 0 }
  async function read(y, code, country, imp) {
    const t = YEARS.indexOf(y),
      suma = (l) => l.reduce((n, r) => n + r.v, 0)
    if (!code) {
      const found = rows(await todas(), y, country, imp).sort((x, z) => z.v - x.v)
      return { rows: found, total: economia ? entero(y, country, imp) : suma(found), otros: ninguno, oculta: () => false }
    }
    const k = order.get(code),
      e = await open('p' + place(data.p, k)[0], place(data.p, k)[1]),
      found = rows(e, y, country, imp).sort((x, z) => z.v - x.v),
      oculta = (a, b) => !!e.lados && e.lados.cuantos[a * Y + t] > 0 && e.lados.cuantos[(SIZE + b) * Y + t] > 0 && !e.keys.includes(a * SIZE + b)
    if (!e.lados) return { rows: found, total: suma(found), otros: ninguno, oculta }
    if (country < 0) return { rows: found, total: world[k][t], otros: { n: e.otros[t], v: e.otros[Y + t] }, oculta }
    const { cuantos, montos, totales } = e.lados,
      at = ((imp ? SIZE : 0) + country) * Y + t
    return { rows: found, total: totales[at], otros: { n: cuantos[at], v: montos[at] }, oculta }
  }
  const byPosition = (y, found) => {
    const { byCode } = table.get(y)
    return found.map(([i, v]) => [byCode.get(codes[i]), v])
  }
  return {
    ids,
    years: YEARS,
    corte: data.corte,
    holgura,
    entero,
    available,
    catalog: table,
    item,
    read,
    // Productos de una economía. [posición en el catálogo del año, monto]
    products: async (y, country, imp) => byPosition(y, list(await open('c' + country, imp ? 1 : 0), y)),
    // Lo que «a» le vende a «b» de todo
    async pareja(y, a, b) {
      const { keys, values } = await todas(),
        n = keys.indexOf(a * SIZE + b)
      return n < 0 ? 0 : values[n * Y + YEARS.indexOf(y)]
    },
    // Principales productos entre dos economías. «otros» cuenta y suma los que no se listan ese año.
    async between(y, a, b) {
      const partners = data.b[a],
        file = partners?.length ? place(partners.map((f) => f[0]), b)[0] : 0,
        n = partners?.[file]?.indexOf(b) ?? -1
      if (n < 0) return Object.assign([], { otros: { n: 0, v: 0 } })
      const e = await open('b' + a + '-' + file, n),
        t = YEARS.indexOf(y)
      return Object.assign(byPosition(y, list(e, y)), { otros: { n: e.otros[t], v: e.otros[Y + t] } })
    },
  }
}
