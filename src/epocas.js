import { showModel } from './objetos.js'
import { pieces } from './piezas.js'
import atlas from './cronicas.js'
import falls from './caidas.js'
import { angle, clamp, vec } from './mapa.js'
import { campañas } from './campanas.js'
import { encuadre, suelo } from './rutas.js'
import { marchas } from './marcha.js'
import { land } from './globo.js'
import { later, piece } from './carga.js'
import escenas from './escenas/indice.js'
import { territories, campaign, load, notes, region, zonal } from './territorios.js'
import { centuries } from './siglos.js'
import {
  ArrowLeftRight,
  Box,
  Rotate3D,
  LibraryBig,
  ChevronDown,
  ChevronRight,
  ChevronLeft,
  Pause,
  Play,
  RotateCcw,
  Images,
  Landmark,
  Info,
  LocateFixed,
  Link,
  MapPin,
  Globe2,
  ZoomIn,
  ZoomOut,
  X,
  Swords,
  Lightbulb,
  Search,
  BookOpen,
  Maximize,
  Minimize,
  Route,
  Compass,
  CalendarDays,
  Expand,
  Layers,
  Sunset,
  Footprints,
  Utensils,
  ArrowRight,
} from 'lucide'
const year = (y) => Math.abs(y) + (y < 0 ? ' a. C.' : '')
const date = (e) => (e.approx ? 'c. ' : '') + year(e.year)
const item = (id) => atlas.find((a) => a.id === id)
// Pares explícitos de relatos sobre un mismo acontecimiento.
const connections = new Map([
  [-525, ['egipto', 'persa']],
  [-480, ['grecia', 'persa']],
  [-332, ['egipto', 'alejandro']],
  [-146, ['romano', 'cartago']],
  [-30, ['egipto', 'romano']],
  [1258, ['mongol', 'abasi']],
  [1453, ['romano', 'otomano']],
  [1521, ['mexica', 'espanol']],
  [1533, ['inca', 'espanol']],
])
const tabs = ['Viaje', 'Vida', 'Armas', 'Museo', 'La caída'],
  END = 4
const labels = ['Imperios y reinos', 'Culturas y civilizaciones']
const colors = ['#ffb558', '#59ddc7', '#cf99ff', '#78bdff']
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches
// Las escenas de 360 grados pesan, así que se piden solo al entrar. Con doble clic el navegador no deja usar
// imágenes locales en 3D: en ese caso vienen del sitio publicado.
const ESCENAS = (location.protocol === 'file:' ? 'https://martincerda17.github.io/meridiano/' : '') + 'escenas/'
const escenaDe = (d, e) => escenas[d.id + ' ' + e.year]
const cover = { mongol: 7, inca: 0, romano: 0, grecia: 0, espanol: 0 }
const lens = {
  mongol: '6% 40%',
  britanico: '50% 49%',
  otomano: '55% 60%',
  espanol: '50% 45%',
  romano: '50% 26%',
  mexica: '50% 31%',
  maya: '50% 31%',
  egipto: '50% 36%',
  mali: '50% 28%',
  sumeria: '50% 24%',
  han: '50% 38%',
}
const alias = {
  mongol: 'gengis kan mongolia kublai',
  otomano: 'turco turquia estambul',
  mexica: 'azteca imperio azteca mexico',
  romano: 'roma bizantino',
  britanico: 'inglaterra gran bretaña reino unido inglés',
  inca: 'incas perú',
  espanol: 'españa hispano nueva españa colonias',
  han: 'chino china',
  persa: 'persia iran',
  sumeria: 'sumerios mesopotamia irak',
  caral: 'norte chico perú supe áspero',
  indo: 'harappa mohenjo daro pakistan india',
  minoica: 'creta minoicos knossos cnosos grecia',
  olmeca: 'olmecas veracruz tabasco mexico cabezas colosales',
  cartago: 'cartagineses púnicos aníbal túnez',
  maurya: 'ashoka asoka india',
  teotihuacan: 'teotihuacán mexico pirámide del sol',
  aksum: 'axum etiopía eritrea',
  abasi: 'abasíes califato bagdad irak islam árabe',
  vikingos: 'nórdicos noruega dinamarca suecia islandia',
  polinesia: 'maorí hawái rapa nui isla de pascua tonga samoa tahití',
  purepecha: 'purépechas tarascos michoacán mexico',
  alejandro: 'magno macedonia macedonios helenístico seléucidas ptolomeo',
  omeya: 'omeyas umayyad damasco córdoba al-ándalus andalus islam árabe españa',
  mogoles: 'mogol mughal india akbar babur taj mahal shah jahan delhi agra',
  jemer: 'jemeres khmer camboya angkor wat',
}
const src = (a, i = cover[a.id] ?? 0) => 'epocas/' + a.id + i + '.webp'
// Sin fotografía con licencia libre, la portada es su objeto en 3D.
const mini = (a, i = cover[a.id] ?? 0) => (a.photos.length ? 'epocas/mini/' + a.id + i + '.webp' : D.previews('epoca-' + a.id))
const sitios = {
  'wikipedia.org': 'Wikipedia', 'wikisource.org': 'Wikisource', 'natmus.dk': 'Museo Nacional de Dinamarca', 'cambridge.org': 'Cambridge', 'livius.org': 'Livius', 'andina.pe': 'Andina',
  'library.gov.au': 'Biblioteca Nacional de Australia', 'archaeology.org': 'Archaeology Magazine', 'dartmouth.edu': 'Universidad de Dartmouth', 'ncbi.nlm.nih.gov': 'PubMed Central',
  'uv.mx': 'Universidad Veracruzana', 'unesco.org': 'UNESCO', 'mpg.de': 'Instituto Max Planck', 'au.dk': 'Universidad de Aarhus', 'encyclopedia.com': 'Encyclopedia.com', 'ebsco.com': 'EBSCO',
  'nationalgeographic.org': 'National Geographic', 'vikingeskibsmuseet.dk': 'Museo de Barcos Vikingos', 'canada.ca': 'Parques de Canadá', 'hawaii.edu': 'Universidad de Hawái', 'hokulea.com': 'Hōkūleʻa',
  'brown.edu': 'Universidad Brown', 'stanford.edu': 'Universidad Stanford', 'universalis.fr': 'Universalis', 'un.org': 'ONU', 'lacma.org': 'LACMA', 'tepapa.govt.nz': 'Te Papa', 'eurekalert.org': 'EurekAlert',
  'nam.ac.uk': 'Museo Nacional del Ejército británico', 'vam.ac.uk': 'Museo Victoria y Alberto', 'fordham.edu': 'Universidad Fordham', 'franpritchett.com': 'Ain-i Akbari', 'tajmahal.gov.in': 'Taj Mahal, sitio oficial',
  'lumenlearning.com': 'Lumen Learning', 'medievalists.net': 'Medievalists.net',
}
function cita(urls) {
  if (!urls?.length) return ''
  // Varias páginas de un mismo sitio se leen «Wikipedia, 2 y 3», cada una con su enlace.
  const vistos = new Map()
  for (const u of urls) {
    const host = new URL(u).hostname.replace(/^www\./, ''),
      name = sitios[Object.keys(sitios).find((k) => host === k || host.endsWith('.' + k))] || host,
      van = vistos.get(name) || []
    van.push(`<a target="_blank" rel="noopener" href="${u}"${van.length ? ` aria-label="${name}, página ${van.length + 1}"` : ''}>${van.length ? van.length + 1 : name}</a>`)
    vistos.set(name, van)
  }
  return `<p class="hxCita">${urls.length > 1 ? 'Fuentes' : 'Fuente'}: ${[...vistos.values()].map((v) => v.join(' · ')).join(', ')}</p>`
}
const collection = (a) =>
  a[1].includes('cleveland') ? 'Cleveland Museum of Art' : 'The Metropolitan Museum of Art'
