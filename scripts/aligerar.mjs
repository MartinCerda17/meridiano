// Aligera el comercio: lee los bloques exactos de empacar.mjs y escribe los que se publican (src/codec.js).
//   node scripts/aligerar.mjs <bloques exactos> <salida> <modo>
// Modos: justo (el que se publica), detalle y exacto. Usa cuatro procesos.
import fs from 'node:fs'
import { tmpdir } from 'node:os'
import { resolve } from 'node:path'
import { gunzipSync, gzipSync } from 'node:zlib'
import { Worker, isMainThread, workerData, parentPort } from 'node:worker_threads'
import { SIZE, Y, CONTEXTOS, Columnas, regla, forma, trozos, producto, fila, lados, frecuencias, probabilidades } from '../src/codec.js'
import { Escritor, Contador, niveles, enOctavos, fuente, recorta, apartados, mayores, relevantes } from './escritor.js'
import { abrirAnterior, leerIndice } from './anterior.mjs'

const EXACTO = { cifras: Array(15).fill(15) },
  // Una cifra abajo de mil dólares, dos abajo de un millón, tres abajo de cien millones y cuatro de ahí en adelante.
  CIFRAS = { cifras: [0, 1, 1, 1, 2, 2, 2, 3, 3, 4, 4, 4, 4, 4, 4] }
export const MODOS = {
  // Lo mismo que hoy, dato por dato.
  exacto: { minimo: 0, reglas: { p: EXACTO, b: { bits: 10 }, c: EXACTO, total: EXACTO, mundo: EXACTO } },
  // Todo exacto menos el índice entre dos países, que lista los productos principales con montos redondeados.
  detalle: { minimo: 0, parte: 0.98, cuando: 30, minimoB: 0, reglas: { p: EXACTO, b: CIFRAS, c: EXACTO, total: EXACTO, mundo: EXACTO } },
  // Es lo que se publica. Redondea y deja fuera las parejas que en ningún año llegaron a 100 mil dólares ni al 5 % de lo que alguna
  // de las dos economías comercia de ese producto, salvo que esté entre los 10 productos principales de la
  // pareja. Entre dos países lista los productos que algún año llegaron a un millón de dólares y, de los que se
  // enlistan en su producto o están entre los 10 principales, los que juntan 95 % del valor o los 30 mayores.
  // Cuántos faltan y cuánto suman queda anotado.
  justo: { minimo: 0, corte: { monto: 1e5, parte: 0.05, pareja: 10 }, parte: 0.95, cuando: 30, desde: 1e6, minimoB: 0, reglas: { p: CIFRAS, b: CIFRAS, c: CIFRAS, total: CIFRAS, mundo: CIFRAS } },
}
const [origen, salida, modo] = isMainThread ? process.argv.slice(2) : workerData.args,
  M = MODOS[modo] ?? MODOS.justo,
  LIMITE = { p: M.reglas.p === EXACTO ? 64000 : 32000, b: M.parte ? 32000 : 72000 },
  FILAS = 48 // socios por archivo, para que abrirlo sea rápido
const g = Object.fromEntries(Object.entries(M.reglas).map(([k, r]) => [k, regla(r)])),
  viejo = leerIndice(origen),
  codes = viejo.codes.match(/.{6}/g),
  P = codes.length,
  anios = Uint8Array.from(viejo.scope, (s) => [255, 31, 224][s])

