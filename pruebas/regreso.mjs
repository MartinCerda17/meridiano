// «Atrás» cierra lo que está abierto, una capa a la vez, y solo sale del atlas cuando ya no queda nada.
import assert from 'node:assert/strict'
import { launch, sola } from './base.mjs'
const { browser, url, errors, close } = await launch(390, 844),
  wait = (n) => new Promise((r) => setTimeout(r, n)),
  p = await browser.newPage(),
  before = 'data:text/html,<title>antes</title>antes'
await p.setViewport({ width: 390, height: 844, isMobile: true, hasTouch: true })
await p.evaluateOnNewDocument(sola)
p.on('pageerror', (e) => errors.push('página: ' + e.message))
// Qué se ve: la sección, la ficha del país, la ventana y la dirección.
const see = () =>
  p.evaluate(() => {
    if (!window.D) return document.title
    const on = (s) => { const e = document.querySelector(s); return !!e && !e.hidden && e.getClientRects().length > 0 }
    return [
      document.querySelector('nav .active')?.dataset.do,
      document.querySelector('#shade h2') && 'ventana ' + document.querySelector('#shade h2').textContent.slice(0, 24),
      document.querySelector('#shade .round[data-do=back]') && 'dentro',
      on('#country') && 'país',
    ].filter(Boolean).join(' · ')
  })
const ready = () => p.waitForFunction('window.D && document.querySelector("#coords").textContent.length>0', { timeout: 15000 })
const tap = async (k, ms = 500) => {
  const ok = await p.evaluate((k) => {
    const e = [...document.querySelectorAll(`[data-do="${k}"],[data-do^="${k}:"]`)].find((x) => x.getClientRects().length)
    e?.click()
    return !!e
  }, k)
  assert(ok, 'no está el botón ' + k)
  await wait(ms)
}
const steps = [],
  is = async (want, name) => {
    let now
    for (let i = 0; i < 30 && !want.test((now = await see())); i++) await wait(120)
    assert.match(now, want, name + ' (antes: ' + steps.slice(-3).join(' → ') + ')')
    steps.push(name)
  },
  back = async (want, name) => {
    await p.evaluate(() => history.back()).catch(() => {})
    await wait(350)
    await is(want, name)
  }
try {
  await p.goto(before)
  await p.goto(url)
  await ready()
  await wait(300)
  await is(/^explore$/, 'llegar')
  // Una ventana dentro de otra: se regresa a la primera y luego al globo.
  await tap('resources')
  await is(/^resources · ventana Recursos/, 'recursos')
  await tap('res')
  await is(/· dentro$/, 'un recurso')
  await back(/^resources · ventana Recursos y sectores$/, 'atrás del recurso')
  await back(/^explore$/, 'atrás de recursos')
  // Lo que se cierra con su botón no deja pasos muertos.
  await tap('resources')
  await tap('close')
  await is(/^explore$/, 'cerrar con el botón')
  // Y la dirección queda limpia, también cuando se sale con la pestaña «Explorar».
  await tap('dinos', 1200)
  await tap('explore', 700)
  assert.equal(await p.evaluate(() => location.hash), '', 'quedó la dirección de una sección cerrada')
  await tap('history', 1200)
  await is(/^history$/, 'historia')
  await tap('history')
  await is(/ventana/, 'lista de imperios')
  await back(/^history$/, 'atrás de la lista')
  // Abrir y cerrar muy rápido no confunde al historial.
  for (let i = 0; i < 40; i++) {
    await tap('history', 15 + (i % 5) * 12)
    await tap('close', 10 + (i % 3) * 14)
  }
  await wait(400)
  await is(/^history$/, 'abrir y cerrar rápido')
  await back(/^explore$/, 'atrás de historia')
  assert.equal(await p.evaluate(() => location.hash), '')
  await tap('dinos', 1200)
  await tap('dnPick', 900)
  assert.match(await p.evaluate(() => location.hash), /^#dinos\/\w/)
  await back(/^dinos$/, 'atrás del dinosaurio')
  assert.equal(await p.evaluate(() => location.hash), '#dinos')
  await back(/^explore$/, 'atrás de dinosaurios')
  await p.evaluate(() => history.forward())
  await is(/^dinos$/, 'adelante')
  await back(/^explore$/, 'atrás otra vez')
  await tap('commerce', 1200)
  await is(/^commerce$/, 'comercio')
  await back(/^explore$/, 'atrás de comercio')
  // Sin nada abierto, un solo «atrás» regresa a la página anterior.
  await back(/^antes$/, 'salir del atlas')
  // Un país escogido tiene su dirección, y al llegar con ella se abre ese país.
  await p.goto(url + '#pais/JPN')
  await ready()
  await wait(1200)
  const which = () => p.evaluate(() => [document.querySelector('.countryName h1')?.textContent.trim(), location.hash])
  assert.deepEqual(await which(), ['Japón', '#pais/JPN'])
  await p.evaluate(() => (location.hash = '#pais/BRA'))
  await wait(900)
  assert.deepEqual(await which(), ['Brasil', '#pais/BRA'])
  await tap('resources')
  await tap('close')
  assert.equal((await which())[1], '#pais/BRA')
  await tap('closeCountry')
  assert.equal(await p.evaluate(() => location.hash), '', 'quedó la dirección de un país cerrado')
  // Una dirección que no existe no se queda pegada al país que se escoge después.
  for (const hash of ['#pais/ZZZ', '#estados/ZZZ', '#nada']) {
    await p.goto(before)
    await p.goto(url + hash)
    await ready()
    await wait(700)
    assert.equal(await p.evaluate(() => location.hash), '', 'se quedó ' + hash)
    await p.evaluate(() => { const b = document.createElement('button'); b.dataset.do = 'select:JPN'; document.body.append(b); b.click(); b.remove() })
    await wait(700)
    assert.deepEqual(await which(), ['Japón', '#pais/JPN'], 'después de ' + hash)
  }
  // También cuando el país se escoge en Comparar.
  await p.goto(before)
  await p.goto(url)
  await ready()
  await wait(500)
  await tap('compare')
  await p.select('#sel1', 'JPN')
  await wait(400)
  await tap('close')
  assert.deepEqual(await which(), ['Japón', '#pais/JPN'], 'escogido en Comparar')
  await p.goto(before)
  // Quien llega con un enlace directo y solo lo mira, sale de una vez.
  for (const hash of ['#historia/mexica/1519', '#dinos/triceratops', '#pais/JPN']) {
    await p.goto(url + hash)
    await ready()
    await wait(1200)
    await is(/^(history|dinos|explore)$/, 'enlace ' + hash)
    await back(/^antes$/, 'atrás del enlace ' + hash)
  }
  assert.deepEqual(errors, [])
  console.log('Atrás cierra ventanas, fichas y secciones, y después sale del atlas OK')
} finally {
  await close()
}
