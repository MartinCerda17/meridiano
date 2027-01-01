// El atlas: elegir países en el globo y en las listas, capas, recursos en 3D, comparar y girar.
import assert from 'node:assert/strict'
import { check, drawn, sleep } from './base.mjs'

const hand = (p) => {
  const click = async (t, wait = 120) => {
    await p.click('[data-do="' + t + '"]')
    await sleep(wait)
  }
  const shot = (n) => p.screenshot({ path: 'pruebas/' + n + '.png' }),
    current = () => p.evaluate(() => qa.state.c?.id),
    info = () => p.evaluate(() => qa.G.state()),
    calm = () => p.waitForFunction(() => !qa.G.moving(), { timeout: 4000 }),
    model = () => p.waitForFunction(() => document.querySelector('#object canvas') && !document.querySelector('.poster'), { timeout: 9000 })
  return { click, shot, current, info, calm, model }
}
const fichas = async ({ p }) => {
  const { click, shot, current, calm, model } = hand(p)
  // Un toque en el globo elige el país que está debajo.
  for (const [lat, lon, id] of [
    [-10, -52, 'BRA'],
    [4, -73, 'COL'],
    [-35, -65, 'ARG'],
    [19.43, -99.13, 'MEX'],
  ]) {
    await p.evaluate(() => qa.act('home')), await new Promise((r) => setTimeout(r, 150))
    await calm()
    const [x, y] = await p.evaluate(
      (at) => {
        const [u, v] = qa.G.view.xy(at),
          b = document.querySelector('#labels').getBoundingClientRect()
        return [b.left + u, b.top + v]
      },
      [lat, lon],
    )
    await p.mouse.move(x, y)
    await sleep(60)
    await p.mouse.click(x, y)
    await sleep(120)
    assert.equal(await current(), id)
  }
  await p.evaluate(() => qa.act('home')), await new Promise((r) => setTimeout(r, 150))
  await calm()
  await shot('inicio')
  await click('res:lithium')
  await model()
  await shot('litio')
  await click('mode:geo')
  await click('swap')
  await model()
  await shot('bateria')
  await click('mode:res')
  await click('select:AUS')
  await calm()
  assert.equal(await current(), 'AUS')
  await p.evaluate(() => qa.act('home')), await new Promise((r) => setTimeout(r, 150))
  await click('save:CHL')
  await click('saved')
  await click('select:CHL')
  await click('search')
  await p.type('#query', 'taiwan')
  await click('select:TWN')
  await calm()
  assert.equal(await current(), 'TWN')
  await click('tab:Educación')
  await click('more')
  await click('tab:Energía')
  await click('metric:TWN,elec')
  await shot('serie')
  await click('close')
  await click('full')
  await click('section:Economía')
  await click('metric:TWN,gdp')
  await click('back')
  await p.click('#shade [data-do=compare]')
  await sleep(150)
  await p.select('#sel2', 'KOR')
  await click('sect:Educación')
  await shot('compara')
  await click('close')
  await click('resources')
  await click('cat:Energía')
  await click('res:solar')
  await click('back')
  await click('close')
  await click('list')
  await p.type('#filter', 'meXic')
  await click('select:MEX')
  await calm()
  assert.equal(await current(), 'MEX')
  await click('layers')
  await click('layer:hdi', 400)
  assert.equal(await p.evaluate(() => qa.state.layer), 'hdi')
  await shot('idh')
  await click('layer:')
  await click('full')
  await click('section:Comercio')
  assert(await p.$('.traderow'))
  assert(await p.$('#shade a[href*=wits]'))
  await click('close')
  await click('closeCountry')
  console.log('Países, capas, recursos, comparación y series OK')
}
const giro = async ({ p }) => {
  const { click, shot, info, calm, model } = hand(p)
  const before = await info()
  await p.mouse.move(660, 420)
  await p.mouse.down()
  await p.mouse.move(444, 511, { steps: 10 })
  await p.mouse.up()
  await sleep(300)
  assert.notEqual((await info()).lon, before.lon)
  await click('plus', 370)
  assert((await info()).zoom > 1.25)
  await p.mouse.move(560, 430)
  await p.mouse.wheel({ deltaY: -300 })
  await sleep(300)
  assert((await info()).zoom > 1.5)
  await click('random')
  await calm()
  // Al terminar el destello del país elegido, el globo deja de dibujar: así no gasta batería.
  await sleep(2800)
  assert.equal(await drawn(p), 0, 'El globo sigue dibujando sin necesidad')
  console.log('Giro, acercamiento y reposo OK')

  await p.evaluate(() => qa.act('home')), await new Promise((r) => setTimeout(r, 150))
  await p.setViewport({ width: 390, height: 844, isMobile: true, hasTouch: true })
  await sleep(300)
  await click('res:copper')
  await model()
  await shot('celular-recurso')
  await click('close')
  await click('list')
  await shot('celular-lista')
}
await check([], fichas, giro)
