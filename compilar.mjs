// Arma el sitio en docs/. La portada pesa poco y pide lo demás cuando hace falta:
//
//   index.html            estructura y estilos
//   atlas/datos.js        países, series y fronteras
//   atlas/app.js          la aplicación
//   atlas/tierra.js       fotografía y relieve del planeta
//   atlas/placas.js       reparto de placas tectónicas (Dinosaurios)
//   atlas/objetos.js      modelos 3D con three.js (Recursos e Historia)
//   atlas/escena.js       el visor de las escenas de 360 grados (Historia)
//
// Comercio (flujos/), Historia (epocas/ y escenas/), Dinosaurios (dinos/) y los estados de cada país (estados/)
// tienen sus propias carpetas. Las escenas se preparan aparte, con scripts/escenas.mjs.
import fs from 'node:fs'
import { createHash } from 'node:crypto'
import { gzipSync } from 'node:zlib'
import { build } from 'esbuild'
import { pack } from './scripts/arcos.mjs'
import { plateMap } from './scripts/placas.mjs'
import { series } from './scripts/series.mjs'
import { divisions } from './scripts/divisiones.mjs'

const read = (p) => fs.readFileSync(p, 'utf8'),
  json = (p) => JSON.parse(read(p)),
  url = (p, type) => 'data:' + type + ';base64,' + fs.readFileSync(p).toString('base64'),
  out = 'docs/atlas/'
fs.mkdirSync(out, { recursive: true })
const sizes = []
// La versión en la dirección evita mezclar archivos de dos publicaciones.
const mark = (content) => '?v=' + createHash('sha1').update(content).digest('hex').slice(0, 8)
function write(name, content) {
  fs.writeFileSync(out + name, content)
  sizes.push([name, content.length, gzipSync(content, { level: 9 }).length])
  return 'atlas/' + name + mark(content)
}
// Un texto entre comillas simples se analiza más rápido que un objeto literal.
const parsed = (value) =>
  "JSON.parse('" +
  JSON.stringify(value)
    .replaceAll('\\', '\\\\')
    .replaceAll("'", "\\'")
    .replaceAll('\u2028', '\\u2028')
    .replaceAll('\u2029', '\\u2029') +
  "')"
const bundle = async (options) =>
  (
    await build({
      write: false,
      bundle: true,
      minify: true,
      legalComments: 'inline',
      target: ['es2022', 'safari17'],
      format: 'iife',
      ...options,
    })
  ).outputFiles[0].text

const geo = json('fuentes/earth.json'),
  world = json('datos/mundo.json'),
  numbers = new Map(
    Object.values(world.countries)
      .filter((c) => c.num)
      .map((c) => [c.num, c.id]),
  )
const pieces = {
  ATLAS_HISTORICO: 'epocas/tierras.js' + mark(fs.readFileSync('docs/epocas/tierras.js')),
  TIERRA: write(
    'tierra.js',
    'window.TIERRA=' +
      JSON.stringify({
        day: url('fuentes/tierra.webp', 'image/webp'),
        relief: url('fuentes/relieve.webp', 'image/webp'),
      }),
  ),
  PLACAS: write('placas.js', 'window.PLACAS=' + parsed(plateMap(geo, numbers))),
  OBJETOS: write('objetos.js', await bundle({ entryPoints: ['src/modelos.js'], globalName: 'OBJETOS' })),
  ESCENA: write('escena.js', await bundle({ entryPoints: ['src/escenas/visor.js'], globalName: 'ESCENA', loader: { '.css': 'text' } })),
}
const data = write(
  'datos.js',
  'window.D=' + parsed({ ...world, countries: series(world.countries), map: pack(geo), pieces, estados: divisions(parsed) }),
)
const app = write('app.js', await bundle({ entryPoints: ['src/inicio.js'] }))

// Tipografías, banderas y tiras de marcha de los dinosaurios.
const fonts = 'node_modules/@fontsource-variable/'
fs.copyFileSync(fonts + 'inter/files/inter-latin-wght-normal.woff2', out + 'inter.woff2')
fs.copyFileSync(fonts + 'source-serif-4/files/source-serif-4-latin-wght-normal.woff2', out + 'serif.woff2')
fs.mkdirSync('docs/banderas', { recursive: true })
for (const { iso } of Object.values(world.countries)) {
  const p = 'node_modules/flag-icons/flags/4x3/' + iso + '.svg'
  if (fs.existsSync(p)) fs.copyFileSync(p, 'docs/banderas/' + iso + '.svg')
}
fs.mkdirSync('docs/dinos', { recursive: true })
for (const n of fs.readdirSync('fuentes/dinos'))
  if (n.endsWith('.webp')) fs.copyFileSync('fuentes/dinos/' + n, 'docs/dinos/' + n)

const css = await build({
  stdin: {
    contents: ['style', 'comercio', 'tiempo', 'dinos', 'epocas', 'dedo', 'comun/sonido', 'comun/guia'].map((n) => read('src/' + n + '.css')).join('\n'),
    loader: 'css',
  },
  minify: true,
  write: false,
})
const html = read('src/index.html')
  .replace('/*CSS*/', () => css.outputFiles[0].text.trim())
  .replace('{TIERRA}', pieces.TIERRA)
  .replace('{DATOS}', data)
  .replace('{APP}', app)
fs.writeFileSync('docs/index.html', html)
sizes.push(['index.html', html.length, gzipSync(html, { level: 9 }).length])

const pkg = [
  'three',
  'lucide',
  'flag-icons',
  '@fontsource-variable/inter',
  '@fontsource-variable/source-serif-4',
]
const licenses =
  'Meridiano · Código original\n' +
  read('LICENSE') +
  '\nthree-globe\n' +
  read('fuentes/three-globe-LICENSE') +
  '\n' +
  pkg
    .filter((n) => fs.existsSync('node_modules/' + n + '/LICENSE'))
    .map((n) => n + '\n' + read('node_modules/' + n + '/LICENSE'))
    .join('\n\n')
fs.writeFileSync('LICENCIAS.txt', licenses)
fs.writeFileSync('docs/licencias.txt', licenses)

const kb = (n) => (n / 1024).toFixed(0).padStart(6) + ' KB'
for (const [name, raw, gz] of sizes) console.log(name.padEnd(12), kb(raw), ' comprimido', kb(gz))
