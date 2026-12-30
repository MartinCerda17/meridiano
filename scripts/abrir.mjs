// Enciende el atlas en esta computadora y lo abre en el navegador. Se apaga al cerrar la ventana.
import { spawn } from 'node:child_process'
import { serve } from './servidor.mjs'

// Siempre el mismo puerto, para conservar los países guardados.
const PORT = 4724
let url = 'http://127.0.0.1:' + PORT + '/',
  mine = true
try {
  await serve(PORT)
} catch (e) {
  if (e.code !== 'EADDRINUSE') throw e
  const page = await fetch(url)
    .then((r) => r.text())
    .catch(() => '')
  if (page.includes('<title>Meridiano')) mine = false
  else url = (await serve()).url
}
console.log(mine ? 'Meridiano está en ' + url + '\nDeja esta ventana abierta mientras lo usas.' : 'Meridiano ya estaba encendido en ' + url)
if (!process.argv.includes('--sin-ventana')) {
  const [command, ...args] = { darwin: ['open'], win32: ['cmd', '/c', 'start', ''] }[process.platform] || ['xdg-open']
  spawn(command, [...args, url], { stdio: 'ignore', detached: true }).unref()
}
