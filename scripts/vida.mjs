// Le da vida a una escena de 360 grados: toma el video de su zona principal, lo acomoda sobre la imagen y lo vuelve un ciclo.
//   node scripts/vida.mjs             todas las que tengan video
//   node scripts/vida.mjs onon foro   solo esas
//   node scripts/vida.mjs --recorta onon   saca el recorte que se le da a la IA para que lo anime
// Entra fuentes/escenas/<id>-vida.mp4 (y <id>-vida2.mp4 si hay otra zona). La zona va en datos.js, en «vida»: [longitud y latitud
// del centro, ancho y alto], en grados. Deja en docs/escenas, por cada zona:
//   <id>-vida.mp4    el ciclo, sin sonido. Lo que no se mueve va quieto, para que pese poco
//   <id>-vida.png    dónde se ve el video. En lo demás se queda la imagen, que tiene más detalle
//   <id>-vida.m4a    el sonido del lugar, si la escena trae «oye». Antes hay que ver que el video no traiga voces ni música
import { execFileSync, spawn } from 'node:child_process'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import escenas from '../src/escenas/datos.js'

const args = process.argv.slice(2),
  recorta = args[0] === '--recorta' && args.shift(),
  out = process.env.ESCENAS || 'docs/escenas',
  W = 1280,
  H = 720,
  tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'vida-')),
  ff = (...a) => execFileSync('ffmpeg', ['-v', 'error', '-y', ...a], { maxBuffer: 2 ** 31 - 1 }),
  clamp = (x, a, b) => Math.min(b, Math.max(a, x)),
  nombre = (id, i) => id + '-vida' + (i ? i + 1 : ''),
  zona = ([lon, lat, a, b]) => ({ x: ((lon - a / 2 + 180) / 360) * 4096, y: ((90 - lat - b / 2) / 180) * 2048, w: (a / 360) * 4096, h: (b / 180) * 2048 })

// La zona puede cruzar la orilla de la imagen: se pegan dos copias antes de cortar.
function recorte(id, v, file, w, h) {
  // Una imagen «plana» se anima como se dibujó, antes de acomodarla en la esfera: la IA entiende mejor cuerpos sin deformar.
  const z = zona(v), x = ((Math.round(z.x) % 4096) + 4096) % 4096, plana = escenas[id].mueve.plana, de = plana ? ['png', 'webp'].map((e) => `fuentes/escenas/${id}.${e}`).find(fs.existsSync) : `${out}/${id}.webp`
  ff('-i', de, '-filter_complex', `[0]scale=4096:2048:flags=lanczos,split[a][b];[a][b]hstack,crop=${Math.round(z.w)}:${Math.round(z.h)}:${x}:${Math.round(z.y)},scale=${w}:${h}:flags=lanczos`, ...(file ? ['-q:v', '2', file] : []))
}
// Promedio en caja, a lo ancho y a lo alto.
function borra(a, w, h, r) {
  const b = new Float32Array(a.length)
  for (const [A, B, n, m, pn, pm] of [[a, b, h, w, w, 1], [b, a, w, h, 1, w]])
    for (let i = 0; i < n; i++) {
      let s = 0
      for (let j = -r; j <= r; j++) s += A[i * pn + clamp(j, 0, m - 1) * pm]
      for (let j = 0; j < m; j++) {
        B[i * pn + j * pm] = s / (2 * r + 1)
        s += A[i * pn + Math.min(m - 1, j + r + 1) * pm] - A[i * pn + Math.max(0, j - r) * pm]
      }
    }
  return a
}
const color = (f, x, y, c) => { x = clamp(x, 0, W - 1.001); y = clamp(y, 0, H - 1.001); const i = x | 0, j = y | 0, u = x - i, v = y - j, p = (j * W + i) * 3 + c; return (f[p] * (1 - u) + f[p + 3] * u) * (1 - v) + (f[p + W * 3] * (1 - u) + f[p + W * 3 + 3] * u) * v }
const gris = (f) => { const g = new Float32Array(W * H); for (let i = 0; i < g.length; i++) g[i] = f[i * 3] * 0.3 + f[i * 3 + 1] * 0.59 + f[i * 3 + 2] * 0.11; return g }

