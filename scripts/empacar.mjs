// Une los ocho años de BACI en los bloques que descarga el atlas.
//   node scripts/empacar.mjs ../insumos/bloques
// El primer argumento es la carpeta que genera comercio.py; el segundo, opcional, la de salida.
// Lee pN, bN, cN y total de cada año, y escribe los bloques exactos que después aligera aligerar.mjs.
import fs from 'node:fs'
import { gunzipSync, deflateSync, gzipSync } from 'node:zlib'
import { Worker, isMainThread, workerData, parentPort } from 'node:worker_threads'
import { YEARS, SIZE } from '../src/flujos.js'

const PRECISION = 10 // bits del índice inverso: error menor a 0.05 %
const LIMIT = { p: 72000, b: 88000 } // tamaño a partir del cual se abre otro archivo
const [source, out = '../insumos/exactos', meta = 'datos'] = isMainThread ? process.argv.slice(2) : workerData.args
const json = (f) => JSON.parse(fs.readFileSync(f, 'utf8'))
const tables = YEARS.map((y) => json(meta + '/' + (y === 2024 ? 'comercio' : 'serie' + y) + '.json'))
const codes = [...new Set(tables.flatMap((t) => t.products.map((p) => p[0])))].sort()
const where = new Map(codes.map((c, i) => [c, i]))
const position = tables.map((t) => new Map(t.products.map((p, i) => [p[0], i])))
const union = tables.map((t) => t.products.map((p) => where.get(p[0])))
const load = (y, key) =>
  gunzipSync(fs.readFileSync(source + '/' + (YEARS[y] === 2024 ? '' : 'y' + YEARS[y] + '/') + key + '.bin'))

function reader(bytes, at = 0) {
  const r = {
    get at() {
      return at
    },
    byte: () => bytes[at++],
    number() {
      let n = 0,
        s = 1,
        c
      do {
        c = bytes[at++]
        n += (c & 127) * s
        s *= 128
      } while (c > 127)
      return n
    },
    done: () => at >= bytes.length,
  }
  return r
}
class Bits {
  bytes = []
  cur = 0
  used = 0
  total = 0
  put(v, n) {
    this.total += n
    while (n > 0) {
      const k = Math.min(n, 8 - this.used),
        rest = 2 ** (n - k),
        top = Math.floor(v / rest)
      this.cur = (this.cur << k) | top
      v -= top * rest
      n -= k
      this.used += k
      if (this.used === 8) {
        this.bytes.push(this.cur)
        this.cur = this.used = 0
      }
    }
  }
  end() {
    return Buffer.from(this.used ? [...this.bytes, this.cur << (8 - this.used)] : this.bytes)
  }
}
const varint = (a, n) => {
  while (n > 127) {
    a.push((n % 128) | 128)
    n = Math.floor(n / 128)
  }
  a.push(n)
}
// Columnas de una entrada. «cells» es Map(llave → arreglo de ocho montos).
function columns(cells, pairs, precision) {
  const c = { groups: [], sizes: [], keys: [], masks: [], exps: [], values: [], size: cells.size }
  let a = -1,
    last = -1,
    size = 0
  for (const key of [...cells.keys()].sort((x, y) => x - y)) {
    if (pairs) {
      const from = Math.floor(key / SIZE),
        to = key % SIZE
      if (from !== a) {
        if (size) c.sizes.push(size)
        c.groups.push(from - a - 1)
        a = from
        last = -1
        size = 0
      }
      size++
      c.keys.push(to - last - 1)
      last = to
    } else {
      varint(c.keys, key - last - 1)
      last = key
    }
    let mask = 0,
      prior = -1
    cells.get(key).forEach((v, y) => {
      if (!v) return
      mask |= 1 << y
      let L = Math.floor(Math.log2(v))
      if (2 ** L > v) L--
      if (2 ** (L + 1) <= v) L++
      const d = L - prior
      c.exps.push(prior < 0 ? L : 64 + (d < 0 ? -d * 2 - 1 : d * 2))
      prior = L
      const kept = Math.min(L, precision)
      c.values.push([Math.floor((v - 2 ** L) / 2 ** (L - kept)), kept])
    })
    c.masks.push(mask)
  }
  if (size) c.sizes.push(size)
  c.weight = c.masks.length * 0.6 + c.exps.length * 0.6 + c.values.reduce((n, v) => n + v[1], 0) / 8
  return c
}
function write(name, entries, pairs, precision) {
  const head = [],
    bits = new Bits()
  varint(head, pairs ? 0 : 1)
  varint(head, precision === 99 ? 0 : precision)
  varint(head, entries.length)
  for (const c of entries) {
    const before = bits.total
    for (const [v, n] of c.values) bits.put(v, n)
    for (const n of [c.groups.length, c.size, c.exps.length, bits.total - before]) varint(head, n)
    if (!pairs) varint(head, c.keys.length)
  }
  const all = ['groups', 'sizes', 'keys', 'masks', 'exps'].map((k) =>
    Buffer.concat(entries.map((c) => Buffer.from(c[k]))),
  )
  const packed = deflateSync(Buffer.concat([Buffer.from(head), ...all]), { level: 9, memLevel: 9 }),
    n = Buffer.alloc(4)
  n.writeUInt32LE(packed.length)
  const file = Buffer.concat([n, packed, bits.end()])
  fs.writeFileSync(out + '/' + name + '.bin', file)
  return file.length
}
const cell = (cells, key, y, v) => {
  let a = cells.get(key)
  if (!a) cells.set(key, (a = new Array(8).fill(0)))
  a[y] = v
}

