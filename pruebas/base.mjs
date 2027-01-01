import puppeteer from 'puppeteer-core'
import { rmSync } from 'node:fs'
import { serve } from '../scripts/servidor.mjs'
// Si la prueba tarda de más y la detienen, también cierra y limpia.
for (const s of ['SIGTERM', 'SIGINT']) process.on(s, () => process.exit(1))
// Abre el atlas en Chrome sin ventana. La dirección sale de MERIDIANO_URL (un sitio publicado o un
// archivo local «file:») o, si no se indica, de un servidor temporal con el contenido de docs/.
// «movil» usa el dedo; «guia» deja que salga la invitación; «calma» pide menos movimiento, y «entra» es la dirección.
export async function launch(w = 1440, h = 900, { dpr = 1, args = [], where = process.env.MERIDIANO_URL, movil = false, guia = false, calma = false, entra = '#pruebas' } = {}) {
  const local = where ? null : await serve(),
    url = where || local.url
  const browser = await puppeteer.launch({
    executablePath:
      process.env.CHROME_PATH ||
      {
        darwin: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
        win32: 'C:/Program Files/Google/Chrome/Application/chrome.exe',
      }[process.platform] ||
      '/usr/bin/google-chrome',
    headless: true,
    args: ['--no-first-run', '--disable-background-networking', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', ...args],
  })
  // Pase lo que pase con la prueba, el navegador se cierra con ella: él y sus procesos auxiliares, que son su mismo grupo.
  const proceso = browser.process()
  // El perfil temporal de Chrome pesa unos 20 MB y, al cerrarlo a la fuerza, nadie lo borraría.
  const perfil = proceso.spawnargs.find((a) => a.startsWith('--user-data-dir='))?.slice(16)
  const limpia = () => { try { if (/puppeteer_dev_chrome_profile/.test(perfil)) rmSync(perfil, { recursive: true, force: true, maxRetries: 5, retryDelay: 60 }) } catch { /* si Chrome aún lo ocupa, el sistema lo borra después */ } }
  const mata = () => {
    try { process.kill(-proceso.pid, 'SIGKILL') } catch { proceso.kill('SIGKILL') }
    // Sus tuberías abiertas no dejarían terminar la prueba.
    proceso.stdout?.destroy(); proceso.stderr?.destroy()
    limpia()
  }
  process.on('exit', mata)
  const errors = []
  let p
  // Una hoja nueva con el atlas abierto. «errors» junta lo que falle en cualquiera.
  async function open(hash = entra) {
    p = await browser.newPage()
    // Las pruebas entran sin bienvenida; de que suene una sola vez se encarga «visita», en la portada.
    // Tampoco sale la invitación al recorrido, que se prueba en «guia».
    await p.evaluateOnNewDocument(sola, guia)
    if (calma) await p.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'reduce' }])
    await p.setViewport({ width: w, height: h, deviceScaleFactor: dpr, isMobile: movil, hasTouch: movil })
    p.on('pageerror', (e) => errors.push('página: ' + e.message))
    p.on('response', (r) => r.status() >= 400 && errors.push(r.status() + ' ' + r.url().slice(-80)))
    p.on('console', (m) => m.type() === 'error' && errors.push('consola: ' + m.text().slice(0, 200)))
    await p.goto(url + hash)
    await p.waitForFunction('window.D && document.querySelector("#coords").textContent.length>0', { timeout: 15000 })
    await p.evaluate(() => document.fonts.ready)
    return p
  }
  await open()
  return {
    browser,
    p,
    url,
    errors,
    open,
    close() {
      local?.server.close()
      local?.server.closeAllConnections()
      mata()
    },
  }
}
export const sola = (guia) => {
  try {
    sessionStorage.setItem('museo:saludos', 'no')
    if (!guia) localStorage.setItem('museo:guia', '{"no":1}')
  } catch { /* sin memoria */ }
}
// Cuadros que dibuja el globo en seis décimas de segundo.
export const drawn = (p) =>
  p.evaluate(async () => {
    const first = qa.G.frames()
    await new Promise((r) => setTimeout(r, 600))
    return qa.G.frames() - first
  })
export const sleep = (t) => new Promise((f) => setTimeout(f, t))
// Corre las partes de una prueba, cada una en su propio navegador. Muestra lo que falló y siempre cierra.
// Al terminar sale del programa: lo que se escriba después ya no corre. Una parte con otra pantalla va como [opciones, parte].
export async function check(options, ...parts) {
  const t = Date.now()
  // Cada navegador deja su propio cierre para el final.
  process.setMaxListeners(parts.length + 5)
  const done = await Promise.all(
    parts.map(async (part) => {
      const [own, run] = Array.isArray(part) ? part : [options, part],
        lab = await launch(...own)
      try {
        await run(lab)
        if (lab.errors.length) throw Error('Errores en la página:\n' + [...new Set(lab.errors)].join('\n'))
        return true
      } catch (e) {
        console.error(e)
        console.error('Dirección:', lab.p.url())
        if (lab.errors.length) console.error('Errores en la página:', lab.errors.slice(0, 8))
      } finally {
        lab.close()
      }
    }),
  )
  if (done.every(Boolean)) console.log('Listo en ' + ((Date.now() - t) / 1000).toFixed(1) + ' s')
  process.exit(done.every(Boolean) ? 0 : 1)
}