// Cuánto se recorrió el video respecto a la imagen, medido en muchos cuadritos con textura. Devuelve x' = a·x + b·y + c, y' = d·x + e·y + f.
function encaja(ref, img) {
  const n = [], L = 20, R = 9
  for (let y = 60; y < H - 60; y += 44) for (let x = 60; x < W - 60; x += 52) {
    let s = 0, s2 = 0
    for (let j = -L; j <= L; j += 2) for (let i = -L; i <= L; i += 2) { const v = ref[(y + j) * W + x + i]; s += v; s2 += v * v }
    const k = (L + 1) ** 2
    if (s2 / k - (s / k) ** 2 < 120) continue
    const cuesta = (dx, dy) => { let c = 0, m = 0; for (let j = -L; j <= L; j += 2) for (let i = -L; i <= L; i += 2) m += img[(y + j + dy) * W + x + i + dx] - ref[(y + j) * W + x + i]; m /= k; for (let j = -L; j <= L; j += 2) for (let i = -L; i <= L; i += 2) c += Math.abs(img[(y + j + dy) * W + x + i + dx] - ref[(y + j) * W + x + i] - m); return c / k }
    let mejor = [1e9, 0, 0]
    for (let dy = -R; dy <= R; dy++) for (let dx = -R; dx <= R; dx++) { const c = cuesta(dx, dy); if (c < mejor[0]) mejor = [c, dx, dy] }
    const [c, dx, dy] = mejor
    if (c > 9 || Math.abs(dx) === R || Math.abs(dy) === R) continue
    const fino = (a, b) => { const q = a + b - 2 * c; return q > 0.01 ? clamp((a - b) / (2 * q), -0.5, 0.5) : 0 }
    n.push([x, y, x + dx + fino(cuesta(dx - 1, dy), cuesta(dx + 1, dy)), y + dy + fino(cuesta(dx, dy - 1), cuesta(dx, dy + 1))])
  }
  let P = n, M = [1, 0, 0, 0, 1, 0]
  const resuelve = (k) => { // mínimos cuadrados de 3 incógnitas
    const A = [[0, 0, 0, 0], [0, 0, 0, 0], [0, 0, 0, 0]]
    for (const q of P) { const v = [q[0] - W / 2, q[1] - H / 2, 1]; for (let i = 0; i < 3; i++) { for (let j = 0; j < 3; j++) A[i][j] += v[i] * v[j]; A[i][3] += v[i] * q[k] } }
    for (let i = 0; i < 3; i++) for (let r = 0; r < 3; r++) if (r !== i) { const f = A[r][i] / A[i][i]; for (let j = i; j < 4; j++) A[r][j] -= f * A[i][j] }
    return [0, 1, 2].map((i) => A[i][3] / A[i][i])
  }
  for (let v = 0; v < 5 && P.length > 12; v++) {
    const a = resuelve(2), b = resuelve(3)
    M = [a[0], a[1], a[2] - (a[0] * W) / 2 - (a[1] * H) / 2, b[0], b[1], b[2] - (b[0] * W) / 2 - (b[1] * H) / 2]
    const e = (q) => Math.hypot(M[0] * q[0] + M[1] * q[1] + M[2] - q[2], M[3] * q[0] + M[4] * q[1] + M[5] - q[3]),
      orden = n.map(e).sort((a, b) => a - b), tope = Math.max(0.6, orden[orden.length >> 1] * 2.2)
    P = n.filter((q) => e(q) < tope)
  }
  return { M, usados: P.length, de: n.length }
}
function mueve(f, [a, b, c, d, e, g]) {
  const o = Buffer.allocUnsafe(f.length)
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const X = clamp(a * x + b * y + c, 0, W - 1.001), Y = clamp(d * x + e * y + g, 0, H - 1.001), i = X | 0, j = Y | 0, u = X - i, v = Y - j, p = (j * W + i) * 3, q = (y * W + x) * 3
    for (let k = 0; k < 3; k++) o[q + k] = (f[p + k] * (1 - u) + f[p + 3 + k] * u) * (1 - v) + (f[p + W * 3 + k] * (1 - u) + f[p + W * 3 + 3 + k] * u) * v + 0.5
  }
  return o
}

