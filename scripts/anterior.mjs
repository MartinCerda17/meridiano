// Lee los bloques que escribe empacar.mjs: montos exactos, comprimidos con deflate. Son la fuente de aligerar.mjs.
//   uint32 tamaño · zlib { tipo, precisión, entradas, conteos, llaves, años, exponentes } · bits
// Un monto v se guarda como su exponente L = piso(log2 v) y los L bits restantes.
import fs from 'node:fs'
import { gunzipSync, inflateSync } from 'node:zlib'
import { SIZE, Y } from '../src/codec.js'
const POW = Array.from({ length: 54 }, (_, i) => 2 ** i)
export const leerIndice = (dir) => JSON.parse(gunzipSync(fs.readFileSync(dir + '/indice.bin')))
export function abrirAnterior(dir, key) {
  const b = fs.readFileSync(dir + '/' + key + '.bin'),
    n = b.readUInt32LE(0)
  return block(inflateSync(b.subarray(4, 4 + n)), b.subarray(4 + n))
}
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