function product(i, cache) {
  const cells = new Map()
  tables.forEach((t, y) => {
    const n = position[y].get(codes[i])
    if (n === undefined) return
    const p = t.products[n]
    if (cache[y]?.id !== p[2]) cache[y] = { id: p[2], data: load(y, 'p' + p[2]) }
    const r = reader(cache[y].data, p[3])
    for (let left = p[4]; left > 0; left--) cell(cells, r.byte() * SIZE + r.byte(), y, r.number())
  })
  return cells
}
const jobs = {
  // Pesos de cada producto, para repartirlos en archivos.
  weigh([from, to]) {
    const cache = []
    return Array.from({ length: to - from }, (_, k) => {
      const cells = product(from + k, cache)
      return Math.round(columns(cells, true, 99).weight)
    })
  },
  products(files) {
    const cache = []
    return files.reduce(
      (n, [id, from, to]) =>
        n +
        write(
          'p' + id,
          Array.from({ length: to - from }, (_, k) => columns(product(from + k, cache), true, 99)),
          true,
          99,
        ),
      0,
    )
  },
  country(a) {
    const partners = new Map(),
      sides = [new Map(), new Map()]
    YEARS.forEach((_, y) => {
      const r = reader(load(y, 'b' + a))
      while (!r.done()) {
        const b = r.byte(),
          size = r.number(),
          end = r.at + size
        if (!partners.has(b)) partners.set(b, new Map())
        while (r.at < end) cell(partners.get(b), union[y][r.number()], y, r.number())
      }
      JSON.parse(load(y, 'c' + a)).forEach((items, side) => {
        for (const [i, v] of items) cell(sides[side], union[y][i], y, v)
      })
    })
    const groups = []
    let size = 0,
      weight = Infinity
    for (const b of [...partners.keys()].sort((x, y) => x - y)) {
      const c = columns(partners.get(b), false, PRECISION)
      if (weight + c.weight > LIMIT.b && weight > 0) {
        groups.push([])
        weight = 0
      }
      weight += c.weight
      groups.at(-1).push([b, c])
    }
    groups.forEach((g, n) => {
      size += write(
        'b' + a + '-' + n,
        g.map((x) => x[1]),
        false,
        PRECISION,
      )
    })
    const own = write(
      'c' + a,
      sides.map((s) => columns(s, false, 99)),
      false,
      99,
    )
    return { a, files: groups.map((g) => g.map((x) => x[0])), size, own }
  },
}
if (!isMainThread) {
  parentPort.on('message', ([job, arg]) => parentPort.postMessage(jobs[job](arg)))
} else {
  fs.mkdirSync(out, { recursive: true })
  const crew = Array.from({ length: 8 }, () => new Worker(new URL(import.meta.url), { workerData: { args: process.argv.slice(2) } }))
  const run = (job, args) =>
    new Promise((ok, fail) => {
      const result = []
      let next = 0,
        left = args.length
      for (const w of crew) {
        w.removeAllListeners()
        w.on('error', fail)
        const feed = () => {
          if (next >= args.length) return
          const n = next++
          w.once('message', (r) => {
            result[n] = r
            if (!--left) ok(result)
            else feed()
          })
          w.postMessage([job, args[n]])
        }
        feed()
      }
    })
  const step = 48,
    spans = Array.from({ length: Math.ceil(codes.length / step) }, (_, i) => [
      i * step,
      Math.min(codes.length, (i + 1) * step),
    ])
  const weights = (await run('weigh', spans)).flat(),
    starts = [0]
  let load_ = 0
  weights.forEach((w, i) => {
    if (load_ && load_ + w > LIMIT.p) {
      starts.push(i)
      load_ = 0
    }
    load_ += w
  })
  const files = starts.map((s, i) => [i, s, starts[i + 1] ?? codes.length]),
    batches = Array.from({ length: Math.ceil(files.length / 12) }, (_, i) => files.slice(i * 12, i * 12 + 12))
  const sizeP = (await run('products', batches)).reduce((a, b) => a + b, 0)
  const done = await run(
    'country',
    tables[7].ids.map((_, a) => a),
  )
  crew.forEach((w) => w.terminate())
  const cells = new Map()
  YEARS.forEach((_, y) => {
    const r = reader(load(y, 'total'))
    while (!r.done()) cell(cells, r.byte() * SIZE + r.byte(), y, r.number())
  })
  const sizeT = write('total', [columns(cells, true, 99)], true, 99)
  const modern = new Map(tables[7].products.map((p) => [p[0], p[1]])),
    name = (c) => modern.get(c) ?? tables.map((t, y) => t.products[position[y].get(c)]?.[1]).find(Boolean)
  const old = {}
  tables.slice(0, 5).forEach((t, y) => {
    for (const p of t.products) if (p[1] && p[1] !== name(p[0])) old[where.get(p[0])] = p[1]
  })
  const index = {
    version: '202601',
    ids: tables[7].ids,
    codes: codes.join(''),
    names: codes.map(name),
    old,
    // 0 en ambas clasificaciones, 1 solo SA 2017, 2 solo SA 2022
    scope: codes.map((c) => (!position[7].has(c) ? 1 : !position[0].has(c) ? 2 : 0)),
    world: codes.map((c) => tables.map((t, y) => t.products[position[y].get(c)]?.[5] ?? 0)),
    breaks: json(meta + '/cambios.json'),
    p: starts,
    b: done.map((d) => d.files),
  }
  const packed = gzipSync(JSON.stringify(index), { level: 9 })
  fs.writeFileSync(out + '/indice.bin', packed)
  const mb = (n) => (n / 1e6).toFixed(1) + ' MB'
  console.log(
    codes.length, 'productos en', files.length, 'archivos,', mb(sizeP), '·',
    'pares', mb(done.reduce((n, d) => n + d.size, 0)), 'en', done.reduce((n, d) => n + d.files.length, 0), 'archivos ·',
    'países', mb(done.reduce((n, d) => n + d.own, 0)), '· total', mb(sizeT), '· índice', mb(packed.length),
  )
}
