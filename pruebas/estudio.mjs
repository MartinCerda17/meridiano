// Estudiar, distribución de recursos en el globo y acomodo del atlas en once anchos.
import assert from 'node:assert/strict'
import { check, sleep } from './base.mjs'

await check([], async ({ p }) => {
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
  await click('home', 900)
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
      ]
    })
    assert.deepEqual(cut, [], width + ' px')
  }
  console.log('Once anchos sin textos cortados OK')
})
