// La pantalla de una escena de 360 grados: mirar alrededor, tocar puntos, leer de dónde sale cada dato y salir.
// Vive en su propio archivo (atlas/escena.js) y se descarga la primera vez que alguien entra.
import { createElement, ArrowLeft, Play, Pause, Info, ChevronLeft, ChevronRight, X, Maximize, Minimize, ArrowUpRight, Volume2, VolumeX, Eye } from 'lucide'
import { vista, clamp } from './vista.js'
import escenas from './datos.js'
import css from './escena.css'

const I = (x, n = 18) => createElement(x, { width: n, height: n, 'stroke-width': 1.8, 'aria-hidden': 'true' }).outerHTML
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => '&#' + c.charCodeAt() + ';')
const gira = (a) => ((((a + 180) % 360) + 360) % 360) - 180
const suave = (x) => 1 - (1 - x) ** 3
const quieto = matchMedia('(prefers-reduced-motion: reduce)')
const ROSA = ['N', 'NE', 'E', 'SE', 'S', 'SO', 'O', 'NO']
const PUNTO = { N: 'norte', NE: 'noreste', E: 'este', SE: 'sureste', S: 'sur', SO: 'suroeste', O: 'oeste', NO: 'noroeste' }

let caja, lienzo, V, hoy, cb
let raf = 0, antes = 0, reloj = 0, sucio = true, viva = false, mez = 0, entrada = 0, prisa = 1, punto = -1, ficha = '', turno = 0, tocó = false
let vuelo = null, eclipse = 0, arrastre = null, inercia = [0, 0], dedos = new Map(), paseo = 0, techo = 56, ancho = 0, completa = false
// A dónde mira la cámara al terminar de llegar, y los dedos que se apoyaron sobre un letrero.
let meta = [0, 0]
// Los videos en ciclo de la escena abierta y el sonido del lugar.
let videos = [], lazo = null
const sobre = new Map()
const $ = (s) => caja.querySelector(s)

export const hay = (id) => !!escenas[id]
export const ambiente = (id) => escenas[id].suena || {}

const CLASES = ['ida', 'lista', 'nitida', 'sin3d', 'leyendo', 'llegó', 'movió']
function monta() {
  if (caja) return
  const s = document.createElement('style')
  s.textContent = css
  document.head.append(s)
  caja = document.createElement('dialog')
  caja.id = 'mirador'
  caja.setAttribute('aria-labelledby', 'esT')
  document.body.append(caja)
  // Escape lo atiende la sala: cierra primero la ficha y después la escena.
  caja.addEventListener('cancel', (e) => {
    e.preventDefault()
    cb.atras()
  })
  caja.addEventListener('click', (e) => {
    const b = e.target.closest('[data-es]')
    if (!b) return
    const [orden, n] = b.dataset.es.split(':')
    if (orden === 'sale') cb.sale()
    else if (orden === 'punto') ve(+n === punto && ficha === 'punto' ? -1 : +n)
    else if (orden === 'otro') ve((punto + +n + hoy.puntos.length) % hoy.puntos.length)
    else if (orden === 'cierra') cierra()
    else if (orden === 'info') ficha === 'info' ? cierra() : info()
    else if (orden === 'mueve') anima(!viva)
    else if (orden === 'sonido') { cb.sonido(); oye() }
    else if (orden === 'pantalla') pantallaCompleta()
    controles()
  })
  // Con dos Escape seguidos el navegador cierra por su cuenta, sin avisar antes: se recoge igual y se vuelve al mapa.
  caja.addEventListener('close', () => {
    if (caja.open || !caja.innerHTML) return
    limpia()
    cb.sale()
  })
  caja.addEventListener('keydown', tecla)
  document.addEventListener('fullscreenchange', () => { if (caja.open && lienzo?.isConnected) { controles(); sucio = true; pide() } })
  addEventListener('resize', () => {
    if (!caja.open || !V) return
    encuadre()
    // Al girar el teléfono la ficha cambia de lugar: se vuelve a apuntar a lo que explica.
    if (innerWidth !== ancho && ficha === 'punto') apunta()
    ancho = innerWidth
    sucio = true
    pide()
  })
  // También se puede jalar desde un letrero: si el dedo se mueve es un arrastre y, si no, es un toque.
  const jala = (t) => { for (const [id, [x, y]] of sobre) agarra(id, x, y, t); sobre.clear() }
  caja.addEventListener('pointerdown', (e) => {
    if (!V || e.button) return
    if (e.target.closest('.esPunto')) sobre.set(e.pointerId, [e.clientX, e.clientY])
    // Con dos dedos es un pellizco, aunque empiece sobre los letreros.
    if (sobre.size && sobre.size + dedos.size > 1) jala(e.timeStamp)
  })
  caja.addEventListener('pointermove', (e) => {
    const a = sobre.get(e.pointerId)
    if (a && Math.hypot(e.clientX - a[0], e.clientY - a[1]) >= 8) jala(e.timeStamp)
  })
  for (const n of ['pointerup', 'pointercancel']) caja.addEventListener(n, (e) => sobre.delete(e.pointerId))
  document.addEventListener('visibilitychange', () => { corre(); pide() })
  quieto.addEventListener?.('change', () => caja.open && anima(!quieto.matches))
}

