// Vigila lo que hace rápido al atlas: el peso publicado, lo que baja la primera visita y que ninguna
// acción congele la pantalla. Los límites dejan holgura; si uno falla, algo se volvió pesado.
import assert from 'node:assert/strict'
import { readdirSync, readFileSync, statSync } from 'node:fs'
import { extname } from 'node:path'
import { gzipSync } from 'node:zlib'
import { check, drawn, sleep } from './base.mjs'

const MB = 1e6,
  files = readdirSync('docs', { recursive: true })
    .map((f) => ['docs/' + f, statSync('docs/' + f)])
    .filter(([, s]) => s.isFile()),
  total = files.reduce((n, [, s]) => n + s.size, 0)
// GitHub Pages admite sitios de hasta 1 GB.
assert(total < 250 * MB, 'El sitio pesa ' + (total / MB).toFixed(0) + ' MB')
const large = files.filter(([f, s]) => s.size > 3 * MB && !f.startsWith('docs/flujos/'))
assert.deepEqual(large.map(([f]) => f), [], 'Archivos demasiado grandes')

// La estela de Historia se mueve nueve segundos y después el globo descansa.
const reposo = async ({ p }) => {
  await p.evaluate(() => (location.hash = '#historia/mongol/1279'))
  await sleep(12500)
  assert.equal(await drawn(p), 0, 'Historia sigue dibujando sin necesidad')
}
const fluidez = async ({ open, url }) => {
  const p = await open('#pruebas')
  // Lo que viaja en la primera visita, comprimido como lo entrega Pages.
  const names = await p.evaluate(() => performance.getEntriesByType('resource').map((r) => r.name))
  const wire = [url, ...names.filter((n) => n.startsWith(url))].reduce((n, u) => {
    const file = 'docs/' + (new URL(u).pathname.slice(1) || 'index.html'),
      data = readFileSync(file)
    return n + (['.js', '.html', '.svg'].includes(extname(file)) ? gzipSync(data).length : data.length)
  }, 0)
  assert(wire < 2.6 * MB, 'La primera visita baja ' + (wire / MB).toFixed(2) + ' MB')
  assert(!names.some((n) => /objetos\.js|placas\.js|tierras\.js|flujos/.test(n)), 'La portada descarga piezas que todavía no usa')

  // El cuadro más lento de cada acción, en milisegundos.
  const worst = async (action) => {
    await sleep(420)
    return p.evaluate(
      (action) =>
        new Promise((ok) => {
          const gaps = []
          let last, start
          const tick = (t) => {
            if (last) gaps.push(t - last)
            last = t
            t - start < 900 ? requestAnimationFrame(tick) : ok(Math.max(...gaps))
          }
          requestAnimationFrame((t) => {
            last = start = t
            setTimeout(() => (0, eval)(action))
            requestAnimationFrame(tick)
          })
        }),
      action,
    )
  }
  const press = (cmd) => 'document.querySelector(\'[data-do="' + cmd + '"]\').click()'
  await sleep(1200)
  const slow = []
  let longest = [0]
  for (const [name, action] of [
    ['elegir un país', "qa.G.go('RUS')"],
    ['acercarse mucho', 'qa.G.aim(62, -95, 3, 400)'],
    ['abrir la lista de países', press('list')],
    ['cerrarla', press('close')],
    ['entrar a Historia', press('history')],
    ['cambiar de imperio', "location.hash='#historia/britanico/1920'"],
    ['una marcha nueva', "location.hash='#historia/mongol/1220'"],
    ['pasar a la siguiente', press('hxNext')],
    ['una cultura nueva', "location.hash='#historia/vikingos/1021'"],
    ['el mundo en un año', "location.hash='#historia/mundo/1500'"],
    ['volver a un imperio', "location.hash='#historia/otomano/1683'"],
    ['abrir Armas', press('hxTab:2')],
    ['abrir una pieza 3D', press('hxModel')],
    ['cerrar la pieza', press('close')],
    ['entrar a Dinosaurios', press('dinos')],
    ['otra época', "(()=>{const r=document.querySelector('#eraRange');r.value=100;r.dispatchEvent(new Event('input'))})()"],
    ['entrar a Comercio', press('commerce')],
  ]) {
    const ms = await worst(action)
    if (ms > 100) slow.push(name + ': ' + ms.toFixed(0) + ' ms')
    if (ms > longest[0]) longest = [ms, name]
  }
  assert.deepEqual(slow, [], 'Se congela la pantalla')
  console.log('La pausa más larga: ' + longest[0].toFixed(0) + ' ms, al ' + longest[1])

  // Arrastrar el globo casi no debe ocupar al procesador.
  const c = await p.createCDPSession()
  await c.send('Performance.enable')
  const busy = async () => {
    const { metrics } = await c.send('Performance.getMetrics'),
      get = (k) => metrics.find((m) => m.name === k).value
    return [get('Timestamp'), get('TaskDuration'), get('JSHeapUsedSize')]
  }
  await p.evaluate(() => (location.hash = '#historia/mongol/1279'))
  await sleep(1500)
  await p.mouse.move(560, 430)
  await p.mouse.down()
  const from = await busy(),
    t = Date.now()
  for (let i = 0; Date.now() - t < 2000; i++) {
    await p.mouse.move(560 + 220 * Math.sin(i / 22), 430 + 60 * Math.sin(i / 35))
    await sleep(6)
  }
  const to = await busy()
  await p.mouse.up()
  const load = ((to[1] - from[1]) / (to[0] - from[0])) * 100
  assert(load < 45, 'Arrastrar el globo ocupa ' + load.toFixed(0) + ' % del procesador')
  assert(to[2] < 160 * MB, 'La página usa ' + (to[2] / MB).toFixed(0) + ' MB de memoria')
  console.log(
    'Sitio de ' + (total / MB).toFixed(0) + ' MB, primera visita de ' + (wire / MB).toFixed(2) + ' MB, arrastre con ' +
      load.toFixed(0) + ' % del procesador y ' + (to[2] / MB).toFixed(0) + ' MB de memoria',
  )
}
await check([1512, 900, { args: ['--use-angle=metal'] }], fluidez, reposo)
