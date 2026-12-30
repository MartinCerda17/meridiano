import { showModel } from './objetos.js'
import { pieces } from './piezas.js'
import atlas from './cronicas.js'
import falls from './caidas.js'
import { angle } from './mapa.js'
import { land } from './globo.js'
import { later } from './carga.js'
import { territories, campaign, load, notes, region } from './territorios.js'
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
} from 'lucide'
const year = (y) => Math.abs(y) + (y < 0 ? ' a. C.' : '')
const date = (e) => (e.approx ? 'c. ' : '') + year(e.year)
const item = (id) => atlas.find((a) => a.id === id)
// Pares explícitos de relatos sobre un mismo acontecimiento.
const connections = new Map([
  [-525, ['egipto', 'persa']],
  [-480, ['grecia', 'persa']],
  [-30, ['egipto', 'romano']],
  [1453, ['romano', 'otomano']],
  [1521, ['mexica', 'espanol']],
  [1533, ['inca', 'espanol']],
])
const tabs = ['Viaje', 'Vida', 'Armas', 'Museo', 'La caída'],
  END = 4
const labels = ['Imperios', 'Civilizaciones antiguas']
const colors = ['#ffb558', '#59ddc7', '#cf99ff', '#78bdff']
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches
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
}
const src = (a, i = cover[a.id] ?? 0) => 'epocas/' + a.id + i + '.webp'
const mini = (a, i = cover[a.id] ?? 0) => 'epocas/mini/' + a.id + i + '.webp'
const collection = (a) =>
  a[1].includes('cleveland') ? 'Cleveland Museum of Art' : 'The Metropolitan Museum of Art'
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
    march = campaign(G)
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
    follow = false
  const event = () => d.trip[step]
  const color = (i = 0, e = event()) => (e.geo.length > 1 ? colors[i] : d.color)
  const parts = (e = event()) => e.geo.map((id, i) => [id, color(i, e)])
  const spot = (e) => [e.lat, e.lon]
  const url = () => write('#historia/' + d.id + '/' + event().year)
  const roots = () => {
    const { geo } = event()
    if (!geo.length) return `<span style="--h:${d.color}">Solo se señala el lugar del hito</span>`
    return geo
      .map((id, i) => `<span style="--h:${color(i)}"><i></i>${notes(id) || 'Cargando contorno…'}</span>`)
      .join('')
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
    }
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
  // El arco sale de la parada anterior y el territorio avanza desde la nueva.
  function transition(before) {
    const e = event(),
      from = before !== undefined && before !== step ? d.trip[before] : step ? d.trip[step - 1] : null
    march.set(from && spot(from), spot(e), color())
    lands.show(parts(), spot(e), from && angle(spot(from), spot(e)) > 0.037 ? 420 : 120)
    const next = d.trip[step + 1]
    if (next?.geo.length)
      later(() => {
        if (active && !world.active && event() === e) lands.prepare(parts(next))
      })
  }
  function center() {
    if (world.active) return world.center()
    G.aim(...d.center, 880)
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
    const far = angle([a, o], spot(e))
    if (far > 1.26 || Math.sin(far) * z > 0.88) G.aim(e.lat, e.lon, z, 900)
    else G.aim(a + (e.lat - a) * 0.085, o + (e.lon - o) * 0.085, z, 900)
  }
  function controls() {
    $('tools').innerHTML =
      b(
        'hxMenu',
        I(LibraryBig, 17) + '<span>Imperios y civilizaciones</span>' + I(ChevronDown, 15),
        'glass hxMenu',
      ) +
      b('hxWorldMap', I(Layers, 16) + '<span>El mundo en el año…</span>', 'glass hxWorldBtn' + (world.active ? ' lit' : ''), 'Ver todos los imperios a la vez') +
      button('Info', Info, 'Cómo leer el mapa', 'glass hxHelp')
    $('zoom').innerHTML =
      '<div class="glass zoomGroup">' +
      icon('plus', ZoomIn, 'Acercar', '', 17) +
      icon('minus', ZoomOut, 'Alejar', '', 17) +
      '</div>' +
      icon('center', Globe2, 'Vista del territorio completo', 'glass', 18) +
      icon('screen', document.fullscreenElement ? Minimize : Maximize, 'Pantalla completa', 'glass', 16)
    corner.innerHTML =
      '<canvas aria-label="Planisferio de referencia. Toca otra región para girar el globo." id="hxWorld" width="420" height="210"></canvas>'
    world.active ? world.chart() : mapLegend()
  }
  function barUI() {
    const endIndex = d.trip.length - 1
    bar.innerHTML = `<span class="hxMiniTitle" id="hxMiniTitle"></span><div class="hxTime">
   <div class="hxTimeHead"><div>${I(CalendarDays, 15)}<strong id="hxYr"></strong></div>
    <div>${button('Prev', ChevronLeft, 'Hito anterior')}${button('Play', auto ? Pause : Play, auto ? 'Pausar viaje' : 'Reproducir viaje', 'hxRound run', 16)}${button('Next', ChevronRight, 'Hito siguiente')}</div>
    <div>${b('hxSpeed', rate + '×', 'hxRate', 'Velocidad') + button('Again', RotateCcw, 'Volver al inicio') + button('Follow', LocateFixed, 'Seguir cada lugar de cerca', 'hxRound' + (follow ? ' lit' : ''))}</div></div>
    <div class="hxSlider"><div class="hxRail">${d.trip.map((a, i) => `<i style="left:${(100 * i) / endIndex}%"></i>`).join('')}</div>
    <input type="range" min="0" step="1" max="${endIndex}" id="hxRange" aria-label="Recorrer hitos históricos">
    <div class="hxTicks">${d.trip.map((a, i) => (i === 0 || i === endIndex || i === Math.floor(endIndex / 2) ? `<span style="left:${(100 * i) / endIndex}%">${year(a.year)}</span>` : '')).join('')}</div></div></div>`
    $('hxRange').oninput = (e) => {
      pause()
      last = 1
      go(+e.target.value)
    }
    sync()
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
    const btn = bar.querySelector('[data-do=hxPlay]')
    if (btn) {
      btn.innerHTML = I(auto ? Pause : Play, 16)
      btn.title = auto ? 'Pausar viaje' : 'Reproducir viaje'
      btn.setAttribute('aria-label', btn.title)
    }
    if (!v) return
    if (tab !== 0) {
      tab = 0
      panelUI()
    }
    if (step === d.trip.length - 1 || (step === d.peak && last === 0)) go(0)
    last = 1
    const advance = () => {
      if (!active || !auto) return
      if (!document.hidden) {
        if (step === d.trip.length - 1) {
          play(false)
          // El viaje termina contando cómo cayó.
          if (S.hay(d.id)) {
            tab = END
            panelUI()
            S.cuenta(d.id)
          }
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
    const other = pair?.includes(d.id) ? item(pair.find((k) => k !== d.id)) : null
    const pane = [
      `<div class="hxStage"><div class="hxSmall">${date(e)} · Hito ${step + 1} de ${d.trip.length}</div><h2>${e.title}</h2><p>${e.text}</p>
     ${b('hxLocate', I(MapPin, 15) + e.site + I(LocateFixed, 15), 'hxText')}</div>
     <div class="hxLegend" id="hxLegend">${roots()}</div>
     <div class="hxPair">${b('hxAll', I(Route, 16) + 'Cronología', 'hxAction') + b('hxPeak', I(Globe2, 16) + 'Territorio', 'hxAction')}</div>
     ${step === d.trip.length - 1 ? b('hxTab:' + END, I(Sunset, 17) + '<span>¿Y cómo terminó?<strong>' + falls[d.id][0] + '</strong></span>' + I(ChevronRight, 17), 'hxOther') : ''}
     ${other ? b('hxOther:' + other.id, I(ArrowLeftRight, 17) + '<span>Otra mirada a ' + year(e.year) + '<strong>' + other.name + '</strong></span>' + I(ChevronRight, 17), 'hxOther') : ''}
     <div class="hxLesson">${I(Lightbulb, 17)}<span>${d.ask}</span></div>`,
      `<h3>Lenguas y escritura</h3><p>${d.language}</p><h3>Vida cotidiana</h3><p>${d.daily}</p><h3>Gobierno y economía</h3><p>${d.power}</p>`,
      `<div class="hxModelBox">${b('hxModel', '<img alt="" src="' + D.previews('epoca-' + d.id) + '"><div><small>EXPLORAR EN 3D</small><strong>' + pieces[d.id][0] + '</strong></div>' + I(ChevronRight, 18), 'hxModel')}</div><h3>Armas y ejércitos</h3><p>${d.arms}</p><h3>Conquistas y resistencias</h3>${d.trip.map(eventButton).join('')}`,
      `<div class="hxSmall">${d.photos.length} piezas de museo</div><div class="hxGallery">${d.photos.map((photo, i) => `<figure>${media(i)}<figcaption>${photo[0]}</figcaption></figure>`).join('')}</div><p class="hxFine">Toca una obra para ampliarla, leer su procedencia y consultar la ficha original.</p>`,
      `<div class="hxSmall">Cómo terminó</div><h2>${falls[d.id][0]}</h2><p class="hxTale" data-cuento="${d.id}">${falls[d.id][1]}</p>
     <div class="hxPair">${S.boton(d.id)}${b('hxStep:' + (d.trip.length - 1), I(MapPin, 16) + 'Último hito', 'hxAction')}</div><h3>Qué cambió</h3><p>${d.fall}</p><p class="hxFine">Fuentes: ${falls[d.id][2].map(([name, url]) => `<a target="_blank" rel="noopener" href="${url}">${name}</a>`).join(', ')}.</p>`,
    ][tab]
    panel.innerHTML = `<div class="hxHeader"><div class="hxHeaderNav">${b('hxMenu', I(Landmark, 15) + labels[d.era] + I(ChevronDown, 15), 'hxBreadcrumb')}${button('Link', Link, 'Copiar enlace') + icon('explore', X, 'Volver al atlas', 'hxRound', 18)}</div>
   <div class="hxCover"><div><h1>${d.name}</h1><strong>${d.range}</strong></div><button data-do="hxPic:${cover[d.id] ?? 0}" aria-label="Ver pieza del museo"><img alt="" style="object-position:${lens[d.id] || '50% 50%'}" src="${mini(d)}">${I(Expand, 14)}</button></div>
   <p>${d.subtitle}</p></div>
   <div class="hxTabs">${tabs.map((v, i) => b('hxTab:' + i, I([Compass, BookOpen, Swords, Images, Sunset][i], 15) + v, tab === i ? 'chosen' : '')).join('')}</div>
   <div class="hxBody">${pane}<div class="hxBottom">${b('hxInfo', I(Info, 14) + 'Fuentes y mapas', 'hxText') + b('hxMenu', 'Otros viajes' + I(ChevronRight, 14), 'hxText')}</div></div>`
    panel.scrollTop = 0
  }
  function eventButton(e, i) {
    return b(
      'hxStep:' + i,
      `<time>${date(e)}</time><span>${e.title}<small>${e.site}</small></span>${I(ChevronRight, 15)}`,
      'hxEvent' + (i === step ? ' here' : ''),
    )
  }
  function sheet(title, body, cls = 'mediumD', sub = '') {
    pause()
    dialog('history', title, body, 'hxDialog ' + cls, sub)
    nav('history')
  }
  function list() {
    const cards = atlas.filter((a) => filter === -1 || filter === a.era)
    sheet(
      'Imperios y civilizaciones',
      `<div class="hxFilters">${['Todos', ...labels].map((v, i) => b('hxFilter:' + (i - 1), v, filter === i - 1 ? 'sel' : '')).join('')}<label>${I(Search, 16)}<input type="search" aria-label="Buscar época, lugar o pueblo" placeholder="Buscar en la historia" id="hxQuery"></label></div>
  <div class="hxCards">${cards.map((a) => b('hxPick:' + a.id, `<img style="object-position:${lens[a.id] || '50% 50%'}" alt="" loading="lazy" src="${mini(a)}"><div><span>${a.name}</span><small>${a.range}</small></div>`, 'hxCard')).join('')}</div><p class="hxNo" hidden>Prueba con un nombre, como México o Egipto.</p>`,
      'hxCollection',
      atlas.length + ' recorridos · ' + total + ' hitos · Elige una historia para cambiar el globo.',
    )
    $('hxQuery').oninput = (ev) => {
      const q = normalize(ev.target.value)
      const group = [...$('shade').querySelectorAll('.hxCard')]
      group.forEach((el, i) => {
        const a = cards[i]
        el.hidden = !normalize(
          [
            a.name,
            a.range,
            alias[a.id],
            a.subtitle,
            ...a.trip.flatMap((e) => [e.title, e.site, e.year]),
          ].join(' '),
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
    sheet(
      'Cómo leer este viaje',
      `<div class="hxReading"><h3>${d.name}</h3><p>${d.fall}</p>
  <h3>Mapas aproximados</h3><p>El año en la línea del tiempo corresponde al acontecimiento. La leyenda bajo el relato indica la época del mapa o la región que sirve de referencia. Las marcas de la barra avanzan por acontecimientos, con intervalos de tiempo desiguales. «c.» indica una fecha aproximada.</p>
  <p>El punto blanco señala el lugar del hito. Puede estar fuera del territorio, como en un asedio fallido. Los puntos pequeños son paradas anteriores y la línea punteada conecta dos paradas. No reconstruye la ruta real de un ejército.</p>
  <p>Las áreas en color pueden representar dominio, tributo, reivindicaciones coloniales o un ámbito cultural. Se simplifican costas, enclaves y límites discutidos. El relieve de la Tierra es actual. Toca el planisferio para girar hacia otra región.</p>
  <h3>Fuentes de este recorrido</h3>${d.refs.map((r) => ext(r)).join('')}
  ${ext(['Cartografía · Historical Basemaps', 'https://github.com/aourednik/historical-basemaps'])}
  ${ext(['Selección y modificaciones de los mapas', 'https://github.com/MartinCerda17/meridiano/blob/main/CARTOGRAFIA.md'])}
  <h3>Objetos e imágenes</h3><p>Las fotografías y reproducciones se conservan en el atlas bajo CC0. La ficha de cada obra distingue las piezas de época de las representaciones posteriores.</p>${d.photos.map((a) => ext(a)).join('')}</div>`,
    )
  }
  function go(n) {
    const before = step
    step = Math.min(Math.max(n, 0), d.trip.length - 1)
    tab = 0
    panelUI()
    sync()
    frame()
    transition(before)
  }
  function open(a, n) {
    pause()
    close()
    if (world.active) {
      world.leave()
      overlay()
    }
    S.toca(2)
    d = a
    step = n >= 0 && n < d.trip.length ? n : d.peak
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
  const overlay = () => G.overlay(project, hit, (target) => handle('hxStep', target.step))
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
      })
      .catch(() => {
        if (active) toast('No se pudo abrir el archivo de mapas. Vuelve a entrar a Historia.')
      })
  }
  function leave() {
    if (!active) return
    pause()
    S.calla()
    world.leave()
    active = false
    G.overlay(null, null, null)
    G.chronicle(false)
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
    close()
    world.enter(year)
    controls()
  }
  function handle(cmd, arg = '') {
    if (cmd === 'hxWorldMap') {
      pause()
      if (world.active) open(d, step)
      else showWorld(event().year)
      return
    }
    if (world.active && world.handle(cmd, arg)) return
    if (cmd === 'hxPlay') {
      play(!auto)
      return
    }
    if (cmd === 'hxSpeed') {
      rate = rate === 1 ? 1.5 : rate === 1.5 ? 2 : rate === 2 ? 0.5 : 1
      barUI()
      if (auto) play(true)
      return
    }
    pause()
    if (cmd === 'hxMenu') {
      filter = -1
      list()
    } else if (cmd === 'hxFilter') {
      filter = +arg
      list()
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
    look: world.look,
    restore(hash) {
      const [, id, year] = hash.split('/')
      if (id === 'mundo') {
        if (!active) enter(d, step)
        showWorld(/^-?\d+$/.test(year) ? +year : 1500)
        return
      }
      const a = item(id) || atlas[0],
        n = a.trip.findIndex((e) => e.year === Number(year))
      if (active) open(a, n)
      else enter(a, n)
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
