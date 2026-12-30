// Revisa todos los bloques de comercio que se publican: cada registro anual, cada total y que las tres
// formas de consultarlos (por producto, por país y entre dos países) cuenten lo mismo.
import assert from 'node:assert/strict'
import { readFileSync, readdirSync } from 'node:fs'
import { availableParallelism } from 'node:os'
import { gunzipSync, inflateSync } from 'node:zlib'
import { Worker, isMainThread, parentPort, workerData } from 'node:worker_threads'
import { YEARS, SIZE, block, catalog } from '../src/flujos.js'

const json = (k) => JSON.parse(readFileSync('datos/' + k + '.json')),
  Y = YEARS.length,
  index = JSON.parse(gunzipSync(readFileSync('docs/flujos/indice.bin'))),
  codes = index.codes.match(/.{6}/g)
function open(key) {
  const b = readFileSync('docs/flujos/' + key + '.bin'),
    n = b.readUInt32LE(0)
  return block(inflateSync(b.subarray(4, 4 + n)), b.subarray(4 + n))
}
// Huella de un registro con las tres cifras que conserva el índice entre países. Al sumar las huellas
// de los 88 millones de registros, una sola diferencia cambia el resultado.
function mark(a, b, product, y, v) {
  const L = Math.floor(Math.log2(v)),
    kept = Math.min(L, 10),
    top = Math.floor((v - 2 ** L) / 2 ** (L - kept))
  let h = Math.imul(a * SIZE + b + 1, 0x9e3779b1) ^ Math.imul(product + 1, 0x85ebca6b)
  h = Math.imul(h ^ (h >>> 15) ^ (y * 8192 + L), 0xc2b2ae35)
  h = Math.imul(h ^ (h >>> 13) ^ top, 0x27d4eb2f)
  return (h ^ (h >>> 16)) >>> 0
}

