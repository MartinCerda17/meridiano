import assert from 'node:assert/strict'
import { check, sleep } from './base.mjs'

await check([], async ({ p, url, errors }) => {
const wait = (selector) => p.waitForSelector(selector, { visible: true, timeout: 15000 })
async function click(cmd) {
  const selector = '[data-do="' + cmd + '"]'
  await wait(selector)
  await p.$eval(selector, (el) => el.scrollIntoView({ block: 'center' }))
  await p.click(selector)
  await sleep(80)
}
async function search(cmd, query, result) {
  await click(cmd)
  await wait('#trQuery')
  await p.type('#trQuery', query)
  const selector = '#trChoices [data-do="' + result + '"]'
  await wait(selector)
  await p.$eval(selector, (el) => el.scrollIntoView({ block: 'center' }))
  await p.click(selector)
  await sleep(120)
}
async function value(expected) {
  await wait('.trAmount')
  assert.equal(await p.$eval('.trAmount', (el) => el.textContent), expected)
}
  await click('commerce')
  await wait('.trLeader')
  await search('trCountries', 'Mexico', 'trCountry:MEX')
  await wait('.trLeader')
  await search('trProducts', 'aguacate', 'trProduct:080440')
  await wait('.trRow')
  await click('trRow:0')
  await value('3,473,359,932 USD')
  await click('trMirror')
  await value('3,473,359,932 USD')
  await p.waitForFunction(() => location.hash.endsWith('/USA/080440/imp/MEX-USA'))
  await search('trPairProducts', '080440', 'trPairProduct:080440')
  await value('3,473,359,932 USD')
  await click('trBack')
  await search('trFind', 'México', 'trRow:0')
  await value('3,473,359,932 USD')
  await click('trDir:exp')
  await wait('.trRow')
  await click('trPause')
  await click('explore')
  await wait('.hero')
  assert(!(await p.$('.trHeader')))
  await p.evaluate(() => qa.act('home')), await new Promise((r) => setTimeout(r, 150))
  await click('res:lithium')
  await click('worldTrade:283691')
  await wait('.trRow')
  await p.waitForFunction(() => location.hash.includes('MUNDO/283691/exp'))
  await search('trProducts', 'chips', 'trProduct:854231')
  await wait('.trRow')
  await click('trDefinition')
  await wait('#shade article')
  await click('close')
  await p.goto(url + '#comercio/CHL/283691/exp/CHL-CHN')
  await value('2,026,662,114 USD')
  if (await p.$('[title="Animar flujos"]')) await click('trPause')
  await sleep(1000)
  // El flujo vive en la tarjeta gráfica: se revisa su reloj y que la pantalla cambie donde pasa.
  const flow = () => p.evaluate(() => qa.trading.look())
  const seen = async () => {
    const [x, y] = (await flow()).spot,
      top = await p.$eval('#view', (e) => e.getBoundingClientRect().top)
    return p.screenshot({ clip: { x: x - 60, y: top + y - 40, width: 120, height: 80 }, encoding: 'base64' })
  }
  const [early, before] = [await flow(), await seen()]
  await sleep(400)
  assert((await flow()).time > early.time, 'La flecha debe avanzar')
  assert.notEqual(await seen(), before, 'El flujo debe moverse en pantalla')
  await click('trPause')
  const still = (await flow()).time
  await sleep(200)
  assert.equal((await flow()).time, still, 'La pausa debe detener el flujo')
  const { spot } = await flow(),
    top = await p.$eval('#view', (e) => e.getBoundingClientRect().top)
  await p.mouse.click(spot[0], top + spot[1])
  await wait('.trRow')
  await p.goto(url + '#comercio/VAT/todos/exp')
  await wait('.trMessage')
  assert.match(await p.$eval('.trMessage', (e) => e.textContent), /no desglosa/)
  await p.goto(url + '#comercio/TWN/854231/exp/TWN-HKG')
  await value('21,094,951,508 USD')
  await wait('.trNote')
  for (const width of [1440, 1392, 1280, 1211, 1024, 960, 840, 768, 390, 320]) {
    await p.setViewport({ width, height: 844, deviceScaleFactor: 1 })
    await sleep(100)
    const overflow = await p.evaluate(() =>
      ['#top', 'nav', '#panel'].filter((s) => {
        const el = document.querySelector(s)
        return el.scrollWidth > el.clientWidth + 1
      }),
    )
    assert.deepEqual(overflow, [], width + 'px · ' + overflow)
  }
  // En un celular acostado, los botones del mapa no se enciman.
  await p.setViewport({ width: 844, height: 390, deviceScaleFactor: 1 })
  await sleep(100)
  assert(
    await p.evaluate(() => {
      const [a, b] = ['#zoom', '#tools'].map((s) => document.querySelector(s).getBoundingClientRect())
      return !a.width || a.top >= b.bottom || a.left >= b.right
    }),
    'Los botones de acercar tapan los de arriba',
  )
  await p.setViewport({ width: 390, height: 844, deviceScaleFactor: 1 })
  await click('trBack')
  await search('trCountries', 'Chile', 'trCountry:CHL')
  await search('trProducts', 'carbonato de litio', 'trProduct:283691')
  await click('trRow:0')
  await value('2,026,662,114 USD')
  await click('trMirror')
  await value('2,026,662,114 USD')
  // Sin conexión a un bloque: la ficha ofrece volver a intentar y se recupera.
  assert.deepEqual(errors, [])
  await p.setRequestInterception(true)
  let blocked = true
  p.on('request', (r) => (blocked && r.url().includes('/flujos/') ? r.abort() : r.continue()))
  await p.goto(url + '#comercio/KEN/060311/exp')
  await wait('[data-do="trRetry"]')
  blocked = false
  await click('trRetry')
  await wait('.trRow')
  errors.length = 0
  console.log('Comercio verificado en pantalla grande y móvil.')
})
