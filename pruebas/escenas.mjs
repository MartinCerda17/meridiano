// Las escenas de 360 grados de Historia: se entra, se mira alrededor, se leen los puntos y se sale.
// También revisa que cada escena tenga sus archivos, sus fuentes y un peso razonable.
import assert from 'node:assert/strict'
import fs from 'node:fs'
import { check, drawn, sleep } from './base.mjs'
import escenas from '../src/escenas/datos.js'
import indice from '../src/escenas/indice.js'

const sin = { args: ['--mute-audio'] }
const mira = (p) => p.evaluate(() => ESCENA.mira())
const ir = async (p, to) => {
  await p.evaluate((to) => (location.hash = '#historia/' + to), to)
  await p.waitForFunction((y) => window.ATLAS_HISTORICO && location.hash.includes(y) && document.querySelector('.hxEntra'), { timeout: 10000 }, to)
  await sleep(300)
}
const lista = async (p) => {
  await p.waitForFunction(() => window.ESCENA && ESCENA.mira().lista && ESCENA.mira().mez === 1 && ESCENA.mira().llegó, { timeout: 25000 })
  await sleep(250)
}
// Espera a que se cumpla algo de la escena. Con varios navegadores a la vez, un tiempo fijo a veces no alcanza.
const hasta = (p, que, f, ...a) => p.waitForFunction(`((m, ...a) => ${f})(ESCENA.mira(), ...${JSON.stringify(a)})`, { timeout: 8000 }).catch(() => { throw Error(que) })
const cerrada = (p) => p.waitForFunction(() => !document.querySelector('#mirador').open, { timeout: 4000 })
const boton = (p, es) => p.evaluate((es) => document.querySelector(`[data-es="${es}"]`).click(), es)