if (!isMainThread) {
  const { turn, crew } = workerData,
    result = { count: new Float64Array(Y), usd: new Float64Array(Y), prints: 0, inverse: 0, inverseCount: 0, sides: 0 },
    pairs = new Float64Array(SIZE * SIZE * Y),
    mirror = new Float64Array(SIZE * SIZE * Y)
  const own = Array.from({ length: SIZE }, (_, a) => {
    const b = open('c' + a)
    return [0, 1].map((side) => {
      const { keys, values } = b.entry(side)
      return { at: new Map([...keys].map((k, n) => [k, n * Y])), values }
    })
  })
  for (let f = turn; f < index.p.length; f += crew) {
    const b = open('p' + f),
      end = index.p[f + 1] ?? codes.length
    assert.equal(b.count, end - index.p[f])
    for (let c = index.p[f]; c < end; c++) {
      const { keys, values } = b.entry(c - index.p[f]),
        world = new Float64Array(Y),
        sums = new Map()
      let last = -1
      for (let n = 0; n < keys.length; n++) {
        const key = keys[n],
          from = Math.floor(key / SIZE),
          to = key % SIZE
        assert(key > last && from < SIZE && from !== to, codes[c])
        last = key
        for (let y = 0; y < Y; y++) {
          const v = values[n * Y + y]
          if (!v) continue
          assert(Number.isSafeInteger(v) && v > 0, codes[c])
          world[y] += v
          result.count[y]++
          pairs[key * Y + y] += v
          result.prints = (result.prints + mark(from, to, c, y, v)) >>> 0
          for (const id of [from, SIZE + to]) {
            let s = sums.get(id)
            if (!s) sums.set(id, (s = new Float64Array(Y)))
            s[y] += v
          }
        }
      }
      for (let y = 0; y < Y; y++) {
        assert.equal(world[y], index.world[c][y] || 0, codes[c] + ' ' + YEARS[y])
        result.usd[y] += world[y]
      }
      // La suma por economía es la misma que descarga su ficha.
      for (const [id, s] of sums) {
        const { at, values: v } = own[id % SIZE][id < SIZE ? 0 : 1],
          n = at.get(c)
        assert(n !== undefined && s.every((x, y) => x === v[n + y]), index.ids[id % SIZE] + ' ' + codes[c])
        result.sides++
      }
    }
  }
  for (let a = turn; a < SIZE; a += crew)
    index.b[a].forEach((partners, file) => {
      const b = open('b' + a + '-' + file)
      assert.equal(b.count, partners.length)
      partners.forEach((to, i) => {
        const { keys, values } = b.entry(i)
        for (let n = 0; n < keys.length; n++)
          for (let y = 0; y < Y; y++) {
            const v = values[n * Y + y]
            if (!v) continue
            mirror[(a * SIZE + to) * Y + y] += v
            result.inverse = (result.inverse + mark(a, to, keys[n], y, v)) >>> 0
            result.inverseCount++
          }
      })
    })
  const entries = own.reduce((n, sides) => n + sides[0].at.size + sides[1].at.size, 0)
  parentPort.postMessage({ ...result, entries, pairs, mirror })
} else {
  const start = Date.now(),
    crew = Math.max(2, Math.min(8, availableParallelism() - 2))
  assert.equal(new Set(index.ids).size, SIZE)
  const parts = await Promise.all(
    Array.from(
      { length: crew },
      (_, turn) =>
        new Promise((ok, fail) => {
          const w = new Worker(new URL(import.meta.url), { workerData: { turn, crew } })
          w.on('message', ok)
          w.on('error', fail)
        }),
    ),
  )
  const sum = (k) => parts.reduce((n, p) => n + p[k], 0),
    add = (k) => parts.slice(1).reduce((all, p) => all.map((v, i) => v + p[k][i]), parts[0][k])
  assert.equal(sum('prints') % 2 ** 32, sum('inverse') % 2 ** 32, 'El índice entre países no coincide con los productos')
  assert.equal(sum('sides'), parts[0].entries, 'Sobran productos en la ficha de una economía')
  const count = add('count'),
    usd = add('usd')
  YEARS.forEach((year, y) => {
    const meta = year === 2024 ? { usd: 22944492970774, records: 11250411 } : json('serie' + year)
    assert.equal(count[y], meta.records, 'Registros de ' + year)
    assert.equal(usd[y], meta.usd, 'Monto de ' + year)
  })
  assert.equal(sum('inverseCount'), count.reduce((a, b) => a + b))
  // Totales entre pares: exactos en el mapa general y a menos de 0.05 % en el índice.
  const pairs = add('pairs'),
    mirror = add('mirror'),
    { keys, values } = open('total').entry(0)
  let worst = 0
  keys.forEach((key, n) => {
    for (let y = 0; y < Y; y++) {
      const v = pairs[key * Y + y]
      assert.equal(values[n * Y + y], v)
      if (v) worst = Math.max(worst, Math.abs(mirror[key * Y + y] / v - 1))
      pairs[key * Y + y] = 0
    }
  })
  assert(!pairs.some(Boolean))
  assert(worst < 0.0005, 'Diferencia de ' + worst)
  // Los archivos publicados son exactamente los que pide la página.
  const names = [
    'indice', 'total',
    ...index.p.map((_, i) => 'p' + i),
    ...index.ids.map((_, a) => 'c' + a),
    ...index.b.flatMap((files, a) => files.map((_, i) => 'b' + a + '-' + i)),
  ]
  assert.deepEqual(readdirSync('docs/flujos').sort(), names.map((n) => n + '.bin').sort())

  // El mismo recorrido que hace el navegador, con intercambios conocidos.
  globalThis.fetch = async (path) => new Response(readFileSync('docs/' + path))
  const archive = await catalog(),
    { ids } = archive
  assert.equal(archive.catalog.get(2024).products.filter((p) => archive.available(p[0], 2024).length === 8).length, 5069)
  assert.deepEqual(archive.available('854143', 2024), [2022, 2023, 2024])
  assert.deepEqual(archive.available('020890', 2019), [2017, 2018, 2019, 2020, 2021])
  for (const [code, from, to, amounts] of [
    ['080440', 'MEX', 'USA', [2390597780, 2138154635, 2526576647, 2291700289, 2822067305, 2919272843, 2781017997, 3473359932]],
    ['283691', 'CHL', 'CHN', [200981565, 137408835, 95168393, 160481259, 389742639, 5990750125, 3725883444, 2026662114]],
    ['854231', 'TWN', 'HKG', [5471770341, 7554296974, 9286683143, 12770371344, 20846841284, 33737543519, 8976856780, 21094951508]],
  ]) {
    const a = ids.indexOf(from),
      b = ids.indexOf(to)
    for (const [n, year] of YEARS.entries()) {
      const { products, byCode } = archive.catalog.get(year),
        i = byCode.get(code)
      assert.equal(products.length, year < 2022 ? 5381 : 5606)
      assert.equal((await archive.read(year, code, a, false)).rows.find((r) => r.b === b).v, amounts[n])
      assert.equal((await archive.read(year, code, b, true)).rows.find((r) => r.a === a).v, amounts[n])
      const near = (await archive.between(year, a, b)).find(([k]) => k === i)[1]
      assert(Math.abs(near / amounts[n] - 1) < 0.0005)
      const exports = (await archive.products(year, a, false)).find(([k]) => k === i)[1]
      assert.equal(exports, (await archive.read(year, code, a, false)).total)
    }
  }
  console.log(count.reduce((a, b) => a + b).toLocaleString('es-MX'), 'registros en', names.length, 'archivos ·', ((Date.now() - start) / 1000).toFixed(1) + ' s')
}
