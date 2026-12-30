// La música espera al primer toque, se quita con un botón, recuerda la elección y no gasta cuando está apagada.
import assert from 'node:assert/strict'
import fs from 'node:fs'
import { launch } from './base.mjs'
import { VOCES } from '../src/voces.js'
import falls from '../src/caidas.js'
import atlas from '../src/cronicas.js'
const { p, errors, close } = await launch(1366, 768),
  wait = (n) => new Promise((r) => setTimeout(r, n)),
  state = () => p.evaluate(() => qa.music.reloj?.state ?? 'nada'),
  button = () => p.$eval('[data-do=sound]', (b) => b.getAttribute('aria-label'))
try {
  assert.notEqual(await state(), 'running', 'sonó antes de que alguien tocara la página')
  assert.equal(await button(), 'Quitar la música')
  await p.click('[data-do="history"]')
  await wait(700)
  assert.equal(await state(), 'running')
  const level = await p.evaluate(async () => {
    const c = qa.music.reloj,
      a = c.createAnalyser(),
      f = new Float32Array(2048)
    a.fftSize = 2048
    qa.music.prueba(a)
    let top = 0
    for (let i = 0; i < 35; i++) {
      await new Promise((r) => setTimeout(r, 100))
      a.getFloatTimeDomainData(f)
      for (const x of f) top = Math.max(top, Math.abs(x))
    }
    return top
  })
  assert(level > 0.002 && level < 0.35, 'volumen fuera de lugar: ' + level)
  await p.click('[data-do=sound]')
  assert.equal(await button(), 'Poner música')
  assert.equal(await p.$eval('nav .active', (b) => b.dataset.do), 'history', 'el botón de sonido movió la pestaña')
  await wait(1000)
  assert.equal(await state(), 'suspended', 'sigue gastando en silencio')
  await p.evaluate(() => (location.hash = '#pruebas'))
  await wait(400)
  await p.reload()
  await p.waitForFunction('window.qa?.music && document.querySelector("#coords").textContent.length>0')
  await p.mouse.click(400, 400)
  await wait(400)
  assert.equal(await state(), 'nada', 'olvidó que se quitó la música')
  await p.click('[data-do=sound]')
  await wait(500)
  assert.equal(await state(), 'running')
  // Los catorce finales existen y caben en una pantalla.
  assert.deepEqual(Object.keys(falls).sort(), atlas.map((d) => d.id).sort())
  for (const [id, [title, text, from]] of Object.entries(falls)) assert(title.length < 52 && text.length > 240 && text.length < 400 && from.length > 1 && from.every((f) => /^https:/.test(f[1])), id)
  for (const [id, d] of Object.entries(VOCES)) {
    assert(fs.existsSync(`docs/voces/${id}.m4a`), 'falta la grabación de ' + id)
    assert(id === 'saludo' || (d.s > 3 && d.t.length > 20), id)
  }
  const id = Object.keys(VOCES).find((k) => falls[k])
  if (id) {
    await p.evaluate((id) => (location.hash = '#historia/' + id), id)
    await wait(1200)
    await p.click('[data-do="hxTab:4"]')
    await p.click(`[data-habla="${id}"]`)
    await wait(2500)
    const e = await p.evaluate((id) => {
      const b = document.querySelector(`[data-habla="${id}"]`)
      return { on: b.getAttribute('aria-pressed'), word: CSS.highlights.get('voz')?.size, va: +b.style.getPropertyValue('--va') }
    }, id)
    assert.equal(e.on, 'true')
    assert.equal(e.word, 1)
    assert(e.va > 0.02)
    await p.click('[data-do="hxTab:0"]')
    await wait(300)
    assert.equal(await p.evaluate(() => qa.music.habla), null, 'siguió hablando en otra pestaña')
  }
  assert.deepEqual(errors, [])
  console.log(`Música tras el primer toque, silencio que se recuerda y ${Object.keys(VOCES).length} voces OK`)
} finally {
  await close()
}
