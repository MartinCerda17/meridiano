// El paso a las otras salas: alejarse hasta el espacio, volver de allá y bajar a los valles de los dinosaurios.
// Las salas vecinas son aquí páginas vacías: lo que se revisa es a dónde manda Meridiano y cómo queda al regresar.
import assert from 'node:assert/strict'
import { existsSync, readFileSync } from 'node:fs'
import { createServer } from 'node:http'
import { extname } from 'node:path'
import { check, drawn, sleep } from './base.mjs'

const types = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.svg': 'image/svg+xml', '.webp': 'image/webp', '.woff2': 'font/woff2', '.m4a': 'audio/mp4', '.bin': 'application/octet-stream' }
const server = createServer((req, res) => {
  const path = decodeURIComponent(new URL(req.url, 'http://x').pathname),
    [, room, rest] = /^\/(\w+)\/(.*)$/.exec(path) || []
  const send = (type, data) => res.writeHead(200, { 'Content-Type': type, 'Cache-Control': 'max-age=600' }).end(data)
  if (room === 'meridiano' && !rest.includes('..')) {
    const file = 'docs/' + (rest || 'index.html')
    if (existsSync(file)) return send(types[extname(file)] || 'text/plain', readFileSync(file))
  }
  if (rest === '') return send(types['.html'], '<!doctype html><meta name="viewport" content="width=device-width"><title>' + room + '</title><style>@view-transition{navigation:auto}</style>' + room)
  if (/^llegada\//.test(rest)) return send('image/webp', readFileSync('docs/dinos/triceratops.webp'))
  res.writeHead(path === '/favicon.ico' ? 204 : 404).end()
})
await new Promise((ok) => server.listen(0, '127.0.0.1', ok))
const where = 'http://127.0.0.1:' + server.address().port + '/meridiano/'
// Sin la preparación por adelantado, la hoja de la prueba es siempre la misma.
const options = [1366, 768, { where, args: ['--disable-features=Prerender2,SpeculationRules'] }]

const state = (p) => p.evaluate(() => ({ ...qa.G.state(), ...qa.G.spot(), hint: document.getElementById('pista').textContent, clase: document.body.className, hash: location.hash }))
const at = (p) => p.evaluate(() => location.pathname + location.hash)
// El globo puede tardar en asentarse, pero siempre deja de dibujar.
async function rests(p) {
  let n
  for (let i = 0; i < 5; i++) if (!(n = await drawn(p))) return
  assert.fail('sigue dibujando en reposo: ' + n)
}
async function fresh(p, hash = '') {
  await p.goto('about:blank')
  await p.goto(where + '?pruebas' + hash)
  await p.waitForFunction('window.qa && document.querySelector("#coords").textContent.length>0', { timeout: 15000 })
  await sleep(500)
}
async function left(p, room, wait = 5000) {
  for (let t = 0; t < wait; t += 60) {
    if ((await at(p).catch(() => '')).startsWith('/' + room + '/')) return at(p)
    await sleep(60)
  }
  assert.fail('no salió a ' + room + ': ' + (await at(p)))
}
async function back(p) {
  await p.evaluate(() => history.back()).catch(() => {})
  await p.waitForFunction('window.qa', { timeout: 9000 })
  await sleep(700)
}
// Sigue la liga en cada cuadro: con la computadora ocupada, verla en un solo instante engaña.
const follow = (p) => p.evaluate(() => {
  window.tope = 0
  const see = () => { tope = Math.max(tope, qa.G.state().liga); requestAnimationFrame(see) }
  see()
})
// La pasada entera sale de la página: mandada giro por giro desde aquí, con la computadora ocupada se vuelve varias.
const spin = async (p, deltas, gap) => {
  await p.mouse.move(470, 400)
  await p.evaluate(async (deltas, gap) => {
    const to = document.elementFromPoint(470, 400)
    for (const deltaY of deltas) {
      to.dispatchEvent(new WheelEvent('wheel', { deltaY, clientX: 470, clientY: 400, bubbles: true, cancelable: true }))
      if (gap) await new Promise((ok) => setTimeout(ok, gap))
    }
  }, deltas, gap)
}

// Con la rueda: una sola pasada, por fuerte que sea, solo avisa.
const rueda = async ({ p }) => {
  await fresh(p)
  const before = await state(p)
  await follow(p)
  await spin(p, Array(14).fill(120), 15)
  await sleep(120)
  assert.match((await state(p)).hint, /Sigue alejándote/)
  await sleep(1700)
  const pulled = await p.evaluate(() => tope)
  assert(pulled > 0.1 && pulled < 0.75, 'la liga se jaló ' + pulled)
  let s = await state(p)
  assert.equal(await at(p), '/meridiano/')
  assert.equal(s.liga, 0, 'el globo no volvió a su tamaño')
  assert(Math.abs(s.R / before.R - 0.68) < 0.01, 'quedó en ' + s.R / before.R)
  await rests(p)
  // El impulso de un panel táctil, que se va apagando solo, tampoco saca a nadie.
  await fresh(p)
  await spin(p, Array.from({ length: 60 }, (_, i) => 90 * Math.exp(-i / 14)), 12)
  await sleep(1300)
  assert.equal(await at(p), '/meridiano/', 'el impulso lo sacó del mapa')
  // Con el aviso a la vista, el segundo jalón sí sale, hacia el lugar que mira el globo.
  await spin(p, Array(5).fill(120), 40)
  const from = await state(p),
    n = (v) => (+v.toFixed(1)).toFixed(1)
  assert.equal(await left(p, 'espacio'), `/espacio/#meridiano/${n(from.lat)},${n(from.lon)}`)
  await back(p)
  s = await state(p)
  assert.equal(s.clase, '')
  assert.equal(s.hash, '')
  assert(Math.abs(s.R - before.R) < 1 && s.liga === 0, 'al regresar quedó encogido: ' + s.R)
  assert.equal(await p.$eval('#top', (e) => getComputedStyle(e).opacity), '1')
  assert.equal(await p.$eval('#lejos', (e) => +getComputedStyle(e).opacity), 0)
  await rests(p)
  console.log('Rueda: avisa, regresa a su tamaño, sale al segundo jalón y vuelve entero OK')
}
// Con el botón y el teclado.
const botones = async ({ p }) => {
  await fresh(p)
  await p.evaluate(() => { for (let i = 0; i < 6; i++) document.querySelector('[data-do=minus]').click() })
  await sleep(900)
  assert.equal(await at(p), '/meridiano/', 'seis toques seguidos lo sacaron')
  assert.match((await state(p)).hint, /espacio/)
  await p.evaluate(() => document.querySelector('[data-do=minus]').click())
  await left(p, 'espacio')
  await back(p)
  // La tecla apretada llega al tope y ahí se queda.
  await fresh(p)
  await p.focus('#labels')
  for (let i = 0; i < 40; i++) {
    await p.keyboard.down('-')
    await sleep(20)
  }
  await p.keyboard.up('-')
  await sleep(700)
  assert.equal(await at(p), '/meridiano/', 'la tecla apretada lo sacó')
  await p.keyboard.press('-')
  await sleep(600)
  await p.keyboard.press('-')
  await left(p, 'espacio')
  // En las otras secciones el tope sigue siendo un tope.
  await fresh(p, '#dinos')
  await sleep(1300)
  await spin(p, Array(20).fill(120), 30)
  await sleep(500)
  await spin(p, Array(20).fill(120), 30)
  await sleep(700)
  assert.equal(await at(p), '/meridiano/#dinos')
  assert.equal((await state(p)).liga, 0)
  console.log('Botón −, tecla − y otras secciones OK')
}
// «Salir al espacio»: el último cuadro es el que pide la sala Espacio.
const salir = async ({ p }) => {
  for (const [w, h] of [[1366, 768], [390, 844]]) {
    await p.setViewport({ width: w, height: h, deviceScaleFactor: 1 })
    await fresh(p)
    await p.evaluate(() => navigation.addEventListener('navigate', () => sessionStorage.setItem('fin', JSON.stringify(qa.G.spot())), { once: true }))
    const b = await p.$eval('#salir', (e) => { const r = e.getBoundingClientRect(); return [r.width, r.height, e.textContent, document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2)?.closest('#salir') === e] })
    assert(b[0] >= 44 && b[1] >= 40 && b[2] === 'Salir al espacio' && b[3], 'botón: ' + b)
    await p.focus('#salir')
    await p.keyboard.press('Enter')
    await left(p, 'espacio')
    const f = JSON.parse(await p.evaluate(() => sessionStorage.getItem('fin')))
    assert(Math.abs(f.u - w / 2) < 1 && Math.abs(f.v - h / 2) < 1, 'el globo no quedó al centro: ' + [f.u, f.v])
    assert(Math.abs(f.R * 2 - (w < h ? w * 0.6 : h * 0.34)) < 1, 'diámetro ' + f.R * 2)
    await back(p)
    assert.equal((await state(p)).clase, '')
  }
  console.log('Botón «Salir al espacio», con el tamaño y el lugar acordados OK')
}
// Dos dedos en el celular.
const dedos = async ({ p }) => {
  await p.setViewport({ width: 390, height: 844, deviceScaleFactor: 1, isMobile: true, hasTouch: true })
  await fresh(p)
  const cdp = await p.createCDPSession(),
    send = (type, d) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: d ? [{ x: 195 - d, y: 300, id: 1 }, { x: 195 + d, y: 300, id: 2 }] : [] })
  const pinch = async (to) => {
    await send('touchStart', 150)
    for (let d = 150; d > to; d -= 6) {
      await send('touchMove', d)
      await sleep(12)
    }
  }
  await follow(p)
  await pinch(20)
  await p.waitForFunction(() => tope > 0.1 && /espacio/.test(document.getElementById('pista').textContent), { timeout: 2000 })
  await send('touchEnd')
  await sleep(900)
  assert.equal(await at(p), '/meridiano/', 'el primer pellizco lo sacó')
  assert.equal((await state(p)).liga, 0)
  await pinch(50).catch(() => {})
  await left(p, 'espacio')
  console.log('Pellizco: avisa, regresa y sale al segundo OK')
}
// De regreso del espacio, el globo empieza pequeño y termina en su lugar.
const llegada = async ({ p }) => {
  await p.goto('about:blank')
  await p.evaluateOnNewDocument(() => {
    window.vistas = []
    const see = () => { if (window.qa) vistas.push(qa.G.spot().R); requestAnimationFrame(see) }
    requestAnimationFrame(see)
  })
  await p.goto(where + '?pruebas#espacio/19.4,-99.1')
  await p.waitForFunction('window.qa && !qa.G.away', { timeout: 9000 })
  await sleep(400)
  const s = await state(p),
    seen = await p.evaluate(() => vistas)
  assert(Math.abs(seen[0] * 2 - 768 * 0.34) < 1, 'empezó con ' + seen[0] * 2)
  assert(seen.every((v, i) => !i || v >= seen[i - 1] - 0.01), 'el tamaño brincó')
  assert.deepEqual([s.hash, s.clase, s.zoom, +s.lat.toFixed(1), +s.lon.toFixed(1)], ['', '', 1, 19.4, -99.1])
  assert.equal(await p.evaluate(() => document.documentElement.className), '')
  await rests(p)
  // Con movimiento reducido no hay vuelos, de ida ni de vuelta.
  await p.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'reduce' }])
  await fresh(p, '#espacio/-33,151')
  assert.deepEqual(await p.evaluate(() => [Math.round(qa.G.state().lat), Math.round(qa.G.state().lon), qa.G.state().zoom, location.hash, document.documentElement.className]), [-33, 151, 1, '', ''])
  await p.evaluate(() => document.getElementById('salir').click())
  assert.equal(await left(p, 'espacio', 900), '/espacio/#meridiano/-33.0,151.0')
  console.log('Llegada desde el espacio y movimiento reducido OK')
}
// Las dos entradas a Mesozoico, y el regreso al mismo lugar y época.
const valles = async ({ p }) => {
  const list = JSON.parse(readFileSync('datos/dinosaurios.json')),
    ours = JSON.parse(readFileSync('datos/valles.json')),
    file = '../Mesozoico/src/valles.js',
    theirs = existsSync(file) ? (await import('../' + file)).VALLES : null
  if (theirs) {
    for (const v of theirs) {
      for (const r of v.regiones) assert.equal(ours.regiones[r.id]?.[3], r.edad, r.id)
      for (const m of v.manadas) assert(ours.viven[m.region].includes(m.id), m.id + ' vive en ' + m.region)
    }
  } else console.log('Mesozoico no está en esta computadora: no se compararon sus regiones')
  await fresh(p, '#dinos')
  await sleep(500)
  for (const d of list) {
    await p.evaluate((id) => (location.hash = '#dinos/' + id), d.id)
    await p.waitForFunction((id) => qa.dinos.look().id === id, {}, d.id)
    const region = Object.keys(ours.viven).find((k) => ours.viven[k].includes(d.id)),
      doors = await p.$$eval('.dnDoor', (e) => e.map((a) => [a.dataset.door, a.pathname + new URL(a.href).hash, a.offsetHeight >= 44]))
    assert.deepEqual(doors, [['fauna', `/mesozoico/#meridiano/${region}/${d.id}`, true], ['ambiente', `/mesozoico/#meridiano/${region}`, true]], d.id)
  }
  // Uno que todavía no vive en Mesozoico: solo el valle de su época, y se dice.
  const none = await p.evaluate(() => qa.dinos.look().doors({ id: 'otro', name: 'Otro', era: 1, age: 165, sites: [[0, 0, 'Aquí', 'MEX', 'X']] }))
  assert(!none.includes('data-door="fauna"') && none.includes('#meridiano/oxford"') && /todavía no vive en Mesozoico/.test(none), none)
  // Ida y vuelta, en su época y en el segundo sitio.
  await p.evaluate(() => (location.hash = '#dinos/triceratops'))
  await p.waitForFunction(() => qa.dinos.look().id === 'triceratops')
  await p.evaluate(() => document.querySelector('[data-do=dnThen]').click())
  await p.waitForFunction(() => Math.round(qa.dinos.look().ma) === 67 && !qa.dinos.look().trip, { timeout: 9000 })
  await p.evaluate(() => document.querySelector('[data-do="dnSite:1"]').click())
  await sleep(1100)
  const now = () => p.evaluate(() => { const { id, ma, spot } = qa.dinos.look(), g = qa.G.state(); return [id, Math.round(ma), spot, document.body.className, !!document.getElementById('bajada'), Math.round(g.lat), Math.round(g.lon)] }),
    before = await now()
  for (const kind of ['fauna', 'ambiente']) {
    await p.click('[data-door=' + kind + ']')
    assert.equal(await left(p, 'mesozoico'), '/mesozoico/#meridiano/hellcreek' + (kind === 'fauna' ? '/triceratops' : ''))
    await back(p)
    assert.deepEqual(await now(), before, 'al regresar de ' + kind)
  }
  // Y si el navegador tuvo que volver a cargar la página.
  await fresh(p, '#dinos/triceratops/67/1')
  await p.waitForFunction(() => Math.round(qa.dinos.look().ma) === 67 && !qa.dinos.look().trip && !qa.G.moving(), { timeout: 9000 })
  const again = await now()
  assert.deepEqual(again.slice(0, 5), before.slice(0, 5))
  assert(Math.abs(again[5] - before[5]) < 2 && Math.abs(again[6] - before[6]) < 2, 'mira a otro lado: ' + again)
  console.log('32 entradas a Fauna y Ambiente, y regreso al mismo lugar y época OK')
}
await check(options, rueda, botones, salir, dedos, llegada, valles)
