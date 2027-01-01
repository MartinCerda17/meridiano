// Prepara las escenas de 360 grados para la web. Cada una empieza en fuentes/escenas/<id>.webp (o .png recién hecha).
//   node scripts/escenas.mjs             todas
//   node scripts/escenas.mjs onon foro   solo esas
// Si la orilla izquierda no continúa en la derecha, <id>-union.webp trae la misma imagen recorrida media vuelta y con
// esa unión arreglada al centro; de ahí se toma solo la franja que hace falta («une», en grados).
// Deja en docs/escenas, o en la carpeta que diga ESCENAS:
//   <id>.webp        4096 × 2048, la que se ve
//   <id>-chica.webp  1024 × 512, llega primero
//   <id>-capa.webp   qué se mueve: arriba cielo, humo y agua; abajo telas
//   <id>-mini.webp   la miniatura del panel
import { execFileSync } from 'node:child_process'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import puppeteer from 'puppeteer-core'
import escenas from '../src/escenas/datos.js'

const pide = process.argv.slice(2),
  ids = pide.length ? pide : Object.keys(escenas),
  out = process.env.ESCENAS || 'docs/escenas',
  tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'escenas-'))
fs.mkdirSync(out, { recursive: true })
const mal = ids.find((id) => !escenas[id])
if (mal) throw Error('No hay una escena «' + mal + '» en src/escenas/datos.js')
execFileSync('swiftc', ['-O', 'scripts/ampliar.swift', '-o', tmp + '/ampliar'], { stdio: ['ignore', 'ignore', 'ignore'] })
const b = await puppeteer.launch({
  executablePath: process.env.CHROME_PATH || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  args: ['--no-first-run', '--mute-audio'],
  protocolTimeout: 90000,
})
try {
  for (const id of ids) {
    const png = `fuentes/escenas/${id}.png`,
      src = fs.existsSync(png) ? png : `fuentes/escenas/${id}.webp`
    if (!fs.existsSync(src)) throw Error('Falta ' + src)
    execFileSync(tmp + '/ampliar', [src, tmp + '/g.png', '4096'], { stdio: ['ignore', 'ignore', 'ignore'] })
    const p = await b.newPage(),
      manda = (n, file) => p.evaluate((n, x) => (window[n] = 'data:image/png;base64,' + x), n, fs.readFileSync(file).toString('base64'))
    await manda('ORIGEN', tmp + '/g.png')
    const union = ['png', 'webp'].map((x) => `fuentes/escenas/${id}-union.${x}`).find(fs.existsSync)
    if (union) {
      execFileSync(tmp + '/ampliar', [union, tmp + '/u.png', '4096'], { stdio: ['ignore', 'ignore', 'ignore'] })
      await manda('UNION', tmp + '/u.png')
    }
    const r = await p.evaluate(trabaja, { ...escenas[id].mueve, viento: escenas[id].viento ?? 0.25 }, escenas[id].mini || [...escenas[id].mira, 84])
    for (const [n, x] of Object.entries(r.archivos)) fs.writeFileSync(path.join(out, id + n + '.webp'), Buffer.from(x.split(',')[1], 'base64'))
    // La original se guarda comprimida: con ella se puede rehacer todo.
    for (const png of [`fuentes/escenas/${id}.png`, `fuentes/escenas/${id}-union.png`].filter(fs.existsSync)) {
      const x = await p.evaluate(async (u) => { const m = new Image(); m.src = u; await m.decode(); const c = document.createElement('canvas'); c.width = m.width; c.height = m.height; c.getContext('2d').drawImage(m, 0, 0); return c.toDataURL('image/webp', 0.93) }, 'data:image/png;base64,' + fs.readFileSync(png).toString('base64'))
      fs.writeFileSync(png.replace('.png', '.webp'), Buffer.from(x.split(',')[1], 'base64'))
      fs.rmSync(png)
    }
    await p.close()
    const kb = (n) => Math.round(fs.statSync(path.join(out, id + n + '.webp')).size / 1000)
    console.log(id.padEnd(10), ['', '-chica', '-capa', '-mini'].map((n) => (n || 'grande').replace('-', '') + ' ' + kb(n) + ' kB').join(' · '), '· cielo que se mueve:', r.cielo + ' %', '· salto en la costura:', r.costura)
  }
} finally {
  await b.close()
  fs.rmSync(tmp, { recursive: true, force: true })
}

