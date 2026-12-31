// Cómo crece un territorio en Historia: la marcha corre, se pausa, termina, se repite y luego descansa.
// Con movimiento reducido no hay marcha, y nada destella.
import assert from 'node:assert/strict'
import { check, drawn, sleep } from './base.mjs'

const opciones = [1100, 720, { args: ['--mute-audio'] }]
const marcha = (p) => p.evaluate(() => qa.past.look().marcha)
const ir = async (p, to) => {
  await p.evaluate((to) => (location.hash = '#historia/' + to), to)
  await p.waitForFunction((y) => window.ATLAS_HISTORICO && qa.past.look().marcha && location.hash.endsWith(y), { timeout: 10000 }, to.split('/')[1])
  await sleep(700)
}
const siguiente = (p) => p.evaluate(() => document.querySelector('[data-do=hxNext]').click())
const acaba = (p) => p.waitForFunction(() => !qa.past.look().marcha.corre, { timeout: 16000 })
const aviso = (p) => p.$eval('#hxRuta', (e) => (e.hidden ? '' : e.textContent))

const controles = async ({ p }) => {
  await ir(p, 'mongol/1215')
  await siguiente(p)
  await sleep(1500)
  let m = await marcha(p)
  assert(m.corre && m.rutas >= 1 && m.avance > 0 && m.avance < 0.6, 'La marcha empieza: ' + JSON.stringify(m))
  assert.match(await aviso(p), /Corasmia, 1219–1220/, 'Se dice qué campaña es')
  // Pausa con el botón de siempre, desde el teclado: ni avanza ni dibuja.
  await p.focus('[data-do=hxPlay]')
  await p.keyboard.press('Enter')
  await sleep(900)
  const quieta = await marcha(p)
  assert(quieta.pausa)
  assert.equal(await drawn(p), 0, 'En pausa no se dibuja')
  assert.equal((await marcha(p)).avance, quieta.avance)
  await p.keyboard.press('Enter')
  await acaba(p)
  assert.equal(await p.$eval('#hxYr', (e) => e.textContent), '1220', 'Al terminar se queda en su fecha')
  assert.equal((await marcha(p)).avance, 1)
  // Al final cabe el territorio completo.
  const { zoom } = await p.evaluate(() => qa.G.state())
  assert(zoom < 2.6, 'La cámara termina abierta: ' + zoom)
  await sleep(11500)
  assert.equal(await drawn(p), 0, 'Después de la marcha el globo descansa')
  // Se repite con el teclado.
  await p.focus('[data-do=hxRepite]')
  await p.keyboard.press('Enter')
  await sleep(900)
  m = await marcha(p)
  assert(m.corre && m.avance < 0.5, 'Se repite')
  // Cambiar de fecha a media marcha empieza la siguiente sin arrastrar nada.
  await siguiente(p)
  await sleep(400)
  assert((await marcha(p)).avance < 0.2)
  console.log('Marcha, pausa, repetición y descanso OK')
}
// Cuando se pierde territorio nadie marcha, pero la retirada también se puede volver a ver.
const retirada = async ({ p, url }) => {
  await ir(p, 'romano/395')
  await siguiente(p)
  await sleep(500)
  assert.equal((await marcha(p)).rutas, 0)
  assert.match(await aviso(p), /Así cambió el mapa/)
  await ir(p, 'polinesia/1050')
  // Un enlace lleva la cámara hasta su lugar.
  await sleep(600)
  const lugar = await p.evaluate(() => qa.G.state())
  assert(Math.abs(Math.abs(lugar.lon) - 163) < 15 && Math.abs(lugar.lat + 18) < 8, 'La cámara llega a Polinesia: ' + lugar.lat + ', ' + lugar.lon)
  await siguiente(p)
  await sleep(1200)
  assert.match(await aviso(p), /Ruta ilustrativa/, 'Lo supuesto se dice')
  // Con movimiento reducido solo se ve el resultado.
  await p.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'reduce' }])
  await p.goto('about:blank')
  await p.goto(url + '#pruebas')
  await p.waitForFunction('window.D && window.qa')
  await ir(p, 'mongol/1215')
  await siguiente(p)
  for (let i = 0; i < 4; i++) {
    const m = await marcha(p)
    assert(!m.corre && m.rutas === 0, 'Con movimiento reducido no hay marcha')
    await sleep(120)
  }
  assert.equal(await aviso(p), '')
  await sleep(900)
  assert.equal(await drawn(p), 0, 'Con movimiento reducido el globo queda quieto')
  console.log('Retirada, enlace directo, ruta supuesta y movimiento reducido OK')
}
// Un parpadeo es un cambio que se deshace en el cuadro siguiente. Se buscan en toda la pantalla, en una cuadrícula de 12 por 12.
const destellos = async ({ p }) => {
  for (const [desde, nombre] of [['mongol/1220', 'a caballo'], ['vikingos/874', 'en barco']]) {
    await ir(p, desde)
    await siguiente(p)
    const r = await p.evaluate(async () => {
      const c = document.querySelector('#planet'),
        gl = c.getContext('webgl2'),
        px = new Uint8Array(c.width * c.height * 4),
        N = 12,
        filas = [],
        general = []
      while (qa.past.look().marcha.corre && filas.length < 900) {
        await new Promise(requestAnimationFrame)
        gl.bindFramebuffer(gl.FRAMEBUFFER, null)
        gl.readPixels(0, 0, c.width, c.height, gl.RGBA, gl.UNSIGNED_BYTE, px)
        const s = new Float64Array(N * N),
          n = new Float64Array(N * N)
        for (let y = 0; y < c.height; y += 3)
          for (let x = 0; x < c.width; x += 3) {
            const q = (y * c.width + x) * 4,
              k = Math.floor((y / c.height) * N) * N + Math.floor((x / c.width) * N)
            s[k] += (px[q] + px[q + 1] + px[q + 2]) / 3
            n[k]++
          }
        const f = [...s].map((v, k) => v / n[k])
        if (f.some((v) => v > 0)) {
          filas.push(f)
          general.push(f.reduce((a, b) => a + b) / f.length)
        }
      }
      let vaiven = 0,
        salto = 0
      for (let i = 2; i < filas.length; i++) {
        salto = Math.max(salto, Math.abs(general[i] - general[i - 1]))
        for (let k = 0; k < N * N; k++) {
          const a = filas[i - 1][k] - filas[i - 2][k],
            b = filas[i][k] - filas[i - 1][k]
          if (a * b < 0) vaiven = Math.max(vaiven, Math.min(Math.abs(a), Math.abs(b)))
        }
      }
      return { cuadros: filas.length, vaiven, salto }
    })
    console.log(`Sin destellos ${nombre}: ${r.cuadros} cuadros, vaivén de ${r.vaiven.toFixed(1)} y salto de ${r.salto.toFixed(1)} sobre 255`)
    assert(r.cuadros > 60, 'La marcha debe dibujarse')
    assert(r.vaiven < 6, 'Una zona parpadea')
    assert(r.salto < 6, 'La pantalla completa parpadea')
  }
}
// Un enlace directo no espera a nadie: el contorno llega después que la página y la cámara lo encuadra al llegar.
const enlaces = async ({ open, errors }) => {
  for (const [to, lat, lon] of [['mogoles/1687', 23, 78], ['jemer/1113', 13, 104], ['alejandro/-326', 34, 48]]) {
    const p = await open()
    assert(await p.evaluate(() => !window.ATLAS_HISTORICO), 'Los contornos se piden al entrar a Historia')
    await p.evaluate((to) => (location.hash = '#historia/' + to), to)
    await p.waitForFunction(() => window.ATLAS_HISTORICO && document.querySelector('.hxStage h2'), { timeout: 10000 })
    await sleep(1600)
    const g = await p.evaluate(() => qa.G.state())
    assert(Math.abs(g.lat - lat) < 7 && Math.abs(g.lon - lon) < 9, `${to}: la cámara quedó en ${g.lat.toFixed(1)}, ${g.lon.toFixed(1)}`)
    assert.deepEqual(errors, [], to)
    await p.close()
  }
  console.log('Tres enlaces directos encuadran su mapa OK')
}
await check(opciones, controles, retirada, destellos, enlaces)
