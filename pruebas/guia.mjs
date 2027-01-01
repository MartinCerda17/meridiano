// El recorrido completo, haciendo cada cosa con ratón o dedo de verdad: cada paso se cumple al hacerlo y nunca solo.
import assert from 'node:assert/strict'
import { pathToFileURL } from 'node:url'
import { check, sleep } from './base.mjs'

// Lo que se ve de la guía: la tarjeta, lo que señala y si algo se tapa o se sale.
const see = () => {
  const card = document.querySelector('.guiaT.ve'),
    ring = document.querySelector('.guiaA.ve'),
    box = (e) => (({ x, y, width: w, height: h }) => ({ x, y, w, h }))(e.getBoundingClientRect()),
    step = qa.guide.pasos[qa.guide.paso],
    spot = typeof step?.en === 'function' ? step.en() : step?.en && [...document.querySelectorAll(step.en)].find((x) => x.getClientRects().length),
    // Dos veces el mismo «id» rompe los enlaces y las etiquetas.
    ids = [...document.querySelectorAll('[id]')].map((e) => e.id)
  return {
    n: qa.guide.paso,
    done: qa.guide.hecho,
    title: card?.querySelector('h2').textContent,
    card: card && box(card),
    cut: card ? card.scrollHeight - card.clientHeight : 0,
    asks: !!step?.haz,
    points: !!step?.en,
    spot: spot ? box(spot) : null,
    ring: ring && !ring.matches('.no') && +getComputedStyle(ring).opacity > 0.5 ? box(ring) : null,
    twice: ids.filter((x, i) => ids.indexOf(x) !== i),
  }
}
const over = (a, b) => Math.max(0, Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x)) * Math.max(0, Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y))
// La mano: ratón en computadora y dedo en celular, siempre sobre lo que de verdad recibe el toque.
const hand = (p, finger) => {
  const tap = (x, y) => (finger ? p.touchscreen.tap(x, y) : p.mouse.click(x, y))
  const press = async (sel) => {
    const at = await p.waitForFunction(
      (sel) => {
        const e = [...document.querySelectorAll(sel)].find((x) => x.getClientRects().length)
        if (!e) return
        const r = e.getBoundingClientRect(),
          x = r.x + r.width / 2,
          y = r.y + r.height / 2
        return e.contains(document.elementFromPoint(x, y)) && [x, y]
      },
      { timeout: 6000 },
      sel,
    )
    await tap(...(await at.jsonValue()))
  }
  // Puntos del globo sin nada encima.
  const free = () =>
    p.evaluate(() => {
      const v = document.querySelector('#view').getBoundingClientRect(),
        { R } = qa.G.state(),
        out = []
      for (let d = 0; d < 0.8; d += 0.1)
        for (let a = 0; a < 6.28; a += 0.5) {
          const x = v.left + v.width / 2 + Math.cos(a) * R * d,
            y = v.top + v.height / 2 + Math.sin(a) * R * d
          if (['labels', 'planet'].includes(document.elementFromPoint(x, y)?.id)) out.push([x, y])
        }
      return out
    })
  const drag = async ([x, y], [X, Y]) => {
    if (finger) await p.touchscreen.touchStart(x, y)
    else await p.mouse.move(x, y).then(() => p.mouse.down())
    for (let i = 1; i <= 10; i++) {
      const at = [x + ((X - x) * i) / 10, y + ((Y - y) * i) / 10]
      await (finger ? p.touchscreen.touchMove(...at) : p.mouse.move(...at))
      await sleep(16)
    }
    await (finger ? p.touchscreen.touchEnd() : p.mouse.up())
  }
  return { press, free, drag, tap }
}
// Qué se hace en cada paso, con el nombre que lleva en pantalla.
const deeds = (p, finger, calm) => {
  const { press, free, drag, tap } = hand(p, finger)
  return {
    'Gira el mundo': async () => {
      const spots = await free(),
        row = spots.filter((q) => Math.abs(q[1] - spots[0][1]) < 50).sort((a, b) => a[0] - b[0])
      await drag(row[0], row.at(-1))
    },
    'Acércate': async () => {
      if (finger) return press('#zoom [data-do=plus]')
      await p.mouse.move(...(await free())[0])
      for (let i = 0; i < 4; i++) await p.mouse.wheel({ deltaY: -120 })
    },
    'Toca un país': async () => {
      for (const q of await free()) {
        await tap(...q)
        await sleep(300)
        if (await p.evaluate(() => qa.guide.hecho)) return
      }
    },
    'Míralo por dentro': () => press('#parts'),
    'Vuelven los dinosaurios': () => press('nav [data-do=dinos]'),
    'Mueve los continentes': async () => {
      if (finger) return press('#eraPlay')
      const r = await p.$eval('#eraRange', (e) => (({ x, y, width, height }) => [x + width - 11, y + height / 2, x + width * 0.4])(e.getBoundingClientRect()))
      await drag([r[0], r[1]], [r[2], r[1]])
    },
    'Cae el asteroide': () => press('#eraImpact'),
    [calm ? 'Sigue a Aníbal' : 'Marcha con Aníbal']: () => press(calm ? '#viaje [data-do=hxNext]' : '#hxRuta [data-do=hxRepite]'),
    'Busca lo que quieras': () => press('.actions .search'),
    'El mundo es tuyo': null,
  }
}
const open = (p) => p.waitForFunction(() => qa.guide.hoja && document.querySelector('.guiaH[open]'), { timeout: 4000 })
const arrive = (p, n) => p.waitForFunction((n) => qa.guide.paso === n && document.querySelector('.guiaT .gVa')?.ariaLabel.startsWith('Paso ' + (n + 1) + ' '), { timeout: 6000 }, n)

