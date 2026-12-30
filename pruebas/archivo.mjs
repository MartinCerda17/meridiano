// El atlas abre con doble clic, sin servidor ni internet: globo, países, Historia, piezas y dinosaurios.
// Comercio sí necesita el sitio encendido y debe explicarlo.
import assert from 'node:assert/strict'
import { pathToFileURL } from 'node:url'
import { check, sleep } from './base.mjs'

const where = pathToFileURL(process.cwd() + '/docs/index.html').href
await check([1280, 800, { where }], async ({ p, errors }) => {
  // Chrome avisa de la precarga de la tipografía al abrir archivos sueltos; no afecta al atlas.
  errors.length = 0
  const press = (cmd) => p.evaluate((cmd) => document.querySelector('[data-do="' + cmd + '"]').click(), cmd)
  await p.waitForFunction(() => qa.G.M.ready, { timeout: 9000 })
  assert(await p.evaluate(() => document.fonts.check('600 14px Inter')), 'Falta la tipografía')
  assert(await p.$eval('.hero img', (e) => e.decode().then(() => e.naturalWidth > 0)), 'Falta la fotografía')
  await press('res:lithium')
  await p.waitForFunction(() => document.querySelector('#object canvas'), { timeout: 9000 })
  await press('close')
  await press('history')
  await p.waitForFunction(() => window.ATLAS_HISTORICO, { timeout: 9000 })
  assert(await p.$eval('.hxCover img', (e) => e.decode().then(() => e.naturalWidth > 0)))
  await press('dinos')
  await sleep(1200)
  assert(await p.evaluate(() => qa.dinos.look().ready > 0), 'Faltan las tiras de los dinosaurios')
  assert.deepEqual(errors, [])
  await press('commerce')
  await p.waitForSelector('.trMessage')
  await p.waitForFunction(() => /Abrir Meridiano/.test(document.querySelector('.trMessage')?.textContent), { timeout: 9000 })
  errors.length = 0
  console.log('Doble clic sin conexión OK')
})
