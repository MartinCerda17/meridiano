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
  assert.equal(await p.$eval('.trAmount', (el) => el.textContent.replaceAll('\u00a0', ' ')), expected)
}
  await click('commerce')
  await wait('.trLeader')
  await search('trCountries', 'Mexico', 'trCountry:MEX')
  await wait('.trLeader')
  await search('trProducts', 'aguacate', 'trProduct:080440')
  await wait('.trRow')
  // Cuenta todos los países, aunque los muy pequeños no se enlisten, y dice cuánto suman.
  assert.match(await p.$eval('.trFind', (el) => el.textContent), /Destinos \(53\)/)
  while (await p.$('#trMore button')) await click('trMore')
  assert.match(await p.$eval('#trList .trNote', (el) => el.textContent), /^Otros 7 destinos que no se enlistan suman ≈\s\$62.* \(<0\.05\s%\)\. Con\s–, no se sabe su lugar exacto\.$/)
  // El Cuaderno impreso dice 86.6 %: la parte se saca sin perderlo por el redondeo.
  assert.match(await p.$eval('.trRow .trVal', (el) => el.textContent), /≈\s\$3\.47 mil M\s*86\.6\s%/)
  // Un país que no se enlista: la búsqueda no lo niega.
  await click('trFind')
  await p.type('#trQuery', 'Bahamas')
  await sleep(100)
  assert.match(await p.$eval('#trChoices', (el) => el.textContent), /No está entre los que se enlistan.*Otros 7 destinos/)
  await click('close')
  await click('trRow:0')
  await value('≈ 3,473,000,000 USD')
  await click('trMirror')
  await value('≈ 3,473,000,000 USD')
  await p.waitForFunction(() => location.hash.endsWith('/USA/080440/imp/MEX-USA'))
  await search('trPairProducts', '080440', 'trPairProduct:080440')
  await value('≈ 3,473,000,000 USD')
  await click('trBack')
  await search('trFind', 'México', 'trRow:0')
  await value('≈ 3,473,000,000 USD')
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
  await value('≈ 2,027,000,000 USD')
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
  await value('≈ 21,090,000,000 USD')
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
  await value('≈ 2,027,000,000 USD')
  await click('trMirror')
  await value('≈ 2,027,000,000 USD')
  // Lo que no se enlista no se cuenta como si no existiera, ni en la ficha ni en la línea del tiempo.
  const texto = (q) => p.$eval(q, (el) => el.textContent.replaceAll('\u00a0', ' '))
  const ve = async (hash) => { await p.goto('about:blank'); await p.goto(url + hash); await wait('.trSource'); await p.waitForFunction(() => !document.querySelector('.tmBar.pending')) }
  await ve('#comercio/MEX/080440/exp/MEX-BHS')
  assert.equal(await texto('.trAmount'), 'Muy pequeño o sin registro en 2024')
  assert.equal(await texto('#tmValue'), 'Muy pequeño o sin registro')
  assert.match(await p.$eval('.tmBar:last-child', (el) => el.title), /Muy pequeño o sin registro/)
  // Rusia sí se enlista y dejó de comprar en 2022: ahí no hay duda.
  await ve('#comercio/MEX/080440/exp/MEX-RUS')
  assert.equal(await texto('.trAmount'), 'Sin registro en 2024')
  // Una variación que cabe en el redondeo no se escribe, ni se da lugar a quien podría tener a otro antes.
  await ve('#comercio/JPN/220300/exp/JPN-GUM/2022')
  assert.equal(await texto('#tmYear'), '2022')
  assert.equal(await texto('#tmValue'), '≈ $110,000')
  await ve('#comercio/HRV/902690/exp/2024')
  assert.doesNotMatch(await p.$$eval('.trRow', (l) => l.find((el) => el.textContent.includes('Noruega')).querySelector('.trRank').textContent), /\d/)
  // En 2017 a Bahamas no le falta nadie, así que de los dos lados es seguro que no hubo registro.
  for (const hash of ['MEX/080440/exp', 'BHS/080440/imp']) {
    await ve('#comercio/' + hash + '/MEX-BHS/2017')
    assert.equal(await texto('.trAmount'), 'Sin registro en 2017')
  }
  // Una baja que cabe en el redondeo tampoco se escribe, ni «<0.05 %» de lo que pudo ser más.
  await ve('#comercio/MEX/441840/exp/2021')
  assert.equal(await texto('#tmYear'), '2021')
  await ve('#comercio/HRV/551591/imp/2018')
  assert.match(await p.$$eval('.trRow', (l) => l.find((el) => el.textContent.includes('China')).textContent.replaceAll('\u00a0', ' ')), /≈ \$100<1 %/)
  // Un porcentaje no escribe cifras que el redondeo pudo cambiar: el cobre de Chile bajó 22.46 % en 2022.
  await ve('#comercio/CHL/260300/exp/2022')
  assert.equal(await texto('#tmYear span'), '-22 %')
  await ve('#comercio/MEX/230110/imp/2021')
  assert.match(await texto('.trRow .trVal'), />99 %$/)
  // Quien venía de muy abajo conserva su flecha: Jordania pasó del lugar 96 al primero.
  await ve('#comercio/TUR/700800/exp/2024')
  assert.match(await texto('.trRow .trRank'), /^1↑\d\d$/)
  // Al arrastrar por los años, las barras no se mueven aunque cambie lo que dice el monto.
  for (const [w, h] of [[830, 700], [1024, 768], [1440, 900]]) {
    await p.setViewport({ width: w, height: h })
    const barras = []
    for (const y of [2017, 2018]) {
      await ve('#comercio/BHS/080440/imp/MEX-BHS/' + y)
      barras.push(await p.$eval('.tmBar', (el) => Math.round(el.getBoundingClientRect().left)))
      assert.equal(await texto('#tmValue'), y === 2017 ? 'Sin registro' : 'Muy pequeño o sin registro')
    }
    assert.equal(barras[0], barras[1], 'Las barras se mueven a ' + w)
  }
  // El aviso cabe en el celular más chico.
  await p.setViewport({ width: 320, height: 568 })
  await ve('#comercio/MEX/080440/exp/MEX-BHS')
  await click('trPeak')
  await sleep(300)
  const aviso = await p.$eval('#toast', (el) => { const r = el.getBoundingClientRect(); return [r.left, r.right, el.textContent] })
  assert(aviso[2].startsWith('Muy pequeño') && aviso[0] >= 0 && aviso[1] <= 320, 'Aviso fuera de la pantalla: ' + aviso)
  await p.setViewport({ width: 390, height: 844, deviceScaleFactor: 1 })
  // El total es el mismo en la ficha y en la lista de productos.
  await ve('#comercio/FRA/todos/imp/2022')
  const ficha = await texto('.trTotal strong')
  await click('trProducts')
  await wait('#trChoices [data-do="trProduct:todos"]')
  assert.equal(await texto('#trChoices [data-do="trProduct:todos"] .trVal'), ficha + '100 %')
  await click('close')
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