// Quién sale cuando no hay una campaña conocida, y qué tan fácil le es ir por mar (menos de 1, prefiere el barco).
const columna = { grecia: ['pie', 0.5], espanol: ['pie', 0.35], britanico: ['pie', 0.35], mali: ['caravana', 9], mongol: ['caballo', 5], otomano: ['caballo', 2] }
const total = atlas.reduce((n, d) => n + d.trip.length, 0)
export function epocas({
  G,
  $,
  I,
  b,
  icon,
  esc,
  ext,
  normalize,
  dialog,
  close,
  write,
  nav,
  tools,
  state,
  layer,
  toast,
  S,
}) {
  const panel = $('panel'),
    bar = $('viaje'),
    corner = $('hxMap'),
    screen = $('labels'),
    lands = territories(G),
    march = campaign(G),
    desfile = marchas(G),
    planes = new Map()
  const button = (key, img, name, cls = 'hxRound', n = 17) => icon('hx' + key, img, name, cls, n)
  let object,
    active = false,
    d = atlas[0],
    step = d.peak,
    tab = 0,
    pic = 0,
    filter = -1,
    auto = false,
    rate = 1,
    timer,
    last = 0,
    targets = [],
    small,
    zoomPic = false,
    follow = false,
    mapa = 0, // hito cuyo territorio está en el globo
    esTierra,
    retoma = false,
    acabó = 0,
    pendiente = false,
    pronto
  const event = () => d.trip[step]
  // Escena de 360 grados abierta, y las miniaturas que ya llegaron para la burbuja del globo.
  let dentro = '',
    visor = null
  const burbujas = {}
  // Las zonas de una cultura comparten color; varios contornos de un imperio se distinguen.
  const color = (i = 0, e = event()) => (e.geo.length > 1 && !zonal(e.geo[0]) ? colors[i] : d.color)
  const parts = (e = event()) => e.geo.map((id, i) => [id, color(i, e)])
  const spot = (e) => [e.lat, e.lon]
  const url = () => write('#historia/' + d.id + '/' + event().year + (dentro ? '/dentro' : ''))
  const roots = () => {
    const { geo } = event()
    if (!geo.length) return `<span style="--h:${d.color}">Solo se señala el lugar del hito</span>`
    return (
      geo.map((id, i) => `<span style="--h:${color(i)}"><i></i>${notes(id) || 'Cargando contorno…'}</span>`).join('') +
      (geo.some(zonal) ? '<small class="hxAprox">Zona aproximada, dibujada a mano. No es una frontera.</small>' : '')
    )
  }
  // Planisferio de referencia
  function chart(list, here) {
    const canvas = $('hxWorld')
    if (!canvas) return
    const c = canvas.getContext('2d'),
      w = canvas.width,
      h = canvas.height,
      k = w / 360
    const draw = (c, r) => {
      c.beginPath()
      for (const shift of r.box[0] < -180 || r.box[2] > 180 ? [-360, 0, 360] : [0]) r.trace(c, -180, 90, k, k, shift)
    }
    if (!small) {
      small = document.createElement('canvas')
      small.width = w
      small.height = h
      const bg = small.getContext('2d')
      bg.fillStyle = '#3a5063'
      for (const r of land.countries) {
        draw(bg, r)
        bg.fill()
      }
    }
    c.clearRect(0, 0, w, h)
    c.drawImage(small, 0, 0)
    c.lineWidth = 1.3
    for (const [id, tint] of list) {
      const r = region(id)
      if (!r) continue
      draw(c, r)
      c.fillStyle = c.strokeStyle = tint
      c.fill()
      c.stroke()
    }
    if (here) {
      c.beginPath()
      c.arc((here[1] + 180) * k, (90 - here[0]) * k, 7, 0, Math.PI * 2)
      c.strokeStyle = '#fff'
      c.lineWidth = 3
      c.stroke()
    }
    canvas.onclick = (e) => {
      pause()
      const r = canvas.getBoundingClientRect()
      G.aim(
        90 - ((e.clientY - r.y) * 180) / r.height,
        ((e.clientX - r.x) * 360) / r.width - 180,
        world.active ? 1.24 : Math.max(1.24, d.center[2]),
        700,
      )
    }
  }
  function mapLegend() {
    if ($('hxLegend')) $('hxLegend').innerHTML = roots()
    chart(parts(), spot(event()))
  }
  // Paradas y nombres. El texto se dibuja una vez y después solo se mueve.
  function project({ ctx: c, xy, w, h, zoom, sprite, stamp, measure }) {
    targets = []
    const used = [],
      sites = new Set(),
      order = [
        step,
        ...d.trip
          .map((_, i) => i)
          .filter((i) => i < step)
          .reverse(),
      ],
      size = w < 580 ? 11 : 12
    for (const i of order) {
      const a = d.trip[i],
        hot = i === step,
        [u, v, z] = xy([a.lat, a.lon])
      if (z < 0.025 || u < 4 || u > w - 4 || v < 4 || v > h - 5 || sites.has(a.site)) continue
      sites.add(a.site)
      if (
        !hot &&
        (targets.some((m) => Math.hypot(m.x - u, m.y - v) < 19) ||
          used.some(([x, y, w, h]) => u > x - 7 && u < x + w + 7 && v > y - 7 && v < y + h + 7))
      )
        continue
      if (!hot)
        stamp(
          sprite('parada' + d.color, 14, 14, (k) => {
            k.beginPath()
            k.arc(7, 7, 3.6, 0, 7)
            k.strokeStyle = '#091926'
            k.lineWidth = 2
            k.stroke()
            k.fillStyle = d.color
            k.fill()
          }),
          u - 7,
          v - 7,
        )
      const font = (hot ? '650 ' : '540 ') + size + 'px Inter',
        width = measure(a.site, font, '0px') + 18,
        H = size + 12
      let box
      if (hot || w > 470 || zoom > 1.8)
        for (const [x0, y0] of [
          [u - width / 2, v - 17 - H],
          [u - width / 2, v + 14],
          [u + 13, v - H / 2],
          [u - 13 - width, v - H / 2],
        ]) {
          const X = Math.max(5, Math.min(w - width - 5, x0))
          if (
            y0 < 5 ||
            y0 + H > h - 4 ||
            used.some(([p, q, r, s]) => X < p + r + 5 && X + width > p - 5 && y0 < q + s + 5 && y0 + H > q - 5)
          )
            continue
          stamp(
            sprite('sitio' + hot + a.site, width, H, (k) => {
              k.beginPath()
              k.roundRect(0, 0, width, H, 7)
              k.fillStyle = hot ? '#fff5d9' : '#071323d9'
              k.fill()
              k.font = font
              k.fillStyle = hot ? '#192639' : '#fff'
              k.textAlign = 'center'
              k.fillText(a.site, width / 2, H / 2 + 0.5)
            }),
            X,
            y0,
          )
          box = [X, y0, width, H]
          used.push(box)
          break
        }
      targets.push({ x: u, y: v, box, step: i, tip: date(a) + ' · ' + a.title })
      used.push([u - 6, v - 6, 12, 12])
    }
    asoma({ xy, w, h, sprite, stamp, used })
    if (desfile.activa) rótulo()
    const puestos = new Set(),
      entra = lugares({ c, xy, w, h, sprite, stamp, measure, used, puestos })
    if (d.cities) ciudades({ xy, w, h, sprite, stamp, measure, used, puestos })
    return entra
  }
  // Sobre el lugar del hito se asoma su escena: una burbuja que se puede tocar.
  function asoma({ xy, w, h, sprite, stamp, used }) {
    const id = escenaDe(d, event())
    if (!id || dentro || desfile.corre) return
    const img = (burbujas[id] ??= Object.assign(new Image(), { src: ESCENAS + id + '-mini.webp', onload: () => active && G.paint() }))
    if (!img.complete || !img.naturalWidth) return
    const t = targets.find((t) => t.step === step)
    if (!t) return
    const D = w < 580 ? 62 : 84,
      box = t.box || [t.x - 6, t.y - 6, 12, 12],
      spot = [
        [t.x - D / 2, Math.min(box[1], t.y - 10) - D - 8],
        [t.x - D / 2, Math.max(box[1] + box[3], t.y + 10) + 8],
        [box[0] + box[2] + 8, t.y - D / 2],
        [box[0] - D - 8, t.y - D / 2],
      ].find(([x, y]) => x > 4 && x + D < w - 4 && y > 52 && y + D < h - 6)
    if (!spot) return
    stamp(
      sprite('escena' + id + D, D, D, (k) => {
        k.save()
        k.beginPath()
        k.arc(D / 2, D / 2, D / 2 - 3, 0, 7)
        k.clip()
        const s = Math.max(D / img.naturalWidth, D / img.naturalHeight) * 1.02
        k.drawImage(img, (D - img.naturalWidth * s) / 2, (D - img.naturalHeight * s) / 2, img.naturalWidth * s, img.naturalHeight * s)
        k.restore()
        k.lineWidth = 3
        k.strokeStyle = '#fff5d9'
        k.beginPath()
        k.arc(D / 2, D / 2, D / 2 - 2.5, 0, 7)
        k.stroke()
        k.font = '650 11px Inter'
        k.textAlign = 'center'
        k.fillStyle = '#071323e0'
        k.beginPath()
        k.roundRect(D / 2 - 19, D - 21, 38, 17, 8.5)
        k.fill()
        k.fillStyle = '#fff'
        k.fillText('360°', D / 2 + 1, D - 8.5)
      }),
      ...spot,
    )
    targets.unshift({ x: -99, y: -99, box: [...spot, D, D], step, escena: true, tip: 'Entrar a la escena' })
    used.push([...spot, D, D])
  }
  // Ciudades principales de los relatos de culturas.js.
  function ciudades({ xy, w, h, sprite, stamp, measure, used, puestos }) {
    let caben = w < 520 ? 4 : 8
    for (const [name, lat, lon] of d.cities) {
      if (puestos.has(name.replace(/ \(.*/, ''))) continue
      const [u, v, z] = xy([lat, lon])
      if (z < 0.1 || u < 6 || u > w - 6 || v < 6 || v > h - 6) continue
      if (targets.some((m) => Math.hypot(m.x - u, m.y - v) < 13) || used.some(([x, y, a, b]) => u > x - 2 && u < x + a + 2 && v > y - 2 && v < y + b + 2)) continue
      stamp(
        sprite('ciudad' + d.color, 12, 12, (k) => {
          k.beginPath()
          k.roundRect(2.6, 2.6, 6.8, 6.8, 1.6)
          k.fillStyle = '#fffaf0'
          k.strokeStyle = '#091926'
          k.lineWidth = 1.8
          k.stroke()
          k.fill()
          k.fillStyle = d.color
          k.fillRect(4.6, 4.6, 2.8, 2.8)
        }),
        u - 6,
        v - 6,
      )
      used.push([u - 6, v - 6, 12, 12])
      if (!caben) continue
      const font = '540 10.5px Inter',
        width = measure(name, font, '0px') + 10,
        H = 17,
        spot = [
          [u + 7, v - H / 2],
          [u - 7 - width, v - H / 2],
          [u - width / 2, v + 7],
          [u - width / 2, v - 24],
        ].find(([x, y]) => x > 3 && x + width < w - 3 && y > 3 && y + H < h - 3 && !used.some(([p, q, r, s]) => x < p + r + 2 && x + width > p - 2 && y < q + s + 1 && y + H > q - 1))
      if (!spot) continue
      caben--
      stamp(
        sprite('nombre' + name, width, H, (k) => {
          k.font = font
          k.textAlign = 'center'
          k.lineJoin = 'round'
          k.lineWidth = 3
          k.strokeStyle = '#06111cd0'
          k.strokeText(name, width / 2, H / 2 + 0.5)
          k.fillStyle = '#e9f1f5'
          k.fillText(name, width / 2, H / 2 + 0.5)
        }),
        ...spot,
      )
      used.push([...spot, width, H])
    }
  }
  // Nombres de la campaña: aparecen cuando la columna llega.
  function lugares({ c, xy, w, h, sprite, stamp, measure, used, puestos }) {
    if (desfile.plan !== planes.get(step)) return false
    let entra = false,
      caben = w < 520 ? 3 : 6
    for (const l of desfile.lugares()) {
      if (!caben) break
      if (puestos.has(l.nombre)) continue
      const [u, v, z] = xy([l.lat, l.lon])
      if (z < 0.1 || u < 6 || u > w - 6 || v < 6 || v > h - 6) continue
      if (targets.some((m) => Math.hypot(m.x - u, m.y - v) < 15)) continue
      // En el mapa va el nombre corto; el de hoy se lee en el relato.
      const text = l.nombre.replace(/,.*| \(.*\)/, '') + (l.año && w >= 520 ? ' · ' + year(l.año) : ''),
        font = '560 10.5px Inter',
        width = measure(text, font, '0px') + 12,
        H = 17,
        spot = [
          [u - width / 2, v + 7],
          [u - width / 2, v - 24],
          [u + 8, v - H / 2],
          [u - 8 - width, v - H / 2],
        ].find(([x, y]) => x > 3 && x + width < w - 3 && y > 3 && y + H < h - 3 && !used.some(([p, q, r, s]) => x < p + r + 3 && x + width > p - 3 && y < q + s + 2 && y + H > q - 2))
      if (!spot) continue
      caben--
      puestos.add(l.nombre)
      const alfa = clamp(l.hace / 450, 0, 1)
      entra ||= alfa < 1
      c.globalAlpha = alfa
      stamp(
        sprite('jalón', 10, 10, (k) => {
          k.beginPath()
          k.arc(5, 5, 2.4, 0, 7)
          k.fillStyle = '#fff6de'
          k.strokeStyle = '#0b1723'
          k.lineWidth = 1.6
          k.stroke()
          k.fill()
        }),
        u - 5,
        v - 5,
      )
      stamp(
        sprite('lugar' + text, width, H, (k) => {
          k.font = font
          k.textAlign = 'center'
          k.lineJoin = 'round'
          k.lineWidth = 3
          k.strokeStyle = '#06111cd0'
          k.strokeText(text, width / 2, H / 2 + 0.5)
          k.fillStyle = '#fff6de'
          k.fillText(text, width / 2, H / 2 + 0.5)
        }),
        ...spot,
      )
      c.globalAlpha = 1
      used.push([...spot, width, H])
    }
    return entra && !desfile.pausada
  }
  const hit = (x, y) =>
    targets.find(
      (p) =>
        Math.hypot(p.x - x, p.y - y) < 12 ||
        (p.box &&
          x >= p.box[0] &&
          y >= p.box[1] &&
          x <= p.box[0] + p.box[2] &&
          y <= p.box[1] + p.box[3]),
    )
  // Vista donde cabe todo el territorio de un hito. Los imperios de medio mundo tienen la suya.
  // En el celular se deja aire arriba, para que los botones no tapen el nombre del lugar.
  // Al entrar por un enlace, los contornos pueden venir en camino: se encuadra cuando llegan.
  function vista(e) {
    const puntos = []
    pendiente = !e.geo.every(region)
    if (pendiente) return d.center
    for (const id of e.geo)
      for (const { rings } of region(id).polygons)
        for (const r of rings) for (let i = 0; i < r.length; i += 2 * Math.max(1, Math.floor(r.length / 60))) puntos.push(vec([r[i + 1], r[i]]))
    if (!puntos.length) return d.center
    if (d.cities) puntos.push(vec(spot(e)))
    const { centro, radio } = encuadre(puntos)
    if (radio > 1.1) return d.center
    return [...centro, clamp((d.cities && innerWidth <= 820 ? 0.66 : 0.78) / Math.sin(radio + (d.cities ? 0.007 : 0.02)), 1, d.cities ? d.center[2] * 2.9 : Math.min(13, d.center[2] * 2.6))]
  }
  const conocidas = (n) => (n > 0 && campañas[`${d.id} ${d.trip[n - 1].year} ${d.trip[n].year}`]) || []
  // Cómo se pasó del hito anterior al «n». Se calcula una vez, si ya llegaron los contornos.
  function plan(n) {
    if (n < 1 || reduced) return null
    if (planes.has(n)) return planes.get(n)
    const a = d.trip[n - 1],
      e = d.trip[n]
    if (![...a.geo, ...e.geo].every(region)) return null
    const [tropa, mar] = d.columna || columna[d.id] || ['pie', 1.6]
    esTierra ??= suelo(land.countries)
    const p = desfile.planea({
      historia: d.id,
      color: d.color,
      antes: a.geo.map(region),
      ahora: e.geo.map(region),
      campañas: conocidas(n),
      sede: spot(a),
      esTierra,
      tropa,
      mar,
      final: vista(e.geo.length ? e : a),
    })
    planes.set(n, p)
    return p
  }
  // Hay algo que contar si alguien marchó o si la frontera se movió, aunque solo se retire.
  const cambia = (n) => {
    const p = plan(n)
    return p && (p.rutas.length || d.trip[n - 1].geo.join() !== d.trip[n].geo.join()) ? p : null
  }
  const tinta = (p, avance, quieto) => ({ tex: desfile.tinta(p), box: p.caja, avance, quieto })
  // Pasa el mapa de un hito a otro. Si el siguiente se ganó marchando, se cuenta; si no, la tinta avanza o se retira sola.
  function transition(before = mapa) {
    clearTimeout(pronto)
    const e = event(),
      p = before === step - 1 ? plan(step) : null
    mapa = step
    acabó = 0
    if (p?.rutas.length) {
      lands.show(parts(), tinta(p, desfile.avance, () => desfile.pausada))
      desfile.empieza(p, {
        velocidad: rate,
        camara: !follow,
        señal: [...vec(spot(e)), 0, 1, 0.96, 0.85, 1.15],
        alTerminar() {
          acabó = performance.now()
          rótulo()
          boton()
        },
      })
    } else {
      desfile.quita()
      const from = before !== step ? d.trip[before] : step ? d.trip[step - 1] : null,
        listos = [...(from?.geo || []), ...e.geo].every(region),
        q =
          before !== step && listos && !reduced && from.geo.join() !== e.geo.join()
            ? desfile.planea({ historia: d.id, color: d.color, antes: from.geo.map(region), ahora: e.geo.map(region) })
            : null
      march.set(from && spot(from), spot(e), color())
      const inicio = performance.now() + 250
      if (q) acabó = 1
      lands.show(parts(), q && tinta(q, () => clamp((performance.now() - inicio) / 1900, 0, 1), () => false))
    }
    rótulo()
    boton()
    const next = d.trip[step + 1],
      story = d
    if (next?.geo.length)
      later(() => {
        if (!active || world.active || event() !== e) return
        lands.prepare(parts(next))
        later(() => active && d === story && desfile.viste(plan(story.trip.indexOf(next))))
      })
    return !!p?.rutas.length && !follow
  }
  // Letrero sobre el mapa: qué campaña se ve, o que la ruta es ilustrativa. También repite la marcha.
  let dicho = ''
  function rótulo() {
    const box = $('hxRuta')
    if (!box) return
    const p = world.active ? null : cambia(step)
    box.hidden = !p
    document.body.classList.toggle('conRuta', !box.hidden)
    if (box.hidden) return
    const anda = desfile.activa && desfile.plan === p,
      m = desfile.avance(),
      r = anda ? p.rutas.findLast((r) => m >= r.sale) || p.rutas[0] : p.rutas.length === 1 ? p.rutas[0] : null,
      texto = (r?.nombre && r.nombre + (r.ilustra ? ' · Ruta ilustrativa' : '')) || (p.ilustrativas && p.rutas.length ? (anda ? 'Ruta ilustrativa' : d.camino || 'Así creció. Ruta ilustrativa') : 'Así cambió el mapa'),
      estado = texto + anda
    if (estado === dicho && box.dataset.listo) return
    dicho = estado
    box.dataset.listo = 1
    box.innerHTML = `${I(Footprints, 15)}<span role="status">${texto}</span>${anda ? '' : b('hxRepite', I(RotateCcw, 14) + '<span>' + (acabó ? 'Repetir' : 'Ver') + '</span>', '', 'Ver cómo cambió el territorio')}`
  }
  function repite() {
    if (!cambia(step)) return
    lands.desde(parts(d.trip[step - 1]))
    transition(step - 1)
  }
  function boton() {
    const btn = bar.querySelector('[data-do=hxPlay]')
    if (!btn) return
    const anda = auto || desfile.corre,
      name = anda ? 'Pausar viaje' : desfile.pausada ? 'Continuar viaje' : 'Reproducir viaje'
    if (btn.title === name && btn.dataset.listo) return
    btn.dataset.listo = 1
    btn.innerHTML = I(anda ? Pause : Play, 16)
    btn.title = name
    btn.setAttribute('aria-label', name)
  }
  function center() {
    if (world.active) return world.center()
    G.aim(...(d.cities ? vista(event().geo.length ? event() : d.trip[d.peak]) : d.center), 880)
  }
  function locate() {
    const a = event()
    G.aim(
      a.lat,
      a.lon,
      ['r6', 'o26'].includes(a.geo[0]) ? 13 : Math.min(16, Math.max(d.center[2] * 1.33, 2.55)),
      800,
    )
  }
  function frame() {
    const [a, o, z] = d.center,
      e = event()
    if (follow || event().geo[0] === 'r6' || event().geo[0] === 'o26') return locate()
    if (d.cities) return center()
    const far = angle([a, o], spot(e))
    if (far > 1.26 || Math.sin(far) * z > 0.88) G.aim(e.lat, e.lon, z, 900)
    else G.aim(a + (e.lat - a) * 0.085, o + (e.lon - o) * 0.085, z, 900)
  }
  function controls() {
    $('tools').innerHTML =
      b(
        'hxMenu',
        I(LibraryBig, 17) + '<span>Imperios y culturas</span>' + I(ChevronDown, 15),
        'glass hxMenu',
      ) +
      b('hxWorldMap', I(Layers, 16) + '<span>El mundo en el año…</span>', 'glass hxWorldBtn' + (world.active ? ' lit' : ''), 'Ver todas las historias a la vez') +
      button('Info', Info, 'Cómo leer el mapa', 'glass hxHelp')
    $('zoom').innerHTML =
      '<div class="glass zoomGroup">' +
      icon('plus', ZoomIn, 'Acercar', '', 17) +
      icon('minus', ZoomOut, 'Alejar', '', 17) +
      '</div>' +
      icon('center', Globe2, 'Vista del territorio completo', 'glass', 18) +
      icon('screen', document.fullscreenElement ? Minimize : Maximize, document.fullscreenElement ? 'Salir de pantalla completa' : 'Pantalla completa', 'glass', 16)
    corner.innerHTML =
      '<canvas aria-label="Planisferio de referencia. Toca otra región para girar el globo." id="hxWorld" width="420" height="210"></canvas>'
    world.active ? world.chart() : mapLegend()
  }
  function barUI() {
    const endIndex = d.trip.length - 1
    bar.innerHTML = `<span class="hxMiniTitle" id="hxMiniTitle"></span><div class="hxRuta" id="hxRuta" hidden></div><div class="hxTime">
   <div class="hxTimeHead"><div>${I(CalendarDays, 15)}<strong id="hxYr"></strong></div>
    <div>${button('Prev', ChevronLeft, 'Hito anterior')}${button('Play', auto ? Pause : Play, auto ? 'Pausar viaje' : 'Reproducir viaje', 'hxRound run', 16)}${button('Next', ChevronRight, 'Hito siguiente')}</div>
    <div>${b('hxSpeed', rate + '×', 'hxRate', 'Velocidad') + button('Again', RotateCcw, 'Volver al inicio') + button('Follow', LocateFixed, 'Seguir cada lugar de cerca', 'hxRound' + (follow ? ' lit' : ''))}</div></div>
    <div class="hxSlider"><div class="hxRail">${d.trip.map((a, i) => `<i style="left:${(100 * i) / endIndex}%"></i>`).join('')}</div>
    <input type="range" min="0" step="1" max="${endIndex}" id="hxRange" aria-label="Recorrer hitos históricos">
    <div class="hxTicks">${d.trip.map((a, i) => (i === 0 || i === endIndex || i === Math.floor(endIndex / 2) ? `<span style="left:${(100 * i) / endIndex}%">${year(a.year)}</span>` : '')).join('')}</div></div></div>`
    // Mientras la barra se arrastra solo cambia el texto; el mapa espera a que se detenga.
    $('hxRange').oninput = (e) => {
      pause()
      last = 1
      go(+e.target.value, 240)
    }
    dicho = ''
    sync()
    rótulo()
  }
  function sync() {
    const e = event()
    $('hxMiniTitle').textContent = e.title
    $('hxYr').textContent = date(e)
    $('hxRange').value = step
    $('hxRange').setAttribute('aria-valuetext', date(e) + ' · ' + e.title)
    bar.style.setProperty('--pos', (step * 100) / (d.trip.length - 1) + '%')
    bar.querySelectorAll('.hxRail i').forEach((el, i) => el.classList.toggle('lit', i <= step))
    mapLegend()
    url()
  }
  function play(v) {
    clearTimeout(timer)
    auto = v
    boton()
    if (!v) return
    if (tab !== 0) {
      tab = 0
      panelUI()
    }
    if (step === d.trip.length - 1 || (step === d.peak && last === 0)) go(0)
    last = 1
    const advance = () => {
      if (!active || !auto) return
      // Primero termina la marcha y queda un momento para mirar el resultado.
      const falta = desfile.activa ? 300 : acabó + 2200 / rate - performance.now()
      if (falta > 0) return (timer = setTimeout(advance, Math.min(300, falta + 20)))
      if (!document.hidden) {
        if (step === d.trip.length - 1) {
          play(false)
          // El viaje termina contando cómo cayó.
          tab = END
          panelUI()
          if (S.hay(d.id)) S.cuenta(d.id)
          return
        }
        go(step + 1)
      }
      timer = setTimeout(advance, 5600 / rate)
    }
    timer = setTimeout(advance, 5600 / rate)
  }
  const pause = () => {
    world.pause()
    if (auto) play(false)
  }
  function media(i) {
    return `<button class="hxPhoto" data-do="hxPic:${i}" aria-label="Ampliar ${esc(d.photos[i][0])}"><img loading="lazy" alt="${esc(d.photos[i][0])}" src="${mini(d, i)}"><span>${I(Expand, 14)}</span></button>`
  }
  function panelUI() {
    S.calla()
    const e = event()
    const pair = connections.get(e.year)
    const otras = (d.museum ?? []).filter(([, , url]) => !d.photos.some((f) => f[1] === url))
    const other = pair?.includes(d.id) ? item(pair.find((k) => k !== d.id)) : null
    const pane = [
      `<div class="hxStage"><div class="hxSmall">${date(e)} · Hito ${step + 1} de ${d.trip.length}</div><h2>${e.title}</h2><p>${e.text}</p>${cita(e.fuente)}
     ${b('hxLocate', I(MapPin, 15) + e.site + I(LocateFixed, 15), 'hxText')}</div>
     ${asomate()}
     <div class="hxLegend" id="hxLegend">${roots()}</div>
     ${conocidas(step).length ? `<p class="hxFine hxCamino">Recorrido en el mapa: ${conocidas(step).map((c) => `<a target="_blank" rel="noopener" href="${c.fuente[1]}">${c.nombre}</a>`).join('; ').replace(/\.<\/a>$/, '</a>')}. ${conocidas(step).some((c) => c.ilustra) ? 'El camino es ilustrativo.' : 'El trazo entre lugares es aproximado.'}</p>` : ''}
     <div class="hxPair">${b('hxAll', I(Route, 16) + 'Cronología', 'hxAction') + b('hxPeak', I(Globe2, 16) + 'Territorio', 'hxAction')}</div>
     ${step === d.trip.length - 1 ? b('hxTab:' + END, I(Sunset, 17) + '<span>¿Y cómo terminó?<strong>' + falls[d.id][0] + '</strong></span>' + I(ChevronRight, 17), 'hxOther') : ''}
     ${other ? b('hxOther:' + other.id, I(ArrowLeftRight, 17) + '<span>Otra mirada a ' + year(e.year) + '<strong>' + other.name + '</strong></span>' + I(ChevronRight, 17), 'hxOther') : ''}
     ${cena(d.facts[step % d.facts.length])}
     <div class="hxLesson">${I(Lightbulb, 17)}<span>${d.ask}</span></div>`,
      (d.food ? parte('Qué comían', 'food') + parte('Qué inventaron', 'made') : '') +
        parte('Lenguas y escritura', 'language') +
        parte('Vida cotidiana', 'daily') +
        parte('Gobierno y economía', 'power') +
        `<h3>Para contar en la cena</h3>${d.facts.map((f) => cena(f, false)).join('')}`,
      `<div class="hxModelBox">${b('hxModel', '<img alt="" src="' + D.previews('epoca-' + d.id) + '"><div><small>EXPLORAR EN 3D</small><strong>' + pieces[d.id][0] + '</strong></div>' + I(ChevronRight, 18), 'hxModel')}</div>${parte('Armas y ejércitos', 'arms')}<h3>${d.cities ? 'Cronología' : 'Conquistas y resistencias'}</h3>${d.trip.map(eventButton).join('')}`,
      !d.photos.length
        ? `<div class="hxSmall">Dónde ver sus piezas</div>${visitas(d.museum)}<p class="hxFine">Todavía no hay fotografías con licencia abierta de esta cultura en la sala. El objeto en 3D es un modelo de estudio.</p>`
        : `<div class="hxSmall">${d.photos.length} piezas de museo</div><div class="hxGallery">${d.photos.map((photo, i) => `<figure>${media(i)}<figcaption>${photo[0]}</figcaption></figure>`).join('')}</div><p class="hxFine">Toca una obra para ampliarla, leer su procedencia y consultar la ficha original.</p>${otras.length ? '<div class="hxSmall">También puedes ver</div>' + visitas(otras) : ''}`,
      `<div class="hxSmall">Cómo terminó</div><h2>${falls[d.id][0]}</h2><p class="hxTale" data-cuento="${d.id}">${falls[d.id][1]}</p>
     <div class="hxPair">${S.boton(d.id)}${b('hxStep:' + (d.trip.length - 1), I(MapPin, 16) + 'Último hito', 'hxAction')}</div>${parte('Qué cambió', 'fall')}${d.now ? parte('Qué queda hoy', 'now') : ''}<p class="hxFine">Fuentes: ${falls[d.id][2].map(([name, url]) => `<a target="_blank" rel="noopener" href="${url}">${name}</a>`).join(', ')}.</p>`,
    ][tab]
    panel.innerHTML = `<div class="hxHeader"><div class="hxHeaderNav">${b('hxMenu', I(Landmark, 15) + labels[d.era] + I(ChevronDown, 15), 'hxBreadcrumb')}${button('Link', Link, 'Copiar enlace') + icon('explore', X, 'Volver al atlas', 'hxRound', 18)}</div>
   <div class="hxCover"><div><h1>${d.name}</h1><strong>${d.range}</strong></div><button data-do="${d.photos.length ? 'hxPic:' + (cover[d.id] ?? 0) + '" aria-label="Ver pieza del museo' : 'hxModel" class="hxObjeto" aria-label="Ver objeto en 3D'}"><img alt="" style="object-position:${lens[d.id] || '50% 50%'}" src="${mini(d)}">${I(Expand, 14)}</button></div>
   <p>${d.subtitle}</p></div>
   <div class="hxTabs">${tabs.map((v, i) => b('hxTab:' + i, I([Compass, BookOpen, Swords, Images, Sunset][i], 15) + v, tab === i ? 'chosen' : '')).join('')}</div>
   <div class="hxBody">${pane}<div class="hxBottom">${b('hxInfo', I(Info, 14) + 'Fuentes y mapas', 'hxText') + b('hxMenu', 'Otros viajes' + I(ChevronRight, 14), 'hxText')}</div></div>`
    panel.scrollTop = 0
  }
  // La puerta a la escena de este hito. Si la historia tiene una en otro año, se ofrece ir ahí.
  function asomate() {
    const id = escenaDe(d, event())
    if (id)
      return b(
        'hxEntra',
        `<img alt="" src="${ESCENAS + id}-mini.webp"><span><small>${I(Rotate3D, 15)}Escena de 360°</small><strong>Entra a ${date(event())}</strong></span>${I(ArrowRight, 20)}`,
        'hxEntra',
      )
    const n = d.trip.findIndex((e) => escenaDe(d, e))
    return n < 0 ? '' : b('hxStep:' + n, I(Rotate3D, 17) + `<span>Aquí puedes entrar<strong>${d.trip[n].title}, ${year(d.trip[n].year)}</strong></span>` + I(ChevronRight, 17), 'hxOther')
  }
  // Cada escena agrega el sonido del lugar al mismo reloj de la música, en cuanto lo hay.
  let oido = null
  S.alSonar((...x) => { oido = x; visor?.oye() })
  async function entra() {
    const id = escenaDe(d, event())
    if (!id || dentro) return
    pause()
    desfile.termina()
    rótulo()
    boton()
    close()
    dentro = id
    url()
    const mio = d.id + step
    if (!reduced) G.aim(event().lat, event().lon, 15, 900)
    try {
      const [v] = await Promise.all([piece('ESCENA'), new Promise((r) => setTimeout(r, reduced ? 0 : 620))])
      if (dentro !== id || mio !== d.id + step) return
      visor = v
      S.afuera(v.ambiente(id))
      await v.abre(id, ESCENAS, { base: ESCENAS, sale, atras: () => v.quita() || sale(), suena: () => S.on, oido: () => oido, sonido: () => S.alterna(), cambia: () => nav('history') })
      if (dentro === id) G.duerme(true)
      nav('history')
    } catch {
      toast('No se pudo abrir la escena. Revisa tu conexión y vuelve a intentarlo.')
      sale()
    }
  }
  function sale() {
    if (!dentro) return
    dentro = ''
    G.duerme(false)
    visor?.cierraTodo()
    S.afuera({})
    url()
    nav('history')
    frame()
  }
  // Piezas en otros museos. Las que ya tienen fotografía no se repiten.
  const visitas = (list) => list.map(([name, where, url]) => `<a class="hxPieza" target="_blank" rel="noopener" href="${url}">${I(Landmark, 16)}<span><strong>${name}</strong>${where}</span>${I(ChevronRight, 15)}</a>`).join('')
  const parte = (name, k) => `<h3>${name}</h3><p>${d[k]}</p>${cita(d.fuentes?.[k])}`
  const cena = ([text, name, link], titulo = true) =>
    `<div class="hxCena">${I(Utensils, 17)}<span>${titulo ? '<small>Para contar en la cena</small>' : ''}${text} <a target="_blank" rel="noopener" href="${link}">${name}</a></span></div>`
  function eventButton(e, i) {
    return b(
      'hxStep:' + i,
      `<time>${date(e)}</time><span>${e.title}<small>${e.site}</small></span>${I(ChevronRight, 15)}`,
      'hxEvent' + (i === step ? ' here' : ''),
    )
  }
  function sheet(title, body, cls = 'mediumD', sub = '') {
    pause()
    // Detrás de una ficha no se cuenta nada: el mapa salta al resultado.
    desfile.termina()
    rótulo()
    boton()
    dialog('history', title, body, 'hxDialog ' + cls, sub)
    nav('history')
  }
  // Todas las escenas de 360 grados, por fecha. Un momento que comparten dos historias sale una sola vez.
  const puertas = () => [...new Map(atlas.flatMap((a) => a.trip.map((e, i) => [escenaDe(a, e), a, e, i])).filter(([id]) => id).map((x) => [x[0], x])).values()].sort((a, b) => a[2].year - b[2].year)
  const DENTRO = labels.length
  function list() {
    const escenas = filter === DENTRO ? puertas() : null, cards = atlas.filter((a) => filter === -1 || filter === a.era)
    sheet(
      'Imperios y culturas',
      `<div class="hxFilters">${['Todos', ...labels, 'Entrar en 360°'].map((v, i) => b('hxFilter:' + (i - 1), i - 1 === DENTRO ? I(Rotate3D, 15) + v : v, filter === i - 1 ? 'sel' : '')).join('')}<label>${I(Search, 16)}<input type="search" aria-label="Buscar época, lugar o pueblo" placeholder="Buscar en la historia" id="hxQuery"></label></div>
  <div class="hxCards${escenas ? ' hxPuertas' : ''}">${escenas ? escenas.map(([id, a, e, i]) => b(`hxVe:${a.id} ${i}`, `<img alt="" loading="lazy" src="${ESCENAS + id}-mini.webp"><div><span>${e.title}</span><small>${date(e)} · ${a.name}</small></div>`, 'hxCard')).join('') : cards.map((a) => b('hxPick:' + a.id, `<img style="object-position:${lens[a.id] || '50% 50%'}" alt="" loading="lazy" src="${mini(a)}"><div><span>${a.name}</span><small>${a.range}</small></div>${a.trip.some((e) => escenaDe(a, e)) ? '<i class="hx360">' + I(Rotate3D, 13) + '360°</i>' : ''}`, 'hxCard')).join('')}</div><p class="hxNo" hidden>Prueba con un nombre, como México o Egipto.</p>`,
      'hxCollection',
      escenas ? escenas.length + ' momentos para verlos por dentro. Son reconstrucciones hechas con IA.' : atlas.length + ' recorridos · ' + total + ' hitos · Elige una historia para cambiar el globo.',
    )
    $('hxQuery').oninput = (ev) => {
      const q = normalize(ev.target.value)
      const group = [...$('shade').querySelectorAll('.hxCard')]
      group.forEach((el, i) => {
        const a = escenas ? escenas[i][1] : cards[i]
        el.hidden = !normalize(
          (escenas ? [a.name, alias[a.id], escenas[i][2].title, escenas[i][2].site, escenas[i][2].year] : [
            a.name,
            a.range,
            ...(a.cities || []).map((c) => c[0]),
            alias[a.id],
            a.subtitle,
            ...a.trip.flatMap((e) => [e.title, e.site, e.year]),
          ]).join(' '),
        ).includes(q)
      })
      $('shade').querySelector('.hxNo').hidden = group.some((el) => !el.hidden)
    }
  }
  function picture(i) {
    pic = (d.photos.length + i) % d.photos.length
    zoomPic = false
    const a = d.photos[pic]
    sheet(
      d.name,
      `<div class="hxViewer"><div class="hxViewerImg"><button data-do="hxEnlarge" title="Ampliar o reducir"><img style="background:url('${mini(d, pic)}') center/contain no-repeat" src="${src(d, pic)}" alt="${esc(a[0])}"></button></div>
  <div class="hxPicBtns">${button('Left', ChevronLeft, 'Pieza anterior')}${b('hxEnlarge', I(ZoomIn, 15) + 'Ampliar', 'hxText')}<small>${pic + 1} / ${d.photos.length}</small>${button('Right', ChevronRight, 'Pieza siguiente')}</div>
  <h3>${a[0]}</h3><p>${ext([collection(a) + ' · Ficha original', a[1]])} · CC0</p></div>`,
      'hxArt',
    )
  }
  function info() {
    const areas = d.trip.flatMap((e) => e.geo),
      zonas = areas.some(zonal),
      contornos = areas.some((id) => !zonal(id))
    sheet(
      'Cómo leer este viaje',
      `<div class="hxReading"><h3>${d.name}</h3><p>${d.fall}</p>
  <h3>Mapas aproximados</h3><p>El año en la línea del tiempo corresponde al acontecimiento. La leyenda bajo el relato indica la época del mapa o la región que sirve de referencia. Las marcas de la barra avanzan por acontecimientos, con intervalos de tiempo desiguales. «c.» indica una fecha aproximada.</p>
  <p>El punto blanco señala el lugar del hito. Puede estar fuera del territorio, como en un asedio fallido. Los puntos pequeños son paradas anteriores y la línea punteada conecta dos paradas. No reconstruye la ruta real de un ejército.</p>
  <p>Cuando un territorio crece, unas columnas pequeñas marchan hacia las zonas nuevas. Si la campaña se conoce, pasan por sus lugares y el letrero dice cuál es. Si no, la ruta es ilustrativa: va del lugar anterior al centro de cada zona nueva. Las figuras no están a escala ni reproducen uniformes.</p>
  <p>Las áreas en color pueden representar dominio, tributo, reivindicaciones coloniales o un ámbito cultural. Se simplifican costas, enclaves y límites discutidos. El relieve de la Tierra es actual. Toca el planisferio para girar hacia otra región.</p>
  ${zonas ? '<p>' + (contornos ? 'Algunas etapas de este recorrido no tienen un contorno confiable en la colección. Su zona' : 'Esta cultura no tiene todavía un contorno publicado en la sala. Su zona') + ' se dibujó a mano alrededor de sus sitios principales: por eso no lleva borde y su orilla se difumina. Las partes más tenues indican trato o influencia, no gobierno.</p>' : ''}${d.cities ? '<p>Los cuadritos son sus ciudades.</p>' : ''}
  <h3>Fuentes de este recorrido</h3>${d.refs.map((r) => ext(r)).join('')}
  ${contornos ? ext(['Cartografía · Historical Basemaps', 'https://github.com/aourednik/historical-basemaps']) : ''}
  ${ext(['Selección y modificaciones de los mapas', 'https://github.com/MartinCerda17/meridiano/blob/main/CARTOGRAFIA.md'])}
  ${d.photos.length ? `<h3>Objetos e imágenes</h3><p>Las fotografías y reproducciones se conservan en el atlas bajo CC0. La ficha de cada obra distingue las piezas de época de las representaciones posteriores.</p>${d.photos.map((a) => ext(a)).join('')}` : ''}</div>`,
    )
  }
  function go(n, espera = 0) {
    step = Math.min(Math.max(n, 0), d.trip.length - 1)
    tab = 0
    retoma = false
    panelUI()
    sync()
    clearTimeout(pronto)
    const cambia = () => transition() || frame()
    if (espera && !reduced) {
      pronto = setTimeout(cambia, espera)
      rótulo()
    } else cambia()
  }
  function open(a, n) {
    sale()
    pause()
    close()
    if (world.active) {
      world.leave()
      overlay()
    }
    S.toca(2)
    d = a
    planes.clear()
    mapa = step = n >= 0 && n < d.trip.length ? n : d.peak
    tab = 0
    last = 0
    follow = false
    document.body.style.setProperty('--epoch', d.color)
    nav('history')
    panel.hidden = false
    panelUI()
    controls()
    barUI()
    if (n >= 0 && n !== d.peak) frame()
    else center()
    transition()
    if (innerWidth <= 820) window.scrollTo(0, 0)
  }
  const overlay = () => G.overlay(project, hit, (target) => (target.escena ? handle('hxEntra') : handle('hxStep', target.step)))
  function enter(a = atlas[0], n = -1) {
    active = true
    layer('')
    G.go(null, false)
    G.chronicle(true, lands)
    document.body.classList.add('historical')
    bar.hidden = corner.hidden = false
    overlay()
    screen.setAttribute(
      'aria-label',
      'Globo histórico. Gira con las flechas. Usa la línea del tiempo para cambiar de fecha.',
    )
    open(a, n)
    load()
      .then(() => {
        if (!active) return
        lands.refresh()
        world.active ? world.refresh() : mapLegend()
        if (pendiente && !world.active) frame()
        later(rótulo)
      })
      .catch(() => {
        if (active) toast('No se pudo abrir el archivo de mapas. Vuelve a entrar a Historia.')
      })
  }
  function leave() {
    if (!active) return
    sale()
    pause()
    S.calla()
    world.leave()
    active = false
    G.overlay(null, null, null)
    G.chronicle(false)
    clearTimeout(pronto)
    desfile.olvida()
    planes.clear()
    document.body.classList.remove('conRuta')
    march.clear()
    lands.clear()
    G.go(state.c?.id || null, false)
    bar.hidden = corner.hidden = true
    bar.innerHTML = corner.innerHTML = ''
    document.body.classList.remove('historical')
    document.body.style.removeProperty('--epoch')
    screen.setAttribute(
      'aria-label',
      'Globo interactivo. Usa las flechas para girar, más y menos para cambiar la escala.',
    )
    tools()
    write('')
    nav('explore')
  }
  const world = centuries({ G, $, I, b, icon, atlas, lands, march, chart, mini, lens, year, date, open, write })
  function showWorld(year) {
    sale()
    close()
    clearTimeout(pronto)
    desfile.quita()
    document.body.classList.remove('conRuta')
    world.enter(year)
    controls()
  }
  function handle(cmd, arg = '') {
    // Si se pide otra cosa mientras la escena se prepara, se deja de esperar.
    if (dentro && cmd !== 'hxEntra') sale()
    if (cmd === 'hxWorldMap') {
      pause()
      if (world.active) open(d, step)
      else showWorld(event().year)
      return
    }
    if (world.active && world.handle(cmd, arg)) return
    if (cmd === 'hxPlay') {
      if (desfile.corre) {
        retoma = auto
        desfile.pausa()
        play(false)
      } else if (desfile.pausada) {
        desfile.sigue()
        retoma ? play(true) : boton()
      } else play(!auto)
      return
    }
    if (cmd === 'hxRepite') {
      if (auto) play(false)
      close()
      repite()
      if (innerWidth <= 820) window.scrollTo(0, 0)
      return
    }
    if (cmd === 'hxSpeed') {
      rate = rate === 1 ? 1.5 : rate === 1.5 ? 2 : rate === 2 ? 0.5 : 1
      desfile.velocidad(rate)
      barUI()
      if (auto) play(true)
      return
    }
    pause()
    if (cmd === 'hxEntra') entra()
    else if (cmd === 'hxMenu') {
      filter = -1
      list()
    } else if (cmd === 'hxFilter') {
      filter = +arg
      list()
    } else if (cmd === 'hxVe') {
      // De la lista directo adentro: primero se abre su historia en ese momento, para volver ahí al salir.
      const [id, n] = arg.split(' ')
      open(item(id), +n)
      entra()
    } else if (cmd === 'hxPick') open(item(arg))
    else if (cmd === 'hxOther') {
      const story = item(arg)
      open(
        story,
        story.trip.findIndex((a) => a.year === event().year),
      )
    } else if (cmd === 'hxTab') {
      tab = +arg
      panelUI()
    } else if (cmd === 'hxAll')
      sheet(d.name, d.trip.map(eventButton).join(''), 'mediumD', 'Toca un hito para viajar a esa fecha.')
    else if (cmd === 'hxInfo') info()
    else if (cmd === 'hxModel') {
      const [name, fact] = pieces[d.id]
      sheet(
        name,
        `<div class="display3d"><div id="object"></div><div class="objBtns">${button('ZoomIn', ZoomIn, 'Acercar') + button('ZoomOut', ZoomOut, 'Alejar') + button('Turn', Rotate3D, 'Alternar giro')}</div></div>
    <div class="hxReading"><p>${fact}</p><p>Arrastra para girar y usa la rueda o los botones para acercar.</p><small>Modelo de estudio con formas y adornos interpretados. No está a escala.</small></div>`,
        'mediumD',
        d.name,
      )
      object = showModel($('object'), 'epoca-' + d.id)
    } else if (cmd === 'hxZoomIn') object.zoom(1.27)
    else if (cmd === 'hxZoomOut') object.zoom(0.78)
    else if (cmd === 'hxTurn') object.toggle()
    else if (cmd === 'hxPic') picture(+arg)
    else if (cmd === 'hxLeft') picture(pic - 1)
    else if (cmd === 'hxRight') picture(pic + 1)
    else if (cmd === 'hxEnlarge') {
      zoomPic = !zoomPic
      const view = $('shade').querySelector('.hxViewerImg')
      view.classList.toggle('large', zoomPic)
      const btn = $('shade').querySelector('.hxPicBtns .hxText')
      btn.innerHTML = zoomPic ? I(ZoomOut, 15) + 'Reducir' : I(ZoomIn, 15) + 'Ampliar'
    } else if (cmd === 'hxStep') {
      close()
      last = 1
      go(+arg)
    } else if (cmd === 'hxAgain') {
      go(0)
      last = 1
    } else if (cmd === 'hxPeak') {
      go(d.peak)
      center()
      last = 0
    } else if (cmd === 'hxPrev' || cmd === 'hxNext') {
      last = 1
      go((step + (cmd === 'hxNext' ? 1 : -1) + d.trip.length) % d.trip.length)
    } else if (cmd === 'hxLocate') {
      locate()
      if (innerWidth <= 820) window.scrollTo(0, 0)
    } else if (cmd === 'hxFollow') {
      follow = !follow
      barUI()
      if (follow) locate()
      else center()
    } else if (cmd === 'hxLink') {
      const link = 'https://martincerda17.github.io/meridiano/' + location.hash
      navigator.clipboard
        ?.writeText(link)
        .then(() => toast('Enlace al hito copiado'))
        .catch(() => toast(link)) ?? toast(link)
    }
  }
  return {
    enter,
    leave,
    controls,
    pause,
    center,
    handle,
    get active() {
      return active
    },
    look: () => ({ ...world.look(), marcha: desfile.look() }),
    // La escena de 360 grados cuenta como capas encima de la historia: ella misma y la ficha que tenga abierta.
    get capas() {
      return dentro ? Math.max(1, visor?.capas() ?? 1) : 0
    },
    sube: () => visor?.quita() || sale(),
    get desfile() {
      return desfile
    },
    get lands() {
      return lands
    },
    restore(hash) {
      const [, id, year, puerta] = hash.split('/')
      if (id === 'mundo') {
        if (!active) enter(d, step)
        showWorld(/^-?\d+$/.test(year) ? +year : 1500)
        return
      }
      const a = item(id) || atlas[0],
        n = a.trip.findIndex((e) => e.year === Number(year))
      if (active) open(a, n)
      else enter(a, n)
      if (puerta === 'dentro') entra()
      if (id === 'civilizaciones') {
        filter = 1
        list()
      }
      if (id === 'imperios') {
        filter = 0
        list()
      }
    },
  }
}
