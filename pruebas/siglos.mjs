// «El mundo en el año…», enlaces de Historia, cambios de modo y acomodo en nueve pantallas.
import assert from 'node:assert/strict'
import { check, sleep } from './base.mjs'
import atlas from '../src/cronicas.js'

await check([1280, 800], async ({ p }) => {
  const press = async (key) => {
    const ok = await p.evaluate((cmd) => {
      const el = [...document.querySelectorAll('[data-do="' + cmd + '"]')].find((el) => el.offsetWidth)
      el?.click()
      return !!el
    }, key)
    assert(ok, 'control ' + key)
  }
  const text = (sel) => p.$eval(sel, (e) => e.textContent),
    hash = () => p.evaluate(() => location.hash),
    go = (to) => p.evaluate((to) => (location.hash = to), to),
    look = () => p.evaluate(() => qa.past.look())
  await go('#historia/mundo/1500')
  await p.waitForFunction(() => window.ATLAS_HISTORICO && document.querySelectorAll('.hxEraRow').length === 8, { timeout: 10000 })
  assert.equal(await text('#hxBig'), '1500')
  // Recién abierto, el globo pinta también los contornos que llegaron después que las zonas dibujadas.
  await p.waitForFunction(() => qa.past.look().entero, { timeout: 3000 })
  assert.equal((await p.$$eval('.hxEraRow em', (e) => e.filter((x) => x.textContent.length > 8))).length, 8, 'Cada historia explica su contorno')
  // Todas las historias entran y salen en sus fechas, y su regla coincide con el año.
  const { course } = await p.evaluate(() => {
    const { course } = qa.past.look()
    return { course }
  })
  assert.deepEqual(Object.keys(course).sort(), atlas.map((a) => a.id).sort())
  for (const [year, count] of [
    [-3400, 1],
    [-2550, 2],
    [-480, 3],
    [117, 3],
    [1260, 4],
    [1783, 3],
    [1920, 2],
  ]) {
    await go('#historia/mundo/' + year)
    await p.waitForFunction((y) => qa.past.look().year === y, {}, year)
    const { live } = await look(),
      want = Object.entries(course).filter(([, c]) => year >= c[1] && year <= c[2]).map(([k]) => k)
    assert.deepEqual([...live].sort(), want.sort(), String(year))
    assert(live.length >= count, year + ': ' + live)
    assert.equal(await p.$$eval('.hxLanes i.lit', (e) => e.length), live.length)
    assert.equal(await p.$$eval('.hxEraRow', (e) => e.length), live.length)
  }
  // La época del contorno que se anuncia es la de esa historia.
  await go('#historia/mundo/-301')
  await p.waitForFunction(() => qa.past.look().year === -301)
  assert.match(await p.$eval('[data-do="hxGo:alejandro"] em', (e) => e.textContent), /300 a\. C\./)
  await go('#historia/mundo/-1300')
  await p.waitForFunction(() => document.querySelector('#hxBig').textContent === '1300 a. C.')
  await press('hxNext')
  assert.equal((await look()).year, -1274)
  // Los corchetes hacen lo mismo aunque el teclado los tenga en otra tecla: en uno en español se escriben con Alt.
  const bracket = (key, extra) => p.evaluate((key, extra) => document.body.dispatchEvent(new KeyboardEvent('keydown', { key, code: 'BracketLeft', bubbles: true, cancelable: true, ...extra })), key, extra)
  await bracket('[', { altKey: true })
  const before = (await look()).year
  assert(before < -1274, '«[» no regresó')
  await bracket('´')
  assert.equal((await look()).year, before)
  await bracket(']')
  assert.equal((await look()).year, -1274)
  await press('hxPlay')
  await p.waitForFunction(() => qa.past.look().year > -1274, { timeout: 9000 })
  await press('hxPlay')
  assert.equal((await look()).playing, false)
  // El enlace que se copia es el del año que quedó en pantalla.
  assert.equal(await hash(), '#historia/mundo/' + (await look()).year)
  await press('hxYear:1500')
  assert.equal(await hash(), '#historia/mundo/1500')
  await sleep(1300)
  await p.screenshot({ path: 'pruebas/siglos.png' })
  await press('hxGo:inca')
  assert.match(await hash(), /^#historia\/inca\//)
  assert.equal(await text('.hxCover h1'), 'Imperio inca')
  await press('hxWorldMap')
  assert.match(await hash(), /^#historia\/mundo\//)
  console.log('Un mapa para cada año, recorrido y regreso a cada historia OK')

  await go('#historia/romano/-27')
  await p.waitForFunction(() => document.querySelector('#hxYr')?.textContent === '27 a. C.')
  await press('hxInfo')
  await press('close')
  await press('hxAll')
  await press('hxStep:5')
  // Al cerrar una ventana el historial retrocede; se le deja llegar antes de escribir otra dirección.
  const llega = () => sleep(150)
  await llega()
  for (const [group, count] of [
    ['civilizaciones', 12],
    ['imperios', 18],
  ]) {
    await go('#historia/' + group)
    await p.waitForFunction((n) => document.querySelectorAll('.hxCard').length === n, {}, count)
    await press('close')
    await llega()
  }
  await go('#historia/espanol/1521')
  await p.waitForSelector('[data-do="hxOther:mexica"]')
  await press('hxOther:mexica')
  assert.equal(await hash(), '#historia/mexica/1521')
  for (const mode of ['mexica/1521', 'mundo/1500'])
    for (const [w, h] of [
      [1920, 1080],
      [1440, 960],
      [1280, 760],
      [1150, 800],
      [1024, 768],
      [822, 575],
      [768, 1024],
      [390, 844],
      [360, 640],
    ]) {
      await p.setViewport({ width: w, height: h })
      await go('#historia/' + mode)
      await sleep(170)
      const bad = await p.evaluate(() => {
        const rect = (s) => document.querySelector(s).getBoundingClientRect()
        const crash = (s, t) => {
          const a = rect(s),
            b = rect(t)
          return a.left < b.right - 1 && a.right > b.left + 1 && a.top < b.bottom - 1 && a.bottom > b.top + 1
        }
        const labels = [...document.querySelectorAll('.hxTicks span')].filter((e) => e.offsetWidth).map((e) => e.getBoundingClientRect())
        return [
          document.documentElement.scrollWidth > innerWidth + 1 && 'ancho',
          rect('.hxMenu').left < 0 && 'menú',
          rect('.actions').right > innerWidth + 2 && 'acciones',
          crash('#panel', '#viaje') && 'ficha',
          crash('#zoom', '#tools') && 'zoom',
          crash('.hxMenu', '.hxWorldBtn') && 'botones',
          rect('.hxWorldBtn').height > 48 && 'botón del año',
          crash('.hxTimeHead>div:first-child', '.hxTimeHead>div:nth-child(2)') && 'controles',
          labels.some((a, i) => i && a.left < labels[i - 1].right + 2) && 'fechas encimadas',
        ].filter(Boolean)
      })
      assert.deepEqual(bad, [], mode + ' ' + w + ' ancho: ' + bad.join(', '))
    }
  console.log('9 pantallas en los dos modos OK')

  await p.setViewport({ width: 1280, height: 800 })
  const mode = () => p.evaluate(() => document.body.className)
  await press('dinos')
  assert.equal(await mode(), 'dinos')
  await press('history')
  await press('commerce')
  await p.waitForSelector('.trLeader', { visible: true, timeout: 12000 })
  await go('#historia/mongol/1206')
  await p.waitForFunction(() => document.querySelector('#hxYr')?.textContent === '1206')
  await press('study')
  await p.waitForSelector('.option', { visible: true })
  await press('close')
  assert.equal(await mode(), 'historical')
  await press('explore')
  assert.equal(await mode(), '')
  console.log('Enlaces y cambios de modo OK')
})