// Hacia dónde se fue cada parte entre dos cuadros, de lo grueso a lo fino (Lucas y Kanade por pisos), a 320 × 180.
// Con eso el relevo desliza a la persona de una postura a la otra, en vez de encimar dos copias transparentes.
const piso4 = (f) => { const w = W / 4, h = H / 4, g = new Float32Array(w * h); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { let s = 0; for (let b = 0; b < 4; b++) for (let a = 0; a < 4; a++) { const p = ((y * 4 + b) * W + x * 4 + a) * 3; s += f[p] * 0.3 + f[p + 1] * 0.59 + f[p + 2] * 0.11 } g[y * w + x] = s / 16 } return g }
const mitad = (g, w, h) => { const W2 = w >> 1, H2 = h >> 1, o = new Float32Array(W2 * H2); for (let y = 0; y < H2; y++) for (let x = 0; x < W2; x++) { const p = y * 2 * w + x * 2; o[y * W2 + x] = (g[p] + g[p + 1] + g[p + w] + g[p + w + 1]) / 4 } return o }
const punto = (g, w, h, x, y) => { x = clamp(x, 0, w - 1.001); y = clamp(y, 0, h - 1.001); const i = x | 0, j = y | 0, u = x - i, v = y - j, p = j * w + i; return (g[p] * (1 - u) + g[p + 1] * u) * (1 - v) + (g[p + w] * (1 - u) + g[p + w + 1] * u) * v }
function flujo(A, B) {
  const a = [[piso4(A), W / 4, H / 4]], b = [[piso4(B), W / 4, H / 4]]
  while (a.at(-1)[1] > 24) for (const s of [a, b]) { const [g, w, h] = s.at(-1); s.push([mitad(g, w, h), w >> 1, h >> 1]) }
  let U = null, V = null, pw = 0, ph = 0
  for (let n = a.length - 1; n >= 0; n--) {
    const [g, w, h] = a[n], [q] = b[n], u = new Float32Array(w * h), v = new Float32Array(w * h)
    if (U) for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { u[y * w + x] = punto(U, pw, ph, x / 2 - 0.25, y / 2 - 0.25) * 2; v[y * w + x] = punto(V, pw, ph, x / 2 - 0.25, y / 2 - 0.25) * 2 }
    for (let it = 0; it < 4; it++) {
      const xx = new Float32Array(w * h), yy = new Float32Array(w * h), xy = new Float32Array(w * h), xt = new Float32Array(w * h), yt = new Float32Array(w * h)
      for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) {
        const p = y * w + x, X = x + u[p], Y = y + v[p], gx = (g[p + 1] - g[p - 1]) / 4 + (punto(q, w, h, X + 1, Y) - punto(q, w, h, X - 1, Y)) / 4, gy = (g[p + w] - g[p - w]) / 4 + (punto(q, w, h, X, Y + 1) - punto(q, w, h, X, Y - 1)) / 4, d = clamp(punto(q, w, h, X, Y) - g[p], -30, 30)
        xx[p] = gx * gx; yy[p] = gy * gy; xy[p] = gx * gy; xt[p] = gx * d; yt[p] = gy * d
      }
      const R = n > 1 ? 2 : 4
      for (const m of [xx, yy, xy, xt, yt]) borra(borra(m, w, h, R), w, h, R)
      for (let p = 0; p < w * h; p++) { const A1 = xx[p] + 6, D1 = yy[p] + 6, C1 = xy[p], e = A1 * D1 - C1 * C1; u[p] += clamp((-D1 * xt[p] + C1 * yt[p]) / e, -1.5, 1.5); v[p] += clamp((C1 * xt[p] - A1 * yt[p]) / e, -1.5, 1.5) }
      borra(u, w, h, 1); borra(v, w, h, 1)
    }
    U = u; V = v; pw = w; ph = h
  }
  return [U, V]
}

