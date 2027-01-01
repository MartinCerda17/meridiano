// Estudiar, distribución de recursos en el globo y acomodo del atlas en once anchos.
import assert from 'node:assert/strict'
import { check, sleep } from './base.mjs'

const estudio = async ({ p }) => {
  const click = async (t, wait = 140) => {
    await p.click('[data-do="' + t + '"]')
    await sleep(wait)
  }
  await click('study')
  for (let i = 0; i < 5; i++) {
    await p.click('.option')
    await sleep(140)
    if (i === 1) await p.screenshot({ path: 'pruebas/reto.png' })
    await click('next')
  }
  assert(await p.$('.score'))
  await click('close')
  await click('res:lithium')
  await click('mode:geo')
  await click('onmap', 500)
  assert.equal(await p.evaluate(() => qa.state.layer), 'special')
  await click('layer:')
  await click('search')
  await p.type('#query', 'chips')
  await click('res:chips')
  await click('select:TWN')
  await click('res:chips')
  await click('onmap', 600)
  await p.screenshot({ path: 'pruebas/chips.png' })
  await p.evaluate(() => qa.act('home')), await new Promise((r) => setTimeout(r, 900))
  console.log('Cinco preguntas y mapas de recursos OK')
  for (const width of [1920, 1440, 1366, 1280, 1151, 1024, 899, 822, 768, 390, 340]) {
    await p.setViewport({ width, height: width > 1300 ? 900 : 768 })
    await sleep(140)
    const cut = await p.evaluate(() => {
      const wide = document.documentElement.scrollWidth - innerWidth
      return [
        ...(wide > 0 ? ['la página se sale ' + wide + ' px'] : []),
        ...[...document.querySelectorAll('nav button,.actions,.brand,.stats button,.stat strong,.tile,.tabs')]
          .filter((x) => x.offsetWidth && x.scrollWidth > x.clientWidth + 2)
          .map((x) => x.tagName + ' ' + x.textContent.trim()),
        ...[...document.querySelectorAll('.search span, .search kbd, .guideBtn span')].filter((x) => x.offsetHeight > 26).map((x) => 'en dos renglones: ' + x.textContent),
      ]
    })
    assert.deepEqual(cut, [], width + ' px')
  }
  console.log('Once anchos sin textos cortados OK')
  // En pantalla completa el botón dice cómo salir.
  await p.setViewport({ width: 1280, height: 800 })
  const screen = () => p.$eval('#zoom [data-do=screen]', (e) => e.getAttribute('aria-label'))
  assert.equal(await screen(), 'Pantalla completa')
  await p.click('#zoom [data-do=screen]')
  await p.waitForFunction(() => document.fullscreenElement, { timeout: 4000 })
  await sleep(200)
  assert.equal(await screen(), 'Salir de pantalla completa')
  await p.evaluate(() => document.exitFullscreen())
  await sleep(200)
  assert.equal(await screen(), 'Pantalla completa')
  console.log('Botón de pantalla completa OK')
}
// En un celular, cuánto responde de verdad cada botón: desde su centro se camina hasta que el toque ya no le llega.
const dedo = async ({ p }) => {
  const small = () =>
    p.evaluate(() => {
      const out = [],
        layer = ['#popover', '#shade'].map((s) => document.querySelector(s + ':not([hidden])')).find(Boolean) || document
      for (const b of layer.querySelectorAll('button')) {
        // El menú de abajo, las barras de los años y las fuentes de cada párrafo tienen su propia medida.
        if (b.closest('nav, p, article, #tmBars')) continue
        b.scrollIntoView({ block: 'center' })
        const r = b.getBoundingClientRect(),
          x = r.x + r.width / 2,
          y = r.y + r.height / 2,
          mine = (x, y) => b.contains(document.elementFromPoint(x, y)),
          name = b.getAttribute('aria-label') || b.textContent.trim()
        if (!r.width || getComputedStyle(b).visibility === 'hidden') continue
        if (!mine(x, y)) out.push(name + ' está tapado')
        const walk = (dx, dy) => {
          let k = 0
          while (k < 40 && mine(x + dx * (k + 1), y + dy * (k + 1))) k++
          return k
        }
        const w = walk(1, 0) + walk(-1, 0) + 1,
          h = walk(0, 1) + walk(0, -1) + 1
        // Entre flechas seguidas no caben 40 de ancho en 320 px; de alto, siempre.
        if (mine(x, y) && (h < 38 || w < 26 || w * h < 1000)) out.push(`${name} ${w}×${h}`)
      }
      scrollTo(0, 0)
      return out
    })
  for (const hash of ['', '#estados/MEX', '#estados/MEX/jalisco', '#dinos', '#dinos/tyrannosaurus', '#historia/cartago/-218', '#historia/mundo/1500', '#comercio/MEX/080440/exp']) {
    if (hash) await p.evaluate((h) => (location.hash = h), hash)
    await sleep(1500)
    assert.deepEqual(await small(), [], 'Botones chicos en ' + (hash || 'Explorar'))
  }
  await p.evaluate(() => document.querySelector('nav [data-do=explore]').click())
  await sleep(400)
  for (const cmd of ['list', 'resources', 'compare', 'study', 'search', 'saved', 'about', 'layers']) {
    await p.evaluate((c) => document.querySelector(`[data-do="${c}"]`).click(), cmd)
    await sleep(350)
    assert.deepEqual(await small(), [], 'Botones chicos en ' + cmd)
    await p.keyboard.press('Escape')
    await sleep(200)
  }
  console.log('Botones cómodos para el dedo en 16 vistas de ' + (await p.evaluate(() => innerWidth)) + ' px OK')
}
await check([], estudio, [[390, 844, { movil: true }], dedo], [[320, 568, { movil: true }], dedo])
