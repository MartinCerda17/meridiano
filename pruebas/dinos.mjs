import fs from 'node:fs'
import assert from 'node:assert/strict'
import { check, drawn, sleep } from './base.mjs'
import { plates, times, owner } from '../src/placas-datos.js'
// Datos: rangos, colecciones y rotaciones frente a respuestas guardadas de GPlates Web Service.
const list = JSON.parse(fs.readFileSync('datos/dinosaurios.json'))
assert.equal(list.length, 32)
for (const d of list) {
  assert(d.sites.length && fs.existsSync('docs/dinos/' + d.id + '.webp'), d.id)
  for (const s of d.sites) assert(Math.abs(s[0]) < 90 && Math.abs(s[1]) <= 180 && s[5] > 0, d.id + s[2])
}
assert(plates.every((p) => p.r.length === times.length && p.r.every((q) => q.length === 3 && q.every(Number.isFinite))))
assert(Object.values(owner).every((id) => plates.some((p) => p.id === id)))

// Lo que comparten las tres partes de la prueba.
const hand = (p) => {
  const click = (cmd) => p.evaluate((c) => document.querySelector('[data-do="' + c + '"]').click(), cmd)
  const look = () =>
    p.evaluate(() => {
      const { id, ma, trip, blast, game } = qa.dinos.look()
      return { id, ma, trip, blast, n: game?.n, points: game?.points, over: game?.over, hash: location.hash }
    })
  const calm = () => p.waitForFunction(() => !qa.dinos.look().trip, { timeout: 9000 })
  return { click, look, calm }
}
const fichas = async ({ p }) => {
  const { click, look, calm } = hand(p)
  await click('dinos')
  await sleep(1300)
  assert.equal((await look()).hash, '#dinos')
  assert.equal(await p.$$eval('.dnCard', (e) => e.length), 32)
  // El mapa antiguo se descarga aparte; las posiciones se calculan cuando ya llegó.
  await p.evaluate(() => qa.G.warm().then(() => true))
  for (const [ma, place, want] of [
    [150, [39.07, -108.65], [36.6937, -36.6856]],
    [150, [39.28, -9.33], [25.7728, 15.9957]],
    [150, [20, 78], [-45.7358, 46.342]],
    [210, [36.33, -106.47], [8.5893, -36.3405]],
    [210, [47.5, 8.02], [33.6681, 22.4751]],
    [210, [-30.14, -67.88], [-42.5058, -21.3625]],
  ]) {
    const got = await p.evaluate((a, t) => qa.G.move(a, t), place, ma)
    assert(Math.hypot(got[0] - want[0], got[1] - want[1]) < 0.2, ma + ' ' + place + ' → ' + got)
  }
  console.log('Fósiles, tiras de marcha y posiciones frente a GPlates OK')
  for (const d of list) {
    await click('dnPick:' + d.id).catch(() => null)
    if ((await look()).id !== d.id) {
      await click('dnList')
      await click('dnPick:' + d.id)
    }
    const s = await look()
    assert.equal(s.id, d.id)
    assert.equal(s.hash, '#dinos/' + d.id)
    assert.equal(await p.$$eval('.dnSite', (e) => e.length), d.sites.length)
    assert.match(await p.$eval('[data-door=fauna]', (a) => new URL(a.href).hash), new RegExp('^#meridiano/[a-z]+/' + d.id + '$'))
  }
  await click('dnThen')
  await calm()
  assert.equal(Math.round((await look()).ma), list.at(-1).age)
  assert(await p.$eval('#dnTrip', (e) => e.textContent.includes('Cuando vivía')))
  await click('dnSite:1')
  await click('dnToday')
  await calm()
  assert.equal((await look()).ma, 0)
  console.log('32 fichas, sitios y viaje en el tiempo OK')
}
const juego = async ({ p }) => {
  const { click, look, calm } = hand(p)
  await click('dinos')
  await sleep(900)
  await click('dnGame')
  await calm()
  for (let i = 0; i < 5; i++) {
    await sleep(1000)
    await p.evaluate(() => {
      const { game, guess } = qa.dinos.look()
      guess(game.deck[game.n].sites[0].slice(0, 2))
    })
    await sleep(120)
    if (i === 2) await p.screenshot({ path: 'pruebas/dinos-juego.png' })
    await click('dnNext')
  }
  assert.deepEqual([(await look()).points, (await look()).over], [15, true])
  console.log('Juego de cinco rondas OK')
  await click('dnImpact')
  await p.waitForFunction(() => qa.dinos.look().blast, { timeout: 9000 })
  // Yucatán estaba más al este hace 66 millones de años. El impacto viaja con el continente.
  const { at } = await p.evaluate(() => qa.dinos.look())
  assert(Math.hypot(at[0] - 25.28, at[1] + 61.96) < 0.5, 'El asteroide cae en ' + at)
  await sleep(1900)
  await p.screenshot({ path: 'pruebas/dinos-asteroide.png' })
  await click('dnPlay')
  await sleep(500)
  await click('dnPlay')
  await click('dnEra:0')
  await calm()
  await sleep(500)
  await p.screenshot({ path: 'pruebas/dinos-pangea.png' })
  console.log('Asteroide, reproducción y épocas OK')
  // Entrar y salir de cada modo no debe dejar rastros.
  await click('commerce')
  await p.waitForFunction(() => location.hash.startsWith('#comercio'), { timeout: 9000 })
  assert.equal(await p.evaluate(() => qa.G.ma + '|' + document.body.className + '|' + document.getElementById('eras').hidden), '0|trading|true')
  await p.evaluate(() => (location.hash = '#dinos/triceratops'))
  await sleep(900)
  assert.equal((await look()).id, 'triceratops')
  assert.equal(await p.evaluate(() => document.body.className), 'dinos')
  await click('explore')
  await sleep(400)
  assert.equal(await p.evaluate(() => document.body.className + location.hash + document.getElementById('fauna').hidden), 'true')
  console.log('Cambio de modo y enlaces directos OK')
}
const tamaños = async ({ p }) => {
  const { click } = hand(p)
  for (const [w, h] of [[1920, 1080], [1024, 768], [821, 768], [844, 390], [768, 1024], [390, 844], [360, 640]]) {
    await p.setViewport({ width: w, height: h, deviceScaleFactor: 1 })
    await p.evaluate(() => (location.hash = '#dinos/spinosaurus'))
    await sleep(1500)
    const bad = await p.evaluate(() => {
      const r = (q) => document.querySelector(q)?.getBoundingClientRect()
      const hit = (a, b) => a && b && a.width && b.width && a.left < b.right - 1 && b.left < a.right - 1 && a.top < b.bottom - 1 && b.top < a.bottom - 1
      return [
        document.documentElement.scrollWidth > innerWidth && 'ancho ' + document.documentElement.scrollWidth,
        hit(r('#eras'), r('#panel')) && 'línea y ficha',
        hit(r('.eraText'), r('.eraTrack')) && 'texto y línea',
        hit(r('#tools'), r('#zoom')) && 'herramientas',
        // Los nombres de los periodos, uno junto a otro.
        ...[...document.querySelectorAll('.eraBand span')].filter((e) => e.offsetWidth && getComputedStyle(e).visibility !== 'hidden').map((e) => { const g = document.createRange(); g.selectNodeContents(e); return [e.textContent.trim(), g.getBoundingClientRect()] }).map(([t, q], i, l) => i && hit(l[i - 1][1], q) && l[i - 1][0] + ' y ' + t),
      ].filter(Boolean)
    })
    assert.deepEqual(bad, [], w + '×' + h)
    await p.screenshot({ path: 'pruebas/dinos-' + w + '.png' })
    await click('explore')
    await sleep(150)
  }
  // En cualquier época, el año no toca los nombres de los periodos ni ellos entre sí.
  await click('dinos')
  await sleep(900)
  for (const w of [821, 880, 991, 1024, 1100, 1190, 1221, 1366, 1536, 1920]) {
    await p.setViewport({ width: w, height: 768 })
    await p.waitForFunction((w) => innerWidth === w, {}, w)
    await sleep(60)
    const bad = await p.evaluate(() => {
      const range = document.querySelector('#eraRange'),
        ink = (e) => {
          const g = document.createRange()
          g.selectNodeContents(e)
          return g.getBoundingClientRect()
        },
        hit = (a, b) => a.left < b.right - 1 && b.left < a.right - 1 && a.top < b.bottom - 1 && b.top < a.bottom - 1
      return [213, 150, 66, 20].flatMap((ma) => {
        range.value = ma
        range.oninput({ target: range })
        const all = [document.querySelector('#eraBig'), ...document.querySelectorAll('.eraBand span')].map((e) => [e.textContent.trim(), ink(e)]).filter(([, q]) => q.width)
        return all.flatMap(([t, a], i) => all.slice(i + 1).filter(([, b]) => hit(a, b)).map(([u]) => t + ' y ' + u))
      })
    })
    assert.deepEqual(bad, [], 'La barra de los años se encima a ' + w + ' px')
  }
  console.log('Siete tamaños de pantalla sin choques OK')
}
// En el globo, ningún punto tapa el nombre de un sitio, los nombres no se enciman y el del sitio elegido siempre se lee.
const nombres = async ({ p, url }) => {
  const { click } = hand(p)
  await p.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'reduce' }])
  let seen = 0
  for (const [w, h] of [[1280, 720], [390, 844]]) {
    await p.setViewport({ width: w, height: h, deviceScaleFactor: 1 })
    await p.goto('about:blank')
    await p.goto(url + '#pruebas')
    await p.waitForFunction('window.qa&&document.querySelector("#coords").textContent.length>0', { timeout: 15000 })
    for (const d of list) {
      await click('dinos')
      await sleep(60)
      await click('dnPick:' + d.id)
      await p.waitForFunction((id) => qa.dinos.look().id === id && qa.dinos.look().sites.some((s) => s.at), { timeout: 5000 }, d.id)
      await sleep(180)
      const bad = await p.evaluate(() => {
        const { sites, spot } = qa.dinos.look(),
          boxes = sites.filter((s) => s.box),
          cross = (a, b) => a[0] < b[2] && a[2] > b[0] && a[1] < b[3] && a[3] > b[1]
        return [
          !sites[spot].box && 'sin nombre: ' + sites[spot].name,
          ...boxes.flatMap((a) => sites.filter((s) => s.at && cross(a.box, [s.at[0] - 4, s.at[1] - 4, s.at[0] + 4, s.at[1] + 4])).map((s) => 'el punto de ' + s.name + ' tapa ' + a.name)),
          ...boxes.flatMap((a, i) => boxes.slice(i + 1).filter((b) => cross(a.box, b.box)).map((b) => a.name + ' sobre ' + b.name)),
        ].filter(Boolean)
      })
      assert.deepEqual(bad, [], d.id + ' en ' + w + '×' + h)
      seen++
    }
  }
  console.log('Nombres de los sitios legibles en ' + seen + ' mapas OK')
}
// Los 32 a la vez: ningún nombre toca a otro, ninguna figura se corta y nadie queda debajo de un botón.
const todos = async ({ p }) => {
  const { click } = hand(p)
  for (const [w, h] of [[1366, 768], [1024, 768], [768, 1024], [390, 844], [320, 568]]) {
    await p.setViewport({ width: w, height: h })
    await click('dinos')
    await sleep(3600)
    // Se mira en tres momentos, porque caminan.
    for (let i = 0; i < 3; i++) {
      const bad = await p.evaluate(() => {
        const { tags, edge } = qa.dinos.look(),
          wide = document.querySelector('#view').clientWidth,
          o = document.querySelector('#view').getBoundingClientRect(),
          walls = [...document.querySelectorAll('#tools > *, #zoom')].map((e) => e.getBoundingClientRect()).filter((q) => q.width).map((q) => ['un botón', q.left - o.left, q.top - o.top, q.right - o.left, q.bottom - o.top]),
          cross = (a, b) => a[1] < b[3] && a[3] > b[1] && a[2] < b[4] && a[4] > b[2]
        return [
          tags.length < 14 && 'solo se leen ' + tags.length,
          ...tags.flatMap((a, i) => [...tags.slice(i + 1), ...walls].filter((b) => cross(a, b)).map((b) => a[0] + ' sobre ' + b[0])),
          ...tags.filter((a) => a[1] < 0 || a[3] > wide).map((a) => a[0] + ' cortado'),
          ...edge.filter((a) => a[1] < -4 || a[2] > wide + 4).map((a) => 'la figura de ' + a[0] + ' se corta'),
        ].filter(Boolean)
      })
      assert.deepEqual(bad, [], w + '×' + h)
      await sleep(700)
    }
    // La barra de los años no se parte ni toca el borde.
    if (w === 1366)
      for (const ma of [20, 66, 150]) {
        const lines = await p.evaluate((ma) => {
          const r = document.querySelector('#eraRange')
          r.value = ma
          r.oninput({ target: r })
          const [a, b, c] = ['#eraBig', '#eraSub', '#eras'].map((s) => document.querySelector(s).getBoundingClientRect())
          return [a.height < 28, a.top - c.top > 12, c.bottom - b.bottom > 12]
        }, ma)
        assert.deepEqual(lines, [true, true, true], 'El año no cabe en su lugar: ' + ma)
      }
    await click('explore')
    await sleep(200)
  }
  console.log('Los 32 en el mapa, legibles y completos en cinco pantallas OK')
}
// Lo primero que alguien toca puede ser el asteroide, antes de que llegue el mapa antiguo.
const prisa = async ({ p }) => {
  const { click } = hand(p)
  await click('dinos')
  await click('dnImpact')
  await p.waitForFunction(() => qa.dinos.look().blast, { timeout: 9000 })
  const { at } = await p.evaluate(() => qa.dinos.look())
  assert(Math.hypot(at[0] - 25.28, at[1] + 61.96) < 0.5, 'El asteroide cae en ' + at)
}
// Con menos movimiento todo aparece de una vez: los 32 con su figura, el golpe quieto y nada que siga dibujando.
const quietos = async ({ p }) => {
  const { click, look } = hand(p),
    // Cuánto hay pintado encima del globo.
    ink = () =>
      p.evaluate(() => {
        const c = document.querySelector('#fauna'),
          { data } = c.getContext('2d').getImageData(0, 0, c.width, c.height)
        let n = 0
        for (let i = 3; i < data.length; i += 4) n += data[i] > 40
        return n / (data.length / 4)
      })
  await click('dinos')
  await p.waitForFunction(() => qa.dinos.look().ready === 32 && !qa.G.moving(), { timeout: 15000 })
  await sleep(300)
  assert((await p.evaluate(() => qa.dinos.look().tags.length)) >= 14, 'Con menos movimiento no salen los nombres')
  const all = await ink()
  assert(all > 0.04, 'Con menos movimiento no salen las figuras: ' + all)
  await click('dnImpact')
  await p.waitForFunction(() => qa.dinos.look().blast && !qa.G.moving(), { timeout: 9000 })
  await sleep(600)
  const hit = await ink()
  assert(hit > 0.2, 'Con menos movimiento no se ve el golpe: ' + hit)
  assert.equal(await drawn(p), 0)
  assert.equal(await ink(), hit)
  await p.evaluate(() => {
    const r = document.querySelector('#eraRange')
    r.value = 200
    r.oninput({ target: r })
  })
  await sleep(300)
  assert(!(await look()).blast, 'El golpe se quedó en otra época')
  console.log('Con menos movimiento OK', { figuras: +all.toFixed(3), golpe: +hit.toFixed(3) })
}
await check([], fichas, juego, tamaños, nombres, todos, prisa, [[390, 844, { movil: true, calma: true }], quietos])
