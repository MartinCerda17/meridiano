// Revisa todos los bloques de comercio que se publican: cuántos registros hay cada año, cuánto suman y que
// las formas de consultarlos (por producto, por país, entre dos países y todo junto) cuenten lo mismo.
import assert from 'node:assert/strict'
import { readFileSync, readdirSync } from 'node:fs'
import { availableParallelism } from 'node:os'
import { gunzipSync } from 'node:zlib'
import { Worker, isMainThread, parentPort, workerData } from 'node:worker_threads'
import { EDICION, YEARS, SIZE, indice, catalog } from '../src/flujos.js'
import { TROZOS } from '../src/codec.js'

const json = (k) => JSON.parse(readFileSync('datos/' + k + '.json')),
  file = (k) => new Uint8Array(readFileSync('docs/flujos/' + EDICION + '/' + k + '.bin')),
  Y = YEARS.length
const raw = file('indice'),
  size = new DataView(raw.buffer, raw.byteOffset).getUint32(0, true),
  index = indice(new Uint8Array(gunzipSync(raw.subarray(4, 4 + size)))).mundo(raw.subarray(4 + size)),
  open = (key) => index.open(key, file(key)),
  P = index.names.length
// Cerca: la diferencia que puede dejar el redondeo cuando el monto es grande.
const near = (a, b, error, what) => assert(Math.abs(a / b - 1) <= error, what + ': ' + a + ' contra ' + b)

