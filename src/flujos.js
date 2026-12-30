// Lectura de los intercambios. Un bloque reúne los ocho años de cada par, así que cambiar de año no
// vuelve a descargar nada. Cada bloque separa lo que se repite (comprimido) de lo que no (bits sueltos).
//
//   uint32 tamaño · zlib { tipo, precisión, entradas, conteos, llaves, años, exponentes } · bits
//
// Un monto v se guarda como su exponente L = piso(log2 v) y los L bits restantes. «precisión» limita esos
// bits en el índice inverso, que solo ordena productos; el detalle siempre sale del bloque exacto.
export const YEARS = [2017, 2018, 2019, 2020, 2021, 2022, 2023, 2024]
export const SIZE = 226
const Y = YEARS.length,
  POW = Array.from({ length: 54 }, (_, i) => 2 ** i)

export function block(meta, bits) {
  let at = 0
  const number = () => {
    let n = 0,
      s = 1,
      c
    do {
      if (at >= meta.length) throw Error('Bloque de comercio incompleto')
      c = meta[at++]
      n += (c & 127) * s
      s *= 128
    } while (c > 127)
    return n
  }
  const pairs = number() === 0,
    precision = number() || 99,
    count = number()
  const heads = []
  const sum = { g: 0, n: 0, v: 0, b: 0, k: 0 }
  for (let i = 0; i < count; i++) {
    const h = { ...sum, groups: number(), size: number(), values: number(), bits: number() }
    h.bytes = pairs ? 0 : number()
    heads.push(h)
    sum.g += h.groups
    sum.n += h.size
    sum.v += h.values
    sum.b += h.bits
    sum.k += h.bytes
  }
  // Inicio de cada columna: exportadores, cuántos socios, llaves, años y exponentes.
  const G = at,
    K = G + sum.g,
    P = K + sum.g,
    M = P + (pairs ? sum.n : sum.k),
    E = M + sum.n
  if (E + sum.v !== meta.length || Math.ceil(sum.b / 8) !== bits.length)
    throw Error('Bloque de comercio incompleto')

  function entry(i) {
    const h = heads[i],
      keys = new Uint16Array(h.size),
      values = new Float64Array(h.size * Y)
    if (pairs) {
      let a = -1,
        n = 0
      for (let g = 0; g < h.groups; g++) {
        a += meta[G + h.g + g] + 1
        let b = -1
        for (let left = meta[K + h.g + g]; left > 0; left--) {
          b += meta[P + h.n + n] + 1
          keys[n++] = a * SIZE + b
        }
      }
    } else {
      at = P + h.k
      let k = -1
      for (let n = 0; n < h.size; n++) keys[n] = k += number() + 1
    }
    let e = E + h.v,
      byte = h.b >> 3,
      left = 8 - (h.b & 7)
    const read = (n) => {
      let v = 0
      while (n > 0) {
        const k = n < left ? n : left
        v = v * POW[k] + ((bits[byte] >> (left - k)) & (POW[k] - 1))
        left -= k
        n -= k
        if (!left) {
          byte++
          left = 8
        }
      }
      return v
    }
    for (let n = 0; n < h.size; n++) {
      const mask = meta[M + h.n + n]
      let L = 0
      for (let y = 0; y < Y; y++) {
        if (!((mask >> y) & 1)) continue
        const x = meta[e++]
        if (x < 64) L = x
        else L += x & 1 ? -((x - 63) >> 1) : (x - 64) >> 1
        const kept = Math.min(L, precision)
        // En el índice recortado se usa el centro del intervalo.
        values[n * Y + y] =
          kept === L ? POW[L] + read(L) : (POW[kept] + read(kept) + 0.5) * POW[L - kept]
      }
    }
    return { keys, values }
  }
  return { count, entry, pairs }
}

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

const inflate = async (bytes, kind) =>
  new Response(new Blob([bytes]).stream().pipeThrough(new DecompressionStream(kind)))
async function get(key) {
  const resp = await fetch('flujos/' + key + '.bin')
  if (!resp.ok) throw Error('No se pudo descargar ' + key)
  return new Uint8Array(await resp.arrayBuffer())
}
const cache = new Map()
export function pack(key) {
  let hit = cache.get(key)
  if (hit) cache.delete(key)
  else
    hit = get(key)
      .then(async (bytes) => {
        const n = new DataView(bytes.buffer).getUint32(0, true)
        const meta = await (await inflate(bytes.subarray(4, 4 + n), 'deflate')).arrayBuffer()
        return block(new Uint8Array(meta), bytes.subarray(4 + n))
      })
      .catch((e) => {
        cache.delete(key)
        throw e
      })
  // El más reciente queda al final; se conservan 16 bloques.
  cache.set(key, hit)
  if (cache.size > 16) cache.delete(cache.keys().next().value)
  return hit
}
let index
export const catalog = () =>
  (index ??= get('indice')
    .then(async (bytes) => series(await (await inflate(bytes, 'gzip')).json()))
    .catch((e) => {
      index = null
      throw e
    }))

export function series(data) {
  const { ids, names, old, scope, world, breaks } = data,
    codes = data.codes.match(/.{6}/g),
    order = new Map(codes.map((c, i) => [c, i])),
    ranges = new Set(breaks),
    used = new Map()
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
  // Una entrada abierta sirve para todos sus años y direcciones.
  async function open(key, n) {
    const id = key + '/' + n
    if (!used.has(id)) {
      if (used.size > 5) used.delete(used.keys().next().value)
      used.set(
        id,
        pack(key)
          .then((b) => b.entry(n))
          .catch((e) => {
            used.delete(id)
            throw e
          }),
      )
    }
    return used.get(id)
  }
  async function read(y, code, country, imp) {
    let data
    if (code) {
      const [file, n] = place(data_p, order.get(code))
      data = await open('p' + file, n)
    } else data = await open('total', 0)
    const found = rows(data, y, country, imp).sort((x, z) => z.v - x.v)
    return { rows: found, total: found.reduce((n, r) => n + r.v, 0) }
  }
  const data_p = data.p
  const byPosition = (y, found) => {
    const { byCode } = table.get(y)
    return found.map(([i, v]) => [byCode.get(codes[i]), v])
  }
  return {
    ids,
    years: YEARS,
    available,
    catalog: table,
    item,
    read,
    // Productos de una economía: exactos. [posición en el catálogo del año, monto]
    products: async (y, country, imp) => byPosition(y, list(await open('c' + country, imp ? 1 : 0), y)),
    // Productos entre dos economías: índice con tres cifras significativas.
    async between(y, a, b) {
      const partners = data.b[a]
      if (!partners) return []
      const file = place(
        partners.map((f) => f[0]),
        b,
      )[0]
      const n = partners[file].indexOf(b)
      return n < 0 ? [] : byPosition(y, list(await open('b' + a + '-' + file, n), y))
    },
  }
}