// Datos de partida, ya recortados.
let ultimo
function deProducto(k) {
  let f = viejo.p.length - 1
  while (viejo.p[f] > k) f--
  if (ultimo?.f !== f) ultimo = { f, b: abrirAnterior(origen, 'p' + f) }
  return ultimo.b.entry(k - viejo.p[f])
}
// Cuáles parejas se enlistan
function enLista(k, e) {
  const si = relevantes(e, M.corte),
    { inicio, pares } = T.extra,
    extra = new Set(pares.subarray(inicio[k], inicio[k + 1]))
  e.keys.forEach((key, i) => extra.has(key) && (si[i] = 1))
  return si
}
const pDe = (k) => {
  const e = deProducto(k)
  if (!M.minimo && M.reglas.p === EXACTO) return e
  if (!M.corte) return recorta(g.p, e, M.minimo)
  const si = enLista(k, e)
  return { ...recorta(g.p, e, 0, si), lados: apartados(g.p, e, si) }
}
function escribeProducto(io, k, e) {
  const r = producto(io, g.p, T.pares, anios[k], fuente(g.p, e, SIZE * SIZE))
  if (M.corte) lados(io, g.p, e, e.lados)
  return r
}
const sinOtros = (e) => ({ keys: e.keys, values: e.values })
const cDe = (a) => {
  const b = abrirAnterior(origen, 'c' + a)
  return [0, 1].map((i) => sinOtros(recorta(g.c, b.entry(i))))
}
// Los productos de cada socio de «a», desde el volcado de la primera pasada.
function bDe(a, alExtra) {
  const b = fs.readFileSync(workerData.inverso + '/' + a + '.bin'),
    n = b.readUInt32LE(0),
    // n · producto u16[n] · socio u8[n] · años u8[n] · está en «p» u8[n] · montos f64, sin los ceros
    K = new Uint16Array(b.buffer.slice(b.byteOffset + 4, b.byteOffset + 4 + 2 * n)),
    B = b.subarray(4 + 2 * n, 4 + 3 * n),
    A = b.subarray(4 + 3 * n, 4 + 4 * n),
    F = b.subarray(4 + 4 * n, 4 + 5 * n),
    W = new Float64Array(b.buffer.slice(b.byteOffset + 4 + 5 * n, b.byteOffset + b.length)),
    V = new Float64Array(n * Y),
    por = new Map()
  for (let i = 0, q = 0; i < n; i++) for (let y = 0; y < Y; y++) if ((A[i] >> y) & 1) V[i * Y + y] = W[q++]
  for (let i = 0; i < n; i++) {
    if (!por.has(B[i])) por.set(B[i], [])
    por.get(B[i]).push(i)
  }
  return [...por.keys()]
    .sort((x, y) => x - y)
    .map((socio) => {
      const at = por.get(socio),
        e = { keys: Uint16Array.from(at, (i) => K[i]), values: new Float64Array(at.length * Y) }
      at.forEach((i, j) => e.values.set(V.subarray(i * Y, i * Y + Y), j * Y))
      const diez = M.corte && mayores(e, 0, M.corte.pareja),
        grande = (j) => M.desde && e.values.subarray(j * Y, j * Y + Y).some((v) => v >= M.desde),
        si = M.parte && mayores(e, M.parte, M.cuando).map((x, j) => (x | (grande(j) ? 1 : 0)) & (F[at[j]] | (diez ? diez[j] : 0))),
        r = recorta(g.b, e, M.minimoB || 0, si)
      if (diez && alExtra) diez.forEach((x, j) => x && !F[at[j]] && alExtra.push([K[at[j]], a * SIZE + socio]))
      return [socio, M.parte ? r : sinOtros(r)]
    })
    .filter(([, e]) => e.keys.length)
}