// «turn» reparte la espera larga: entre las cuatro pantallas, todos los pasos se quedan cinco segundos sin tocar.
const tour = (finger, turn, calm = false) => async ({ p }) => {
  const size = await p.evaluate(() => innerWidth + '×' + innerHeight),
    [w, h] = size.split('×').map(Number),
    { press } = hand(p, finger),
    DO = deeds(p, finger, calm)
  // La invitación llega sola, no roba el foco y cabe en la pantalla.
  await p.waitForSelector('.guiaI.ve', { timeout: 15000 })
  assert(await p.evaluate(() => document.activeElement === document.body), size + ': la invitación robó el foco')
  const room = await p.$eval('.guiaI', (e) => (({ left, top, right, bottom }) => [left, top, innerWidth - right, innerHeight - bottom])(e.getBoundingClientRect()))
  assert(room.every((x) => x >= 0), size + ': la invitación se sale ' + room)
  await press('.guiaI [data-guia=empieza]')
  const n = await p.evaluate(() => qa.guide.pasos.length)
  assert.equal(n, Object.keys(DO).length, size + ': faltan pasos en la prueba')
  for (let i = 0; i < n; i++) {
    await arrive(p, i)
    await sleep(i % 4 === turn ? 5000 : 450)
    const g = await p.evaluate(see),
      name = `${size}: «${g.title}»`
    assert(g.title in DO, name + ' no está en la prueba')
    assert.equal(g.asks, !!DO[g.title])
    assert(!g.done, name + ' se cumplió solo')
    assert(g.card.x >= 0 && g.card.y >= 0 && g.card.x + g.card.w <= w + 1 && g.card.y + g.card.h <= h + 1 && g.cut < 2, name + ' no cabe')
    assert(!g.points || g.spot, name + ' señala algo que no está')
    if (g.spot) assert(g.spot.x >= -1 && g.spot.y >= -1 && g.spot.x + g.spot.w <= w + 1 && g.spot.y + g.spot.h <= h + 1, name + ' señala algo fuera de la pantalla')
    if (g.ring) assert(over(g.card, g.ring) < g.ring.w * g.ring.h * 0.05, name + ' tapa lo que señala')
    assert.deepEqual(g.twice, [], name + ': hay «id» repetidos')
    if (DO[g.title]) {
      await DO[g.title]()
      await p.waitForFunction(() => qa.guide.hecho, { timeout: 6000 }).catch(() => assert(false, name + ' no se dio por hecho'))
      await sleep(550)
      const after = await p.evaluate(see)
      assert(after.card.x >= 0 && after.card.y >= 0 && after.card.x + after.card.w <= w + 1 && after.card.y + after.card.h <= h + 1, name + ' se sale al cumplirse')
      // Se puede escribir en el buscador y ver algo de lo que encuentra.
      if (g.title.startsWith('Busca')) assert(over(after.card, await p.$eval('#query', (e) => (({ x, y, width: w, height: h }) => ({ x, y, w, h }))(e.getBoundingClientRect()))) < 1, name + ' tapa el buscador')
      // En computadora, la marcha se ve completa.
      if (w > 820 && h > 540 && g.title.includes('Aníbal')) for (const e of await p.$$eval('#view, #viaje', (l) => l.map((e) => (({ x, y, width: w, height: h }) => ({ x, y, w, h }))(e.getBoundingClientRect())))) assert(over(after.card, e) < 1, name + ' tapa la marcha')
    }
    await press('.guiaT [data-guia=sigue]')
  }
  // Al terminar: el sello, el atlas como al llegar y nada que siga corriendo.
  await open(p)
  assert(await p.evaluate(() => JSON.parse(localStorage['museo:guia']).sellos.includes('meridiano')), size + ': no se guardó el sello')
  await p.keyboard.press('Escape')
  await sleep(500)
  assert.deepEqual(
    await p.evaluate(() => [qa.guide.capas, location.hash, document.querySelector('nav .active').dataset.do, qa.state.c?.id, document.querySelectorAll('.guiaT, .guiaA, .guiaH, .guiaI').length]),
    [0, '', 'explore', 'CHL', 0],
    size + ': la sala no quedó como al llegar',
  )
  console.log(`${n} pasos con ${finger ? 'dedo' : 'ratón'} en ${size}${calm ? ', con menos movimiento' : ''} OK`)
}
// Abrir, cerrar, regresar y empezar por cualquier lado, sin perder el lugar ni el foco.
const doors = async ({ p, url }) => {
  const { press } = hand(p, false),
    page = () => p.waitForFunction('window.qa && document.querySelector("#coords").textContent.length > 0', { timeout: 15000 }),
    held = () => p.evaluate(() => document.activeElement.dataset.guia),
    // El historial se acomoda un momento después de cada cambio: aquí se espera a que tenga tantas capas.
    layers = (n) => p.waitForFunction((n) => history.state?.sala === n, { timeout: 5000 }, n)
  // Quien dice «Ahora no» ya no la vuelve a ver.
  await p.waitForSelector('.guiaI.ve', { timeout: 15000 })
  await press('.guiaI [data-guia=no]')
  await sleep(300)
  assert(await p.evaluate(() => !document.querySelector('.guiaI') && JSON.parse(localStorage['museo:guia']).no === 1))
  await p.reload()
  await page()
  await sleep(4200)
  assert(!(await p.$('.guiaI')), 'la invitación volvió a salir')
  // «#guia» abre la hoja sin dejar pasos de más: «atrás» la cierra y otro «atrás» sale de la sala.
  await p.goto('data:text/html,<title>antes</title>antes')
  await p.goto(url + '?pruebas#guia')
  await page()
  await open(p)
  assert.equal(await p.evaluate(() => location.hash), '')
  assert.equal((await p.$$('.guiaH .gPdf a[download]')).length, 2)
  assert.deepEqual(await p.$$eval('.guiaH a.s', (l) => l.map((a) => a.href)), ['', 'mesozoico/', 'botanica/', 'espacio/'].map((x) => 'https://martincerda17.github.io/' + x))
  await layers(2)
  await p.goBack()
  await sleep(500)
  assert(await p.evaluate(() => !qa.guide.capas && document.title !== 'antes'), '«atrás» no cerró solo la hoja')
  // Con el botón: el foco va a la hoja y regresa al botón, con Escape y con «atrás».
  await press('[data-guia=boton]')
  await open(p)
  await layers(2)
  await p.keyboard.press('Escape')
  await layers(1)
  assert.equal(await held(), 'boton', 'Escape perdió el foco')
  await press('[data-guia=boton]')
  await open(p)
  await layers(2)
  await p.goBack()
  await sleep(500)
  assert.equal(await held(), 'boton', '«atrás» perdió el foco')
  // Desde otra sección, la hoja se abre encima y al cerrarla todo sigue ahí.
  await p.evaluate(() => (location.hash = '#historia/mundo/1500'))
  await p.waitForFunction(() => qa.past.look().year === 1500, { timeout: 8000 })
  await p.evaluate(() => (location.hash = '#guia'))
  await open(p)
  await p.keyboard.press('Escape')
  await sleep(300)
  assert.deepEqual(await p.evaluate(() => [qa.guide.capas, location.hash, qa.past.active]), [0, '#historia/mundo/1500', true], 'Escape cerró de más')
  // Cualquier capítulo empieza listo, y hacia atrás ningún paso se cumple solo.
  const timers = () => p.evaluate(() => window.relojes.size)
  const calm = await timers()
  for (const [cap, first, back] of [['todo', 8, 0], ['tiempo', 4, 0], ['globo', 0, 0], ['todo', 8, 5]]) {
    await press('[data-guia=boton]')
    await press(`.guiaH [data-guia="cap:${cap}"]`)
    await arrive(p, first)
    for (let i = 1; i <= back; i++) {
      await sleep(350)
      await press('.guiaT [data-guia=atras]')
      await arrive(p, first - i)
    }
    await sleep(900)
    const g = await p.evaluate(see)
    assert(!g.done && (!g.points || g.spot), `«${g.title}» no quedó listo al empezar por «${cap}»`)
    assert((await timers()) > calm, 'La prueba no ve el reloj de la guía')
    await p.keyboard.press('Escape')
    await sleep(400)
    assert.equal(await p.evaluate(() => qa.guide.capas), 0)
    assert.equal(await timers(), calm, 'La guía cerrada sigue corriendo')
  }
  // Lo que se cerró no deja rastro: con todo cerrado, un solo «atrás» sale de la sala.
  await p.goto('data:text/html,<title>antes</title>antes')
  await p.goto(url + '?pruebas')
  await page()
  await press('nav [data-do=history]')
  await p.waitForFunction(() => qa.past.active, { timeout: 8000 })
  await sleep(600)
  await press('[data-guia=boton]')
  await press('.guiaH [data-guia="cap:globo"]')
  await arrive(p, 0)
  await layers(2)
  await p.keyboard.press('Escape')
  await layers(1)
  await p.goBack()
  await sleep(700)
  assert.equal(await p.title(), 'antes', 'La guía dejó pasos de más en el historial')
  console.log('Invitación, «#guia», foco, «atrás», Escape y capítulos sueltos OK')
}
// Alguien toca de más, abre otra cosa o se va a medio paso: la sala no se va sola y el aro dice por dónde volver.
const stray = async ({ p }) => {
  const { press, tap } = hand(p, true),
    // Al cumplirse un paso, la tarjeta cambia de lugar: se espera a que llegue.
    next = async (n) => (await sleep(650), await press('.guiaT [data-guia=sigue]'), await arrive(p, n), await sleep(650)),
    done = (what, timeout = 3000) => p.waitForFunction(() => qa.guide.hecho, { timeout }).catch(() => assert(false, what)),
    // El aro rodea lo que debe señalar, sin salirse de la pantalla: si el botón toca la orilla, ahí se recorta.
    points = (sel) =>
      p
        .waitForFunction(
          (sel) => {
            const [a, b] = [document.querySelector('.guiaA.ve:not(.no)'), document.querySelector(sel)].map((e) => e?.getBoundingClientRect())
            const near = (ring, side, end) => Math.abs(ring - Math.min(end - 3, Math.max(3, side))) < 3
            return a && b?.width && near(a.left, b.left - 6, innerWidth) && near(a.top, b.top - 6, innerHeight) && near(a.right, b.right + 6, innerWidth) && near(a.bottom, b.bottom + 6, innerHeight)
          },
          { timeout: 3000 },
          sel,
        )
        .catch(() => assert(false, 'El aro no señala ' + sel))
  // La invitación se quita al abrir otra sección.
  await p.waitForSelector('.guiaI.ve', { timeout: 15000 })
  await press('nav [data-do=dinos]')
  await sleep(400)
  assert(!(await p.evaluate(() => qa.guide.invitando)), 'La invitación se quedó encima de Dinosaurios')
  await press('[data-guia=boton]')
  await press('.guiaH [data-guia=empieza]')
  await arrive(p, 0)
  await next(1)
  // Tocar − de más no saca de la sala. Después, el pellizco de verdad.
  for (let i = 0; i < 4; i++) {
    await press('#zoom [data-do=minus]')
    await sleep(400)
  }
  await sleep(1200)
  assert.deepEqual(await p.evaluate(() => [qa.guide.paso, qa.guide.hecho, !!qa.G.away]), [1, false, false], 'Tocar − de más sacó del recorrido')
  const touch = await p.createCDPSession(),
    [x, y] = await p.$eval('#view', (e) => (({ x, y, width, height }) => [x + width / 2, y + height / 2])(e.getBoundingClientRect())),
    fingers = (type, d) => touch.send('Input.dispatchTouchEvent', { type, touchPoints: d ? [{ x: x - d, y, id: 0 }, { x: x + d, y, id: 1 }] : [] })
  await fingers('touchStart', 25)
  for (let d = 32; d < 95; d += 7) {
    await fingers('touchMove', d)
    await sleep(16)
  }
  await fingers('touchEnd')
  await done('El pellizco no cuenta como acercarse')
  // El país que ya estaba elegido también cuenta.
  await next(2)
  const chile = await p.evaluate(() => {
    const v = document.querySelector('#view').getBoundingClientRect()
    let best,
      least = 9
    for (let x = 4; x < v.width; x += 4)
      for (let y = 4; y < v.height; y += 4) {
        const at = qa.G.where(x, y),
          d = at ? Math.hypot(at[0] + 27, at[1] + 70) : 9
        if (d < least) [best, least] = [[v.x + x, v.y + y], d]
      }
    return best
  })
  await tap(...chile)
  await done('Tocar Chile no cuenta como tocar un país')
  await next(3)
  await next(4)
  await points('nav [data-do=dinos]')
  await press('nav [data-do=list]')
  await points('#shade [data-do=close]')
  await press('#shade [data-do=close]')
  await points('nav [data-do=dinos]')
  // Dos toques seguidos en «Siguiente» no se saltan un paso.
  await sleep(650)
  await press('.guiaT [data-guia=sigue]')
  await sleep(120)
  await press('.guiaT [data-guia=sigue]')
  await arrive(p, 5)
  await sleep(2000)
  assert.equal(await p.evaluate(() => qa.guide.paso), 5, 'Dos toques seguidos se saltaron un paso')
  await press('nav [data-do=history]')
  await p.waitForFunction(() => qa.past.active, { timeout: 8000 })
  await points('nav [data-do=dinos]')
  await press('nav [data-do=dinos]')
  await points('#eras')
  // El asteroide cuenta desde que se toca la flama, no cuando ya cayó.
  await next(6)
  await press('#eraImpact')
  await done('El asteroide tarda en darse por hecho', 1200)
  // Cerrar mientras se prepara el paso que sigue no deja nada.
  await sleep(650)
  await press('.guiaT [data-guia=sigue]')
  await sleep(60)
  await p.keyboard.press('Escape')
  await sleep(2500)
  assert.deepEqual(await p.evaluate(() => [qa.guide.capas, document.querySelectorAll('.guiaT, .guiaA').length]), [0, 0], 'La tarjeta volvió después de cerrarla')
  console.log('Tocar de más, irse a medio paso y volver OK')
}
// El primer capítulo solo con teclado, sin salirse de la tarjeta para buscar.
const typed = async ({ p }) => {
  const reach = async (sel) => {
      for (let i = 0; i < 12; i++) {
        await p.keyboard.press('Tab')
        if (await p.evaluate((sel) => document.activeElement.matches(sel), sel)) return
      }
      assert(false, 'Con Tab no se llega a ' + sel)
    },
    done = (what) => p.waitForFunction(() => qa.guide.hecho, { timeout: 3000 }).catch(() => assert(false, what)),
    next = async (n) => (await reach('.guiaT [data-guia=sigue]'), await p.keyboard.press('Enter'), await arrive(p, n), await sleep(300))
  await p.focus('[data-guia=boton]')
  await p.keyboard.press('Enter')
  await open(p)
  await reach('.guiaH [data-guia=empieza]')
  await p.keyboard.press('Enter')
  await arrive(p, 0)
  await reach('#labels')
  await p.keyboard.press('ArrowRight')
  await done('Con teclado no se puede girar')
  await next(1)
  await reach('#zoom [data-do=plus]')
  await p.keyboard.press('Enter')
  await done('Con teclado no se puede acercar')
  await next(2)
  await p.keyboard.press('/')
  await sleep(200)
  await p.keyboard.type('Perú')
  await p.keyboard.press('Enter')
  await done('Con teclado no se puede elegir un país')
  await next(3)
  assert.equal(await p.evaluate(() => qa.state.c.id), 'PER')
  await p.keyboard.press('Escape')
  await sleep(300)
  assert.equal(await p.evaluate(() => document.activeElement.dataset.guia), 'boton', 'Al salir se perdió el foco')
  console.log('El recorrido con teclado OK')
}
// Sin WebGL 2 queda un aviso con salida, no botones que no responden.
const flat = async ({ browser, url }) => {
  const p = await browser.newPage()
  await p.setViewport({ width: 390, height: 844 })
  await p.evaluateOnNewDocument(() => {
    const get = HTMLCanvasElement.prototype.getContext
    HTMLCanvasElement.prototype.getContext = function (type, ...a) {
      return /webgl/.test(type) ? null : get.call(this, type, ...a)
    }
  })
  await p.goto(url)
  await p.waitForSelector('#error a', { visible: true, timeout: 15000 })
  const r = await p.evaluate(() => {
    const { left, top, right, bottom } = document.querySelector('#error').getBoundingClientRect()
    return {
      fits: left >= 0 && top >= 0 && right <= innerWidth && bottom <= innerHeight,
      dead: [...document.querySelectorAll('button:not([inert])')].filter((e) => e.getClientRects().length).length,
      out: document.querySelector('#error a').href,
    }
  })
  assert.deepEqual(r, { fits: true, dead: 0, out: 'https://martincerda17.github.io/' })
  console.log('Sin WebGL 2 OK')
}
// La tabla «Cómo se maneja»: cada tecla hace lo que dice.
const keys = async ({ p }) => {
  const at = () => p.evaluate(() => (({ lat, lon, zoom }) => ({ lat, lon, zoom }))(qa.G.state())),
    still = () => sleep(420),
    here = () => p.evaluate(() => document.querySelector('#shade h2')?.textContent || '')
  // Sin haber tocado el globo: al llegar, las flechas ya lo mueven.
  await p.evaluate(() => document.activeElement.blur())
  const a = await at()
  await p.keyboard.press('ArrowRight')
  await still()
  const b = await at()
  assert(Math.abs(b.lon - a.lon) > 5, 'Las flechas no giran el globo')
  await p.keyboard.press('+')
  await still()
  assert((await at()).zoom > b.zoom * 1.3, '+ no acerca')
  await p.keyboard.press('-')
  await still()
  assert(Math.abs((await at()).zoom - b.zoom) < 0.1, '− no aleja')
  for (const how of ['/', 'k']) {
    if (how === 'k') await p.keyboard.down('Control')
    await p.keyboard.press(how)
    if (how === 'k') await p.keyboard.up('Control')
    await sleep(200)
    assert.equal(await here(), 'Buscar', how + ' no abre el buscador')
    if (how === 'k') {
      await p.keyboard.type('México')
      await p.keyboard.press('Enter')
      await sleep(900)
      assert.equal(await p.evaluate(() => qa.state.c.id), 'MEX', 'Escribir el nombre no abre el país')
    } else await p.keyboard.press('Escape')
    await sleep(200)
    assert.equal(await here(), '')
  }
  assert.match(await p.evaluate(() => document.querySelector('a.brand').href), /martincerda17\.github\.io\/$/, 'el nombre de la sala no regresa al museo')
  await p.focus('#parts')
  await p.keyboard.press('Enter')
  await p.waitForFunction(() => qa.state.tab === 'Estados', { timeout: 4000 })
  await p.keyboard.press('Escape')
  await sleep(300)
  assert.notEqual(await p.evaluate(() => qa.state.tab), 'Estados', 'Esc no regresa')
  await p.evaluate(() => (location.hash = '#historia/cartago/-218'))
  await p.waitForSelector('#hxRange')
  await p.evaluate(() => document.activeElement.blur())
  const stop = () => p.$eval('#hxRange', (e) => +e.value),
    first = await stop()
  await p.keyboard.press(']')
  await still()
  assert.equal(await stop(), first + 1, '] no avanza')
  await p.keyboard.press('[')
  await still()
  assert.equal(await stop(), first, '[ no regresa')
  await p.keyboard.press('Space')
  await still()
  assert(await p.$('[data-do=hxPlay][title^=Pausar]'), 'Espacio no reproduce')
  console.log('Las teclas de «Cómo se maneja» OK')
}
// Con doble clic, sin servidor: la hoja abre y manda a las carpetas vecinas.
const file = async ({ p, errors }) => {
  errors.length = 0
  await open(p)
  const links = await p.$$eval('.guiaH a[href]', (l) => l.map((a) => decodeURI(a.href)))
  for (const [i, tail] of ['guia-del-museo.pdf', 'cuaderno-de-misiones.pdf'].entries()) assert(links[i].endsWith('/MuseoDeMundos/docs/' + tail), links[i])
  for (const [i, dir] of ['MuseoDeMundos', 'Mesozoico', 'Botanica', 'Espacio'].entries()) assert(links[i + 2].endsWith(`/${dir}/docs/index.html`), links[i + 2])
  await p.click('.guiaH [data-guia=empieza]')
  await arrive(p, 0)
  console.log('Con doble clic OK')
}
const clocks = async ({ p }) => {
  // Cuenta los relojes encendidos, desde antes de que cargue la página.
  await p.evaluateOnNewDocument(() => {
    const on = (window.relojes = new Set()),
      { setInterval: start, clearInterval: stop } = window
    window.setInterval = (...a) => {
      const id = start(...a)
      on.add(id)
      return id
    }
    window.clearInterval = (id) => {
      on.delete(id)
      stop(id)
    }
  })
  // Como recién llegado, aunque la invitación haya alcanzado a salir en la primera carga.
  await p.evaluate(() => localStorage.clear())
  await p.reload()
}
const guia = { guia: true, entra: '?pruebas' }
await check(
  [],
  [[1366, 768, guia], tour(false, 0)],
  [[390, 844, { ...guia, movil: true }], tour(true, 1)],
  [[320, 568, { ...guia, movil: true }], tour(true, 2)],
  [[768, 1024, { ...guia, movil: true }], tour(true, 3)],
  [[390, 700, { ...guia, movil: true, calma: true }], tour(true, -1, true)],
  [[844, 390, { ...guia, movil: true }], tour(true, -1)],
  [[1280, 720, guia], async (lab) => (await clocks(lab), doors(lab))],
  [[390, 844, { ...guia, movil: true }], stray],
  [[1280, 720], async (lab) => (await keys(lab), flat(lab))],
  [[1280, 720, { where: pathToFileURL(process.cwd() + '/docs/index.html').href, entra: '?pruebas#guia' }], async (lab) => (await file(lab), typed(lab))],
)