function pantallaCompleta() {
  if (document.fullscreenElement) return document.exitFullscreen()
  // Una ventana «dialog» no puede pedirla para sí: la pide la página, y la escena sigue encima.
  completa = true
  document.documentElement.requestFullscreen?.().catch(() => (completa = false))
}
function pinta() {
  const d = hoy
  caja.style.setProperty('--tono', d.tono || '#f3c478')
  caja.innerHTML = `<canvas tabindex="0" aria-label="${esc(d.alt)} Gira con las flechas y acércate con más y menos."></canvas>
  <div class="esPuntos">${d.puntos.map((p, i) => `<button type="button" class="esPunto" data-es="punto:${i}" aria-expanded="false"><i></i><span>${esc(p.titulo)}</span></button>`).join('')}</div>
  <header class="esAlto"><button type="button" class="esSale" data-es="sale" aria-label="Volver al mapa">${I(ArrowLeft, 20)}<span>Mapa</span></button>
   <div class="esNombre"><h1 id="esT">${esc(d.titulo)}</h1><p>${esc(d.lugar)} · ${esc(d.cuando)}</p></div>
   <div class="esBotones"></div></header>
  <div class="esRosa" aria-hidden="true"><div>${ROSA.map((r, i) => `<b data-g="${i * 45}"${i % 2 ? ' class="m"' : ''}>${r}</b>`).join('')}${d.puntos.map((p, i) => `<i data-p="${i}"></i>`).join('')}</div></div>
  <section class="esFicha" aria-live="polite" hidden></section>
  <footer class="esBajo"><p class="esIA">${I(Eye, 15)}<span>Reconstrucción hecha con IA. No es una foto.</span></p><p class="esPista">${matchMedia('(pointer: coarse)').matches ? 'Desliza el dedo para mirar alrededor' : 'Arrastra para mirar alrededor'}</p></footer>
  <p class="esEspera" role="status">Abriendo la escena…</p>`
  lienzo = $('canvas')
  V?.suelta()
  V = vista(lienzo)
  if (V) escucha()
  controles()
}
function controles() {
  if (!caja?.open) return
  const b = (es, ic, txt, on) => `<button type="button" data-es="${es}" aria-label="${txt}" title="${txt}"${on == null ? '' : ` aria-pressed="${on}"`}>${I(ic, 19)}</button>`
  const html = b('mueve', viva ? Pause : Play, viva ? 'Detener el movimiento' : 'Mover la escena') + b('sonido', cb.suena() ? Volume2 : VolumeX, cb.suena() ? 'Quitar el sonido' : 'Poner sonido') + (document.fullscreenEnabled ? b('pantalla', document.fullscreenElement ? Minimize : Maximize, document.fullscreenElement ? 'Salir de pantalla completa' : 'Pantalla completa') : '') + b('info', Info, 'Qué es real y qué es imaginado', ficha === 'info')
  const sitio = $('.esBotones')
  if (sitio.dataset.h === html) return
  // Quien usa el teclado conserva su lugar aunque el botón cambie de dibujo.
  const foco = sitio.contains(document.activeElement) && document.activeElement.dataset.es
  sitio.innerHTML = html
  sitio.dataset.h = html
  if (foco) sitio.querySelector(`[data-es="${foco}"]`)?.focus()
}
// En una pantalla angosta hace falta más ángulo para que quepa lo mismo.
function encuadre() {
  // Debajo del título no se asoma ningún letrero.
  techo = $('.esNombre').getBoundingClientRect().bottom + 34
  // Un letrero de dos renglones mide lo que su texto, no más.
  const texto = document.createRange()
  for (const s of caja.querySelectorAll('.esPunto span')) {
    s.style.width = ''
    texto.selectNodeContents(s)
    const a = texto.getBoundingClientRect().width
    if (a) s.style.width = Math.ceil(a) + 25 + 'px'
  }
  const r = innerWidth / innerHeight
  V.lejos = clamp(r < 1 ? 92 : 84, 40, 100)
  V.cam.fov = Math.min(V.cam.fov, 110)
}
function carga(url) {
  return new Promise((ok, mal) => {
    const m = new Image()
    m.crossOrigin = 'anonymous'
    m.onload = () => (m.decode ? m.decode().catch(() => {}) : Promise.resolve()).then(() => ok(m))
    m.onerror = () => mal(Error('No llegó ' + url))
    m.src = url
  })
}
export async function abre(id, base, respuestas) {
  monta()
  cb = respuestas
  hoy = escenas[id]
  ficha = ''
  punto = -1
  eclipse = 0
  mez = 0
  tocó = false
  vuelo = arrastre = null
  inercia = [0, 0]
  dedos.clear()
  sobre.clear()
  meta = [...hoy.mira]
  prisa = 1
  ancho = innerWidth
  const mio = ++turno
  if (!caja.open) caja.showModal()
  caja.classList.remove(...CLASES)
  pinta()
  if (!V) {
    caja.classList.add('sin3d')
    $('.esEspera').textContent = 'Este navegador no puede mostrar la escena. Aquí está lo que se ve en ella:'
    listado()
    return
  }
  V.escena(hoy)
  encuadre()
  lienzo.focus({ preventScroll: true })
  viva = !quieto.matches
  const [x, y] = hoy.mira
  Object.assign(V.cam, { x, y, fov: V.lejos, k: 0.78 })
  controles()
  const url = (n) => base + id + n + '.webp'
  try {
    const chica = await carga(url('-chica'))
    if (mio !== turno) return
    V.pon('chica', chica)
  } catch {
    if (mio !== turno) return
    $('.esEspera').textContent = 'No se pudo abrir la escena. Revisa tu conexión y vuelve a entrar.'
    return
  }
  caja.classList.add('lista')
  // Se llega desde arriba: primero el lugar entero como un planeta pequeño, que se abre hasta quedar a la altura de los ojos.
  entrada = quieto.matches ? 0 : 0.0001
  if (entrada) planeta(0)
  sucio = true
  pide()
  const parte = (n, cual) => carga(url(n)).then((m) => { if (mio === turno) { V.pon(cual, m); sucio = true; pide() } })
  parte('-capa', 'capa').catch(() => {})
  const lista = V.lado >= 4096 ? parte('', 'grande').then(() => caja.classList.add('nitida'), () => {}) : Promise.resolve()
  // La gente empieza a moverse cuando la imagen ya está: primero se ve, luego vive.
  videos = []
  lista.then(() => { if (mio !== turno) return; if (viva) filma(); oye() })
}
// Cada zona con video baja su ciclo y su máscara. Quien pidió ahorrar datos o menos movimiento se queda con la imagen.
function filma() {
  if (videos.length || !hoy.vida || hoy.espera || navigator.connection?.saveData) return corre()
  const mio = turno, id = Object.keys(escenas).find((k) => escenas[k] === hoy)
  videos = hoy.vida.map((zona, i) => {
    const el = Object.assign(document.createElement('video'), { muted: true, loop: true, playsInline: true, preload: 'auto' }), base = cb.base + id + '-vida' + (i ? i + 1 : '')
    el.setAttribute('muted', '')
    el.setAttribute('playsinline', '')
    Promise.all([fetch(base + '.mp4').then((r) => (r.ok ? r.blob() : Promise.reject(Error('No llegó ' + base)))), carga(base + '.png')]).then(([b, mask]) => {
      if (mio !== turno) return
      el.src = URL.createObjectURL(new Blob([b], { type: 'video/mp4' }))
      V.video(el, mask, zona)
      corre()
    }).catch(() => {})
    return el
  })
}
// El video sigue a la escena: se detiene con ella, y también cuando nadie la ve.
function corre() {
  for (const el of videos) if (el.src) viva && !document.hidden && caja.open ? el.play().catch(() => {}) : el.pause()
  sube()
}
function apaga() {
  calla()
  for (const el of videos) { el.pause(); if (el.src) URL.revokeObjectURL(el.src); el.removeAttribute('src'); el.load() }
  videos = []
}
// El sonido del lugar: cascos, olas o fuego. Se baja solo si hay sonido, y da la vuelta cada 8 segundos (scripts/vida.mjs).
export async function oye() {
  const [reloj, salida] = cb?.oido?.() || []
  if (!reloj || !hoy?.oye || hoy.espera || lazo || !cb.suena() || !caja?.open || navigator.connection?.saveData) return
  const mio = turno, id = Object.keys(escenas).find((k) => escenas[k] === hoy), g = (lazo = reloj.createGain())
  g.gain.value = 0
  try {
    const s = reloj.createBufferSource(), r = await fetch(cb.base + id + '-vida.m4a')
    s.buffer = await reloj.decodeAudioData(await r.arrayBuffer())
    if (mio !== turno) return
    Object.assign(s, { loop: true, loopStart: 0.25, loopEnd: 8.25 })
    s.connect(g).connect(salida)
    s.start(0, 0.25)
    g.fuente = s
    sube()
  } catch { if (mio === turno) lazo = null }
}
// En pausa también se calla.
const sube = () => lazo?.fuente && lazo.gain.setTargetAtTime(viva ? hoy.oye : 0, lazo.context.currentTime, viva ? 1.2 : 0.3)
function calla() {
  const l = lazo
  lazo = null
  if (!l?.fuente) return
  l.gain.setTargetAtTime(0, l.context.currentTime, 0.25)
  l.fuente.stop(l.context.currentTime + 1.5)
}
function planeta(x) {
  const e = x < 0.5 ? 4 * x ** 3 : 1 - (-2 * x + 2) ** 3 / 2
  V.cam.k = 0.5 + 0.28 * e
  V.cam.y = -90 + (meta[1] + 90) * e
  V.cam.x = gira(meta[0] - 95 * (1 - e))
  V.cam.fov = Math.exp(Math.log(258) + (Math.log(V.lejos) - Math.log(258)) * e)
}
function limpia() {
  turno++
  cancelAnimationFrame(raf)
  raf = 0
  apaga()
  V?.adios()
  V = null
  ficha = ''
  caja.innerHTML = ''
  caja.classList.remove(...CLASES)
}
export function cierraTodo() {
  if (!caja?.open) return
  calla()
  const mio = ++turno
  // La pantalla completa que se pidió aquí termina aquí.
  if (completa && document.fullscreenElement) document.exitFullscreen()
  completa = false
  const fin = () => {
    if (mio !== turno) return
    caja.close()
    limpia()
  }
  if (quieto.matches) return fin()
  caja.classList.add('ida')
  setTimeout(fin, 260)
}
// Cuántas cosas hay abiertas: la escena y, encima, su ficha.
export const capas = () => (caja?.open && !caja.classList.contains('ida') ? 1 + (ficha ? 1 : 0) : 0)
export const quita = () => (ficha ? (cierra(), true) : false)