if (!isMainThread) {
  const { turn, crew } = workerData,
    count = new Float64Array(Y), usd = new Float64Array(Y),
    totales = new Float64Array(2 * SIZE * P * Y), // por economía, sentido y producto, según el archivo del producto
    rows = new Map()
  let inverse = 0
  for (let a = turn; a < SIZE; a += crew)
    index.b[a].forEach((partners, f) => {
      const b = open('b' + a + '-' + f)
      partners.forEach((to, i) => rows.set(a * SIZE + to, { ...b.entry(i), at: 0 }))
    })
  for (let f = 0; f < index.p.length; f++) {
    const b = open('p' + f), end = index.p[f + 1] ?? P
    for (let k = index.p[f]; k < end; k++) {
      const { keys, values, otros, lados } = b.entry(k - index.p[f])
      if (f % crew === turn) {
        const world = new Float64Array(Y)
        for (let n = 0; n < values.length; n++) if (values[n]) { world[n % Y] += values[n]; count[n % Y]++ }
        for (let y = 0; y < Y; y++) {
          count[y] += otros[y]
          world[y] += otros[Y + y]
          usd[y] += world[y]
          // Lo que no se enlista se cuenta igual desde quien vende, desde quien compra y en todo el producto.
          for (const side of [0, 1]) {
            let n = 0, usd = 0
            for (let c = 0; c < SIZE; c++) { n += lados.cuantos[(side * SIZE + c) * Y + y]; usd += lados.montos[(side * SIZE + c) * Y + y] }
            assert.equal(n, otros[y])
            if (otros[Y + y] > 1e5) near(usd, otros[Y + y], 0.06, 'Sin enlistar ' + k)
          }
          if (index.world[k][y] > 1e6) near(world[y], index.world[k][y], 0.03, index.codes.slice(k * 6, k * 6 + 6) + ' ' + YEARS[y])
        }
      }
      const listed = new Float64Array(2 * SIZE * Y)
      for (let n = 0; n < keys.length; n++) {
        const a = Math.floor(keys[n] / SIZE), to = keys[n] % SIZE
        assert(a !== to && (!n || keys[n] > keys[n - 1]))
        for (const c of [a, SIZE + to]) if (c % SIZE % crew === turn) for (let y = 0; y < Y; y++) listed[c * Y + y] += values[n * Y + y]
        // Cada producto del índice entre dos países tiene el mismo monto en su bloque.
        const r = a % crew === turn && rows.get(keys[n])
        if (r && r.keys[r.at] === k) {
          for (let y = 0; y < Y; y++) assert.equal(r.values[r.at * Y + y], values[n * Y + y])
          r.at++
        }
      }
      // Lo enlistado más lo que no da el total de cada economía, y ningún socio lo rebasa.
      for (let c = 0; c < 2 * SIZE; c++) {
        if (c % SIZE % crew !== turn) continue
        for (let y = 0; y < Y; y++) {
          const at = c * Y + y, own = lados.totales[at]
          assert.equal(!!listed[at], !!own)
          assert.equal(!!lados.cuantos[at], !!lados.montos[at])
          if (own > 1e6) near(listed[at] + lados.montos[at], own, 0.05, index.ids[c % SIZE] + ' ' + k)
          totales[(c * P + k) * Y + y] = own
        }
      }
    }
  }
  const pairs = new Float64Array(SIZE * SIZE * Y)
  for (const [key, r] of rows) {
    assert.equal(r.at, r.keys.length, 'El índice entre países tiene productos que su bloque no lista')
    for (let n = 0; n < r.values.length; n++) if (r.values[n]) { pairs[key * Y + (n % Y)] += r.values[n]; inverse++ }
    for (let y = 0; y < Y; y++) { pairs[key * Y + y] += r.otros[Y + y]; inverse += r.otros[y] }
  }
  // La ficha de cada economía dice exactamente el mismo total que el archivo del producto.
  for (let c = turn; c < SIZE; c += crew) {
    const b = open('c' + c)
    for (const side of [0, 1]) {
      const { keys, values } = b.entry(side), base = (side * SIZE + c) * P
      keys.forEach((k, n) => {
        for (let y = 0; y < Y; y++) {
          assert.equal(values[n * Y + y], totales[(base + k) * Y + y], index.ids[c] + ' ' + k)
          totales[(base + k) * Y + y] = 0
        }
      })
      assert(!totales.subarray(base * Y, (base + P) * Y).some(Boolean), 'Falta un producto en la ficha de ' + index.ids[c])
    }
  }
  parentPort.postMessage({ count, usd, pairs, inverse })
} else {
  const start = Date.now(), crew = Math.max(2, Math.min(workerData?.crew ?? 4, availableParallelism() - 2))
  assert.equal(new Set(index.ids).size, SIZE)
  const parts = await Promise.all(Array.from({ length: crew }, (_, turn) => new Promise((ok, fail) => {
    const w = new Worker(new URL(import.meta.url), { workerData: { turn, crew } })
    w.on('message', ok)
    w.on('error', fail)
  })))
  const add = (k) => parts.slice(1).reduce((all, p) => all.map((v, i) => v + p[k][i]), parts[0][k]),
    count = add('count'), usd = add('usd'), pairs = add('pairs')
  // El número de registros de la fuente es exacto; la suma, con el redondeo de cada monto.
  YEARS.forEach((year, y) => {
    const meta = year === 2024 ? { usd: 22944492970774, records: 11250411 } : json('serie' + year)
    assert.equal(count[y], meta.records, 'Registros de ' + year)
    near(usd[y], meta.usd, 0.0002, 'Monto de ' + year)
  })
  assert.equal(parts.reduce((n, p) => n + p.inverse, 0), count.reduce((a, b) => a + b))
  const total = open('total')
  for (let i = 0; i < TROZOS; i++) {
    const { keys, values } = total.entry(i)
    keys.forEach((key, n) => {
      for (let y = 0; y < Y; y++) {
        const v = values[n * Y + y]
        assert.equal(!!v, !!pairs[key * Y + y])
        if (v > 1e6) near(pairs[key * Y + y], v, 0.04, 'Par ' + key)
        pairs[key * Y + y] = 0
      }
    })
  }
  assert(!pairs.some(Boolean))
  assert.deepEqual(readdirSync('docs/flujos'), [EDICION], 'Sobra una edición')
  // Los archivos publicados son exactamente los que pide la página.
  const names = ['indice', 'total', ...index.p.map((_, i) => 'p' + i), ...index.ids.map((_, a) => 'c' + a), ...index.b.flatMap((files, a) => files.map((_, i) => 'b' + a + '-' + i))]
  assert.deepEqual(readdirSync('docs/flujos/' + EDICION).sort(), names.map((n) => n + '.bin').sort())

  // El mismo recorrido que hace el navegador, con intercambios conocidos.
  globalThis.fetch = async (path) => new Response(readFileSync('docs/' + path.split('?')[0]))
  const archive = await catalog(), { ids } = archive
  assert.equal(archive.catalog.get(2024).products.filter((p) => archive.available(p[0], 2024).length === 8).length, 5069)
  assert.deepEqual(archive.available('854143', 2024), [2022, 2023, 2024])
  assert.deepEqual(archive.available('020890', 2019), [2017, 2018, 2019, 2020, 2021])
  for (const [code, from, to, amounts] of [
    ['080440', 'MEX', 'USA', [2390597780, 2138154635, 2526576647, 2291700289, 2822067305, 2919272843, 2781017997, 3473359932]],
    ['283691', 'CHL', 'CHN', [200981565, 137408835, 95168393, 160481259, 389742639, 5990750125, 3725883444, 2026662114]],
    ['854231', 'TWN', 'HKG', [5471770341, 7554296974, 9286683143, 12770371344, 20846841284, 33737543519, 8976856780, 21094951508]],
  ]) {
    const a = ids.indexOf(from), b = ids.indexOf(to)
    for (const [n, year] of YEARS.entries()) {
      const { products, byCode } = archive.catalog.get(year), i = byCode.get(code), v = +amounts[n].toPrecision(amounts[n] < 1e8 ? 3 : 4)
      assert.equal(products.length, year < 2022 ? 5381 : 5606)
      const out = await archive.read(year, code, a, false)
      assert.equal(out.rows.find((r) => r.b === b).v, v)
      assert.equal((await archive.read(year, code, b, true)).rows.find((r) => r.a === a).v, v)
      assert.equal((await archive.between(year, a, b)).find(([k]) => k === i)[1], v)
      near(out.rows.reduce((n, r) => n + r.v, out.otros.v), out.total, 0.001, code)
      near((await archive.products(year, a, false)).find(([k]) => k === i)[1], out.total, 0.001, code)
    }
  }
  // Un archivo de otra edición o dañado da un error, siempre el mismo, y no deja la página dando vueltas.
  for (const key of ['p99', 'c41', 'b41-3']) {
    const bueno = file(key)
    for (let n = 0; n < 40; n++) {
      const malo = bueno.slice()
      malo[7 + ((n * 7919) % (malo.length - 7))] ^= 1 + (n % 255)
      const b = index.open(key, malo), intento = () => { try { b.entry(1); return 'bien' } catch (e) { return e.message } }
      const primero = intento()
      assert.equal(intento(), primero)
    }
  }
  // El total de una economía sale de la fuente y es el mismo en todas partes.
  const ale = ids.indexOf('DEU')
  assert.equal(archive.entero(2017, ale, false), 1384960000000)
  assert.equal((await archive.read(2017, null, ale, false)).total, 1384960000000)
  // Entre dos países no falta ningún producto que haya llegado a un millón de dólares.
  const chile = ids.indexOf('CHL'), china = ids.indexOf('CHN'),
    lista = new Set((await archive.between(2024, chile, china)).map(([i]) => i))
  assert(lista.has(archive.catalog.get(2024).byCode.get('282760')), 'Yoduros de Chile a China')
  // La portada del museo dice que el aguacate llega a cincuenta y tres países: la lista debe contarlos todos.
  const aguacate = await archive.read(2024, '080440', ids.indexOf('MEX'), false)
  assert.equal(aguacate.rows.length + aguacate.otros.n, 53)
  near(aguacate.otros.v, 62340, 0.03, 'Aguacate')
  console.log(count.reduce((a, b) => a + b).toLocaleString('es-MX'), 'registros en', names.length, 'archivos ·', ((Date.now() - start) / 1000).toFixed(1) + ' s')
}