let T // tablas ya entrenadas
function tablas(t) {
  if (T?.de === t.paso) return
  T = {
    de: t.paso,
    extra: t.extra,
    pares: forma(frecuencias(t.pares, P)),
    pops: t.pops?.map((o) => {
      const f = frecuencias(o, 1), m = f.reduce((a, b) => a + b, 0) / P
      return { pop: f.map((x) => x / m), anios }
    }),
    prob: t.prob && Object.fromEntries(Object.entries(t.prob).map(([k, o]) => [k, probabilidades(o)])),
  }
}
const trabajos = {
  // 1. Frecuencia de cada par y volcado por exportador (para el índice entre países).
  reparte([desde, hasta]) {
    const pares = new Uint32Array(SIZE * SIZE), porPais = Array.from({ length: SIZE }, () => [])
    for (let k = desde; k < hasta; k++) {
      const e = deProducto(k), si = M.corte && relevantes(e, M.corte)
      e.keys.forEach((key, i) => porPais[Math.floor(key / SIZE)].push([key % SIZE, k, e.values.subarray(i * Y, i * Y + Y), si ? si[i] : 1]))
      const fin = M.minimo ? recorta(g.p, e, M.minimo) : e
      fin.keys.forEach((key, i) => (!si || si[i]) && pares[key]++)
    }
    porPais.forEach((l, a) => {
      if (!l.length) return
      const K = Uint16Array.from(l, (x) => x[1]), B = Uint8Array.from(l, (x) => x[0]), A = Uint8Array.from(l, (x) => x[2].reduce((m, v, y) => m | (v ? 1 << y : 0), 0)),
        F = Uint8Array.from(l, (x) => x[3]),
        V = Float64Array.from(l.flatMap((x) => Array.from(x[2]).filter(Boolean)))
      fs.writeFileSync(workerData.inverso + '/' + a + '-' + desde + '.parte', Buffer.concat([Buffer.from(Uint32Array.of(l.length).buffer), K, B, A, F, V].map((x) => Buffer.from(x.buffer, x.byteOffset, x.byteLength))))
    })
    return pares
  },
  junta(a) {
    const partes = fs.readdirSync(workerData.inverso).filter((f) => f.startsWith(a + '-')).sort((x, y) => parseInt(x.split('-')[1]) - parseInt(y.split('-')[1]))
    const leidas = partes.map((f) => fs.readFileSync(workerData.inverso + '/' + f)), n = leidas.map((b) => b.readUInt32LE(0)), total = n.reduce((x, y) => x + y, 0)
    const fd = fs.openSync(workerData.inverso + '/' + a + '.bin', 'w')
    fs.writeSync(fd, Buffer.from(Uint32Array.of(total).buffer))
    leidas.forEach((b, i) => fs.writeSync(fd, b, 4, 2 * n[i]))
    leidas.forEach((b, i) => fs.writeSync(fd, b, 4 + 2 * n[i], n[i]))
    leidas.forEach((b, i) => fs.writeSync(fd, b, 4 + 3 * n[i], n[i]))
    leidas.forEach((b, i) => fs.writeSync(fd, b, 4 + 4 * n[i], n[i]))
    leidas.forEach((b, i) => fs.writeSync(fd, b, 4 + 5 * n[i]))
    fs.closeSync(fd)
    partes.forEach((f) => fs.unlinkSync(workerData.inverso + '/' + f))
    const pop = new Uint32Array(P), extra = []
    for (const [, e] of bDe(a, extra)) for (const k of e.keys) pop[k]++
    return [pop, extra]
  },
  popC(a) {
    return cDe(a).map((e) => e.keys)
  },
  // 2. Entrenamiento
  entrenaP([desde, hasta, paso, t]) {
    tablas(t)
    const io = new Contador(CONTEXTOS)
    for (let k = desde; k < hasta; k += paso) escribeProducto(io, k, pDe(k))
    return io.n
  },
  entrenaB([a, t]) {
    tablas(t)
    const io = new Contador(CONTEXTOS)
    let col, n = 0
    for (const [, e] of bDe(a)) {
      if (n++ % FILAS === 0) col = new Columnas(P)
      fila(io, g.b, T.pops[0], col, fuente(g.b, e, P))
    }
    return io.n
  },
  entrenaC([a, t]) {
    tablas(t)
    const io = new Contador(CONTEXTOS)
    cDe(a).forEach((e, i) => fila(io, g.c, T.pops[1 + i], new Columnas(P), fuente(g.c, e, P)))
    return io.n
  },
  // 3. Escritura. Un archivo se cierra cuando el siguiente producto ya no cabe.
  escribeP([desde, hasta, t]) {
    tablas(t)
    const r = []
    let io, bytes = 0, recs = 0, ini = desde
    const cierra = (k) => { const b = io.fin(); fs.writeFileSync(salida + '/tmp-p' + ini, b); r.push([ini, b.length]); ini = k; io = null }
    for (let k = desde; k < hasta; k++) {
      const e = pDe(k), n = e.values.reduce((s, v) => s + (v ? 1 : 0), 0)
      if (io && io.largo + n * (recs ? Math.min(3, bytes / recs) : 1.3) > LIMITE.p) { bytes += io.largo; cierra(k) }
      io ??= new Escritor(T.prob.p)
      escribeProducto(io, k, e)
      recs += n
    }
    cierra(hasta)
    return r
  },
  escribeB([a, t]) {
    tablas(t)
    const archivos = []
    let io, col, bytes = 0, socios
    const cierra = () => { const b = io.fin(); fs.writeFileSync(salida + '/b' + a + '-' + archivos.length + '.bin', b); bytes += b.length; archivos.push(socios); io = null }
    for (const [b, e] of bDe(a)) {
      const n = e.values.reduce((s, v) => s + (v ? 1 : 0), 0)
      if (io && (io.largo + n * (M.parte ? 1.15 : 1.75) > LIMITE.b || socios.length === FILAS)) cierra()
      if (!io) { io = new Escritor(T.prob.b); col = new Columnas(P); socios = [] }
      fila(io, g.b, T.pops[0], col, fuente(g.b, e, P))
      socios.push(b)
    }
    if (io) cierra()
    return [archivos, bytes]
  },
  escribeC([a, t]) {
    tablas(t)
    const io = new Escritor(T.prob.c)
    cDe(a).forEach((e, i) => fila(io, g.c, T.pops[1 + i], new Columnas(P), fuente(g.c, e, P)))
    const b = io.fin()
    fs.writeFileSync(salida + '/c' + a + '.bin', b)
    return b.length
  },
}
if (!isMainThread) parentPort.on('message', ([t, arg]) => parentPort.postMessage(trabajos[t](arg)))
else {
  const inicio = Date.now(), dice = (...x) => console.log(((Date.now() - inicio) / 1000).toFixed(0) + ' s ·', ...x)
  if (!MODOS[modo] || !salida || resolve(salida) === resolve(origen)) throw Error('Uso: node scripts/aligerar.mjs <bloques exactos> <otra carpeta> <' + Object.keys(MODOS).join('|') + '>')
  // Necesita unos 800 MB libres mientras trabaja.
  if (fs.existsSync(salida)) throw Error('Ya existe ' + salida + '. Para rehacer esa edición, bórrala primero. Una nueva va en otra carpeta: sube EDICION en src/flujos.js y borra la anterior.')
  const inverso = fs.mkdtempSync(tmpdir() + '/aligerar-')
  fs.mkdirSync(salida, { recursive: true })
  const crew = Array.from({ length: 4 }, () => new Worker(new URL(import.meta.url), { workerData: { args: process.argv.slice(2), inverso } }))
  const corre = (t, args) => new Promise((ok, fail) => {
    const r = []; let next = 0, left = args.length
    for (const w of crew) {
      w.removeAllListeners(); w.on('error', fail)
      const da = () => { if (next >= args.length) return; const n = next++; w.once('message', (x) => { r[n] = x; if (--left) da(); else ok(r) }); w.postMessage([t, args[n]]) }
      da()
    }
  })
  const suma = (l) => l.reduce((a, b) => { for (let i = 0; i < a.length; i++) a[i] += b[i]; return a })
  const tramos = []
  for (let f = 0; f < viejo.p.length; f += 32) tramos.push([viejo.p[f], viejo.p[f + 32] ?? P])
  const economias = viejo.ids.map((_, a) => a)
  const veces = suma((await corre('reparte', tramos)).map((x) => Float64Array.from(x)))
  dice('pares')
  const juntas = await corre('junta', economias),
    popB = suma(juntas.map((x) => Float64Array.from(x[0]))), popC = [new Float64Array(P), new Float64Array(P)]
  for (const r of await corre('popC', economias)) r.forEach((keys, i) => { for (const k of keys) popC[i][k]++ })
  // Lo que se conserva por ser principal en su pareja, ordenado por producto y a la vista de los cuatro procesos.
  const lista = juntas.flatMap((x) => x[1]).sort((x, y) => x[0] - y[0]),
    extra = { inicio: new Uint32Array(new SharedArrayBuffer(4 * P + 4)), pares: new Uint16Array(new SharedArrayBuffer(2 * lista.length)) }
  lista.forEach(([k, par], i) => { extra.pares[i] = par; extra.inicio[k + 1]++; veces[par]++ })
  for (let k = 0; k < P; k++) extra.inicio[k + 1] += extra.inicio[k]
  const pares = enOctavos(veces, 1)
  const t = { paso: 1, extra, pares, pops: [popB, ...popC].map((x) => enOctavos(x, 1)) }
  dice('frecuencias')
  const nP = suma(await corre('entrenaP', tramos.map(([a, b]) => [a, b, 3, t]))), nB = suma(await corre('entrenaB', economias.filter((a) => a % 3 === 0).map((a) => [a, t]))), nC = suma(await corre('entrenaC', economias.map((a) => [a, t])))
  t.prob = { p: niveles(nP), b: niveles(nB), c: niveles(nC) }
  t.paso = 2
  dice('tablas')
  const ps = (await corre('escribeP', tramos.map(([a, b]) => [a, b, t]))).flat()
  ps.forEach(([k], i) => fs.renameSync(salida + '/tmp-p' + k, salida + '/p' + i + '.bin'))
  dice('p')
  const bs = await corre('escribeB', economias.map((a) => [a, t])), cs = await corre('escribeC', economias.map((a) => [a, t]))
  crew.forEach((w) => w.terminate())
  fs.rmSync(inverso, { recursive: true })
  // Total entre pares y mundo por producto
  const io = new Escritor(probabilidades(t.prob.p)), total = sinOtros(recorta(g.total, abrirAnterior(origen, 'total').entry(0)))
  trozos(frecuencias(pares.map((l) => l || 1), P)).forEach((f) => {
    const si = [...total.keys.keys()].filter((i) => f.ancho[Math.floor(total.keys[i] / SIZE)])
    const e = { keys: Uint16Array.from(si, (i) => total.keys[i]), values: Float64Array.from(si.flatMap((i) => Array.from(total.values.subarray(i * Y, i * Y + Y)))) }
    producto(io, g.total, f, 255, fuente(g.total, e, SIZE * SIZE))
  })
  const bt = io.fin()
  fs.writeFileSync(salida + '/total.bin', bt)
  const mundo = { keys: Uint16Array.from({ length: P }, (_, i) => i), values: new Float64Array(P * Y) }
  viejo.world.forEach((w, i) => w.forEach((v, y) => (mundo.values[i * Y + y] = v)))
  const io2 = new Escritor(probabilidades(t.prob.c))
  fila(io2, g.mundo, { pop: new Float64Array(P).fill(1), anios }, new Columnas(P), fuente(g.mundo, sinOtros(recorta(g.mundo, mundo)), P))
  // Lo que cada economía vende y compra de todo, por año, con seis cifras. Se suma antes de redondear.
  const economia = [0, 1].map(() => Array.from({ length: SIZE }, () => new Array(Y).fill(0)))
  const entero = abrirAnterior(origen, 'total').entry(0)
  entero.keys.forEach((k, i) => {
    for (let y = 0; y < Y; y++) {
      economia[0][Math.floor(k / SIZE)][y] += entero.values[i * Y + y]
      economia[1][k % SIZE][y] += entero.values[i * Y + y]
    }
  })
  const { world, p, b, ...resto } = viejo,
    json = Buffer.from(JSON.stringify({ ...resto, minimo: M.minimo, corte: M.corte, reglas: M.reglas, economia: economia.map((l) => l.map((r) => r.map((v) => +v.toPrecision(6)))), p: ps.map((x) => x[0]), b: bs.map((x) => x[0]) })),
    cab = Buffer.alloc(4)
  cab.writeUInt32LE(json.length)
  const gz = gzipSync(Buffer.concat([cab, json, pares, ...t.pops, t.prob.p, t.prob.b, t.prob.c]), { level: 9 }), n = Buffer.alloc(4)
  n.writeUInt32LE(gz.length)
  const bm = io2.fin(), idx = Buffer.concat([n, gz, bm])
  fs.writeFileSync(salida + '/indice.bin', idx)
  const mb = (x) => (x / 1e6).toFixed(1) + ' MB', s = (l) => l.reduce((a, b) => a + b, 0)
  const sp = s(ps.map((x) => x[1])), sb = s(bs.map((x) => x[1])), sc = s(cs)
  dice(modo, '· p', mb(sp), 'en', ps.length, '· b', mb(sb), 'en', s(bs.map((x) => x[0].length)), '· c', mb(sc), '· total', mb(bt.length), '· índice', mb(idx.length), '(mundo', mb(bm.length) + ') · TODO', mb(sp + sb + sc + bt.length + idx.length), 'en', fs.readdirSync(salida).length, 'archivos')
}