/* Cuadro por cuadro. Sin movimiento y sin cambios no se dibuja nada. */
function pide() {
  if (!raf && caja?.open && V?.lista && !document.hidden) raf = requestAnimationFrame(cuadro)
}
function cuadro(ahora) {
  raf = 0
  if (!caja.open || document.hidden) return
  const libre = !(eclipse || vuelo || arrastre || entrada || Math.abs(inercia[0]) + Math.abs(inercia[1]) > 0.002)
  // En calma bastan 30 cuadros por segundo. Al mover la cámara van todos.
  if (libre && !sucio && viva && ahora - antes < 31) return pide()
  const dt = Math.min(0.1, (ahora - (antes || ahora)) / 1000)
  antes = ahora
  if (viva) reloj += dt
  if (caja.classList.contains('nitida') && mez < 1) { mez = quieto.matches ? 1 : Math.min(1, mez + dt / 0.6); sucio = true }
  const { cam } = V
  if (entrada) {
    entrada = Math.min(1, entrada + (dt / 3) * prisa)
    planeta(entrada)
    if (entrada === 1) { entrada = 0; paseo = ahora + 1200; caja.classList.add('llegó') }
  } else if (vuelo) {
    const x = clamp((ahora - vuelo.t) / vuelo.dura, 0, 1), e = suave(x)
    for (const k of ['x', 'y', 'fov']) cam[k] = vuelo.de[k] + vuelo.van[k] * e
    if (x === 1) vuelo = null
  } else if (!arrastre) {
    cam.x += inercia[0] * dt * 60
    cam.y = clamp(cam.y + inercia[1] * dt * 60, -84, 84)
    inercia = inercia.map((v) => v * Math.exp(-dt * 4.2))
    // Mientras nadie toca nada, la mirada pasea despacio.
    if (viva && !tocó && !ficha && paseo && ahora > paseo) cam.x += dt * 1.5 * clamp((ahora - paseo) / 2500, 0, 1)
  }
  if (!entrada) caja.classList.add('llegó')
  // En el punto de la luna, la hora larga que duró el eclipse pasa en unos segundos.
  if (eclipse) { V.eclipse = clamp((ahora - eclipse - 1400) / 11000, 0, 1); sucio = true; if (V.eclipse === 1) eclipse = 0 }
  V.dibuja({ t: reloj, mez, vivo: viva ? 1 : 0, dpr: clamp(devicePixelRatio || 1, 1, innerWidth * innerHeight > 1.2e6 ? 1.5 : 2) })
  coloca()
  sucio = false
  if (viva || !libre || mez < 1 && caja.classList.contains('nitida') || Math.abs(inercia[0]) + Math.abs(inercia[1]) > 0.002) pide()
}
function coloca() {
  const w = lienzo.clientWidth, h = lienzo.clientHeight, usados = [], e = ficha && $('.esFicha'),
    // En celular la ficha sale de abajo: lo que tapa no se asoma a medias.
    piso = e && e.offsetWidth >= w * 0.8 ? e.offsetTop - 24 : h - 30
  caja.querySelectorAll('.esPunto').forEach((b, i) => {
    const s = V.lugar(hoy.puntos[i].en, w, h), dentro = s && s[0] > -60 && s[0] < w + 60 && s[1] > (ficha ? 88 : techo) && s[1] < piso
    b.classList.toggle('fuera', !dentro)
    // Un letrero que sale de la vista no se lleva el teclado.
    if (b === document.activeElement && b.classList.contains('fuera')) lienzo.focus({ preventScroll: true })
    if (!dentro) return
    b.style.transform = `translate(${s[0].toFixed(1)}px, ${s[1].toFixed(1)}px)`
    // Si dos letreros se encimarían, el segundo se queda en puro punto.
    const corto = usados.some(([x, y]) => Math.abs(x - s[0]) < 150 && Math.abs(y - s[1]) < 34)
    b.classList.toggle('corto', corto && i !== punto)
    if (!corto) usados.push(s)
    // Cerca de la orilla derecha, el letrero se pasa al otro lado para no cortarse.
    b.classList.toggle('izq', s[0] > w / 2 && s[0] + 54 + Math.min(w * 0.44, hoy.puntos[i].titulo.length * 7.6 + 24) > w)
  })
  const norte = gira(V.cam.x - (hoy.norte || 0))
  for (const e of caja.querySelectorAll('.esRosa [data-g], .esRosa [data-p]')) {
    const a = gira((e.dataset.g ? +e.dataset.g : hoy.puntos[+e.dataset.p].en[0] - (hoy.norte || 0)) - norte)
    e.style.transform = `translateX(${(a * 1.55).toFixed(1)}px)`
    e.style.opacity = Math.abs(a) > 62 ? 0 : 1
  }
}
function vuela(x, y, fov = V.cam.fov, dura = 900) {
  const { cam } = V
  if (quieto.matches) { Object.assign(cam, { x, y, fov }); sucio = true; return pide() }
  vuelo = { t: performance.now(), dura, de: { ...cam }, van: { x: gira(x - cam.x), y: y - cam.y, fov: fov - cam.fov } }
  inercia = [0, 0]
  pide()
}
function anima(x) {
  viva = x
  x ? filma() : corre()
  sucio = true
  controles()
  pide()
}