// El sonido da la vuelta cada 8 segundos: el final se encima con el principio. El archivo trae un cuarto de segundo de más en
// cada punta, porque al comprimir se recorre un poquito; visor.js repite solo los 8 segundos de en medio.
function sonido(src, sale) {
  const R = 32000, T = 8 * R, X = 1.6 * R, M = R / 4, o = 0.2 * R, b = ff('-i', src, '-ac', '1', '-ar', String(R), '-f', 'f32le', '-'), a = new Float32Array(b.buffer.slice(b.byteOffset, b.byteOffset + (b.length & ~3))), p = new Float32Array(T), f = new Float32Array(T + 2 * M)
  for (let t = 0; t < T; t++) { const e = Math.min(1, t / X) * Math.PI / 2; p[t] = t < X ? a[o + t] * Math.sin(e) + (a[o + t + T] || 0) * Math.cos(e) : a[o + t] }
  const rms = Math.sqrt(p.reduce((s, v) => s + v * v, 0) / T)
  for (let t = 0; t < f.length; t++) f[t] = Math.tanh((p[(t - M + T) % T] * 0.06) / rms / 0.7) * 0.7
  fs.writeFileSync(tmp + '/s.raw', Buffer.from(f.buffer))
  ff('-f', 'f32le', '-ar', String(R), '-ac', '1', '-i', tmp + '/s.raw', '-c:a', 'aac', '-b:a', '56k', '-movflags', '+faststart', sale)
}

