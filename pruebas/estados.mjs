// Estados, provincias y regiones: los contornos, los nombres y lo que pasa al tocarlos.
import assert from 'node:assert/strict'
import { readFileSync, readdirSync, statSync } from 'node:fs'
import { check, drawn, sleep } from './base.mjs'
import { unpack } from '../src/mapa.js'

const shapes = JSON.parse(readFileSync('fuentes/estados.json')),
  names = JSON.parse(readFileSync('datos/estados.json')),
  { countries } = JSON.parse(readFileSync('datos/mundo.json')),
  codes = Object.keys(shapes),
  wrong = []
assert.deepEqual(Object.keys(names).sort(), codes.toSorted(), 'Los nombres y los contornos no son de los mismos países')
assert(codes.length > 170, 'Faltan países')
let total = 0
const maps = {}
for (const code of codes) {
  const { m, packed, d } = shapes[code],
    { uno, varios, nota, fuente, d: called } = names[code],
    ids = Object.keys(d)
  total += ids.length
  // Cada división tiene nombre propio, sin repetir, y cada nota una fuente que se puede abrir.
  assert.deepEqual(Object.keys(called).sort(), ids.toSorted(), code + ': nombres y contornos distintos')
  const plain = ids.map((id) => called[id][0].normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-'))
  if (new Set(plain).size !== plain.length) wrong.push(code + ': nombres repetidos ' + plain.filter((n, i) => plain.indexOf(n) !== i))
  for (const id of ids) {
    const [name, more = {}] = called[id]
    if (!name || name !== name.trim() || !/^\p{Lu}|^\d/u.test(name)) wrong.push(code + ': nombre raro «' + name + '»')
    if (more.aviso && !/^https:\/\//.test(more.fuente?.[1])) wrong.push(code + ' ' + name + ': aviso sin fuente')
  }
  // En Bangladés y Fiyi sí se llaman divisiones.
  if (!uno || !varios || (uno === 'división' && !['BGD', 'FJI'].includes(code))) wrong.push(code + ': falta cómo se llaman sus divisiones')
  if (nota && !/^https:\/\//.test(fuente?.[1])) wrong.push(code + ': nota sin fuente')
  const { arcs, countries: regions } = unpack({ packed, scale: [0.002, 0.002], translate: [-180, -90], shapes: ids.map((id) => [id, id, d[id][2]]) })
  maps[code] = regions
  // Una frontera interior tiene exactamente un dueño de cada lado; una orilla, uno solo.
  const uses = new Map()
  for (const id of ids) for (const a of d[id][2].flat(2)) uses.set(a < 0 ? ~a : a, (uses.get(a < 0 ? ~a : a) ?? 0) + 1)
  arcs.forEach((_, i) => {
    const n = uses.get(i) ?? 0
    if (i < m ? n > 2 || n < 1 : n !== 1) wrong.push(code + ': frontera ' + i + ' con ' + n + ' dueños')
  })
  // El punto donde va el nombre cae dentro de su división y en ninguna otra.
  for (const r of regions) {
    const [km2, [lat, lon]] = d[r.id],
      own = regions.filter((x) => x.contains(lon, lat))
    if (own.length > 1 || (km2 > 60 && own[0] !== r)) wrong.push(code + ' ' + called[r.id][0] + ': su nombre cae en ' + own.map((x) => called[x.id][0]))
  }
}
// La suma de las partes es el país. Las excepciones: territorios que otras fuentes cuentan aparte o al revés.
const apart = new Set('ARE FRA LBR MAR NLD PHL PYF SAU SRB SUR YEM'.split(' '))
for (const code of codes) {
  const k = Object.values(shapes[code].d).reduce((n, x) => n + x[0], 0) / countries[code].area
  if (k < (apart.has(code) ? 0.79 : 0.9) || k > (apart.has(code) ? 1.34 : 1.1)) wrong.push(code + ': sus divisiones suman ' + (k * 100).toFixed(0) + ' % del país')
}
// Ciudades conocidas, para detectar un nombre puesto en el lugar equivocado.
for (const [code, lon, lat, want] of [
  ['MEX', -99.13, 19.43, 'Ciudad de México'], ['MEX', -103.35, 20.67, 'Jalisco'], ['MEX', -100.31, 25.67, 'Nuevo León'], ['MEX', -89.62, 20.97, 'Yucatán'],
  ['USA', -97.74, 30.27, 'Texas'], ['USA', -118.24, 34.05, 'California'], ['CAN', -73.57, 45.5, 'Quebec'], ['BRA', -46.63, -23.55, 'São Paulo'],
  ['ARG', -64.18, -31.42, 'Córdoba'], ['ESP', -3.7, 40.42, 'Madrid'], ['ESP', 2.17, 41.4, 'Cataluña'], ['FRA', 2.35, 48.86, 'Isla de Francia'],
  ['ITA', 11.26, 43.77, 'Toscana'], ['DEU', 11.58, 48.14, 'Baviera'], ['GBR', -3.19, 55.95, 'Escocia'], ['JPN', 135.76, 35.01, 'Kioto'],
  ['IRL', -6.35, 53.35, 'Dublín'], ['CHN', 104.07, 30.66, 'Sichuan'], ['IND', 72.88, 19.08, 'Maharashtra'], ['AUS', 151.21, -33.87, 'Nueva Gales del Sur'],
]) {
  const id = maps[code].find((r) => r.contains(lon, lat))?.id
  if (names[code].d[id]?.[0] !== want) wrong.push(want + ' aparece como ' + names[code].d[id]?.[0])
}
assert.deepEqual(wrong, [], wrong.length + ' problemas en los datos')
const files = readdirSync('docs/estados'),
  heavy = files.filter((f) => statSync('docs/estados/' + f).size > 160e3)
assert.equal(files.length, codes.length + 1)
assert.deepEqual(heavy, [], 'Archivos pesados')
console.log(codes.length + ' países y ' + total.toLocaleString('en') + ' divisiones OK')

const word = (p) => p.evaluate(() => document.querySelector('#panel h1').textContent)
const calm = (p) => p.waitForFunction(() => !qa.G.moving(), { timeout: 5000 })
const press = (p, cmd) => p.evaluate((c) => document.querySelector('[data-do="' + c + '"]').click(), cmd)
const title = (p, want) =>
  p.waitForFunction((t) => document.querySelector('#panel h1')?.textContent === t, { timeout: 5000 }, want).catch(async () => assert.equal(await word(p), want))
// Pantalla de un lugar del mapa.
const spot = (p, at) =>
  p.evaluate((at) => {
    const [u, v] = qa.G.view.xy(at),
      b = document.querySelector('#labels').getBoundingClientRect()
    return [b.left + u, b.top + v]
  }, at)
// Cómo se cuentan: el título lo arma scripts/divisiones.mjs.
const counts = JSON.parse(readFileSync('docs/atlas/datos.js', 'utf8').match(/"estados":(\{"v":.*?\]\}\})/)[1]).n
const n = (code) => counts[code][2] ?? counts[code].slice(0, 2).join(' ')
assert.equal(n('MEX'), '31 estados y Ciudad de México')
assert.equal(n('IND'), '28 estados y 8 territorios de la unión')
assert.equal(n('RUS'), '85 sujetos federales')

const mapa = async ({ p }) => {
  // El botón sobre el mapa abre los estados; un toque elige uno y otro toque, otro.
  await p.evaluate(() => document.querySelector('[data-do="search"]').click())
  await p.keyboard.type('mexico')
  await p.keyboard.press('Enter')
  await calm(p)
  await press(p, 'parts')
  await title(p, n('MEX'))
  await calm(p)
  // Puede llegar un último cuadro cuando termina de cargarse el detalle; más de uno sería dibujar de balde.
  await sleep(700)
  // Con la computadora ocupada, el detalle tarda más en llegar: se le dan unos segundos.
  let still = false
  for (let i = 0; i < 8 && !still; i++) still = (await drawn(p)) <= 1
  assert(still, 'Con los estados a la vista el globo no descansa')
  for (const [at, want] of [[[20.67, -103.35], 'Jalisco'], [[28.6, -106.1], 'Chihuahua'], [[19.35, -99.15], 'Ciudad de México']]) {
    await p.mouse.click(...(await spot(p, at)))
    await title(p, want)
    await sleep(60)
  }
  assert.equal(await p.evaluate(() => location.hash), '#estados/MEX/ciudad-de-mexico')
  await sleep(700)
  assert((await drawn(p)) <= 1, 'Con un estado elegido el globo no descansa')
  // Un vecino, la lista, otra vez la ficha: cada regreso cierra una sola cosa.
  await p.evaluate(() => document.querySelector('.pills.parts button').click())
  await calm(p)
  assert.notEqual(await word(p), 'Ciudad de México')
  for (const want of [n('MEX'), 'México']) {
    await p.evaluate(() => history.back())
    await title(p, want)
  }
  await sleep(300)
  assert.equal(await p.evaluate(() => location.hash), '#pais/MEX')
  // Otro país se elige con un toque, aunque los estados estén abiertos.
  await press(p, 'parts')
  await title(p, n('MEX'))
  await calm(p)
  await p.mouse.click(...(await spot(p, [15.5, -90.3])))
  await title(p, 'Guatemala')
  // El segundo toque sobre el mismo país abre sus divisiones.
  await calm(p)
  await p.mouse.click(...(await spot(p, [15.5, -90.3])))
  await title(p, n('GTM'))
  await calm(p)
  // Entrar a otra sección los cierra y limpia el mapa.
  await press(p, 'dinos')
  await sleep(900)
  await press(p, 'explore')
  await title(p, 'Guatemala')
  // Una capa del mapa también.
  await press(p, 'parts')
  await title(p, n('GTM'))
  await press(p, 'layers')
  await press(p, 'layer:hdi')
  await title(p, 'Guatemala')
  console.log('Tocar, volver, cambiar de país y de sección OK')
}
const busca = async ({ p }) => {
  // El buscador conoce los estados, también por su nombre en otro idioma.
  const find = async (text, want) => {
    await press(p, 'search')
    await p.keyboard.type(text)
    await p.waitForFunction((w) => [...document.querySelectorAll('#hits [data-do^="place:"]')].some((b) => b.textContent.startsWith(w)), { timeout: 5000 }, want)
    await p.evaluate((w) => [...document.querySelectorAll('#hits [data-do^="place:"]')].find((b) => b.textContent.startsWith(w)).click(), want)
    await title(p, want)
  }
  await find('michoacan', 'Michoacán')
  await find('bayern', 'Baviera')
  // Una dirección compartida abre lo mismo. Una que no existe muestra la lista.
  await p.evaluate(() => (location.hash = '#estados/JPN/kioto'))
  await title(p, 'Kioto')
  await p.evaluate(() => (location.hash = '#estados/JPN/no-existe'))
  await title(p, n('JPN'))
  // Los más pesados se abren sin congelar la pantalla.
  const slow = {}
  for (const code of ['CAN', 'RUS', 'USA', 'IDN', 'PHL']) {
    // El hueco más largo entre dos cuadros, desde que se pide el mapa hasta que la cámara se detiene.
    await p.evaluate(() => {
      window.longest = 0
      let last = 0
      const run = (window.run = {})
      const tick = (t) => {
        if (last) longest = Math.max(longest, t - last)
        last = t
        if (window.run === run) requestAnimationFrame(tick)
      }
      requestAnimationFrame(tick)
    })
    await p.evaluate((c) => (location.hash = '#estados/' + c), code)
    await title(p, n(code))
    await calm(p)
    slow[code] = Math.round(await p.evaluate(() => longest))
  }
  assert(Math.max(...Object.values(slow)) < 200, 'Abrir los estados congela la pantalla: ' + JSON.stringify(slow))
  console.log('Buscador, direcciones y países pesados OK', JSON.stringify(slow))
}
const celular = async ({ p }) => {
  await p.evaluate(() => (location.hash = '#estados/FRA'))
  await title(p, n('FRA'))
  await calm(p)
  const wide = await p.evaluate(() => [document.documentElement.scrollWidth, innerWidth])
  assert(wide[0] <= wide[1], 'La ficha se sale de la pantalla')
  const low = await p.evaluate(() => [...document.querySelectorAll('#panel button')].filter((b) => b.getBoundingClientRect().height < 32).map((b) => b.textContent))
  assert.deepEqual(low, [], 'Botones difíciles de tocar')
  await p.evaluate(() => document.querySelector('.partRow:nth-child(12)').click())
  await calm(p)
  assert(await p.evaluate(() => scrollY < 10), 'Al elegir de la lista no se ve el mapa')
  console.log('Celular OK')
}
// El botón de las divisiones se lee completo, sin salirse, con el nombre que lleva en cada país.
const boton = async ({ p }) => {
  for (const w of [320, 360, 390]) {
    await p.setViewport({ width: w, height: 640, isMobile: true, hasTouch: true })
    await sleep(200)
    const bad = await p.evaluate(async () => {
      const out = [],
        go = document.body.appendChild(document.createElement('button')),
        seen = new Set()
      for (const code of Object.keys(D.estados.n)) {
        go.dataset.do = 'select:' + code
        go.click()
        const b = document.querySelector('#parts'),
          layers = document.querySelector('.layers'),
          r = b?.getBoundingClientRect()
        if (!b) out.push(code + ': sin botón')
        else if (!seen.has(b.textContent)) {
          seen.add(b.textContent)
          if (r.right > innerWidth - 8) out.push(b.textContent + ' llega a ' + Math.round(r.right))
          if (b.scrollWidth > b.clientWidth + 1 || b.firstElementChild.nextElementSibling.offsetHeight > r.height - 4) out.push(b.textContent + ' no cabe')
          if (layers.firstElementChild.nextElementSibling.offsetHeight > 24) out.push('«Capas» en varios renglones')
        }
      }
      go.remove()
      return [...out, seen.size < 20 && 'faltan nombres'].filter(Boolean)
    })
    assert.deepEqual(bad, [], w + ' px')
  }
  console.log('Botón de divisiones completo en tres anchos y 176 países OK')
}
await check([], mapa, async (lab) => (await busca(lab), boton(lab)), [[320, 640, { dpr: 2 }], celular])