/* Fichas */
function ve(n) {
  if (n < 0) return cierra()
  const p = hoy.puntos[n]
  punto = n
  tocó = true
  if (entrada) { entrada = 0; planeta(1) }
  eclipse = p.eclipse && !quieto.matches ? performance.now() : 0
  // Sin movimiento, la luna se queda como salió: casi tapada.
  if (V) V.eclipse = p.eclipse && quieto.matches ? 0 : null
  ficha = 'punto'
  muestra(`<button type="button" class="esX" data-es="cierra" aria-label="Cerrar">${I(X)}</button><p class="esCuenta">${n + 1} de ${hoy.puntos.length}</p><h2 tabindex="-1">${esc(p.titulo)}</h2><p>${esc(p.texto)}</p>${p.duda ? `<p class="esDuda">${esc(p.duda)}</p>` : ''}
  ${fuentes(p)}<div class="esPasa"><button type="button" data-es="otro:-1" aria-label="Punto anterior">${I(ChevronLeft)}</button><button type="button" data-es="otro:1">Siguiente ${I(ChevronRight)}</button></div>`)
  if (V) apunta()
}
const fuentes = (p) => [[p.fuente, p.url], ...(p.otra ? [p.otra] : [])].map(([n, url]) => `<a href="${esc(url)}" target="_blank" rel="noopener">${esc(n)} ${I(ArrowUpRight, 14)}</a>`).join('')
// La ficha tapa una parte: lo que se señala queda en el centro de lo que sobra, y en celular se acerca menos.
function apunta() {
  const p = hoy.puntos[punto], ve = p.ve || p.en, e = $('.esFicha'), lado = e.offsetWidth < innerWidth * 0.8, f = Math.min(V.lejos, (p.fov || 62) * (lado ? 1 : 1.4)), g = f / innerHeight
  vuela(ve[0] - (lado ? ((e.offsetLeft + e.offsetWidth) / 2) * g : 0), clamp(ve[1] - (lado ? 0 : ((innerHeight - e.offsetTop - 60) / 2) * g), -70, 70), f)
}
function info() {
  punto = -1
  eclipse = 0
  ficha = 'info'
  tocó = true
  muestra(`<button type="button" class="esX" data-es="cierra" aria-label="Cerrar">${I(X)}</button><h2 tabindex="-1">Qué es real y qué no</h2><h3>Lo que se sabe</h3><p>${esc(hoy.sabe)}</p><h3>Lo que imaginamos</h3><p>${esc(hoy.imagina)}</p>
  <p class="esDuda">La imagen se hizo con inteligencia artificial a partir de las fuentes de los ${hoy.puntos.length} puntos. Las personas no son retratos.</p>`)
}
function muestra(html) {
  const f = $('.esFicha')
  f.innerHTML = html
  f.hidden = false
  f.scrollTop = 0
  caja.classList.add('leyendo')
  caja.querySelectorAll('.esPunto').forEach((b, i) => { b.setAttribute('aria-expanded', i === punto); b.classList.toggle('este', i === punto) })
  f.querySelector('h2').focus({ preventScroll: true })
  controles()
  cb.cambia()
  sucio = true
  pide()
}
function cierra() {
  if (!ficha) return
  const de = punto
  eclipse = 0
  if (V) V.eclipse = null
  ficha = ''
  punto = -1
  $('.esFicha').hidden = true
  caja.classList.remove('leyendo')
  caja.querySelectorAll('.esPunto').forEach((b) => { b.setAttribute('aria-expanded', false); b.classList.remove('este') })
  // Primero el foco y luego el vuelo: con teclado, el foco también mueve la cámara.
  if (V) { (caja.querySelectorAll('.esPunto')[de] || lienzo).focus({ preventScroll: true }); vuela(V.cam.x, V.cam.y * 0.6, V.lejos, 700) } else listado()
  controles()
  cb.cambia()
}
// Sin tarjeta gráfica quedan los textos, que es lo que se vino a aprender.
function listado() {
  const f = $('.esFicha')
  f.hidden = false
  f.innerHTML = hoy.puntos.map((p) => `<h2>${esc(p.titulo)}</h2><p>${esc(p.texto)}</p>${p.duda ? `<p class="esDuda">${esc(p.duda)}</p>` : ''}${fuentes(p)}`).join('')
}

