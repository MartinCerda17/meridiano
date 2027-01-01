// Corre las pruebas de tres en tres. Cada una abre su propio servidor y sus propios navegadores.
// «peso» mide los cuadros por segundo, así que corre al final y sola.
//   npm test                 todas
//   npm test -- datos mapa   solo las que se nombran
import { spawn } from 'node:child_process'
const all = ['datos', 'guia', 'flujos', 'mapa', 'peso', 'dinos', 'calma', 'atlas', 'estados', 'historia', 'imperios', 'siglos', 'culturas', 'marcha', 'escenas', 'sonido', 'estudio', 'comercio', 'regreso', 'salto', 'archivo']
const names = process.argv.slice(2),
  wanted = names.length ? names : all,
  queue = wanted.filter((n) => n !== 'peso'),
  start = Date.now(),
  failed = []
function run(name) {
  return new Promise((ok) => {
    const t = Date.now(),
      child = spawn(process.execPath, ['pruebas/' + name + '.mjs'], { env: process.env })
    let out = ''
    const stop = setTimeout(() => {
      out += '\nSe detuvo después de tres minutos.'
      child.kill('SIGTERM')
      setTimeout(() => child.kill('SIGKILL'), 4000).unref()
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
if (wanted.includes('peso')) await run('peso')
console.log('\n' + (failed.length ? 'Fallaron: ' + failed.join(', ') : 'Todas pasaron') + ' · ' + ((Date.now() - start) / 1000).toFixed(0) + ' s')
process.exit(failed.length ? 1 : 0)
