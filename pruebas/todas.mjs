// Corre las pruebas de tres en tres. Cada una abre su propio servidor y sus propios navegadores.
//   npm test                 todas
//   npm test -- datos mapa   solo las que se nombran
import { spawn } from 'node:child_process'
const all = ['datos', 'flujos', 'mapa', 'peso', 'dinos', 'atlas', 'historia', 'imperios', 'siglos', 'estudio', 'comercio', 'archivo']
const names = process.argv.slice(2),
  queue = names.length ? names : [...all],
  start = Date.now(),
  failed = []
function run(name) {
  return new Promise((ok) => {
    const t = Date.now(),
      child = spawn(process.execPath, ['pruebas/' + name + '.mjs'], { env: process.env })
    let out = ''
    const stop = setTimeout(() => {
      out += '\nSe detuvo después de tres minutos.'
      child.kill('SIGKILL')
    }, 180000)
    child.stdout.on('data', (d) => (out += d))
    child.stderr.on('data', (d) => (out += d))
    child.on('close', (code) => {
      clearTimeout(stop)
      if (code) failed.push(name)
      console.log((code ? '✗ ' : '✓ ') + name.padEnd(9) + ((Date.now() - t) / 1000).toFixed(1).padStart(6) + ' s  ' + out.trim().split('\n').join('\n' + ' '.repeat(21)))
      ok()
    })
  })
}
await Promise.all(
  Array.from({ length: 3 }, async () => {
    while (queue.length) await run(queue.shift())
  }),
)
console.log('\n' + (failed.length ? 'Fallaron: ' + failed.join(', ') : 'Todas pasaron') + ' · ' + ((Date.now() - start) / 1000).toFixed(0) + ' s')
process.exit(failed.length ? 1 : 0)
