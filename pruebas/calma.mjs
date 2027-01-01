// Nada en el globo debe destellar ni partirse. Lee los pixeles de cada cuadro alrededor de un destino y mide cuánto
// cambian de uno a otro: una onda lenta avanza poco a poco; un parpadeo salta.
import assert from 'node:assert/strict'
import { check, sleep } from './base.mjs'

const watch = (p, spot, ms) =>
  p.evaluate(
    async ([u, v, a, b], ms) => {
      // La flecha llega por este lado; se mide el contrario.
      const l = Math.hypot(a - u, b - v) || 1,
        [dx, dy] = [(a - u) / l, (b - v) / l]
      const c = document.querySelector('#planet'),
        gl = c.getContext('webgl2'),
        k = c.width / c.clientWidth,
        n = Math.round(52 * k),
        px = new Uint8Array(n * n * 4),
        x = Math.round(u * k - n / 2),
        y = Math.round(c.height - v * k - n / 2),
        frames = []
      const end = performance.now() + ms
      while (performance.now() < end) {
        await new Promise(requestAnimationFrame)
        gl.bindFramebuffer(gl.FRAMEBUFFER, null)
        gl.readPixels(x, y, n, n, gl.RGBA, gl.UNSIGNED_BYTE, px)
        // El anillo: ni el punto del centro ni lo que quede fuera de la onda.
        let sum = 0,
          m = 0
        for (let j = 0; j < n; j++)
          for (let i = 0; i < n; i++) {
            const [e, f] = [(i - n / 2) / k, (n / 2 - j) / k],
              r = Math.hypot(e, f)
            if (r < 8 || r > 21 || e * dx + f * dy > -0.2 * r) continue
            const q = (j * n + i) * 4
            sum += px[q] + px[q + 1] + px[q + 2]
            m += 3
          }
        if (px.some((a) => a)) frames.push(sum / m)
      }
      const jumps = frames.slice(1).map((a, i) => Math.abs(a - frames[i]))
      return {
        n: frames.length,
        range: Math.max(...frames) - Math.min(...frames),
        jump: jumps.sort((a, b) => a - b)[Math.floor(jumps.length * 0.98)],
      }
    },
    spot,
    ms,
  )

await check(
  [],
  // Comercio: el puerto de destino de un solo flujo.
  async ({ p, url }) => {
    await p.goto(url + '#comercio/CHL/283691/exp/CHL-CHN')
    await p.waitForSelector('.trAmount')
    await sleep(2200)
    const r = await watch(p, await p.evaluate(() => qa.trading.look().port), 6200)
    console.log('Destino de Comercio', r)
    assert(r.n > 60, 'La animación debe correr')
    assert(r.range > 0.4, 'La onda debe verse')
    assert(r.jump < r.range * 0.1, 'La onda del destino no debe destellar')
  },
  // En un equipo lento el globo baja su calidad mientras se mueve. La orilla de arriba debe moverse con lo demás.
  async ({ p, url }) => {
    await p.goto(url + '#historia/cartago/-218')
    await p.waitForSelector('#hxRange')
    await sleep(1800)
    // Trabajo de sobra en cada cuadro, para que se vuelva lento en cualquier computadora.
    await p.evaluate(() => {
      const jam = () => {
        const end = performance.now() + 34
        while (performance.now() < end);
        requestAnimationFrame(jam)
      }
      jam()
    })
    const edge = () =>
      p.evaluate(async () => {
        await new Promise(requestAnimationFrame)
        const c = document.querySelector('#planet'),
          gl = c.getContext('webgl2'),
          px = new Uint8Array(200 * 4)
        gl.bindFramebuffer(gl.FRAMEBUFFER, null)
        gl.readPixels(Math.round(c.width * 0.22), c.height - 12, 200, 1, gl.RGBA, gl.UNSIGNED_BYTE, px)
        return [qa.G.state().quality, px.join()]
      })
    await p.mouse.move(420, 300)
    await p.mouse.down()
    let last = '',
      low = 0,
      still = 0
    for (let i = 0; i < 260 && low < 40; i++) {
      await p.mouse.move(420 + 60 * Math.sin(i / 4), 300 + 50 * Math.cos(i / 4))
      const [q, now] = await edge()
      if (q < 0.9 && /[1-9]/.test(now)) {
        low++
        still += now === last
        last = now
      }
    }
    await p.mouse.up()
    console.log('Globo con menos calidad', { cuadros: low, quietos: still })
    assert(low > 20, 'La calidad debía bajar')
    assert(still < low / 4, 'Con menos calidad, una parte del globo se queda congelada')
  },
)