// Corre dentro del navegador, que ya sabe leer y escribir webp.
async function trabaja(mueve, mini) {
  const W = 4096, H = 2048, m = new Image()
  m.src = ORIGEN
  await m.decode()
  const nuevo = (w, h) => Object.assign(document.createElement('canvas'), { width: w, height: h }),
    c = nuevo(W, H), g = c.getContext('2d', { willReadFrequently: true })
  g.drawImage(m, 0, 0, W, H)
  if (window.UNION) {
    // La franja arreglada entra con la orilla difuminada.
    const u = new Image(), f = nuevo(W, H), q = f.getContext('2d'), a = ((mueve.une || 24) / 360) * W, z = q.createLinearGradient(W / 2 - a, 0, W / 2 + a, 0)
    u.src = UNION
    await u.decode()
    q.drawImage(u, 0, 0, W, H)
    q.globalCompositeOperation = 'destination-in'
    z.addColorStop(0, '#0000'); z.addColorStop(0.28, '#000'); z.addColorStop(0.72, '#000'); z.addColorStop(1, '#0000')
    q.fillStyle = z
    q.fillRect(0, 0, W, H)
    g.drawImage(f, -W / 2, 0)
    g.drawImage(f, W / 2, 0)
  }
  const I = g.getImageData(0, 0, W, H), d = I.data
  // 1. Costura: la diferencia de tono entre las dos orillas se reparte poco a poco hacia adentro.
  const ancho = 260, dif = [0, 1, 2].map(() => new Float32Array(H))
  let costura = 0
  for (let y = 0; y < H; y++) for (let k = 0; k < 3; k++) {
    let a = 0, b = 0
    for (let x = 0; x < 6; x++) { a += d[(y * W + x) * 4 + k]; b += d[(y * W + W - 1 - x) * 4 + k] }
    dif[k][y] = (a - b) / 6
    costura += Math.abs(a - b) / 6 / 3 / H
  }
  const lisa = dif.map((v) => v.map((_, y) => { let s = 0, n = 0; for (let j = -26; j <= 26; j++) if (v[y + j] != null) { s += v[y + j]; n++ } return s / n }))
  for (let y = 0; y < H; y++) for (let x = 0; x < ancho; x++) { const e = 0.5 * (1 - x / ancho) ** 2; for (let k = 0; k < 3; k++) { d[(y * W + x) * 4 + k] -= lisa[k][y] * e; d[(y * W + W - 1 - x) * 4 + k] += lisa[k][y] * e } }
  // Lo que se dibuja por código, como la luna, se borra de la imagen: cada renglón une el cielo de un lado con el del otro.
  for (const [lon, lat, a, b] of mueve.borra || []) {
    const x0 = Math.round(((lon - a / 2 + 180) / 360) * W), x1 = Math.round(((lon + a / 2 + 180) / 360) * W)
    for (let y = Math.round(((90 - lat - b / 2) / 180) * H); y < ((90 - lat + b / 2) / 180) * H; y++) for (let k = 0; k < 3; k++) {
      let i = 0, j = 0
      for (let n = 0; n < 12; n++) for (let m = -3; m <= 3; m++) { i += d[((y + m) * W + x0 - n) * 4 + k] / 84; j += d[((y + m) * W + x1 + n) * 4 + k] / 84 }
      for (let x = x0; x <= x1; x++) { const e = (x - x0) / (x1 - x0); d[(y * W + x) * 4 + k] = i + (j - i) * e * e * (3 - 2 * e) + (((x * 7 + y * 13) % 5) - 2) * 0.5 }
    }
  }
  // 2. Polos: cerca del cenit y del suelo bajo los pies, cada renglón se promedia a lo ancho tanto como se encoge.
  const fila = new Float32Array(W * 3)
  for (let y = 0; y < H; y++) {
    const lat = Math.abs(90 - ((y + 0.5) * 180) / H), r = Math.min(W / 2 - 1, Math.round(0.9 / Math.cos((lat * Math.PI) / 180) - 2.2))
    if (r < 1) continue
    const s = [0, 0, 0], o = y * W * 4
    for (let j = -r; j <= r; j++) for (let k = 0; k < 3; k++) s[k] += d[o + ((j + W) % W) * 4 + k]
    for (let x = 0; x < W; x++) for (let k = 0; k < 3; k++) { fila[x * 3 + k] = s[k] / (2 * r + 1); s[k] += d[o + ((x + r + 1) % W) * 4 + k] - d[o + ((x - r + W) % W) * 4 + k] }
    for (let x = 0; x < W; x++) for (let k = 0; k < 3; k++) d[o + x * 4 + k] = fila[x * 3 + k]
  }
  // Los últimos renglones de una imagen hecha con IA suelen traer una raya: se copian los de junto.
  for (const [y0, y1] of [[0, 14], [H - 1, H - 15]]) for (let y = y0; y !== y1; y += Math.sign(y1 - y0)) d.copyWithin(y * W * 4, y1 * W * 4, (y1 + 1) * W * 4)
  g.putImageData(I, 0, 0)
  const ch = nuevo(1024, 512), q = ch.getContext('2d', { willReadFrequently: true })
  q.imageSmoothingQuality = 'high'
  q.drawImage(c, 0, 0, 1024, 512)
  // 3. Cielo: desde arriba hacia abajo, mientras el color cambie despacio. Árboles, techos y gente lo detienen.
  const w = 1024, h = 512, s = q.getImageData(0, 0, w, h).data, es = new Uint8Array(w * h), cola = [], tope = Math.round(h * (0.5 - (mueve.cielo ?? 0) / 180)), sal = mueve.salto ?? 26
  const at = (i) => [s[i * 4], s[i * 4 + 1], s[i * 4 + 2]]
  if (mueve.cielo !== false) {
    for (let x = 0; x < w; x++) { es[x] = 1; cola.push(x) }
    while (cola.length) {
      const i = cola.pop(), x = i % w, y = (i / w) | 0, a = at(i)
      for (const [X, Y] of [[(x + 1) % w, y], [(x + w - 1) % w, y], [x, y + 1], [x, y - 1]]) {
        if (Y < 0 || Y >= tope) continue
        const j = Y * w + X
        if (es[j]) continue
        const b = at(j), luz = b[0] * 0.3 + b[1] * 0.59 + b[2] * 0.11
        if (Math.abs(a[0] - b[0]) + Math.abs(a[1] - b[1]) + Math.abs(a[2] - b[2]) < sal && luz > (mueve.luz ?? 70)) { es[j] = 1; cola.push(j) }
      }
    }
  }
  // Lo que no es cielo y toca el suelo (un mástil, un árbol, una torre) se respeta; una nube suelta muy clara sí es cielo.
  const firme = new Uint8Array(w * h)
  for (let x = 0; x < w; x++) for (let y = tope; y < h; y++) firme[y * w + x] = 1
  for (let x = 0; x < w; x++) cola.push(tope * w + x)
  // Los montes lejanos tienen colores de cielo: se señalan a mano.
  for (const [lon, lat, a, b] of mueve.firme || [])
    for (let y = Math.round(((90 - lat - b / 2) / 180) * h); y < ((90 - lat + b / 2) / 180) * h; y++) for (let x = Math.round(((lon - a / 2 + 180) / 360) * w); x < ((lon + a / 2 + 180) / 360) * w; x++) firme[y * w + ((x + w) % w)] = 1
  while (cola.length) {
    const i = cola.pop(), x = i % w, y = (i / w) | 0
    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
      const j = (y + dy) * w + ((x + dx + w) % w)
      if (y + dy < 0 || y + dy >= h || firme[j] || es[j]) continue
      firme[j] = 1
      cola.push(j)
    }
  }
  // Junto a lo firme las nubes casi no avanzan, y toman velocidad al alejarse: así nunca jalan la orilla de una columna o un techo.
  // «corre» es lo más que se recorre una nube, en pixeles de esta máscara (vista.js: viento / 360 por segundo, 13 segundos).
  const corre = (mueve.viento / 360) * 13 * w, lejos = new Float32Array(w * h).fill(1e6)
  for (let i = 0; i < w * h; i++) if (firme[i]) lejos[i] = 0
  for (let vuelta = 0; vuelta < 2; vuelta++) for (const s of [1, -1])
    for (let a = 0; a < h; a++) for (let b = 0; b < w; b++) {
      const y = s > 0 ? a : h - 1 - a, x = s > 0 ? b : w - 1 - b, Y = y - s, i = y * w + x
      let m = Math.min(lejos[i], lejos[y * w + ((x - s + w) % w)] + 1)
      if (Y >= 0 && Y < h) m = Math.min(m, lejos[Y * w + x] + 1, lejos[Y * w + ((x + 1) % w)] + 1.41, lejos[Y * w + ((x + w - 1) % w)] + 1.41)
      lejos[i] = m
    }
  let n = 0
  const cielo = nuevo(w, h), k = cielo.getContext('2d'), M = k.createImageData(w, h)
  for (let i = 0; i < w * h; i++) {
    const v = mueve.cielo === false ? 0 : Math.max(0, Math.min(1, (lejos[i] - 3) / (corre * 1.5)))
    n += v
    M.data[i * 4] = v * 255
    M.data[i * 4 + 3] = 255
  }
  k.putImageData(M, 0, 0)
  const capa = nuevo(w, h * 2), t = capa.getContext('2d')
  t.fillStyle = '#000'
  t.fillRect(0, 0, w, h * 2)
  t.save()
  t.beginPath(); t.rect(0, 0, w, h); t.clip()
  const ancha = nuevo(w + 80, h), an = ancha.getContext('2d')
  for (const dx of [-w, 0, w]) an.drawImage(cielo, dx + 40, 0)
  t.filter = 'blur(1.5px)'
  t.drawImage(ancha, -40, 0)
  t.restore()
  // 4. Lo demás se marca a mano en datos.js: [longitud, latitud, ancho, alto, fuerza], en grados.
  t.globalCompositeOperation = 'lighter'
  for (const [lista, color, y0] of [[mueve.humo, '0,255,0', 0], [mueve.agua, '0,0,255', 0], [mueve.telas, '255,0,0', h]])
    for (const [lon, lat, a, b, f = 1] of lista || [])
      for (const dx of [-w, 0, w]) {
        t.save()
        t.beginPath(); t.rect(0, y0, w, h); t.clip()
        t.translate(((lon + 180) / 360) * w + dx, y0 + ((90 - lat) / 180) * h)
        t.scale((a / 360) * w / 2, (b / 180) * h / 2)
        const e = t.createRadialGradient(0, 0, 0, 0, 0, 1)
        e.addColorStop(0, `rgba(${color},${f})`); e.addColorStop(0.55, `rgba(${color},${f * 0.8})`); e.addColorStop(1, `rgba(${color},0)`)
        t.fillStyle = e; t.fillRect(-1, -1, 2, 2); t.restore()
      }
  // Un casco, una canoa o una estaca no se ondulan con el agua: ahí se quita solo el azul de la máscara.
  t.save()
  t.globalCompositeOperation = 'multiply'
  t.filter = 'blur(2px)'
  t.fillStyle = '#ff0'
  for (const [lon, lat, a, b] of mueve.seco || []) t.fillRect(((lon - a / 2 + 180) / 360) * w, ((90 - lat - b / 2) / 180) * h, (a / 360) * w, (b / 180) * h)
  t.restore()
  // 5. Miniatura: lo que se ve al llegar.
  const mi = nuevo(640, 400), y = mi.getContext('2d'), P = y.createImageData(640, 400), [lon, lat, fov] = mini, A = (lon * Math.PI) / 180, B = (lat * Math.PI) / 180, T = Math.tan((fov * Math.PI * 0.78) / 360) / 0.78
  for (let v = 0; v < 400; v++) for (let u = 0; u < 640; u++) {
    const X = (2 * u - 640) / 400, Y = (400 - 2 * v) / 400, l = Math.hypot(X, Y) || 1e-6, th = Math.atan(l * T * 0.78) / 0.78, e = Math.sin(th) / l, a = X * e, b = Y * e, f = -Math.cos(th)
    const b2 = b * Math.cos(B) - f * Math.sin(B), f2 = b * Math.sin(B) + f * Math.cos(B), a2 = a * Math.cos(A) - f2 * Math.sin(A), f3 = a * Math.sin(A) + f2 * Math.cos(A)
    const px = Math.floor(((Math.atan2(a2, -f3) / (2 * Math.PI) + 0.5) % 1) * W), py = Math.min(H - 1, Math.floor((0.5 - Math.asin(Math.max(-1, Math.min(1, b2))) / Math.PI) * H)), i = (py * W + px) * 4, o = (v * 640 + u) * 4
    P.data[o] = d[i]; P.data[o + 1] = d[i + 1]; P.data[o + 2] = d[i + 2]; P.data[o + 3] = 255
  }
  y.putImageData(P, 0, 0)
  const webp = (c, q) => c.toDataURL('image/webp', q)
  return { archivos: { '': webp(c, 0.8), '-chica': webp(ch, 0.72), '-capa': webp(capa, 0.9), '-mini': webp(mi, 0.78) }, cielo: Math.round((n * 100) / (w * h)), costura: costura.toFixed(1) }
}