async function trabaja(id, i) {
  const esc = escenas[id], src = `fuentes/escenas/${nombre(id, i)}.mp4`, N = W * H, t0 = Date.now()
  recorte(id, esc.vida[i], tmp + '/r.png', W, H)
  const quieta = ff('-i', tmp + '/r.png', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'),
    crudo = ff('-i', src, '-vf', `fps=24,scale=${W}:${H}:flags=lanczos`, '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-')
  let F = Array.from({ length: Math.floor(crudo.length / (N * 3)) }, (_, k) => crudo.subarray(k * N * 3, (k + 1) * N * 3))
  // 1. Acomodo: el promedio de todo el video contra la imagen.
  const medio = new Float32Array(N * 3), paso = Math.max(1, Math.floor(F.length / 40))
  let m = 0
  for (let k = 0; k < F.length; k += paso, m++) for (let p = 0; p < N * 3; p++) medio[p] += F[k][p]
  for (let p = 0; p < N * 3; p++) medio[p] /= m
  const { M, usados, de } = encaja(gris(quieta), gris(medio)), corre = Math.hypot(M[0] * W / 2 + M[1] * H / 2 + M[2] - W / 2, M[3] * W / 2 + M[4] * H / 2 + M[5] - H / 2)
  F = F.map((f) => mueve(f, M))
  // 2. Ciclo. Cada persona o mancha que se mueve por su lado vuelve a empezar cuando más se parece a sí misma, no todas a la
  // vez: así el relevo casi no se nota. Todas duran lo mismo.
  const a9 = 160, h9 = 90, n9 = a9 * h9, L = 12,
    chico = F.map((f) => { const g = new Float32Array(n9); for (let y = 0; y < h9; y++) for (let x = 0; x < a9; x++) { let s = 0; for (let b = 0; b < 8; b += 2) for (let a = 0; a < 8; a += 2) s += f[((y * 8 + b) * W + x * 8 + a) * 3 + 1]; g[y * a9 + x] = s / 16 } return g }),
    bajo = new Float32Array(n9).fill(1e3), alto = new Float32Array(n9)
  for (const c of chico) for (let p = 0; p < n9; p++) { if (c[p] < bajo[p]) bajo[p] = c[p]; if (c[p] > alto[p]) alto[p] = c[p] }
  const grupo = new Int16Array(n9).fill(-1), grupos = [], vecinos = (q) => [q % a9 ? q - 1 : -1, q % a9 < a9 - 1 ? q + 1 : -1, q - a9, q + a9].filter((v) => v >= 0 && v < n9)
  for (let p = 0; p < n9; p++) {
    if (grupo[p] >= 0 || alto[p] - bajo[p] < (esc.vidaParte ?? 34)) continue
    const pila = [p], son = [p], g = grupos.length
    grupo[p] = g
    while (pila.length) for (const q of vecinos(pila.pop())) if (grupo[q] < 0 && alto[q] - bajo[q] >= (esc.vidaParte ?? 34)) { grupo[q] = g; pila.push(q); son.push(q) }
    if (son.length < 24) { for (const q of son) grupo[q] = -2; continue }
    grupos.push(son)
  }
  // Lo que queda entre dos grupos se reparte al más cercano.
  let cola = grupos.flat()
  while (cola.length) { const sig = []; for (const p of cola) for (const q of vecinos(p)) if (grupo[q] < 0) { grupo[q] = grupo[p]; sig.push(q) } cola = sig }
  const dif = (g, a, b) => { let s = 0; const A = chico[a], B = chico[b]; for (const p of g) s += Math.min(60, Math.abs(A[p] - B[p])); return s / g.length },
    minimo = Math.min(F.length - L - 2, Math.round(24 * (esc.vidaMin ?? 5)))
  let mejor = { c: 1e9 }
  for (let T = minimo; T + L < F.length; T += 2) {
    const ini = grupos.map((g) => { let m = [1e9, 0]; for (let a = 0; a + T + L <= F.length; a += 2) { const d = dif(g, a, a + T) + dif(g, a + L - 1, a + T + L - 1); if (d < m[0]) m = [d, a] } return m }),
      c = ini.reduce((s, m, i) => s + m[0] * grupos[i].length, 0) / grupos.reduce((s, g) => s + g.length, 0) / 2 - T * 0.012
    if (c < mejor.c) mejor = { c, T, ini: ini.map((m) => m[1]), d: ini.map((m) => m[0] / 2) }
  }
  const { T, ini } = mejor, pesos = grupos.map((_, i) => {
      const w = new Float32Array(N), lista = []
      for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) w[y * W + x] = grupo[((y / 8) | 0) * a9 + ((x / 8) | 0)] === i ? 1 : 0
      borra(borra(w, W, H, 9), W, H, 6)
      for (let p = 0; p < N; p++) if (w[p] > 0.004) lista.push(p)
      return { w, lista: Int32Array.from(lista) }
    }), ciclo = []
  for (let k = 0; k < T; k++) {
    const o = new Float32Array(N * 3)
    pesos.forEach(({ w, lista }, i) => {
      const a = ini[i] + L + k, A = F[a], r = k - (T - L), e = (r + 1) / (L + 1), s = r < 0 ? 0 : e * e * (3 - 2 * e), B = r < 0 ? A : F[a - T]
      if (r < 0) { for (const p of lista) { const v = w[p]; for (let c = 0; c < 3; c++) o[p * 3 + c] += v * A[p * 3 + c] } return }
      const [fu, fv] = flujo(A, B)
      for (const p of lista) {
        const v = w[p], x = p % W, y = (p / W) | 0, dx = punto(fu, W / 4, H / 4, x / 4 - 0.375, y / 4 - 0.375) * 4, dy = punto(fv, W / 4, H / 4, x / 4 - 0.375, y / 4 - 0.375) * 4
        // Cada copia se recorre hacia donde está la otra, y se encuentran a medio camino.
        for (let c = 0; c < 3; c++) o[p * 3 + c] += v * (color(A, x - dx * s, y - dy * s, c) * (1 - s) + color(B, x + dx * (1 - s), y + dy * (1 - s), c) * s)
      }
    })
    ciclo.push(Uint8ClampedArray.from(o))
  }
  // 3. Color: la diferencia suave entre el video y la imagen se descuenta.
  medio.fill(0)
  for (const f of ciclo) for (let p = 0; p < N * 3; p++) medio[p] += f[p] / ciclo.length
  const tono = [0, 1, 2].map((k) => { const d = new Float32Array(N); for (let p = 0; p < N; p++) d[p] = clamp(quieta[p * 3 + k] - medio[p * 3 + k], -26, 26); return borra(borra(d, W, H, 48), W, H, 48) })
  // 4. Dónde se mueve algo: lo más que se aparta cada punto de la imagen, con una orilla suave alrededor.
  const mas = new Float32Array(N), g0 = borra(gris(quieta), W, H, 2)
  for (let k = 0; k < ciclo.length; k += 4) {
    const g = new Float32Array(N), f = ciclo[k]
    for (let p = 0; p < N; p++) g[p] = (f[p * 3] + tono[0][p]) * 0.3 + (f[p * 3 + 1] + tono[1][p]) * 0.59 + (f[p * 3 + 2] + tono[2][p]) * 0.11
    borra(g, W, H, 2)
    for (let p = 0; p < N; p++) mas[p] = Math.max(mas[p], Math.abs(g[p] - g0[p]))
  }
  const piso = esc.vidaPiso ?? 9
  let mask = mas.map((v) => (v > piso ? 1 : 0))
  // Un punto suelto es ruido; una mancha es alguien. Se quitan los sueltos y se agranda lo demás.
  borra(mask, W, H, 4)
  mask = mask.map((v) => (v > 0.34 ? 1 : 0))
  borra(mask, W, H, 11)
  mask = mask.map((v) => clamp(v * 5, 0, 1))
  borra(mask, W, H, 7)
  let area = 0
  const orilla = (q, n, a) => { const e = clamp(q / (n * a), 0, 1); return e * e * (3 - 2 * e) }
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const p = y * W + x; mask[p] *= orilla(x, W, 0.08) * orilla(W - 1 - x, W, 0.08) * orilla(y, H, 0.09) * orilla(H - 1 - y, H, 0.11); area += mask[p] / N }
  // 5. Se guarda.
  const sale = path.join(out, nombre(id, i)), x = spawn('ffmpeg', ['-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', `${W}x${H}`, '-r', '24', '-i', '-', '-vf', 'unsharp=5:5:0.35:5:5:0,scale=out_color_matrix=bt709:out_range=tv,format=yuv420p', '-c:v', 'libx264', '-preset', 'slow', '-crf', String(esc.vidaCrf ?? 25), '-g', '48', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-movflags', '+faststart', '-an', sale + '.mp4'], { stdio: ['pipe', 'inherit', 'inherit'] }),
    fin2 = new Promise((ok, mal) => x.on('close', (c) => (c ? mal(Error('ffmpeg ' + c)) : ok())))
  for (const f of ciclo) {
    const o = Buffer.allocUnsafe(N * 3)
    for (let p = 0; p < N; p++) { const a = Math.min(1, mask[p] * 3); for (let k = 0; k < 3; k++) o[p * 3 + k] = clamp(quieta[p * 3 + k] * (1 - a) + (f[p * 3 + k] + tono[k][p]) * a + 0.5, 0, 255) }
    if (!x.stdin.write(o)) await new Promise((r) => x.stdin.once('drain', r))
  }
  x.stdin.end()
  await fin2
  const G = Buffer.from(mask.map((v) => Math.round(v * 255)))
  fs.writeFileSync(tmp + '/m.raw', G)
  ff('-f', 'rawvideo', '-pix_fmt', 'gray', '-s', `${W}x${H}`, '-i', tmp + '/m.raw', '-vf', 'scale=240:135:flags=area', sale + '.png')
  if (!i && esc.oye) sonido(src, sale + '.m4a')
  const kb = (e) => Math.round(fs.statSync(sale + e).size / 1000)
  console.log(nombre(id, i).padEnd(16), `${(ciclo.length / 24).toFixed(1)} s · ${kb('.mp4')} kB + ${kb('.png')} kB · se mueve ${Math.round(area * 100)} % de la zona · ${grupos.length} grupos, empalme ${mejor.d.map((d) => d.toFixed(0)).join(' ')} · acomodo ${corre.toFixed(2)} px y escala ${M[0].toFixed(4)} (${usados} de ${de} puntos) · ${((Date.now() - t0) / 1000).toFixed(0)} s`)
}

try {
  for (const id of args.length ? args : Object.keys(escenas).filter((k) => escenas[k].vida)) {
    const v = escenas[id]?.vida
    if (!v) throw Error('La escena «' + id + '» no tiene «vida» en src/escenas/datos.js')
    for (let i = 0; i < v.length; i++) {
      if (recorta) { recorte(id, v[i], `${nombre(id, i)}-recorte.jpg`, 1920, 1080); console.log(`${nombre(id, i)}-recorte.jpg`) }
      else if (fs.existsSync(`fuentes/escenas/${nombre(id, i)}.mp4`)) await trabaja(id, i)
      else console.log(nombre(id, i), 'todavía no tiene video')
    }
  }
} finally {
  fs.rmSync(tmp, { recursive: true, force: true })
}
