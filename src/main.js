import { epocas } from './epocas.js'
import { sound } from './sonido.js'
import { commerce, resourceTrade } from './comercio.js'
import { dinosaurs } from './dinos.js'
import { studyRound } from './estudiar.js'
import { globe } from './globo.js'
import { showModel, stop, thumbnails } from './objetos.js'
import { regreso } from './comun/regreso.js'
import { ICONO } from './comun/guia.js'
import { recorrido } from './guia.js'
import { inside, room, seen, sky } from './salto.js'
import { pieces } from './piezas.js'
import { divided, howMany, divisions, directory as places, frame } from './estados.js'
import {
  C,
  all,
  titles as T,
  sections as S,
  units as U,
  explain,
  src,
  val,
  year,
  fmt,
  format,
  compact,
  tradeSrc,
  R,
  ranking,
  links,
} from './datos.js'
import {
  Globe,
  Earth,
  Map,
  Boxes,
  ArrowRightLeft,
  Bone,
  ChartColumn,
  Search,
  Bookmark,
  Layers,
  ChevronDown,
  Plus,
  Minus,
  LocateFixed,
  Expand,
  Info,
  Hand,
  Mouse,
  MapPin,
  X,
  Users,
  Landmark,
  ChartNoAxesCombined,
  HeartPulse,
  Box,
  ArrowRight,
  ArrowUpRight,
  ArrowLeft,
  ChevronRight,
  ChevronLeft,
  BookOpen,
  GraduationCap,
  Scale,
  Star,
  Check,
  Filter,
  Rotate3D,
  RotateCcw,
  Pause,
  Play,
  Orbit,
  Rocket,
  Compass,
  Eye,
  EyeOff,
  Maximize,
  Minimize,
  Lightbulb,
  Shuffle,
  BookMarked,
  TrendingUp,
  Globe2,
  Flag,
  Network,
  Move3D,
  Focus,
  ChartSpline,
  Activity,
  Volume2,
  VolumeX,
} from 'lucide'
const $ = (id) => document.getElementById(id),
  q = (s) => document.querySelector(s),
  qa = (s) => Array.from(document.querySelectorAll(s))
const I = (ic, size = 18, filled = false) =>
  '<svg width="' +
  size +
  '" height="' +
  size +
  '" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" fill="' +
  (filled ? 'currentColor' : 'none') +
  '" aria-hidden="true">' +
  ic
    .map(
      ([tag, a]) =>
        '<' +
        tag +
        ' ' +
        Object.entries(a)
          .map(([k, v]) => k + '="' + v + '"')
          .join(' ') +
        '/>',
    )
    .join('') +
  '</svg>'
