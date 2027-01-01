// La línea del tiempo de Comercio: años, velocidad, ciclo, giro y cambios de clasificación.
import assert from 'node:assert/strict'
import { check, sleep } from './base.mjs'
// Redondeados como se publican: cuatro cifras desde cien millones, tres desde un millón.
const amounts = [201000000, 137400000, 95200000, 160500000, 389700000, 5991000000, 3726000000, 2027000000]

await check([1280, 800], async ({ p, url }) => {
  const click = (x) => p.click('[data-do="' + x + '"]')
  const read = () =>
    p.evaluate(() => [
      location.hash,
      document.querySelector('#tradeDate').innerText,
      document.querySelector('.trAmount')?.innerText,
      document.querySelector('#timePlay').getAttribute('aria-pressed'),
    ])
  const waitYear = (y) =>
    p.waitForFunction((y) => +document.getElementById('tradeDate')?.textContent === y, { timeout: 14000 }, y)
  await p.goto(url + '#comercio/CHL/283691/exp/CHL-CHN')
  await p.waitForSelector('.trAmount')
  await p.waitForFunction('document.querySelectorAll(".tmBar:not(.pending)").length===8')
  await click('trSpeed')
  await click('trSpeed')
  await click('trPlay')
  for (let y = 2017; y <= 2024; y++) {
    await waitYear(y)
    const [route, year, value] = await read()
    assert(route.includes('CHL-CHN'))
    assert.equal(year, String(y))
    assert.equal(value, '≈\u00a0' + amounts[y - 2017].toLocaleString('es-MX') + ' USD')
  }
  assert.equal((await read())[3], 'false')
  await click('trYear:2023')
  await waitYear(2023)
  await click('trLoop')
  await click('trPlay')
  await waitYear(2017)
  await click('trPlay')
  await sleep(1150)
  assert.equal((await read())[1], '2017')
  await click('trPeak')
  await waitYear(2022)
  await click('trReverse')
  await p.waitForFunction('location.hash.includes("CHN-CHL")&&document.querySelector(".trAmount")')
  await click('trReverse')
  await p.waitForFunction('location.hash.includes("CHL-CHN")&&document.querySelector(".trAmount")')
  await p.goto(url + '#comercio/CHL/283691/exp/CHL-AUS/2021')
  await waitYear(2021)
  await p.waitForFunction('document.querySelector(".trAmount")?.textContent.includes("Sin registro")')
  await click('trYear:2024')
  await waitYear(2024)
  assert((await read())[0].includes('CHL-AUS'))
  assert((await read())[2].includes('USD'))
  await p.goto(url + '#comercio/MUNDO/854231/exp/2022')
  await waitYear(2022)
  await p.waitForSelector('.trRow')
  await click('trDensity')
  await click('trDensity')
  await click('trOrbit')
  assert.equal(await p.$eval('.density span', (el) => el.innerText), '30')
  await p.waitForFunction(() => qa.trading.look().n === 30)
  await p.waitForSelector('[title="Detener giro"]')
  await sleep(900)
  await p.screenshot({ path: 'pruebas/flujos-mundo.png' })
  await p.setViewport({ width: 390, height: 844 })
  await p.goto(url + '#comercio/MEX/080440/exp')
  await waitYear(2024)
  await p.waitForFunction('document.querySelector(".trRow")&&location.hash.includes("MEX/080440")')
  await click('trPlay')
  await waitYear(2018)
  await click('trPlay')
  await p.screenshot({ path: 'pruebas/flujos-celular.png' })
  await p.goto(url + '#comercio/MUNDO/854143/exp/2022')
  await p.waitForFunction('document.querySelectorAll(".tmBar").length===3')
  await p.waitForSelector('.trRow')
  console.log('Ciclo, pausa, giro, densidad, clasificación y móvil correctos')
})