/* Dedo, ratón y teclado */
function toca() {
  tocó = true
  // Con la batería baja, el iPhone solo deja correr un video después de un toque.
  if (viva && videos.some((v) => v.src && v.paused)) corre()
  caja.classList.add('movió')
  // Quien toca antes de tiempo no espera: la llegada termina en un instante y sigue a su dedo.
  if (entrada) { prisa = 8; pide() }
}
function agarra(id, x, y, t) {
  toca()
  lienzo.focus({ preventScroll: true })
  lienzo.setPointerCapture(id)
  dedos.set(id, [x, y])
  vuelo = null
  inercia = [0, 0]
  arrastre = { t }
  pide()
}
function escucha() {
  const mueve = (a, b) => {
    // El punto que se agarró sigue bajo el dedo.
    const w = lienzo.clientWidth, h = lienzo.clientHeight, fov = entrada ? V.lejos : V.cam.fov, k = fov / h * (fov > 60 ? 0.92 : 1)
    const dx = -(b[0] - a[0]) * k / Math.max(0.35, Math.cos((entrada ? meta[1] : V.cam.y) * Math.PI / 180)), dy = (b[1] - a[1]) * k
    if (entrada) meta = [meta[0] + dx, clamp(meta[1] + dy, -60, 60)]
    else { V.cam.x = gira(V.cam.x + dx); V.cam.y = clamp(V.cam.y + dy, -84, 84) }
    return [dx, dy, w]
  }
  lienzo.addEventListener('pointerdown', (e) => e.button || agarra(e.pointerId, e.clientX, e.clientY, e.timeStamp))
  lienzo.addEventListener('pointermove', (e) => {
    const a = dedos.get(e.pointerId)
    if (!a) return
    const b = [e.clientX, e.clientY]
    if (dedos.size > 1) {
      const otro = [...dedos].find(([id]) => id !== e.pointerId)[1], antesD = Math.hypot(a[0] - otro[0], a[1] - otro[1]), d = Math.hypot(b[0] - otro[0], b[1] - otro[1])
      if (antesD > 20 && !entrada) V.cam.fov = clamp(V.cam.fov * antesD / d, 32, 110)
    } else {
      const [dx, dy] = mueve(a, b), dt = Math.max(8, e.timeStamp - arrastre.t)
      // Un jalón rápido sigue de largo, pero nunca más de media pantalla: así no marea.
      const tope = V.cam.fov * 0.036, freno = (v, d, t) => clamp(v * 0.5 + (d * 8) / dt, -t, t)
      inercia = [freno(inercia[0], dx, tope), freno(inercia[1], dy, tope * 0.4)]
      arrastre.t = e.timeStamp
    }
    dedos.set(e.pointerId, b)
    sucio = true
    pide()
  })
  const suelta = (e) => {
    if (!dedos.delete(e.pointerId) || dedos.size) return
    if (e.timeStamp - arrastre.t > 90 || quieto.matches) inercia = [0, 0]
    arrastre = null
    pide()
  }
  for (const n of ['pointerup', 'pointercancel', 'lostpointercapture']) lienzo.addEventListener(n, suelta)
  lienzo.addEventListener('wheel', (e) => {
    e.preventDefault()
    toca()
    if (entrada) return
    vuelo = null
    V.cam.fov = clamp(V.cam.fov * Math.exp(clamp(e.deltaY, -60, 60) * 0.0022), 32, 110)
    sucio = true
    pide()
  }, { passive: false })
  lienzo.addEventListener('webglcontextlost', (e) => e.preventDefault())
  lienzo.addEventListener('webglcontextrestored', () => { cierra(); abre(Object.keys(escenas).find((k) => escenas[k] === hoy), cb.base, cb) })
  // Al llegar a un punto con el teclado, la cámara lo busca.
  caja.querySelectorAll('.esPunto').forEach((b, i) => b.addEventListener('focus', () => b.matches(':focus-visible') && !ficha && (entrada ? (toca(), meta = [hoy.puntos[i].en[0], clamp(hoy.puntos[i].en[1], -50, 50)]) : vuela(hoy.puntos[i].en[0], clamp(hoy.puntos[i].en[1], -50, 50)))))
}
function tecla(e) {
  caja.classList.add('teclas')
  if (e.ctrlKey || e.metaKey || e.altKey || !V) return
  const paso = V.cam.fov * 0.16, van = { ArrowLeft: [-paso, 0], ArrowRight: [paso, 0], ArrowUp: [0, paso], ArrowDown: [0, -paso] }[e.key]
  // Con una ficha larga, arriba y abajo mueven su texto.
  const f = e.target.closest('.esFicha')
  if (van?.[1] && f && f.scrollHeight > f.clientHeight + 1) return
  if (entrada && (van || '+=-_'.includes(e.key))) {
    e.preventDefault()
    toca()
    if (van) meta = [meta[0] + Math.sign(van[0]) * 13, clamp(meta[1] + Math.sign(van[1]) * 13, -60, 60)]
    return
  }
  if (van) {
    e.preventDefault()
    tocó = true
    caja.classList.add('movió')
    const de = vuelo ? { x: vuelo.de.x + vuelo.van.x, y: vuelo.de.y + vuelo.van.y } : V.cam
    vuela(de.x + van[0], clamp(de.y + van[1], -84, 84), vuelo ? vuelo.de.fov + vuelo.van.fov : V.cam.fov, 380)
  } else if ('+=-_'.includes(e.key)) {
    e.preventDefault()
    tocó = true
    vuela(V.cam.x, V.cam.y, clamp(V.cam.fov * ('+='.includes(e.key) ? 0.8 : 1.25), 32, 110), 260)
  } else if (e.key === ' ' && e.target === lienzo) {
    e.preventDefault()
    anima(!viva)
  }
}
// Para las pruebas.
export const mira = () => ({ cam: { ...V?.cam }, viva, mez, punto, ficha, reloj, lista: !!V?.lista, videos: V?.conVideo ?? 0, corriendo: videos.filter((v) => v.src && !v.paused).length, oye: !!lazo?.fuente, llegó: !entrada, dibujando: !!raf, cara: V && punto >= 0 ? V.lugar(hoy.puntos[punto].ve || hoy.puntos[punto].en, lienzo.clientWidth, lienzo.clientHeight) : null })
export const pon = (x) => { Object.assign(V.cam, x); entrada = 0; vuelo = null; tocó = true; sucio = true; pide() }
export const llegada = (x) => { viva = false; entrada = 0; vuelo = null; tocó = true; planeta(x); mez = 1; V.dibuja({ t: 0, mez: 1, vivo: 1, dpr: 1 }); coloca() }
export const fija = (t) => { viva = false; reloj = t; mez = 1; V.dibuja({ t, mez: 1, vivo: 1, dpr: 1 }); coloca() }