const esc = (s) => String(s).replace(/[&<>"']/g, (x) => '&#' + x.charCodeAt(0) + ';')
const b = (cmd, content, cls = '', title = '') =>
  '<button type="button" data-do="' +
  cmd +
  '" class="' +
  cls +
  '" ' +
  (title ? 'title="' + esc(title) + '" aria-label="' + esc(title) + '"' : '') +
  '>' +
  content +
  '</button>'
const icon = (cmd, ic, title, cls = 'round', size = 18, filled = false) =>
  b(cmd, I(ic, size, filled), cls, title)
const flag = (c) => '<img class="flag" loading="lazy" alt="" src="' + D.flag(c.iso) + '">'
const ext = ([name, url]) =>
  '<a target="_blank" rel="noopener noreferrer" href="' +
  url +
  '">' +
  esc(name) +
  ' ' +
  I(ArrowUpRight, 13) +
  '</a>'
const normalize = (s) =>
  s
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim()
const noData = '<p class="empty">Sin registros para esta sección en las fuentes consultadas.</p>'
const state = {
  c: C.CHL,
  tab: 'Resumen',
  saved: [],
  layer: '',
  names: true,
  compare: 'MEX',
  mode: 'prod',
  sect: 'Economía',
  filter: 'Todos',
  cat: 'Todos',
  full: 'Economía',
  // Estados y provincias: el mapa abierto y el número de la división elegida.
  divs: null,
  part: -1,
}
try {
  state.saved = JSON.parse(localStorage.getItem('meridiano.star') || '[]').filter((x) => C[x])
} catch {}
const saved = (c) => state.saved.includes(c.id)
const aliases = {
  USA: 'eeuu eua estados unidos de america',
  CHN: 'republica popular china',
  GBR: 'inglaterra gran bretaña reino unido',
  COD: 'republica democratica del congo congo kinshasa',
  TWN: 'taipei taiwan formosa',
  RUS: 'federacion rusa',
  NLD: 'holanda',
  KOR: 'corea del sur',
  MEX: 'méjico',
}
const matches = (c, k) =>
  normalize([c.name, c.cap, c.id, c.en, c.iso, aliases[c.id] || ''].join(' ')).includes(k)
const card = $('panel'),
  shade = $('shade'),
  pop = $('popover')
let G,
  guide,
  trading,
  dinos,
  past,
  modal = '',
  historyStack = [],
  // Cuántos países ha abierto la persona, por donde sea.
  picks = 0,
  // Y si el país que se ve lo escogió ella: entonces la dirección dice cuál.
  chosen = false,
  view3,
  toastTimer
function toast(txt) {
  $('toast').textContent = txt
  $('toast').hidden = false
  clearTimeout(toastTimer)
  toastTimer = setTimeout(() => ($('toast').hidden = true), 2100)
}
// «lejos» son las estrellas que solo se ven al salir del mapa: hay más y el fondo es más oscuro.
function stars(id = 'stars', each = 615, seed = 78) {
  const canvas = $(id),
    w = innerWidth,
    h = innerHeight,
    d = window.devicePixelRatio || 1,
    c = canvas.getContext('2d')
  canvas.width = w * d
  canvas.height = h * d
  c.scale(d, d)
  let s = seed,
    r = () => (s = (s * 16807) % 2147483647) / 2147483647
  for (let i = 0; i < (w * h) / each; i++) {
    let x = r() * w,
      y = r() * h,
      k = r() ** 5
    c.beginPath()
    c.arc(x, y, 0.27 + k * 0.83, 0, Math.PI * 2)
    c.fillStyle = 'rgba(195,221,255,' + (0.19 + 0.56 * r()) + ')'
    c.fill()
    if (k > 0.9) {
      let g = c.createRadialGradient(x, y, 0, x, y, 3.5)
      g.addColorStop(0, '#a4d0ff65')
      g.addColorStop(1, '#5b9fff00')
      c.fillStyle = g
      c.fillRect(x - 4, y - 4, 8, 8)
    }
  }
}
const logo =
  '<svg viewBox="0 0 46 46" fill="none" stroke="currentColor" stroke-width="1.55" width="40" height="40"><g transform="rotate(24 23 23)"><circle cx="23" cy="23" r="18.4"/><ellipse cx="23" cy="23" rx="8.6" ry="18.4"/><path d="M5 23h36M8 12q15 7 30 0M8 34q15-7 30 0M23 4.5v37" stroke-width="1.15"/></g><path d="M6 24C-5 39 15 34 30 26S50 9 37 12" stroke-width="2"/><circle cx="36.5" cy="22" r="2.15" fill="currentColor"/></svg>'
const music = sound(
  () => {
    const now = document.querySelector('nav .active')?.dataset.do
    top()
    nav(now || 'explore')
  },
  () => toast('No se pudo abrir la grabación'),
)
function top() {
  // El encabezado se dibuja completo otra vez: el botón que tenía el foco lo conserva.
  const held = $('top').contains(document.activeElement) && document.activeElement.className
  $('top').innerHTML =
    // Como en las otras salas, el nombre lleva de regreso al museo. «Explorar» es el inicio del atlas.
    `<a class="brand" href="${room('museo')}" title="Volver al Museo de Mundos">${logo}<span>Meridiano</span></a>` +
    '<nav>' +
    [
      ['explore', Earth, 'Explorar'],
      ['list', Map, 'Países'],
      ['resources', Boxes, 'Recursos'],
      ['commerce', ArrowRightLeft, 'Comercio'],
      ['history', Landmark, 'Historia'],
      ['dinos', Bone, 'Dinosaurios'],
      ['compare', ChartColumn, 'Comparar'],
      ['study', GraduationCap, 'Estudiar'],
    ]
      .map(([cmd, ic, title]) =>
        b(cmd, I(ic, 18) + '<span>' + title + '</span>', cmd === 'explore' ? 'active' : '', title),
      )
      .join('') +
    '</nav><div class="actions">' +
    b(
      'search',
      I(Search, 18) + '<span>Buscar país o recurso</span><kbd>⌘ K</kbd>',
      'search',
      'Buscar país o recurso',
    ) +
    // Con «data-do» el toque pasaría por act(): la guía se atiende aparte.
    '<button type="button" data-guia="boton" class="savedBtn guideBtn" title="Guía" aria-label="Guía: cómo usar Meridiano">' + ICONO + '<span>Guía</span></button>' +
    icon('sound', music.on ? Volume2 : VolumeX, music.on ? 'Quitar la música' : 'Poner música', 'savedBtn soundBtn', 20) +
    icon('saved', Bookmark, 'Guardados', 'savedBtn' + (state.saved.length ? ' marked' : ''), 20) +
    '</div>'
  if (held) $('top').getElementsByClassName(held)[0]?.focus({ preventScroll: true })
}
function tools() {
  $('tools').innerHTML =
    b('layers', I(Layers, 17) + '<span>Capas<span class="largo"> del mapa</span></span>' + I(ChevronDown, 15), 'glass layers', 'Capas del mapa') +
    icon('random', Shuffle, 'Descubrir un país al azar', 'glass surprise', 17)
  pill()
  $('zoom').innerHTML =
    '<div class="glass zoomGroup">' +
    icon('plus', Plus, 'Acercar', '', 19) +
    icon('minus', Minus, 'Alejar', '', 19) +
    '</div>' +
    icon('center', LocateFixed, 'Centrar selección', 'glass', 18) +
    icon('screen', document.fullscreenElement ? Minimize : Maximize, document.fullscreenElement ? 'Salir de pantalla completa' : 'Pantalla completa', 'glass', 17)
  $('hint').innerHTML =
    I(Hand, 15) + 'Arrastra para girar<i></i>' + I(Mouse, 15) + 'Desplaza para acercar'
  if (!$('info'))
    $('view').insertAdjacentHTML(
      'beforeend',
      '<div id="info">' + b('about', I(Info, 15) + '<span>Fuentes y método</span>') + '</div>' +
        b('sky', I(Rocket, 16) + '<span>Salir al espacio</span>', 'glass', 'Salir al espacio').replace('<button', '<button id="salir"') +
        '<div id="pista" role="status"></div><i id="escena"></i>',
    )
}
// Botón sobre el mapa para entrar a los estados del país elegido.
function pill() {
  $('parts')?.remove()
  const n = state.c && divided(state.c.id)
  if (!n || state.tab === 'Estados' || section() !== 'explore') return
  $('tools').insertAdjacentHTML('beforeend', b('parts', I(Map, 16) + '<span>' + (n[2] ? 'Ver ' + n[1] : howMany(state.c.id)) + '</span>', 'glass partsBtn', 'Ver las divisiones de ' + state.c.name))
  $('tools').lastElementChild.id = 'parts'
}
let count = 0
function spark(c, k, color = '#67d5be') {
  const a = c.s[k]
  if (!a) return ''
  let values = a
    .slice(1)
    .map((v, i) => [i, v])
    .filter((t) => t[1] != null)
    .slice(-16)
  if (values.length < 2) return ''
  let min = Math.min(...values.map((t) => t[1])),
    max = Math.max(...values.map((t) => t[1])),
    id = 'g' + ++count,
    f = values[0][0],
    last = values.at(-1)[0]
  let pts = values.map(([i, v]) => [
    ((i - f) * 78) / (last - f) + 1,
    23 - ((v - min) / (max - min || 1)) * 19,
  ])
  const d = pts.map(([x, y], i) => (i ? 'L' : 'M') + x.toFixed(1) + ' ' + y.toFixed(1)).join('')
  return (
    '<svg class="spark" viewBox="0 0 83 29" aria-hidden="true"><defs><linearGradient id="' +
    id +
    '" x2="0" y2="1"><stop stop-color="' +
    color +
    '" stop-opacity=".29"/><stop offset="1" stop-color="' +
    color +
    '" stop-opacity="0"/></linearGradient></defs><path fill="url(#' +
    id +
    ')" d="' +
    d +
    'L79 29H1Z"/><path stroke="' +
    color +
    '" stroke-width="1.55" fill="none" d="' +
    d +
    '" stroke-linejoin="round"/><circle cx="79" cy="' +
    pts.at(-1)[1] +
    '" r="2.35" fill="' +
    color +
    '"/></svg>'
  )
}
function tile(r, small = false) {
  const img = D.previews(r.obj),
    c = state.c
  let caption = r.group,
    title = 'Explorar ' + r.name + ' en 3D'
  if (small && c) {
    if (r.roles)
      caption = {
        TWN: 'Fabricación',
        KOR: 'Memorias',
        NLD: 'Litografía',
        USA: 'Diseño',
        CHN: 'Fabricación',
        JPN: 'Equipos',
        MYS: 'Ensamble',
        SGP: 'Fabricación',
      }[c.id]
    else if (r.prod) {
      caption = r.prod[c.id]
        ? ((100 * r.prod[c.id]) / r.total < 0.05 ? '<0.05' : fmt((100 * r.prod[c.id]) / r.total, 1)) +
          ' % mundial'
        : 'Recursos'
    } else {
      let un = {
        grain: ' t',
        forest: ' del país',
        mfg: ' del PIB',
        exp: ' del PIB',
        research: ' del PIB',
        food: ' export.',
        service: ' del PIB',
        gas: ' TWh',
        oil: ' TWh',
        coal: ' TWh',
      }
      caption = format(r.key, val(c, r.key)) + (un[r.key] || '')
    }
    title = r.name + ' · ' + evidence(c, r) + ' · Ver en 3D'
  }
  return b(
    'res:' + r.id,
    '<span class="cube">' +
      I(Box, 13) +
      '</span><img loading="lazy" alt="" src="' +
      img +
      '"><strong>' +
      r.name +
      '</strong><span class="muted">' +
      esc(caption) +
      '</span>',
    'tile ' + (small ? 'small' : '') + ' t-' + r.id,
    title,
  )
}
function stat(c, k, i) {
  let names = {
    life: 'Esperanza de vida',
    urban: 'Población urbana',
    school: 'Escolaridad',
    area: 'Superficie',
    internet: 'Uso de internet',
    pop: 'Población',
    gdp: 'PIB nominal',
    pc: 'PIB per cápita',
    hdi: 'IDH',
  }
  const v = val(c, k),
    n = format(k, v)
  return b(
    'metric:' + c.id + ',' + k,
    '<span class="statlabel">' +
      I([Users, Landmark, ChartNoAxesCombined, HeartPulse][i], 16) +
      names[k] +
      '</span><strong class="' +
      (n.length > 13 ? 'shrink' : '') +
      '">' +
      n +
      '</strong><span class="statbottom"><small>' +
      (year(c, k) || 'Sin dato') +
      '</small>' +
      spark(c, k, i % 2 ? '#e7b971' : '#5dd1bd') +
      '</span>',
    'stat',
    T[k] + ' · ' + format(k, v, true) + ' · Ver serie histórica',
  )
}
function row(c, k) {
  return b(
    'metric:' + c.id + ',' + k,
    '<span>' +
      T[k] +
      '<small>' +
      year(c, k) +
      ' · ' +
      U[k] +
      '</small></span>' +
      spark(c, k) +
      '<strong>' +
      format(k, val(c, k)) +
      '</strong>' +
      I(ChevronRight, 15),
    'metricrow',
  )
}
function rows(c, sect) {
  const keys = S[sect].split(' ').filter((k) => c.s[k])
  return keys.map((k) => row(c, k)).join('') || noData
}
function mark(c) {
  return icon(
    'save:' + c.id,
    Bookmark,
    saved(c) ? 'Quitar de guardados' : 'Guardar país',
    'round mark' + (saved(c) ? ' on' : ''),
    17,
    saved(c),
  )
}
function country(reset = true) {
  const c = state.c
  card.hidden = !c
  card.classList.toggle('divs', !!c && state.tab === 'Estados')
  pill()
  if (!c) return
  if (state.tab === 'Estados') return partsCard(reset)
  const extra = !['Resumen', 'Economía', 'Educación'].includes(state.tab)
  const tabBar =
    ['Resumen', 'Economía', 'Educación']
      .map((t) => b('tab:' + t, t, state.tab === t ? 'active' : ''))
      .join('') + b('more', (extra ? state.tab : 'Más') + I(ChevronDown, 14), extra ? 'active' : '')
  let hero =
    '<div class="hero ' +
    (D.img[c.id] ? 'photo' : 'fabric') +
    '"><div class="heroImage" style="background-image:url(' +
    (D.img[c.id] || D.flag(c.iso)) +
    ')"></div><div class="heroControl">' +
    mark(c) +
    icon('closeCountry', X, 'Cerrar ficha', 'round', 18) +
    '</div><div class="countryName"><h1 class="' +
    (c.name.length > 22 ? 'long' : c.name.length > 13 ? 'medium' : '') +
    '">' +
    flag(c) +
    esc(c.name) +
    '</h1><div>' +
    esc(c.reg) +
    (c.cap ? '<span class="dot"></span>' + I(MapPin, 14) + esc(c.cap) : '') +
    '</div></div></div>'
  let body = ''
  if (state.tab === 'Resumen') {
    const r = links(c)
    body =
      '<div class="stats">' +
      ['pop', 'gdp', 'pc', 'hdi', 'life', 'school', 'urban', 'internet', 'area']
        .filter((k) => c.s[k])
        .slice(0, 4)
        .map((k, i) => stat(c, k, i))
        .join('') +
      '</div>'
    if (!Object.keys(c.s).length) body = noData
    if (r.length) {
      const heading = r.slice(0, 3).some((t) => t.prod || t.roles)
        ? 'Fortalezas estratégicas'
        : 'Sectores y recursos'
      body +=
        '<div class="subhead"><h3>' +
        heading +
        '</h3>' +
        b('sectors', 'Ver más ' + I(ChevronRight, 14), 'goldlink') +
        '</div><div class="strategic">' +
        r
          .slice(0, 3)
          .map((t) => tile(t, true))
          .join('') +
        '</div>'
    } else body += geoInfo(c)
  } else {
    body = '<div class="scrollRows">' + rows(c, state.tab) + '</div>'
  }
  const old = card.querySelector('.scrollRows')?.scrollTop || 0
  card.innerHTML =
    hero +
    '<div class="tabs">' +
    tabBar +
    '</div><div class="countryBody">' +
    body +
    '</div><div class="cardFoot">' +
    b('full', I(BookOpen, 18) + 'Ver ficha completa' + I(ArrowRight, 17), 'primary') +
    '</div>'
  if (reset) card.scrollTop = 0
  if (!reset && q('.scrollRows')) q('.scrollRows').scrollTop = old
}
// ---------- Estados, provincias y regiones
const onParts = () => state.tab === 'Estados'
function partsCard(reset = true) {
  const c = state.c,
    set = state.divs,
    x = set?.list[state.part],
    [n] = divided(c.id),
    name = x ? x.name : howMany(c.id),
    km = (v) => fmt(v, v < 10 ? 1 : 0) + ' km²'
  const head =
    '<div class="hero slim ' +
    (D.img[c.id] ? 'photo' : 'fabric') +
    '"><div class="heroImage" style="background-image:url(' +
    (D.img[c.id] || D.flag(c.iso)) +
    ')"></div><div class="heroControl">' +
    icon(x ? 'partAll' : 'tab:Resumen', ArrowLeft, x ? 'Ver toda la lista' : 'Volver a la ficha', 'round', 18) +
    icon('closeCountry', X, 'Cerrar ficha', 'round', 18) +
    '</div><div class="countryName"><div>' +
    flag(c) +
    esc(c.name) +
    '</div><h1 aria-live="polite" class="' +
    (name.length > 20 ? 'long' : 'medium') +
    '">' +
    esc(name) +
    '</h1></div></div>'
  let body = '<p class="empty">Abriendo el mapa…</p>'
  if (x) {
    const twin = lookalike(x.km2, c)
    body =
      '<div class="stats">' +
      fact('Superficie', km(x.km2), 'aproximada') +
      fact('Del país', (x.share < 0.01 ? '<1' : fmt(x.share * 100, x.share < 0.1 ? 1 : 0)) + ' %', 'por superficie') +
      fact('Por tamaño', x.rank + '.º', 'de ' + n) +
      (twin ? fact('Mide casi como', flag(twin) + esc(twin.name), km(twin.area), 'twin') : fact('Tipo', esc(x.type), '', 'twin')) +
      '</div>' +
      (x.other && twin ? '<p class="partKind">Es ' + esc(x.type) + '.</p>' : '') +
      (x.notice ? '<p class="partNote">' + esc(x.notice[0]) + ' ' + ext([x.notice[1], x.notice[2]]) + '</p>' : '') +
      (x.next.size
        ? '<div class="subhead"><h3>Junto a</h3></div><div class="pills parts">' +
          [...x.next].map((k) => b('part:' + k, '<i style="background:' + set.list[k].color + '"></i>' + esc(set.list[k].name))).join('') +
          '</div>'
        : '')
  } else if (set)
    body =
      '<p class="partHint">Toca el mapa o elige de la lista.</p>' +
      (set.nota ? '<p class="partNote">' + esc(set.nota) + ' ' + ext(set.fuente) + '</p>' : '') +
      '<div class="scrollRows partRows">' +
      set.list
        .map((d) =>
          b(
            'part:' + d.i,
            '<i style="background:' + d.color + '"></i><span>' + esc(d.name) + (d.other ? '<small>' + esc(d.type) + '</small>' : '') + '</span><b>' + km(d.km2) + '</b>',
            'partRow',
          ),
        )
        .join('') +
      '</div>'
  const list = card.querySelector('.partRows')
  if (list) state.partScroll = list.scrollTop
  card.innerHTML =
    head +
    '<div class="countryBody">' +
    body +
    '</div><div class="cardFoot">' +
    (x ? b('partAll', I(Map, 17) + 'Ver toda la lista', 'primary') : '') +
    '<small>Mapa de ' +
    ext(['Natural Earth, 2022', 'https://www.naturalearthdata.com/downloads/10m-cultural-vectors/10m-admin-1-states-provinces/']) +
    ' Superficie calculada con ese mapa.</small></div>'
  if (reset) card.scrollTop = 0
  if (q('.partRows')) q('.partRows').scrollTop = state.partScroll || 0
}
const fact = (label, value, small, cls = '') =>
  '<div class="stat ' + cls + '"><span class="statlabel">' + label + '</span><strong>' + value + '</strong><span class="statbottom"><small>' + small + '</small></span></div>'
// El país con la superficie más parecida, si la diferencia es menor a una décima parte.
function lookalike(km2, own) {
  let best = null,
    gap = 0.1
  for (const c of all) {
    if (c === own || !c.main || c.area < 300) continue
    const d = Math.abs(c.area / km2 - 1)
    if (d < gap) {
      gap = d
      best = c
    }
  }
  return best
}
function openParts(code, wanted = null) {
  if (!divided(code)) return select(code)
  if (state.c !== C[code] || section() !== 'explore' || modal) select(code)
  if (state.layer) layer('')
  state.tab = 'Estados'
  state.divs = null
  state.part = -1
  state.partScroll = 0
  write('#estados/' + code)
  country()
  divisions(code).then(
    (set) => {
      if (state.c !== C[code] || !onParts() || state.divs) return
      state.divs = set
      G.divide(set, (i) => showPart(i, false))
      const x = set.list.find((d) => d.slug === wanted) ?? set.list[wanted]
      if (x) showPart(x.i)
      else {
        country()
        G.fit(set.box)
      }
      track()
    },
    () => {
      if (state.c !== C[code] || !onParts()) return
      closeParts()
      country()
      toast('No se pudo abrir el mapa. Revisa tu conexión')
    },
  )
}
// «fly» acerca la cámara: al tocar el mapa no hace falta, porque ya se está viendo.
function showPart(i, fly = true) {
  const set = state.divs,
    x = set?.list[i]
  if (!x) return
  music.toca(1)
  state.part = i
  G.choose(i)
  write('#estados/' + set.code + '/' + x.slug)
  country()
  if (fly) {
    G.fit(near(frame(x), set.box))
    if (innerWidth <= 820) window.scrollTo({ top: 0, behavior: 'smooth' })
  }
  track()
}
// Recuadro de una división con aire alrededor, para que se vea con quién colinda.
function near([w, s, e, n], [W, S, E, N]) {
  const x = Math.max((e - w) * 0.55, Math.min(1.2, (E - W) * 0.09)),
    y = Math.max((n - s) * 0.55, Math.min(1, (N - S) * 0.09))
  return [w - x, s - y, e + x, n + y]
}
function allParts() {
  state.part = -1
  G.choose(-1)
  write('#estados/' + state.c.id)
  country()
  G.fit(state.divs.box)
  track()
}
function closeParts() {
  if (!onParts()) return
  state.tab = 'Resumen'
  state.divs = null
  state.part = -1
  G.divide(null)
  write('')
  track()
}
function geoInfo(c) {
  return (
    '<div class="geoInfo"><span>Superficie de referencia<b>' +
    fmt(c.area, 2) +
    ' km²</b></span><span>Moneda<b>' +
    esc(c.mon.join(' · ') || '—') +
    '</b></span></div>'
  )
}
function select(code, zoom = false) {
  if (!C[code]) return
  picks++
  chosen = true
  guide?.noInvita()
  trading?.leave()
  close()
  closeParts()
  // El segundo toque sobre el mismo país abre sus estados.
  if (zoom && divided(code)) return openParts(code)
  music.toca(1)
  state.c = C[code]
  state.tab = 'Resumen'
  country()
  G.go(code, true, zoom)
  if (innerWidth <= 820) window.scrollTo(0, 0)
}
function popup(el, html, cls = '') {
  pop.className = cls
  pop.innerHTML = html
  pop.hidden = false
  let rect = el.getBoundingClientRect(),
    w = pop.offsetWidth,
    h = pop.offsetHeight
  pop.style.left = Math.max(10, Math.min(innerWidth - w - 12, rect.left)) + 'px'
  pop.style.top =
    (rect.bottom + h > innerHeight - 6 ? Math.max(8, rect.top - h - 8) : rect.bottom + 9) + 'px'
}
const palette = ['#254b60', '#286879', '#308887', '#70aa89', '#ceba73', '#e99249']
const layers = {
  gdp: 'PIB nominal',
  pc: 'PIB por habitante',
  pop: 'Población',
  hdi: 'Desarrollo humano',
  school: 'Años de estudio',
  clean: 'Electricidad renovable',
  research: 'Investigación y desarrollo',
  mil: 'Gasto militar / PIB',
}
const cuts = {
  gdp: [1e10, 5e10, 2e11, 7e11, 2e12],
  pc: [2000, 5000, 12000, 30000, 60000],
  pop: [1e6, 5e6, 2e7, 5e7, 15e7],
  hdi: [0.45, 0.55, 0.7, 0.8, 0.9],
  school: [4, 6, 8, 10, 12],
  clean: [10, 25, 50, 75, 90],
  research: [0.25, 0.5, 1, 2, 3],
  mil: [0.5, 1, 1.5, 2, 3],
}
function layerPicker(el) {
  popup(
    el,
    '<h5>Capas del mapa</h5>' +
      [['', 'Mapa físico'], ...Object.entries(layers)]
        .map(([id, n]) =>
          b('layer:' + id, n + (state.layer === id ? I(Check, 16) : ''), state.layer === id ? 'on' : ''),
        )
        .join('') +
      '<hr>' +
      b('names', (state.names ? 'Ocultar' : 'Mostrar') + ' nombres' + I(state.names ? EyeOff : Eye, 16)),
    'layerMenu',
  )
}
function layer(k) {
  state.layer = k
  let colors = {}
  if (k)
    for (let c of all) {
      let v = val(c, k, 2024)
      if (v != null) colors[c.id] = palette[cuts[k].filter((n) => v >= n).length]
    }
  G.layer(k, colors, (c) => format(k, val(C[c], k, 2024)))
}
function legend(k) {
  const v = $('legend')
  v.hidden = !k || k === 'special'
  if (v.hidden) return
  v.innerHTML =
    '<div class="between"><b>' +
    layers[k] +
    ' · 2024</b>' +
    icon('layer:', X, 'Cerrar capa', 'plain', 15) +
    '</div><div class="ramp">' +
    palette.map((color, i) => '<i style="background:' + color + '"></i>').join('') +
    '</div><div class="ticks">' +
    cuts[k].map((n) => '<span>' + compact(n, 2) + '</span>').join('') +
    '</div><small>' +
    U[k] +
    ' · Gris sin dato</small>'
}
function close() {
  pop.hidden = true
  shade.hidden = true
  shade.innerHTML = ''
  modal = ''
  historyStack = []
  stop()
  view3 = null
  nav(section())
}
const section = () => (past?.active ? 'history' : trading?.active ? 'commerce' : dinos?.active ? 'dinos' : 'explore')
// Cierra lo que esté más arriba: primero las ventanas, después la sección y al final la ficha del país.
function escape() {
  if (guide.capas) guide.cierra()
  else if (past.capas) past.sube()
  else if (!pop.hidden) pop.hidden = true
  else if (historyStack.length) historyStack.pop()()
  else if (modal) close()
  else if (past.active) act('explore')
  else if (dinos.active) dinos.escape() || act('explore')
  else if (trading.active) act('explore')
  else if (onParts() && state.part >= 0) allParts()
  else if (onParts()) act('tab', 'Resumen')
  else if (state.c) act('closeCountry')
}
// El botón «atrás» del navegador hace lo mismo, una capa a la vez, y solo sale del atlas cuando no queda nada abierto.
const depth = () =>
  (modal ? 1 + historyStack.length : 0) +
  (section() === 'explore' ? 0 : 1) +
  (past?.capas ?? 0) +
  (dinos?.active && dinos.deep ? 1 : 0) +
  (state.c ? 1 : 0) +
  (onParts() ? (state.part >= 0 ? 2 : 1) : 0) +
  (guide?.capas ?? 0)
const track = regreso({
  capas: depth,
  encima: () => guide?.capas ?? 0,
  donde: () => address || (state.c && (chosen || state.c !== C.CHL) && section() === 'explore' ? 'pais/' + state.c.id : ''),
  sube: () => guide.abre(),
  cierra: (n) => {
    for (let i = 0; i < 20 && depth() > n; i++) escape()
  },
  ve: (to) => {
    // «#guia» abre la hoja sobre lo que ya se ve, así que la dirección sigue siendo la de antes.
    if (to === 'guia') {
      write(address && '#' + address)
      return help()
    }
    address = to
    if (restore()) return
    if (trading.active || dinos.active || past.active) act('explore')
    else if (onParts()) act('tab', 'Resumen')
  },
})
// Cada sección escribe aquí su dirección. Se guarda aparte porque, al cerrar algo, el historial retrocede y trae la suya.
let address = location.hash.slice(1)
function write(hash) {
  address = hash.slice(1)
  try {
    history.replaceState(history.state, '', hash || location.pathname + location.search)
  } catch {}
}
for (const type of ['click', 'pointerup', 'keyup', 'change']) window.addEventListener(type, track)
function nav(name) {
  track()
  // Quien ya abrió algo no necesita la invitación encima.
  if (modal || name !== 'explore') guide?.noInvita()
  for (let el of qa('nav button')) el.classList.toggle('active', el.dataset.do === name)
}
function dialog(name, title, content, cls = '', sub = '') {
  pop.hidden = true
  shade.hidden = false
  stop()
  modal = name
  let back = historyStack.length ? icon('back', ArrowLeft, 'Volver', 'round') : ''
  shade.innerHTML =
    '<section role="dialog" aria-modal="true" aria-label="' +
    esc(title) +
    '" class="dialog ' +
    cls +
    '"><div class="dhead">' +
    back +
    '<div><h2>' +
    esc(title) +
    '</h2>' +
    (sub ? '<p>' + esc(sub) + '</p>' : '') +
    '</div>' +
    icon('close', X, 'Cerrar', 'round x') +
    '</div><div class="dbody">' +
    content +
    '</div></section>'
  nav(
    ['list', 'resources', 'compare', 'study', 'commerce'].includes(name)
      ? name
      : name === 'res'
        ? 'resources'
        : 'explore',
  )
  q('.x').focus({ preventScroll: true })
}
function drill(next) {
  const restore = modal,
    scroll = q('.dbody')?.scrollTop || 0,
    old = { ...state }
  if (historyStack.length > 15) historyStack.shift()
  if (restore)
    historyStack.push(() => {
      Object.assign(state, { ...old, saved: state.saved })
      redisplay(restore)
      if (q('.dbody')) q('.dbody').scrollTop = scroll
    })
  next()
}
function redisplay(name) {
  if (name === 'search') search()
  if (name === 'list' || name === 'saved') directory(name)
  if (name === 'resources') resources()
  if (name === 'sectors') sectors()
  if (name === 'full') full()
  if (name === 'compare') compare()
  if (name === 'res') resource(state.rid)
  if (name === 'about') about()
}
function field(id, ph, value = '') {
  return (
    '<label class="field">' +
    I(Search) +
    '<input autocomplete="off" type="search" id="' +
    id +
    '" placeholder="' +
    ph +
    '" value="' +
    esc(value) +
    '"></label>'
  )
}
function nation(c) {
  return b(
    'select:' + c.id,
    flag(c) + '<span>' + esc(c.name) + '<small>' + esc(c.reg) + '</small></span>' + I(ChevronRight, 15),
    'nation',
  )
}
function search() {
  dialog(
    'search',
    'Buscar',
    field('query', 'País, estado, capital o recurso', state.query || '') + '<div id="hits"></div>',
    'find',
  )
  let input = $('query'),
    index = []
  input.focus()
  // La lista de estados llega aparte; mientras tanto ya se puede buscar lo demás.
  places().then(
    (list) => {
      index = list
      if (input.isConnected && input.value) update()
    },
    () => {},
  )
  function update() {
    state.query = input.value
    const v = normalize(input.value)
    let countries = v
      ? all
          .filter((c) => matches(c, v))
          .sort(
            (a, b) => Number(normalize(b.name).startsWith(v)) - Number(normalize(a.name).startsWith(v)),
          )
          .slice(0, 18)
      : [C.MEX, C.TWN, C.CHN, C.ARG, C.JPN]
    let rs = v
      ? Object.values(R).filter((r) =>
          normalize(
            r.name +
              ' ' +
              r.group +
              ' ' +
              (r.id === 'chips'
                ? 'chips procesadores microchips circuitos'
                : r.id === 'lithium'
                  ? 'baterias lithium'
                  : ''),
          ).includes(v),
        )
      : [R.lithium, R.chips, R.copper]
    // Primero los que empiezan igual, luego los demás; entre iguales, el más corto.
    const ps = v.length > 1
      ? index
          .filter((x) => x.key.includes(v))
          .sort((a, b) => Number(b.key.startsWith(v)) - Number(a.key.startsWith(v)) || Number(b.key.includes(' ' + v)) - Number(a.key.includes(' ' + v)) || a.name.length - b.name.length)
          .slice(0, 8)
      : []
    $('hits').innerHTML =
      (rs.length
        ? '<h5>Recursos y sectores</h5>' +
          rs
            .map((r) =>
              b(
                'res:' + r.id,
                '<img alt="" src="' + D.previews(r.obj) + '">' + r.name + I(Box, 16),
                'hit',
              ),
            )
            .join('')
        : '') +
        (countries.length ? '<h5>Países y territorios</h5>' + countries.map(nation).join('') : '') +
        (ps.length
          ? '<h5>Estados, provincias y regiones</h5>' +
            ps
              .map((x) => b('place:' + x.code + '/' + x.slug, flag(C[x.code]) + '<span>' + esc(x.name) + '<small>' + esc(C[x.code].name) + '</small></span>' + I(ChevronRight, 15), 'nation'))
              .join('')
          : '') ||
      '<p class="empty">No se encontraron resultados.</p>'
  }
  input.oninput = update
  input.onkeydown = (e) => {
    if (e.key === 'Enter') q('#hits button')?.click()
  }
  update()
}
function directory(mode) {
  const fav = mode === 'saved'
  const reg = ['Todos', ...new Set(all.filter((c) => c.main).map((c) => c.reg)), 'Territorios']
  dialog(
    mode,
    fav ? 'Guardados' : 'Países y territorios',
    field('filter', 'Busca por país o capital', state.filterText || '') +
      (!fav
        ? '<div class="pills">' +
          reg.map((t) => b('reg:' + t, t, t === state.filter ? 'active' : '')).join('') +
          '</div>'
        : '') +
      '<div id="nationList"></div>',
    fav ? 'mediumD' : 'wide',
    fav
      ? 'Tu biblioteca en este navegador.'
      : '197 fichas principales y 47 territorios y zonas adicionales',
  )
  function update() {
    state.filterText = $('filter').value
    const hits = all.filter(
      (c) =>
        (fav
          ? saved(c)
          : state.filter === 'Territorios'
            ? !c.main
            : c.main && (state.filter === 'Todos' || state.filter === c.reg)) &&
        matches(c, normalize(state.filterText)),
    )
    $('nationList').innerHTML =
      '<div class="nationGrid">' +
      hits.map(nation).join('') +
      '</div>' +
      (hits.length
        ? ''
        : '<p class="empty">' +
          (fav && !state.saved.length
            ? 'Abre la ficha de un país y pulsa el marcador para guardarlo aquí.'
            : 'Sin coincidencias en este grupo.') +
          '</p>')
  }
  $('filter').oninput = update
  update()
}
function resources() {
  const cats = ['Todos', ...new Set(Object.values(R).map((r) => r.group))]
  dialog(
    'resources',
    'Recursos y sectores',
    '<div class="pills">' +
      cats.map((t) => b('cat:' + t, t, t === state.cat ? 'active' : '')).join('') +
      '</div><div class="grid3d">' +
      Object.values(R)
        .filter((r) => state.cat === 'Todos' || r.group === state.cat)
        .map((r) => tile(r))
        .join('') +
      '</div>',
    'wide',
    'Explora los modelos en 3D y descubre cómo se conecta la producción mundial.',
  )
}
function evidence(c, r) {
  if (r.roles) return r.roles[c.id] || ''
  if (r.prod) {
    const v = r.prod[c.id]
    if (v)
      return (
        fmt(v, 0) +
        ' t · ' +
        ((100 * v) / r.total < 0.05 ? 'Menos de 0.05' : fmt((100 * v) / r.total, 1)) +
        ' % de la producción mundial estimada de 2025'
      )
    if (r.geo?.[c.id])
      return fmt(r.geo[c.id], 3) + ' millones de toneladas en recursos identificados · USGS 2026'
    return ''
  }
  return val(c, r.key) == null
    ? ''
    : T[r.key] + ' · ' + format(r.key, val(c, r.key), true) + ' · ' + year(c, r.key)
}
function strengths(c) {
  return (
    links(c)
      .map((r) =>
        b(
          'res:' + r.id,
          '<img src="' +
            D.previews(r.obj) +
            '" alt=""><span><strong>' +
            r.name +
            '</strong><small>' +
            esc(evidence(c, r)) +
            '</small></span>' +
            I(ChevronRight, 16),
          'strength',
        ),
      )
      .join('') || noData
  )
}
function sectors() {
  const c = state.c
  dialog(
    'sectors',
    'Sectores de ' + c.name,
    strengths(c),
    'mediumD',
    'Selección de actividades con datos disponibles. Abre una para compararla con el mundo.',
  )
}
function resource(id) {
  const r = R[id],
    c = state.c
  state.rid = id
  let model = state.battery && id === 'lithium' ? 'battery' : r.obj
  const cap =
    model === 'crystal'
      ? 'Espodumena ilustrativa · Mineral con litio'
      : model === 'battery'
        ? 'Celda ilustrativa · Capas internas'
        : r.obj === 'chip'
          ? 'Chip encapsulado · Vista esquemática'
          : 'Modelo ilustrativo · Sin escala'
  let ctx = c && evidence(c, r)
  if (id === 'lithium' && c && state.mode !== 'prod') {
    const has = r[state.mode]?.[c.id]
    ctx = has
      ? fmt(state.mode === 'geo' ? has * 1e6 : has, 0) +
        ' toneladas ' +
        (state.mode === 'geo' ? 'de recursos identificados' : 'de reservas estimadas') +
        ' · USGS 2026'
      : 'Sin desglose individual en esta tabla del USGS.'
  }
  let body =
    '<div class="objectCol"><div class="display3d"><div id="object"></div><span class="badge">' +
    I(Box, 15) +
    ' 3D</span><div class="objBtns">' +
    icon('spin', Rotate3D, 'Activar o detener el giro', 'round') +
    icon('magnify', Plus, 'Acercar', 'round') +
    icon('reduce', Minus, 'Alejar', 'round') +
    '</div><span class="modelCap">' +
    cap +
    '</span></div><div class="modelNote">' +
    I(Hand, 16) +
    ' Arrastra para girar' +
    (id === 'lithium' ? b('swap', state.battery ? 'Ver mineral' : 'Ver batería', 'textlink') : '') +
    '</div><h4>De la materia al uso</h4><div class="steps">' +
    r.steps.map((t) => '<span>' + t + '</span>').join(I(ChevronRight, 15)) +
    '</div>' +
    b('onmap', I(Earth, 17) + 'Ver distribución en el globo', 'secondary onMap') +
    resourceTrade(id, b, I, state.battery) +
    '</div>'
  let html = '<p class="lead">' + r.desc + '</p>'
  const related = {
    lithium: ['graphite', 'cobalt', 'nickel'],
    chips: ['gold', 'tin', 'solar'],
    copper: ['wind', 'solar', 'silver'],
    solar: ['silver', 'copper', 'chips'],
    wind: ['rare-earths', 'copper', 'iron-steel'],
    grain: ['potash', 'gas', 'food'],
    'iron-ore': ['coal', 'iron-steel', 'mfg'],
    'iron-steel': ['iron-ore', 'coal', 'mfg'],
    gas: ['oil', 'coal', 'nuclear'],
    graphite: ['lithium', 'nickel', 'cobalt'],
    cobalt: ['lithium', 'copper', 'nickel'],
    nickel: ['iron-steel', 'lithium', 'cobalt'],
    gold: ['chips', 'silver', 'copper'],
    silver: ['solar', 'gold', 'copper'],
    oil: ['gas', 'trade', 'mfg'],
    food: ['grain', 'potash', 'trade'],
    potash: ['grain', 'food', 'gas'],
  }

  if (id === 'lithium' && c?.id === 'CHL' && state.mode === 'prod')
    ctx +=
      '. En el salar de Atacama se extrae litio de salmueras. La espodumena del modelo muestra otra vía de obtención, a partir de roca.'
  if (id === 'chips' && c?.id === 'TWN')
    ctx +=
      ' En 2024, los procesos de 7 nanómetros o más avanzados generaron el 69 % de los ingresos de TSMC por obleas.'
  if (ctx)
    html +=
      '<div class="callout"><strong>' +
      flag(c) +
      c.name +
      '</strong><p>' +
      esc(ctx) +
      '</p>' +
      (r.key
        ? b('metric:' + c.id + ',' + r.key, 'Ver evolución ' + I(ArrowRight, 15), 'goldlink')
        : '') +
      '</div>'
  if (id === 'lithium')
    html +=
      '<div class="pills tight">' +
      [
        ['prod', 'Producción'],
        ['res', 'Reservas'],
        ['geo', 'Recursos'],
      ]
        .map(([k, v]) => b('mode:' + k, v, state.mode === k ? 'active' : ''))
        .join('') +
      '</div><p class="smallText">' +
      {
        prod: 'Litio contenido extraído en 2025. Las estimaciones mundiales excluyen la producción confidencial de EE. UU.',
        res: 'Parte del recurso que puede extraerse económicamente bajo las condiciones evaluadas. Corte del USGS de 2026.',
        geo: 'Recursos geológicos estimados por el USGS en 2026. Solo una parte puede resultar viable para su extracción.',
      }[state.mode] +
      '</p>'
  if (r.roles)
    html +=
      '<h4>' +
      (ctx ? 'Otros eslabones de la cadena' : 'Quién hace qué') +
      '</h4>' +
      Object.entries(r.roles)
        .filter(([k]) => k !== c?.id)
        .map(([k, s]) =>
          b(
            'select:' + k,
            flag(C[k]) + '<span>' + C[k].name + '<small>' + s + '</small></span>' + I(ChevronRight, 16),
            'strength role',
          ),
        )
        .join('')
  else {
    const ranks = ranking(r, id === 'lithium' ? state.mode : 'prod')
    html +=
      '<h4>' +
      (r.key
        ? T[r.key] + ' · 2024'
        : id === 'lithium' && state.mode !== 'prod'
          ? 'Países con estimación individual'
          : 'Producción estimada · 2025') +
      '</h4><small>' +
      (r.key ? U[r.key] : 'Toneladas métricas') +
      ' · Selecciona un país para viajar a él</small><div class="rankings">'
    html +=
      ranks
        .map(([k, v], i) =>
          b(
            'select:' + k,
            '<span class="rank">' +
              (i + 1) +
              '</span>' +
              flag(C[k]) +
              '<div><span>' +
              C[k].name +
              '</span><div class="track"><i style="width:' +
              (100 * v) / ranks[0][1] +
              '%"></i></div></div><b>' +
              fmt(v, r.key ? 2 : 0) +
              '</b>',
            'rankrow' + (k === c?.id ? ' current' : ''),
          ),
        )
        .join('') + '</div>'
    html +=
      '<p class="smallText">' +
      (r.key
        ? 'Solo se muestran los registros positivos disponibles en el mismo año.'
        : 'La lista muestra los países desglosados en la fuente. Los totales mundiales se redondean e incluyen otras economías.') +
      '</p>'
  }
  const source = r.source || src(c || C.CHL, r.key)
  html +=
    '<div class="sources">' +
    ext(source) +
    (r.roles
      ? ext([
          'TSMC · Informe anual 2024',
          'https://investor.tsmc.com/sites/ir/annual-report/2024/2024%20Annual%20Report%20E.pdf',
        ]) +
        ext([
          'ASML · Fabricación de chips',
          'https://www.asml.com/en/technology/all-about-microchips/how-microchips-are-made',
        ])
      : '') +
    '</div>'
  if (id === 'lithium' && c?.id === 'CHL')
    html +=
      '<div class="sources">' +
      ext([
        'SQM · Operaciones en el salar de Atacama',
        'https://ir.sqm.com/es/static-files/749f6f2c-9a95-4c28-9918-7408e3e02a29#page=8',
      ]) +
      '</div>'
  if (related[r.id])
    html +=
      '<h4>Temas relacionados</h4><div class="pills tight">' +
      related[r.id].map((k) => b('res:' + k, I(Box, 14) + R[k].name)).join('') +
      '</div>'
  dialog(
    'res',
    r.name,
    '<div class="reslayout">' + body + '<div class="resText">' + html + '</div></div>',
    'resourceDialog',
    r.group + ' · Explorador 3D',
  )
  view3 = showModel($('object'), model)
}
// Las partidas individuales se consultan directamente con el proveedor.
function trade(c) {
  const pair = ['exp', 'imp'].filter((k) => c.s[k])
  const sectors = ['food', 'fuel', 'minerals'].filter((k) => c.s[k])
  let out = ''
  if (pair.length)
    out +=
      '<h4>Bienes y servicios</h4><p class="smallText">El valor de cada flujo se expresa en relación con el PIB del país. Pulsa un indicador para consultar su historia.</p>' +
      pair.map((k) => row(c, k)).join('')
  if (sectors.length) {
    out +=
      '<h4>¿Qué parte de las exportaciones es cada producto?</h4><p class="smallText">Selección de categorías como porcentaje de las mercancías exportadas. Las tres juntas pueden representar menos del 100 %.</p>'
    out += sectors
      .map((k) =>
        b(
          'metric:' + c.id + ',' + k,
          '<span>' +
            T[k] +
            ' · ' +
            year(c, k) +
            '</span><strong>' +
            format(k, val(c, k)) +
            '</strong><div class="track"><i style="width:' +
            Math.min(100, Math.max(0, val(c, k))) +
            '%"></i></div>',
          'traderow',
        ),
      )
      .join('')
  }
  if (c.s.tech) out += '<h4>Manufacturas</h4>' + row(c, 'tech')
  if (!out) out = noData
  return (
    b('commerce', I(ArrowRightLeft, 17) + 'Ver productos y socios en el globo', 'primary') +
    '<p class="smallText">Mercancías · CEPII, BACI 2017–2024</p>' +
    out +
    '<div class="sources">' +
    ext(['Contrastar cifras en WITS', tradeSrc(c)]) +
    '</div><p class="smallText">WITS ofrece otra consulta en el sitio del Banco Mundial. La cobertura y los años varían según el país.</p>'
  )
}
function full() {
  const c = state.c,
    t = state.full
  let layout =
    '<div class="summary">' +
    flag(c) +
    '<div><strong>' +
    c.reg +
    '</strong><small>' +
    esc(c.cap) +
    '</small></div>' +
    b('near:' + c.id, I(LocateFixed, 16) + ' Acercar mapa', 'secondary') +
    b('compare', I(ChartColumn, 16) + ' Comparar', 'secondary') +
    '</div>' +
    geoInfo(c)
  const opts = [...Object.keys(S), 'Comercio', 'Sectores', 'Geografía']
  layout +=
    '<div class="pills">' +
    opts.map((a) => b('section:' + a, a, t === a ? 'active' : '')).join('') +
    '</div>'
  if (t === 'Comercio') layout += trade(c)
  else if (t === 'Sectores') layout += strengths(c)
  else if (t === 'Geografía') {
    layout +=
      '<div class="geoInfo"><span>Código<b>' +
      c.id +
      '</b></span><span>Región<b>' +
      c.reg +
      '</b></span></div><h4>Fronteras terrestres</h4><div class="nationGrid">' +
      (c.borders
        .filter((i) => C[i])
        .map((i) => nation(C[i]))
        .join('') || '<p class="smallText">Sin fronteras registradas.</p>') +
      '</div>'
  } else
    layout +=
      '<p class="smallText">Abre un indicador para ver la serie, la comparación internacional y la fuente.</p>' +
      rows(c, t)
  dialog('full', c.name, layout, 'mediumD')
}
function chart(c, k) {
  const a = c.s[k],
    points = a
      .slice(1)
      .map((v, i) => [a[0] + i, v])
      .filter((p) => p[1] != null)
  if (points.length < 2) return '<p class="smallText">Solo hay una observación en el periodo.</p>'
  const y0 = points[0][0],
    y1 = points.at(-1)[0],
    min = Math.min(...points.map((p) => p[1])),
    max = Math.max(...points.map((p) => p[1])),
    range = max - min || 1
  const coords = points.map(([y, v]) => [
    18 + ((y - y0) / (y1 - y0)) * 516,
    162 - (133 * (v - min)) / range,
  ])
  const d = coords.map(([x, y], i) => (i ? 'L' : 'M') + x.toFixed(2) + ' ' + y.toFixed(2)).join('')
  return (
    '<div class="chart"><div id="point">' +
    y1 +
    ' · ' +
    format(k, points.at(-1)[1], true) +
    '</div><svg viewBox="0 0 552 195"><defs><linearGradient id="area" x2="0" y2="1"><stop stop-color="#54ccb6" stop-opacity=".35"/><stop offset="1" stop-color="#54ccb6" stop-opacity="0"/></linearGradient></defs>' +
    [28, 73, 118, 163]
      .map((y) => '<path d="M18 ' + y + 'H534" stroke="#ffffff20" stroke-dasharray="5 4"/>')
      .join('') +
    '<path d="' +
    d +
    'L534 164H18Z" fill="url(#area)"/><path d="' +
    d +
    '" stroke="#65d2bf" stroke-width="2.5" stroke-linejoin="round" fill="none"/>' +
    coords
      .map(
        ([x, y], i) =>
          '<g tabindex="0" data-point="' +
          esc(points[i][0] + ' · ' + format(k, points[i][1], true)) +
          '"><circle cx="' +
          x +
          '" cy="' +
          y +
          '" r="3.5" fill="#87ead5"/><circle cx="' +
          x +
          '" cy="' +
          y +
          '" r="12" fill="transparent"/></g>',
      )
      .join('') +
    '<text x="10" y="190">' +
    y0 +
    '</text><text text-anchor="end" x="545" y="190">' +
    y1 +
    '</text></svg><div class="between"><small>Mín. ' +
    format(k, min) +
    '</small><small>Máx. ' +
    format(k, max) +
    '</small></div></div>'
  )
}
function metric(id, k) {
  const c = C[id],
    y = year(c, k),
    v = val(c, k, y)
  let arr = all.filter((x) => x.main && val(x, k, y) != null).sort((a, b) => val(b, k, y) - val(a, k, y))
  let idx = arr.findIndex((x) => x.id === id)
  let html =
    '<div class="summary">' + flag(c) + '<strong>' + c.name + '</strong><span>' + U[k] + '</span></div>'
  if (v == null) html += noData
  else
    html +=
      '<h2 class="bigNum">' +
      format(k, v) +
      '<small>' +
      y +
      '</small></h2>' +
      (explain[k] ? '<p class="lead">' + explain[k] + '</p>' : '') +
      chart(c, k) +
      (idx >= 0 && arr.length > 1
        ? '<h4>Puesto ' +
          (idx + 1) +
          ' de ' +
          arr.length +
          ' con datos en ' +
          y +
          '</h4><p class="smallText">Orden de mayor a menor. Se comparan solo las fichas principales.</p>'
        : '') +
      '<details><summary>Ver tabla anual</summary>' +
      c.s[k]
        .slice(1)
        .map((n, i) =>
          n == null
            ? ''
            : '<div class="yearRow"><b>' + (c.s[k][0] + i) + '</b>' + format(k, n, true) + '</div>',
        )
        .reverse()
        .join('') +
      '</details>'
  html += '<div class="sources">' + ext(src(c, k)) + '</div>'
  dialog('metric', T[k], html, 'mediumD')
  for (let g of qa('[data-point]'))
    g.onpointerenter =
      g.onfocus =
      g.onclick =
        () => {
          $('point').textContent = g.dataset.point
        }
}
function compare() {
  if (!state.c) state.c = C.CHL
  if (state.c.id === state.compare) state.compare = state.c.id === 'MEX' ? 'CHL' : 'MEX'
  function selector(c, id) {
    return (
      '<label>' +
      flag(c) +
      '<select aria-label="País ' +
      id +
      '" id="sel' +
      id +
      '">' +
      all
        .map(
          (x) =>
            '<option value="' +
            x.id +
            '" ' +
            (x === c ? 'selected' : '') +
            '>' +
            esc(x.name) +
            '</option>',
        )
        .join('') +
      '</select></label>'
    )
  }
  let a = state.c,
    d = C[state.compare]
  let html =
    '<div class="selectors">' +
    selector(a, 1) +
    selector(d, 2) +
    '</div><div class="pills">' +
    Object.keys(S)
      .map((t) => b('sect:' + t, t, t === state.sect ? 'active' : ''))
      .join('') +
    '</div>'
  let n = 0
  for (let k of S[state.sect].split(' ')) {
    let y = 2025
    while (y >= 2000 && (val(a, k, y) == null || val(d, k, y) == null)) y--
    if (y < 2000) continue
    n++
    let u = val(a, k, y),
      v = val(d, k, y),
      base = Math.max(Math.abs(u), Math.abs(v)) || 1
    const value = (c, t) =>
      b(
        'metric:' + c.id + ',' + k,
        '<strong>' +
          format(k, t) +
          '</strong><div class="track"><i style="width:' +
          (Math.abs(t) / base) * 100 +
          '%"></i></div>',
        'compareVal',
        format(k, t, true),
      )
    html +=
      '<div class="compareRow"><div>' +
      T[k] +
      ' <small> · ' +
      U[k] +
      ' · ' +
      y +
      '</small></div><div>' +
      value(a, u) +
      value(d, v) +
      '</div></div>'
  }
  html += n
    ? '<p class="smallText">Las barras muestran la magnitud absoluta. El signo de cada cifra indica si el valor es negativo.</p>'
    : '<p class="empty">No hay años en común para estos indicadores. Prueba otra sección.</p>'
  dialog(
    'compare',
    'Comparar países',
    html,
    'mediumD',
    'Se usa el último año que ambos reportan para cada indicador.',
  )
  $('sel1').onchange = (e) => {
    let x = e.target.value
    if (x === state.compare) state.compare = a.id
    state.c = C[x]
    country()
    G.go(x)
    compare()
  }
  $('sel2').onchange = (e) => {
    let x = e.target.value
    if (x === a.id) {
      state.c = d
      country()
      G.go(d.id)
    }
    state.compare = x
    compare()
  }
}
function about() {
  const link = (name, url) => ext([name, url])
  dialog(
    'about',
    'Fuentes y método',
    '<article><h4>Cómo leer Meridiano</h4><p>Las fichas muestran el último dato disponible entre 2000 y 2025. Pulsa una cifra para consultar años y fuentes. Los trazos unen observaciones disponibles. En las tarjetas de minerales y acero, el porcentaje mundial se refiere a la producción estimada en 2025. En las demás tarjetas abre el modelo para ver el año de referencia. Un guion indica ausencia de dato. Las capas usan 2024 para comparar el mismo año.</p><p>$ indica dólares estadounidenses corrientes. M equivale a un millón, mil M a mil millones y bill. a un millón de millones. La coma separa millares. La posición en una lista numérica no evalúa el bienestar ni el poder total de un país.</p><h4>Datos y comercio</h4><p>' +
      link('CEPII · BACI HS22', 'https://www.cepii.fr/CEPII/en/bdd_modele/bdd_modele_item.asp?id=37') +
      ' · Versión 202601, actualizada el 30 de enero de 2026 · ' +
      link('Etalab 2.0', 'https://github.com/etalab/licence-ouverte/blob/master/open-licence.md') +
      '. Gaulier y Zignago (2010), CEPII WP 2010-23. Los flujos suman mercancías de 2017 a 2024 a valor FOB en dólares corrientes. Se utiliza el SA 2017 hasta 2021 y el SA 2022 desde 2022. Se interrumpe la serie si la clasificación cambia de alcance, según las tablas de la Organización Mundial de Aduanas. BACI concilia lo declarado por ambos socios. Los arcos unen puntos de referencia y pueden incluir reexportaciones. Las cifras son revisables. Los montos se guardan redondeados y los intercambios muy pequeños (0.16 % del valor) se suman como «otros». El grupo 490 aproxima el comercio de Taiwán. Nombres en español adaptados de ' +
      link(
        'MDIC de Brasil, Comex Stat',
        'https://www.gov.br/mdic/pt-br/assuntos/comercio-exterior/estatisticas/base-de-dados-bruta',
      ) +
      ' y descripciones de BACI.</p><p>' +
      link('Banco Mundial · WDI', 'https://datatopics.worldbank.org/world-development-indicators/') +
      ' y ' +
      link('WITS', 'https://wits.worldbank.org/') +
      '. Taiwán usa el ' +
      link('FMI', 'https://www.imf.org/external/datamapper/NGDPD@WEO/TWN') +
      ' para el PIB. Los datos recientes pueden ser estimaciones. Se indica la fuente de cada indicador al abrirlo.</p><p>' +
      link('PNUD · IDH', 'https://ourworldindata.org/grapher/human-development-index') +
      ', ' +
      link('escolaridad', 'https://ourworldindata.org/grapher/years-of-schooling') +
      ', OCDE · PISA y ' +
      link('energía', 'https://github.com/owid/energy-data') +
      ' vía Our World in Data. Las series de energía integran Ember 2026, Energy Institute Statistical Review of World Energy 2025 y The Shift Data Portal 2019. Las unidades de energía primaria y las de electricidad generada describen etapas distintas.</p><h4>Fortalezas y sectores</h4><p>La selección combina casos editoriales, presencia en tablas del ' +
      link('USGS 2026', 'https://pubs.usgs.gov/periodicals/mcs2026/mcs2026.pdf') +
      ' y posición relativa en indicadores sectoriales con datos. No es una clasificación oficial. Los modelos son ilustraciones. En semiconductores se describen funciones industriales, no cuotas de mercado.</p><h4>Geografía e imágenes</h4><p>197 fichas principales, incluidos los 193 miembros de la ONU, la Santa Sede, Palestina, Taiwán y Kosovo. El resto son territorios y zonas. Límites de referencia de ' +
      link('Natural Earth', 'https://www.naturalearthdata.com/') +
      ' vía ' +
      link('World Atlas', 'https://github.com/topojson/world-atlas') +
      '. Las áreas en disputa aparecen según la cartografía de origen. La inclusión de una ficha no expresa una posición diplomática.</p><p>Estados, provincias y regiones de ' +
      link('Natural Earth, 2022', 'https://www.naturalearthdata.com/downloads/10m-cultural-vectors/10m-admin-1-states-provinces/') +
      ', con nombres en español revisados país por país. Si un país cambió después, su ficha lo dice. La superficie es aproximada: se calcula con ese mapa.</p><p>Capitales, coordenadas y superficie de referencia de ' +
      link('mledoze/countries · ODbL', 'https://github.com/mledoze/countries') +
      '. Banderas de ' +
      link('flag-icons · MIT', 'https://github.com/lipis/flag-icons') +
      '. Textura terrestre NASA Blue Marble vía ' +
      link('three-globe', 'https://github.com/vasturiano/three-globe') +
      ' y relieve vía ' +
      link('three-globe', 'https://github.com/vasturiano/three-globe/tree/master/example/img') +
      '.</p><p>Chile · ' +
      link(
        'Cuernos del Paine, Pedro Szekely',
        'https://commons.wikimedia.org/wiki/File:Cuernos_del_Paine_in_Torres_del_Paine_National_Park.jpg',
      ) +
      ', encuadre de pantalla bajo ' +
      link('CC BY-SA 2.0', 'https://creativecommons.org/licenses/by-sa/2.0/') +
      '.</p><h4>Lectura sugerida</h4><p>' +
      link(
        'How the World Really Works, de Vaclav Smil',
        'https://www.penguinrandomhouse.com/books/666342/how-the-world-really-works-by-vaclav-smil/',
      ) +
      '. El libro inspira el enfoque en materiales y energía. El atlas es un proyecto independiente.</p><h4>Proyecto abierto</h4><p>' +
      link('Código y contribuciones en GitHub', 'https://github.com/MartinCerda17/meridiano') +
      ' · ' +
      link('Fuentes y licencias', 'https://github.com/MartinCerda17/meridiano/blob/main/FUENTES.md') +
      '</p></article>',
    'mediumD',
  )
}
let round,
  questionIndex = 0,
  points = 0
function study(restart = false, answer = '') {
  if (restart) {
    round = studyRound()
    questionIndex = 0
    points = 0
  }
  const challenge = round[questionIndex],
    done = questionIndex === round.length
  if (done) {
    dialog(
      'study',
      'Fin de la ronda',
      '<div class="score">' +
        I(GraduationCap, 40) +
        '<h2>' +
        points +
        ' de ' +
        questionIndex +
        '</h2><p>Respuestas correctas</p></div><h4>Repasa los países de la ronda</h4><div class="nationGrid">' +
        [...new Set(round.map((x) => x.correct))].map((id) => nation(C[id])).join('') +
        '</div>' +
        b('study', I(RotateCcw, 17) + 'Otra ronda', 'primary'),
      'mediumD',
    )
    return
  }
  const ok = answer === challenge.correct
  if (ok) points++
  let html =
    '<div class="progress">' +
    round.map((x, i) => '<i class="' + (i <= questionIndex ? 'done' : '') + '"></i>').join('') +
    '</div>'
  html +=
    '<div class="question">' +
    (challenge.photo ? '<img src="' + D.previews(challenge.photo) + '" alt="">' : I(GraduationCap, 32)) +
    '<h3>' +
    challenge.question +
    '</h3></div><div class="quizOptions">' +
    challenge.options
      .map(
        (c) =>
          '<button ' +
          (answer ? 'disabled' : 'data-do="answer:' + c.id + '"') +
          ' class="option ' +
          (answer ? (c.id === challenge.correct ? 'yes' : 'no') : '') +
          '">' +
          flag(c) +
          '<b>' +
          c.name +
          '</b>' +
          (answer ? '<small>' + esc(challenge.detail(c)) + '</small>' : '') +
          '</button>',
      )
      .join('') +
    '</div>'
  if (answer)
    html +=
      '<div class="answer">' +
      I(ok ? Check : Lightbulb) +
      '<b>' +
      (ok ? '¡Correcto!' : 'La respuesta es ' + C[challenge.correct].name + '.') +
      '</b>' +
      ext(challenge.source) +
      '</div>' +
      b(
        'next',
        (questionIndex === 4 ? 'Ver resultados' : 'Siguiente pregunta') + I(ArrowRight, 16),
        'primary',
      )
  dialog(
    'study',
    'Reto mundial',
    html,
    'mediumD',
    'Pregunta ' + (questionIndex + 1) + ' de 5 · ' + points + ' aciertos',
  )
}
function resourceLayer(id, mode) {
  let r = R[id],
    ranks = ranking(r, mode),
    values = Object.fromEntries(ranks),
    name = r.name,
    unit,
    breaks
  if (r.roles) {
    unit = 'Ejemplos de la cadena de chips'
  } else if (r.prod) {
    if (mode === 'prod') {
      values = Object.fromEntries(ranks.map(([c, v]) => [c, (v / r.total) * 100]))
      name += ' · 2025'
      unit = '% del total mundial estimado'
      breaks = [1, 3, 5, 10, 20]
    } else {
      name += ' · ' + (mode === 'res' ? 'Reservas' : 'Recursos')
      unit = 'Millones de toneladas · USGS 2026'
      values = Object.fromEntries(ranks.map(([c, v]) => [c, v / 1e6]))
      breaks = [0.1, 0.5, 2, 5, 10]
    }
  } else {
    name = T[r.key] + ' · 2024'
    unit = U[r.key]
    const levels = [...new Set(ranks.map((t) => t[1]))].sort((a, b) => a - b)
    breaks = [1, 2, 3, 4, 5].map((i) => levels[Math.floor((i * levels.length) / 6)])
  }
  const colors = {}
  for (let [k, v] of Object.entries(values))
    colors[k] = r.roles ? '#f0bb64' : palette[breaks.filter((n) => v >= n).length]
  close()
  state.layer = 'special'
  G.layer('special', colors, (c) =>
    Object.hasOwn(values, c)
      ? r.roles
        ? 'Cadena de chips'
        : fmt(values[c], 3) + ' ' + unit
      : 'Sin valor en la capa',
  )
  let legend = $('legend')
  legend.hidden = false
  legend.innerHTML =
    '<div class="between"><b>' +
    name +
    '</b>' +
    icon('layer:', X, 'Cerrar capa', 'plain', 15) +
    '</div>' +
    (breaks
      ? '<div class="ramp">' +
        palette.map((color) => '<i style="background:' + color + '"></i>').join('') +
        '</div><div class="ticks">' +
        breaks.map((n) => '<span>' + compact(n, 2) + '</span>').join('') +
        '</div>'
      : '') +
    '<small>' +
    unit +
    '</small><small>Gris sin valor en la selección</small>' +
    b('res:' + id, 'Volver al modelo ' + I(Box, 14), 'goldlink')
  const first = ranks[0][0]
  if (!state.c || !Object.hasOwn(values, state.c.id)) select(first)
  else G.reset()
}

const leaves =
  'explore onmap layer closeCountry compare commerce worldTrade select near random home'.split(' ')
function act(cmd, arg, el) {
  if (cmd !== 'layers' && cmd !== 'more') pop.hidden = true
  if (past.active) {
    if (cmd.startsWith('hx')) return past.handle(cmd,arg,el)
    if (leaves.includes(cmd) || cmd==='dinos') { past.leave(); country() }
    else if (!['plus','minus','screen','center'].includes(cmd)) past.pause()
  }
  if (trading.active && cmd.startsWith('tr')) return trading.handle(cmd, arg)
  if (dinos.active && cmd.startsWith('dn')) return dinos.handle(cmd, arg)
  if (dinos.active && leaves.includes(cmd)) {
    dinos.leave()
    country()
  }
  if (trading.active && !['plus', 'minus', 'screen', 'center'].includes(cmd)) trading.pause()
  if (trading.active && ['explore', 'onmap', 'layer', 'closeCountry', 'compare'].includes(cmd)) {
    trading.leave()
    country()
  }
  // Los estados se cierran al entrar a otra sección o al poner una capa sobre el mapa.
  if (['history', 'dinos', 'commerce', 'worldTrade', 'home', 'onmap', 'closeCountry', 'compare'].includes(cmd) || (cmd === 'layer' && arg)) {
    const was = onParts()
    closeParts()
    if (was && ['layer', 'onmap', 'compare'].includes(cmd)) country()
  }
  switch (cmd) {
    case 'parts':
      openParts(arg || state.c.id)
      break
    case 'part':
      showPart(+arg)
      break
    case 'partAll':
      allParts()
      break
    case 'place': {
      const [code, name] = arg.split('/')
      close()
      openParts(code, name)
      break
    }
    case 'history':
      if (past.active) {close();past.handle('hxMenu');break}
      dinos.leave()
      trading.leave()
      past.enter()
      break
    case 'dinos':
      if (dinos.active) {
        close()
        dinos.center()
        break
      }
      trading.leave()
      dinos.enter(arg)
      break
    case 'commerce':
      if (trading.active) {
        close()
        trading.center()
      } else trading.enter(state.c?.id || 'MUNDO')
      break
    case 'worldTrade':
      trading.enter('MUNDO', arg)
      break
    case 'study':
      close()
      study(true)
      break
    case 'answer':
      study(false, arg)
      break
    case 'next':
      questionIndex++
      study()
      break
    case 'onmap':
      resourceLayer(state.rid, state.mode)
      break
    case 'home':
      layer('')
      select('CHL')
      chosen = false
      break
    case 'explore':
      close()
      G.reset()
      break
    case 'close':
      close()
      break
    case 'back':
      historyStack.pop()?.()
      break
    case 'closeCountry':
      state.c = null
      country()
      G.go(null)
      break
    case 'select':
      select(arg)
      break
    case 'near':
      select(arg, true)
      break
    case 'random': {
      let options = all.filter((c) => c.main && c !== state.c)
      select(options[Math.floor(Math.random() * options.length)].id)
      break
    }
    case 'plus':
      G.bump(1)
      break
    case 'minus':
      G.bump(-1)
      break
    case 'center':
      if (trading.active) trading.center()
      else if (past.active) past.center()
      else if (dinos.active) dinos.center()
      else if (state.divs) G.fit(state.part < 0 ? state.divs.box : near(frame(state.divs.list[state.part]), state.divs.box))
      else G.reset()
      break
    case 'sky':
      close()
      space.leave()
      break
    case 'screen':
      ;(document.fullscreenElement
        ? document.exitFullscreen()
        : document.documentElement.requestFullscreen()
      ).catch(() => toast('Usa el modo de pantalla completa del navegador'))
      break
    case 'about':
      about()
      break
    case 'layers':
      if (!pop.hidden) {
        pop.hidden = true
        break
      }
      layerPicker(el)
      break
    case 'layer':
      layer(arg)
      break
    case 'names':
      state.names = !state.names
      G.labels(state.names)
      break
    case 'more':
      if (!pop.hidden) {
        pop.hidden = true
        break
      }
      popup(
        el,
        (divided(state.c.id) ? b('parts', divided(state.c.id)[1][0].toUpperCase() + divided(state.c.id)[1].slice(1)) : '') +
        Object.keys(S)
          .slice(2)
          .map((k) => b('tab:' + k, k))
          .join('') + b('openTrade', 'Comercio'),
      )
      break
    case 'openTrade':
      state.full = 'Comercio'
      full()
      break
    case 'tab':
      guide?.noInvita()
      if (onParts()) G.go(state.c.id)
      closeParts()
      state.tab = arg
      country()
      break
    case 'save': {
      const add = !saved(C[arg])
      state.saved = add ? [...state.saved, arg] : state.saved.filter((x) => x !== arg)
      let msg = add ? 'País guardado' : 'Se quitó de guardados'
      try {
        localStorage.setItem('meridiano.star', JSON.stringify(state.saved))
      } catch {
        msg += ' · Solo en esta sesión'
      }
      if (!trading.active && !past.active && !dinos.active) country(false)
      top()
      nav(section())
      toast(msg)
      break
    }
    case 'search':
      close()
      state.query = ''
      search()
      break
    case 'sound':
      music.alterna()
      break
    case 'voz':
      music.alterna_voz(arg)
      break
    case 'list':
    case 'saved':
      close()
      state.filter = 'Todos'
      state.filterText = ''
      directory(cmd)
      break
    case 'reg':
      state.filter = arg
      directory('list')
      break
    case 'resources':
      close()
      state.cat = 'Todos'
      resources()
      break
    case 'cat':
      state.cat = arg
      resources()
      break
    case 'sectors':
      sectors()
      break
    case 'res':
      drill(() => {
        state.mode = state.layer === 'special' && state.rid === arg ? state.mode : 'prod'
        state.battery = false
        resource(arg)
      })
      break
    case 'mode':
      state.mode = arg
      {
        const y = q('.dbody').scrollTop
        resource(state.rid)
        q('.dbody').scrollTop = y
      }
      break
    case 'swap':
      state.battery = !state.battery
      resource(state.rid)
      break
    case 'magnify':
      view3.zoom(1.2)
      break
    case 'reduce':
      view3.zoom(1 / 1.2)
      break
    case 'spin':
      el.innerHTML = I(view3.toggle() ? Pause : Play, 16)
      break
    case 'full':
      state.full =
        state.tab === 'Resumen'
          ? S['Economía'].split(' ').some((k) => state.c.s[k])
            ? 'Economía'
            : 'Geografía'
          : state.tab
      full()
      break
    case 'section':
      state.full = arg
      full()
      break
    case 'metric':
      drill(() => metric(...arg.split(',')))
      break
    case 'compare':
      close()
      if (!state.c) select('CHL')
      compare()
      break
    case 'sect':
      state.sect = arg
      compare()
      break
  }
}
document.addEventListener('pointerdown', (e) => {
  if (!pop.contains(e.target) && !e.target.closest('[data-do="layers"],[data-do="more"]'))
    pop.hidden = true
})
document.addEventListener('click', (e) => {
  if (e.target === shade) {
    close()
    return
  }
  if (e.target.closest('[data-guia="boton"]')) return help()
  const el = e.target.closest('[data-do]')
  if (!el) return
  const [cmd, arg = ''] = el.dataset.do.split(':')
  act(cmd, arg, el)
})
document.addEventListener('keydown', (e) => {
  if (past.active && !past.capas && !modal && !e.target.closest('button,input,select,a') && !e.ctrlKey && !e.metaKey && (!e.altKey || '[]'.includes(e.key))){
    // Los corchetes se buscan por lo que escriben: en un teclado en español están en otra tecla y piden Alt.
    const action={' ':'hxPlay','[':'hxPrev',']':'hxNext'}[e.key]
    if(action){e.preventDefault();if(!e.repeat)past.handle(action);return}
  }
  if (
    e.code === 'Space' &&
    trading.active &&
    !modal &&
    !e.target.closest('button,input,select,a') &&
    !$('timeline').hidden
  ) {
    e.preventDefault()
    if (!e.repeat) trading.play()
    return
  }
  // La escena de 360 grados atiende su propio teclado, y Escape le llega por su ventana.
  // Mientras se prepara todavía no hay ventana, y Escape la cancela.
  if (past.capas && document.querySelector('#mirador')?.open) return
  if (e.key === 'Escape') {
    escape()
    return
  }
  // Las flechas, + y − mueven el globo sin tener que darle clic antes. Dentro de una ficha o una lista hacen lo suyo.
  const loose = e.target === document.body || e.target.closest('nav, #tools, #zoom, .guiaT')
  if (loose && !modal && !e.ctrlKey && !e.altKey && !e.metaKey) $('labels').onkeydown(e)
  if (modal && e.key === 'Tab' && !e.defaultPrevented) {
    let items = qa(
      '#shade button,#shade input,#shade select,#shade [tabindex="0"],#shade a,#shade summary,.guiaT.ve button',
    )
    if (e.shiftKey && document.activeElement === items[0]) {
      e.preventDefault()
      items.at(-1).focus()
    } else if (!e.shiftKey && document.activeElement === items.at(-1)) {
      e.preventDefault()
      items[0].focus()
    }
  }
})
// Buscar con el teclado funciona desde cualquier lugar, también con el foco en la tarjeta de la guía, que se queda
// con las demás teclas.
window.addEventListener(
  'keydown',
  (e) => {
    if (guide?.hoja || past?.capas || !(e.key === '/' ? !e.target.closest('input,select') : (e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k')) return
    e.preventDefault()
    act('search')
  },
  true,
)
document.addEventListener('fullscreenchange', () => {
  tools()
  if (trading?.active) trading.controls()
  if (dinos?.active) dinos.controls()
  if (past?.active) past.controls()
})
window.addEventListener('resize', () => {
  stars()
  if (deep) stars('lejos', 300, 9001)
  pop.hidden = true
})
stars()
top()
tools()
country()
G = globe(
  (id) =>
    trading.active
      ? trading.pick(id)
      : dinos.active
        ? dinos.country(id)
        : onParts() && state.c?.id === id
          ? act('center')
          : select(id, state.c?.id === id),
  legend,
)
trading = commerce({
  G,
  $,
  I,
  b,
  icon,
  esc,
  ext,
  normalize,
  flag,
  field,
  matches,
  dialog,
  close,
  write,
  nav,
  tools,
  state,
  layer,
  toast,
})
dinos = dinosaurs({ G, $, I, b, icon, esc, ext, flag, close, write, nav, tools, state, layer, toast })
past = epocas({G, $, I, b, icon, esc, ext, normalize, dialog, close, write, nav, tools, state, layer, toast, S: music})
// Más allá del mapa está la sala Espacio. En Explorar se llega alejándose dos veces desde el tope, o con el botón.
let deep = false,
  quiet = 0
const space = sky({
  G,
  before() {
    pop.hidden = true
    farStars()
  },
})
function farStars() {
  if (!deep) stars('lejos', 300, 9001)
  deep = true
}
G.beyond({
  // En el recorrido nadie sale volando por tocar − de más.
  puede: () => section() === 'explore' && !modal && pop.hidden && !guide.capas,
  suelta: () => space.leave(),
  estira(k) {
    const far = $('lejos'),
      hint = $('pista')
    if (k && !deep) farStars()
    far.style.opacity = (k * 0.8).toFixed(3)
    far.style.scale = (1.14 - 0.14 * k).toFixed(4)
    hint.style.setProperty('--k', k.toFixed(3))
    if (!k) return
    if (!hint.textContent) {
      hint.innerHTML = I(Rocket, 16) + '<span>Sigue alejándote para salir al espacio</span>'
      space.prepare()
    }
    clearTimeout(quiet)
    quiet = setTimeout(() => (hint.textContent = ''), 5200)
  },
})
for (const type of ['pointerenter', 'focus', 'pointerdown']) $('salir').addEventListener(type, () => space.prepare())
// ---------- La guía
// Cada paso del recorrido deja aquí la sala como la necesita, venga de donde venga.
// Espera a que la cámara termine, y a lo que haga falta, sin pasar de tres segundos.
const settled = (ready = () => true, ms = 3000) =>
  new Promise((ok) => {
    const end = performance.now() + ms,
      look = () => ((!G.moving() && ready()) || performance.now() > end ? ok() : setTimeout(look, 60))
    setTimeout(look, 60)
  })
function plain() {
  if (section() !== 'explore' || modal || !pop.hidden) act('explore')
  if (onParts()) act('tab', 'Resumen')
  if (innerWidth <= 820) window.scrollTo(0, 0)
}
guide = recorrido({
  hands: G.hands,
  home() {
    plain()
    if (state.layer || state.c !== C.CHL) act('home')
    else G.reset()
    chosen = false
    return settled()
  },
  wide() {
    plain()
    const { lat, lon, zoom } = G.state()
    if (zoom > 1.3) G.aim(lat, lon, 1)
    return settled()
  },
  explore: () => (plain(), settled()),
  america() {
    plain()
    if (!state.c) select('CHL')
    G.aim(18, -96, 1, 900)
    return settled()
  },
  divided() {
    plain()
    if (!state.c || !divided(state.c.id)) select('MEX')
    return settled()
  },
  age(today) {
    if (modal) close()
    if (!dinos.active) act('dinos')
    dinos.calm(today)
    return settled(() => G.aged && !dinos.look().trip)
  },
  hannibal() {
    if (!past.active) plain()
    past.restore('#historia/cartago/-218')
    track()
    return settled(() => q('#hxRuta [data-do=hxRepite]') || G.still)
  },
  picks: () => picks,
  parts: () => onParts() && !!state.divs,
  dinos: () => dinos.active,
  years: () => dinos.look().ma,
  blast: () => !!q('#panel .meteor'),
  marching: () => past.active && past.look().marcha.corre,
  stop: () => $('hxRange')?.value ?? null,
  search: () => modal === 'search',
  ruta: room,
  pdf: inside('museo', ''),
  calla: () => music.corta(),
  puede: () => section() === 'explore' && !modal && !onParts() && pop.hidden && !music.habla && !G.away && !G.moving(),
  cambia() {
    track()
    // Si el botón que la abrió ya se volvió a dibujar, el foco regresa al nuevo.
    if (!guide.capas && document.activeElement === document.body) q('[data-guia="boton"]').focus({ preventScroll: true })
  },
})
function help() {
  pop.hidden = true
  past.pause()
  trading.pause()
  guide.abre()
}
// Cada modo limpia la dirección al salir, así que se conserva la que pidió el usuario.
function restore() {
  const hash = location.hash
  if (/^#historia(\/|$)/.test(hash)){
    trading.leave();dinos.leave()
    past.restore(hash)
    return true
  }
  if (past.active) {
    past.leave()
    country()
    write(hash)
  }
  const from = /^#espacio(?:\/(-?\d+(?:\.\d+)?),(-?\d+(?:\.\d+)?))?$/.exec(hash)
  if (from) {
    for (const s of [trading, dinos]) if (s.active) s.leave()
    closeParts()
    state.c = null
    country()
    G.go(null, false)
    write('')
    space.arrive(Math.max(-85, Math.min(85, +(from[1] ?? 20))), +(from[2] ?? -100))
    return true
  }
  const old = hash.startsWith('#comercio/') ? dinos : /^#dinos(\/|$)/.test(hash) ? trading : null
  if (old?.active) {
    old.leave()
    write(hash)
  }
  const nation = /^#pais\/([A-Z]{3})$/.exec(hash)
  if (nation && C[nation[1]]) {
    if (dinos.active) dinos.leave()
    write('')
    select(nation[1])
    return true
  }
  const place = /^#estados\/([A-Z]{3})(?:\/([a-z0-9-]+))?$/.exec(hash)
  if (place && divided(place[1])) {
    for (const s of [trading, dinos]) if (s.active) s.leave()
    openParts(place[1], place[2])
    return true
  }
  if (dinos.restore() || trading.restore()) return true
  // Una dirección que nadie reconoce no se queda: taparía la del país que se escoja después.
  if (hash && hash !== '#pruebas') write('')
  return false
}
const asked = location.hash
if (asked === '#guia') write('')
restore()
track()
// Primero se anota la sala en el historial y después la hoja: así «atrás» cierra la hoja y no la sala.
if (asked === '#guia') setTimeout(help)
// La invitación es para quien llega a la puerta, no para quien trae la dirección de algo.
if (!asked) seen(() => G.photo.then(() => guide.invita()))
const tested = location.hash === '#pruebas' || location.search === '?pruebas'
seen(() => setTimeout(music.saluda, 900, 'saludo', 'meridiano'))
if (tested)
  window.qa = {
    act,
    music,
    G,
    guide,
    C,
    R,
    state,
    dinos,
    past,
    trading,
    space,
    links,
    prep: (only = '') =>
      thumbnails(
        [
          ...new Set(Object.values(R).map((r) => r.obj)),
          'battery',
          ...Object.keys(pieces).map((k) => 'epoca-' + k),
        ].filter((k) => k.includes(only)),
      ),
  }