const contenido = async ({ p }) => {
  let total = 0
  const epocas = await p.evaluate(async () => { location.hash = '#historia/romano/-27'; await new Promise((r) => setTimeout(r, 1500)); return window.ATLAS_HISTORICO ? true : false })
  assert(epocas)
  for (const id of new Set(Object.values(indice))) assert(escenas[id], 'Falta la escena ' + id)
  for (const [id, e] of Object.entries(escenas)) {
    assert(Object.values(indice).includes(id), id + ' no tiene puerta en ninguna historia')
    assert(e.sabe.length > 80 && e.imagina.length > 80, id + ': se dice qué se sabe y qué se imaginó')
    assert(e.puntos.length >= 5, id + ': al menos cinco puntos')
    for (const q of e.puntos) {
      assert(/^https:\/\//.test(q.url) && q.fuente, id + ' · ' + q.titulo + ': lleva fuente')
      assert(q.texto.length > 60 && q.texto.length < 330, id + ' · ' + q.titulo + ': ' + q.texto.length + ' letras')
      assert(Math.abs(q.en[0]) <= 180 && Math.abs(q.en[1]) < 75, id + ' · ' + q.titulo + ': se puede mirar')
      // El botón va en el pecho y la cámara busca la cara: así no se tapa ninguna.
      if (q.ve) assert(q.ve[1] - q.en[1] >= 8 && Math.abs(q.ve[0] - q.en[0]) <= 6, id + ' · ' + q.titulo + ': el botón queda debajo de la cara')
    }
    const kb = (n) => fs.statSync(`docs/escenas/${id}${n}.webp`).size / 1000
    assert(kb('') < 1800 && kb('-chica') < 120 && kb('-capa') < 60 && kb('-mini') < 90, id + ' pesa de más')
    // Lo que se mueve: su ciclo, su máscara y su sonido existen y no pesan de más.
    const va = (n) => (fs.existsSync(`docs/escenas/${id}-vida${n}`) ? fs.statSync(`docs/escenas/${id}-vida${n}`).size / 1000 : 0)
    e.vida?.forEach((z, i) => {
      const n = i ? i + 1 : ''
      if (e.espera) assert(!va(n + '.mp4'), id + ' ya tiene video: quita «espera» de su ficha')
      else assert(va(n + '.mp4') > 100 && va(n + '.mp4') < 2600 && va(n + '.png') > 0 && va(n + '.png') < 40, id + ': su video llega completo y ligero')
      total += va(n + '.mp4') + va(n + '.png')
    })
    if (e.oye && !e.espera) assert(va('.m4a') > 20 && va('.m4a') < 90, id + ': su sonido llega y pesa poco')
    total += va('.m4a') + kb('') + kb('-chica') + kb('-capa') + kb('-mini')
  }
  console.log(Object.keys(escenas).length + ' escenas, ' + (total / 1000).toFixed(1) + ' MB entre todas')
}
// El camino completo con ratón y teclado.
const recorrido = async ({ p, url }) => {
  const pedidos = []
  p.on('request', (r) => pedidos.push(r.url().slice(url.length)))
  await ir(p, 'mongol/1206')
  assert(!pedidos.some((x) => /escena\.js|onon\.webp/.test(x)), 'Lo pesado no se pide antes de entrar')
  const largo = await p.evaluate(() => history.length)
  await p.focus('.hxEntra')
  await p.keyboard.press('Enter')
  await lista(p)
  assert(p.url().endsWith('#historia/mongol/1206/dentro'))
  assert.equal(await p.evaluate(() => document.querySelector('#mirador').matches(':modal')), true)
  assert.equal(await p.evaluate(() => document.activeElement.tagName), 'CANVAS', 'El teclado queda en la escena')
  assert.equal(await drawn(p), 0, 'El globo de atrás no dibuja')
  // Arrastrar gira: hacia la izquierda se descubre lo de la derecha. Se empieza sobre un letrero, que también se puede jalar.
  const a = await mira(p),
    letrero = await p.evaluate(() => { const r = [...document.querySelectorAll('.esPunto')].map((e) => e.getBoundingClientRect()).find((r) => r.left > 400 && r.left < 900 && r.top > 100 && r.top < 600); return [r.left + 22, r.top + 22] })
  await p.mouse.move(...letrero)
  await p.mouse.down()
  await p.mouse.move(letrero[0] - 300, letrero[1], { steps: 6 })
  await p.mouse.up()
  await sleep(900)
  const b = await mira(p)
  assert(!b.ficha, 'Jalar un letrero no lo abre')
  const giro = (b.cam.x - a.cam.x + 540) % 360 - 180
  assert(giro > 15 && giro < 95, 'Arrastrar gira la vista sin dar vueltas de más: ' + giro)
  await p.keyboard.press('ArrowRight')
  await hasta(p, 'Las flechas giran la vista', '(m.cam.x - a[0] + 540) % 360 - 180 > 8', b.cam.x)
  await sleep(400)
  await p.keyboard.press('+')
  await hasta(p, 'Con + se acerca', 'm.cam.fov < a[0] - 8', b.cam.fov)
  await p.mouse.wheel({ deltaY: 400 })
  await sleep(300)
  // Pausa: nada se dibuja, y cerrar los ojos no cuesta batería.
  await boton(p, 'mueve')
  await hasta(p, 'En pausa no se dibuja', '!m.viva && !m.dibujando')
  // Un punto, el siguiente, y de regreso por capas.
  await boton(p, 'punto:0')
  await hasta(p, 'Abre la ficha y vuelve a descansar', 'm.ficha === "punto" && !m.dibujando')
  const hay = escenas.onon.puntos.length
  assert.match(await p.$eval('.esFicha', (e) => e.textContent), new RegExp('1 de ' + hay))
  await boton(p, 'otro:-1')
  assert.equal((await mira(p)).punto, hay - 1, 'Antes del primero está el último')
  await p.keyboard.press('Escape')
  await hasta(p, 'Escape cierra primero la ficha', '!m.ficha && document.querySelector("#mirador").open')
  await boton(p, 'info')
  await hasta(p, 'Abre «qué es real»', 'm.ficha === "info"')
  assert.match(await p.$eval('.esFicha', (e) => e.textContent), /inteligencia artificial/)
  await p.keyboard.press('Escape')
  await hasta(p, 'Se cierra la hoja', '!m.ficha')
  await sleep(150)
  await p.keyboard.press('Escape')
  await cerrada(p)
  await sleep(300)
  assert(p.url().endsWith('#historia/mongol/1206'), 'Al salir se vuelve al hito')
  assert.equal(await p.evaluate(() => document.activeElement.className), 'hxEntra', 'El teclado vuelve a la puerta')
  // «Atrás» también cierra por capas.
  await boton0(p)
  await lista(p)
  await boton(p, 'punto:1')
  await sleep(400)
  await p.goBack()
  await hasta(p, 'Atrás cierra la ficha', '!m.ficha && document.querySelector("#mirador").open')
  await sleep(300)
  await p.goBack()
  await cerrada(p)
  assert(p.url().endsWith('/mongol/1206'))
  assert((await p.evaluate(() => history.length)) - largo < 8)
  // Entrar y salir muchas veces no deja ventanas 3D colgadas: el navegador avisa cuando pasan de 16.
  const avisos = []
  p.on('console', (m) => /too many active webgl/i.test(m.text()) && avisos.push(m.text()))
  for (let i = 0; i < 17; i++) {
    await boton0(p)
    await p.waitForFunction(() => document.querySelector('#mirador').open && ESCENA.mira().lista, { timeout: 8000 })
    await p.evaluate(() => document.querySelector('[data-es=sale]').click())
    await cerrada(p)
  }
  assert.deepEqual(avisos, [])
  console.log('Entrar, girar, leer y salir OK')
}
const boton0 = (p) => p.evaluate(() => document.querySelector('.hxEntra').click())
// Cada escena abre con su enlace directo y dibuja algo distinto de negro.
const enlaces = (par) => async ({ p, url }) => {
  for (const [k, id] of Object.entries(indice).filter((_, i) => i % 2 === par)) {
    const [h, y] = k.split(' ')
    await p.goto('about:blank')
    await p.goto(url + `#historia/${h}/${y}/dentro`)
    await lista(p)
    assert.equal(await p.$eval('#esT', (e) => e.textContent), escenas[id].titulo)
    // La imagen se lee tal como sale de la tarjeta gráfica.
    const luz = await p.evaluate(() => {
      ESCENA.fija(3)
      const c = document.createElement('canvas')
      c.width = 32; c.height = 18
      const g = c.getContext('2d')
      g.drawImage(document.querySelector('#mirador canvas'), 0, 0, 32, 18)
      const d = g.getImageData(0, 0, 32, 18).data
      let n = 0, alto = 0, bajo = 255
      for (let i = 0; i < d.length; i += 4) { n += d[i + 1]; alto = Math.max(alto, d[i + 1]); bajo = Math.min(bajo, d[i + 1]) }
      return [n / 576, alto - bajo]
    })
    assert(luz[0] > 12 && luz[1] > 40, id + ' se ve: ' + luz)
  }
  console.log('Enlaces directos OK')
}
// La gente se mueve: el video llega después de la imagen, se detiene con la pausa y cuando nadie lo ve, y no se baja si se pidió ahorrar datos.
const vida = async ({ p, url }) => {
  const pedidos = []
  p.on('request', (r) => /-vida/.test(r.url()) && pedidos.push(r.url().split('/').pop()))
  // «Entrar en 360°» enseña todas, por fecha, y cada tarjeta abre la suya.
  await p.evaluate(() => (location.hash = '#historia'))
  await p.waitForFunction(() => window.ATLAS_HISTORICO && document.querySelector('[data-do=hxMenu]'), { timeout: 10000 })
  await p.evaluate(() => document.querySelector('[data-do=hxMenu]').click())
  await p.waitForFunction(() => [...document.querySelectorAll('.hxFilters button')].some((e) => /360/.test(e.textContent)), { timeout: 10000 })
  await p.evaluate(() => [...document.querySelectorAll('.hxFilters button')].find((e) => /360/.test(e.textContent)).click())
  await p.waitForSelector('.hxPuertas .hxCard')
  assert.equal(await p.$$eval('.hxPuertas .hxCard', (x) => x.length), Object.keys(escenas).length, 'Una tarjeta por escena')
  await p.evaluate(() => [...document.querySelectorAll('.hxPuertas .hxCard')].find((e) => /Qadesh/.test(e.textContent)).click())
  await p.waitForFunction(() => window.ESCENA?.mira().corriendo === 1, { timeout: 20000 })
  await hasta(p, 'El video se pinta', 'm.videos === 1')
  assert.deepEqual(pedidos.filter((x) => !x.startsWith('qadesh')), [], 'Solo se baja lo de esta escena')
  await p.mouse.click(700, 400)
  await hasta(p, 'Se oye el lugar', 'm.oye')
  // La gente cambia de un momento a otro, aunque nadie toque nada.
  const foto = () => p.evaluate(async () => { await new Promise(requestAnimationFrame); const c = document.createElement('canvas'); c.width = 64; c.height = 40; const g = c.getContext('2d'); g.drawImage(document.querySelector('#mirador canvas'), 0, 0, 64, 40); return [...g.getImageData(0, 0, 64, 40).data] })
  await sleep(900)
  const a = await foto()
  await sleep(700)
  const b = await foto(), cambia = a.reduce((n, v, i) => n + (Math.abs(v - b[i]) > 14), 0)
  assert(!(await mira(p)).ficha && cambia > 250, 'Se nota que se mueve: ' + cambia)
  await boton(p, 'mueve')
  await hasta(p, 'La pausa detiene el video', '!m.corriendo && !m.dibujando')
  await boton(p, 'mueve')
  await hasta(p, 'Y sigue', 'm.corriendo === 1')
  const oculta = (x) => p.evaluate((x) => { Object.defineProperty(document, 'hidden', { configurable: true, get: () => x }); document.dispatchEvent(new Event('visibilitychange')) }, x)
  await oculta(true)
  await hasta(p, 'Con la pestaña escondida no corre', '!m.corriendo && !m.dibujando')
  await oculta(false)
  await hasta(p, 'Al volver, sigue', 'm.corriendo === 1')
  await boton(p, 'sale')
  await cerrada(p)
  await hasta(p, 'Al salir no queda nada', '!m.corriendo && !m.oye')
  // Con ahorro de datos se queda la imagen.
  await p.goto('about:blank')
  await p.evaluateOnNewDocument(() => Object.defineProperty(navigator, 'connection', { value: { saveData: true }, configurable: true }))
  pedidos.length = 0
  await p.goto(url + '#historia/egipto/-1274/dentro')
  await lista(p)
  await sleep(800)
  assert.deepEqual(pedidos, [], 'Con ahorro de datos no se baja el video')
  console.log('Movimiento, sonido del lugar y ahorro OK')
}
// Con el dedo, en un celular angosto: nada se sale ni se encima.
const celular = async ({ p }) => {
  await ir(p, 'mongol/1206')
  await p.evaluate(() => document.querySelector('.hxEntra').scrollIntoView())
  await boton0(p)
  await lista(p)
  const malos = () =>
    p.evaluate(() =>
      [...document.querySelectorAll('#mirador button, #mirador a')]
        .filter((e) => e.checkVisibility({ visibilityProperty: true }) && !e.closest('.esPuntos'))
        .map((e) => [e.getAttribute('aria-label') || e.textContent, e.getBoundingClientRect()])
        .filter(([, r]) => r.left < 0 || r.right > innerWidth + 1 || r.top < 0 || r.bottom > innerHeight + 1 || r.height < 40)
        .map(([n, r]) => n + ' ' + JSON.stringify(r)),
    )
  assert.deepEqual(await malos(), [])
  for (let i = 0; i < escenas.onon.puntos.length; i++) {
    await p.evaluate((i) => document.querySelectorAll('.esPunto')[i].click(), i)
    await sleep(1050)
    assert.deepEqual(await malos(), [], 'punto ' + i)
    // Lo que se explica queda a la vista, arriba de la ficha.
    const [y, x, tope] = await p.evaluate((i) => { const r = document.querySelectorAll('.esPunto')[i].getBoundingClientRect(); return [r.top + 22, r.left + 22, document.querySelector('.esFicha').getBoundingClientRect().top] }, i)
    assert(x > 10 && x < innerW(p) - 10 && y > 50 && y < tope, `El punto ${i} se ve: ${x}, ${y} (ficha en ${tope})`)
  }
  // Al girar el teléfono, lo que se explica sigue a la vista.
  const v = p.viewport()
  for (const [width, height] of [[v.height, v.width], [v.width, v.height]]) {
    await p.setViewport({ ...v, width, height })
    await sleep(1300)
    assert.equal(await p.evaluate(() => { const r = document.querySelector('.esPunto.este').getBoundingClientRect(); return !!document.elementFromPoint(r.left + 22, r.top + 22)?.closest('.este') }), true, `Girado a ${width}×${height} se ve el punto`)
  }
  await boton(p, 'cierra')
  await sleep(900)
  // Pellizcar desde el centro acerca la escena y no la página.
  const c = await p.createCDPSession(), antes = (await mira(p)).cam.fov, x = v.width / 2, y = v.height / 2, dedos = (d) => [{ x: x - d, y, id: 1 }, { x: x + d, y, id: 2 }]
  await c.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: dedos(20) })
  for (let d = 30; d <= 90; d += 15) { await c.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: dedos(d) }); await sleep(30) }
  await c.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] })
  await sleep(300)
  assert((await mira(p)).cam.fov < antes - 15, 'Pellizcar acerca')
  assert.equal(await p.evaluate(() => visualViewport.scale), 1, 'La página no se agranda')
  assert.equal(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true)
  console.log('Celular OK')
}
// Lo que hace alguien con prisa: tocar antes de tiempo, arrepentirse, girar el teléfono, usar los atajos.
const prisas = async ({ p, url, errors }) => {
  const entra = async (donde) => { await p.goto('about:blank'); await p.goto(url + '#historia/' + donde); await p.waitForFunction(() => window.ATLAS_HISTORICO && document.querySelector('.hxEntra'), { timeout: 10000 }) }
  const abierta = () => p.waitForFunction(() => window.ESCENA?.mira().lista && document.querySelector('#mirador').open, { timeout: 15000, polling: 30 })
  // Tocar durante la llegada no deja la vista torcida.
  const gestos = {
    arrastrar: async () => { await p.mouse.move(640, 380); await p.mouse.down(); await p.mouse.move(560, 372, { steps: 4 }); await p.mouse.up() },
    clic: () => p.mouse.click(640, 380),
    flecha: () => p.keyboard.press('ArrowRight'),
    más: () => p.keyboard.press('+'),
    rueda: async () => { await p.mouse.move(640, 380); await p.mouse.wheel({ deltaY: -120 }) },
    tabulador: () => p.keyboard.press('Tab'),
  }
  await entra('otomano/1453')
  for (const [nombre, gesto] of Object.entries(gestos)) {
    await boton0(p)
    await abierta()
    await sleep(350)
    assert(!(await mira(p)).llegó, 'Todavía va llegando')
    await gesto()
    await hasta(p, nombre + ': termina de llegar', 'm.llegó')
    await sleep(900)
    const { cam } = await mira(p)
    assert(cam.fov <= 110 && Math.abs(cam.y) < 62 && cam.k > 0.77, nombre + ' durante la llegada: ' + JSON.stringify(cam))
    await p.evaluate(() => document.querySelector('[data-es=sale]').click())
    await cerrada(p)
  }
  // El centro de la pantalla también se puede jalar: nada invisible lo tapa.
  await boton0(p)
  await lista(p)
  assert.equal(await p.evaluate(() => document.elementFromPoint(innerWidth / 2, innerHeight / 2).closest('canvas, .esPunto') !== null), true)
  // Con «Escape» la ficha se cierra y la vista se aleja, igual que con la X.
  await boton(p, 'punto:2')
  await hasta(p, 'Se acerca', 'm.cam.fov < 60')
  await sleep(900)
  await p.keyboard.press('Escape')
  await hasta(p, 'Se aleja al cerrar con Escape', '!m.ficha && m.cam.fov > 80')
  // Los atajos del atlas esperan afuera.
  await p.keyboard.press('/')
  await sleep(200)
  assert.equal(await p.evaluate(() => document.querySelector('#shade').hidden), true, '«/» no abre el buscador detrás')
  // La pantalla completa entra y sale, y no se queda puesta al regresar al mapa.
  await p.click('[data-es=pantalla]')
  await p.waitForFunction(() => document.fullscreenElement && document.querySelector('[data-es=pantalla]').title.startsWith('Salir'), { timeout: 4000 })
  await p.evaluate(() => document.querySelector('[data-es=sale]').click())
  await cerrada(p)
  await p.waitForFunction(() => !document.fullscreenElement, { timeout: 4000 })
  // Arrepentirse mientras se prepara: con «Siguiente» o con Escape, y volver a entrar.
  await entra('mongol/1206')
  for (const seVa of [() => p.keyboard.press('Escape'), () => p.evaluate(() => document.querySelector('[data-do=hxNext]').click())]) {
    await boton0(p)
    await sleep(200)
    await seVa()
    await sleep(1100)
    assert.deepEqual(await p.evaluate(() => [!!document.querySelector('#mirador')?.open, location.hash.endsWith('dentro')]), [false, false])
  }
  await p.evaluate(() => document.querySelector('[data-do=hxPrev]').click())
  await p.waitForSelector('.hxEntra')
  await boton0(p)
  await abierta()
  // Si la tarjeta gráfica se reinicia, la escena vuelve entera.
  await hasta(p, 'Llega', 'm.llegó')
  await boton(p, 'punto:1')
  await sleep(300)
  await p.evaluate(async () => { const x = document.querySelector('#mirador canvas').getContext('webgl2').getExtension('WEBGL_lose_context'); x.loseContext(); await new Promise((r) => setTimeout(r, 300)); x.restoreContext() })
  await sleep(600)
  await lista(p)
  assert.deepEqual(await p.evaluate(() => [document.querySelector('#mirador').classList.contains('leyendo'), getComputedStyle(document.querySelector('.esIA')).visibility]), [false, 'visible'])
  // Entrar a media marcha deja el botón del viaje como debe.
  await entra('otomano/1453')
  await p.evaluate(() => document.querySelector('[data-do=hxPrev]').click())
  await sleep(300)
  await p.evaluate(() => document.querySelector('[data-do=hxNext]').click())
  await sleep(900)
  await boton0(p)
  await abierta()
  await p.evaluate(() => document.querySelector('[data-es=sale]').click())
  await cerrada(p)
  assert.match(await p.$eval('[data-do=hxPlay]', (e) => e.getAttribute('aria-label') || e.title), /Reproducir/)
  // Chrome avisa del reinicio de la tarjeta gráfica que provocó esta misma prueba.
  errors.splice(0, errors.length, ...errors.filter((e) => !/context/i.test(e)))
  console.log('Tocar antes de tiempo, arrepentirse y pantalla completa OK')
}
// En varias pantallas: lo que se explica no queda debajo de la ficha ni del título, y ningún letrero se corta ni tapa el nombre de la escena.
const pantallas = (...medidas) => async ({ p, url }) => {
  const una = Object.entries(indice).filter(([, id], i, x) => x.findIndex((e) => e[1] === id) === i)
  for (const [width, height] of medidas) for (const [k, id] of una) {
    await p.goto('about:blank')
    await p.setViewport({ width, height, isMobile: width < 800, hasTouch: width < 800 })
    await p.goto(url + '#historia/' + k.replace(' ', '/') + '/dentro')
    await lista(p)
    const donde = `${id} en ${innerW(p)}×${p.viewport().height}`
    for (let i = 0; i < escenas[id].puntos.length; i++) {
      await p.evaluate((i) => document.querySelectorAll('.esPunto')[i].click(), i)
      await hasta(p, 'Termina de girar', 'm.punto === a[0] && !m.dibujando', i)
      // Lo que se explica, que puede ser una cara, queda a la vista y sin nada encima.
      const mal = await p.evaluate((ve) => {
        const [x, y] = ESCENA.mira().cara, e = document.elementFromPoint(x, y)
        return (ve ? e?.matches('canvas') : e?.closest('.este')) && x > 14 && x < innerWidth - 14 && y > 60 ? '' : [x, y, e?.className].join(' ')
      }, !!escenas[id].puntos[i].ve)
      assert.equal(mal, '', `${donde}: se ve el punto ${i}`)
    }
    await boton(p, 'cierra')
    for (let x = -180; x < 180; x += 24) for (const y of [-8, 14, 34]) {
      await p.evaluate((c) => ESCENA.pon(c), { x, y, fov: 84 })
      await hasta(p, 'Se acomoda', '!m.dibujando')
      const mal = await p.evaluate(() => {
        const n = document.querySelector('.esNombre').getBoundingClientRect()
        return [...document.querySelectorAll('.esPunto:not(.fuera) span')].filter((s) => s.offsetWidth).map((s) => [s.textContent, s.getBoundingClientRect(), s.parentNode.getBoundingClientRect().left + 22])
          .filter(([, r, px]) => (r.right > innerWidth + 1 && px < innerWidth - 20) || (r.top < n.bottom - 2 && r.left < n.right && r.right > n.left)).map(([t, r]) => `${t} ${Math.round(r.left)}–${Math.round(r.right)}, ${Math.round(r.top)}`)
      })
      assert.deepEqual(mal, [], `${donde}, mirando a ${x}, ${y}`)
    }
  }
  console.log('Letreros y fichas completos en ' + medidas.join(' y ') + ' OK')
}
const innerW = (p) => p.viewport().width
// Con movimiento reducido la escena espera quieta. Sin 3D quedan los textos con sus fuentes.
const calma = async ({ p }) => {
  await ir(p, 'mongol/1206')
  await boton0(p)
  await lista(p)
  await sleep(300)
  const m = await mira(p)
  assert(!m.viva && !m.dibujando && !m.videos && m.cam.fov < 120, 'Sin llegada ni movimiento: ' + JSON.stringify(m))
  await boton(p, 'sale')
  await cerrada(p)
  await p.evaluate(() => {
    const f = HTMLCanvasElement.prototype.getContext
    HTMLCanvasElement.prototype.getContext = function (t, ...r) { return t === 'webgl2' ? null : f.call(this, t, ...r) }
  })
  await boton0(p)
  await p.waitForSelector('.sin3d .esFicha h2', { timeout: 8000 })
  const cuantas = () => p.$$eval('.sin3d .esFicha a', (x) => x.length)
  assert.equal(await cuantas(), escenas.onon.puntos.length)
  assert.equal(await p.$$eval('.sin3d .esDuda', (x) => x.length), escenas.onon.puntos.filter((q) => q.duda).length, 'También sin 3D se dice lo que se duda')
  await boton(p, 'info')
  await boton(p, 'cierra')
  assert.equal(await cuantas(), escenas.onon.puntos.length, 'Al cerrar la información regresan los textos')
  await p.keyboard.press('Escape')
  await cerrada(p)
  console.log('Movimiento reducido y sin 3D OK')
}
const quieta = [1366, 768, { ...sin, calma: true }]
// «node pruebas/escenas.mjs vida» corre solo esa parte.
const partes = { contenido, recorrido, enlaces: enlaces(0), enlaces2: enlaces(1), prisas, vida, celular: [[360, 740, { ...sin, movil: true, dpr: 2 }], celular], calma: [[1000, 700, { ...sin, calma: true }], calma], grandes: [quieta, pantallas([1366, 768])], acostado: [quieta, pantallas([740, 360])], alto: [quieta, pantallas([390, 844])], angosto: [quieta, pantallas([320, 568])] },
  pide = process.argv.slice(2)
await check([1280, 760, sin], ...Object.entries(partes).filter(([n]) => !pide.length || pide.includes(n)).map(([, x]) => x))
