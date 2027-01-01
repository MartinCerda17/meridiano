import {
  ArrowLeft,
  ArrowRight,
  Bone,
  Check,
  Clock3,
  Flame,
  Gamepad2,
  Info,
  Link,
  MapPin,
  Pause,
  PawPrint,
  Play,
  Star,
  Trees,
  X,
} from 'lucide'
import { C, fmt } from './datos.js'
import { rad, clamp, vec, angle } from './mapa.js'
import { descend, inside, onReturn, picture, ready, room } from './salto.js'
import list from '../datos/dinosaurios.json'
import valleys from '../datos/valles.json'

export const eras = [
  { name: 'Triásico', from: 252, to: 201, at: 218, color: '#f0a565', text: 'Pangea, un solo continente' },
  { name: 'Jurásico', from: 201, to: 143, at: 150, color: '#8fd6b0', text: 'Pangea se abre y nace el Atlántico' },
  { name: 'Cretácico', from: 143, to: 66, at: 75, color: '#f3c478', text: 'Los continentes se separan' },
]
const OLD = 228,
  IMPACT = 66,
  crater = [21.4, -89.5],
  FW = 320,
  FH = 208,
  GLOW = 4,
  reduce = matchMedia('(prefers-reduced-motion: reduce)').matches,
  folder = 'dinos/',
  byID = Object.fromEntries(list.map((d) => [d.id, d])),
  short = (d) => (d.id === 'tyrannosaurus' ? 'T. rex' : d.name)
const km = (p, q) => 6371 * angle(p, q)
// Punto a cierta distancia angular del centro. Sirve para la onda del impacto.
function around([a, b], dist, dir) {
  const s = Math.asin(
      clamp(Math.sin(a * rad) * Math.cos(dist) + Math.cos(a * rad) * Math.sin(dist) * Math.cos(dir), -1, 1),
    ),
    o =
      b * rad +
      Math.atan2(
        Math.sin(dir) * Math.sin(dist) * Math.cos(a * rad),
        Math.cos(dist) - Math.sin(a * rad) * Math.sin(s),
      )
  return [s / rad, o / rad]
}

export function dinosaurs({ G, $, I, b, icon, esc, ext, flag, close, write, nav, tools, state, layer, toast }) {
  const panel = $('panel'),
    canvas = $('fauna'),
    ctx = canvas.getContext('2d'),
    bar = $('eras')
  let active = false,
    id = '',
    from = '',
    ma = 0,
    trip = null,
    playing = false,
    view = null,
    raf = 0,
    last = 0,
    clock = 0,
    game = null,
    blast = null,
    spot = 0,
    beat = 0,
    apretado = 1,
    sparks = []
  const animals = list.map((d, i) => ({ d, a: 0, dx: 0, dy: 0, dir: 1, walk: i * 0.37, hop: 0, box: null }))
  // Las tiras de marcha se descomprimen una por una, fuera del hilo principal.
  const sheets = {}
  let queue = Promise.resolve()
  function sheet(d) {
    if (sheets[d.id] === undefined) {
      sheets[d.id] = null
      const img = Object.assign(new Image(), { src: folder + d.id + '.webp' })
      queue = queue
        .then(() => img.decode())
        .then(() => createImageBitmap(img))
        .then((b) => {
          halo(d, b)
          sheets[d.id] = b
          wake()
          return new Promise((ok) => setTimeout(ok, 8))
        })
        .catch(() => delete sheets[d.id])
    }
    return sheets[d.id]
  }
  // El borde de luz de los 16 cuadros se desenfoca una vez, a un cuarto de tamaño.
  const halos = {}
  function halo(d, img) {
    if (halos[d.id]) return halos[d.id]
    const c = document.createElement('canvas'),
      w = FW / GLOW,
      h = FH / GLOW,
      m = 8
    c.width = (w + m * 2) * 4
    c.height = (h + m * 2) * 4
    const k = c.getContext('2d')
    k.shadowColor = '#ffefcb'
    k.shadowBlur = 7
    k.shadowOffsetX = c.width
    for (let f = 0; f < 16; f++)
      for (let n = 0; n < 2; n++)
        k.drawImage(
          img,
          (f % 4) * FW,
          (f >> 2) * FH,
          FW,
          FH,
          (f % 4) * (w + m * 2) + m - c.width,
          (f >> 2) * (h + m * 2) + m,
          w,
          h,
        )
    return (halos[d.id] = c)
  }
  const place = (s, t = ma) => G.move([s[0], s[1]], t)
  const site = (s) => s[2] + (C[s[3]] ? ', ' + C[s[3]].name : '')
  const when = (t) => fmt(Math.round(t), 0)
  const period = (t) => eras.find((e) => t > e.to && t <= e.from)
  const countries = (d) => [...new Set(d.sites.filter((s) => !s[6]).map((s) => s[3]))]
  // El valle de Mesozoico en donde vive cada uno. Si todavía no vive ahí, el de su época más cercana.
  function valley(d) {
    const found = Object.keys(valleys.viven).find((k) => valleys.viven[k].includes(d.id)),
      near = Object.entries(valleys.regiones)
        .filter(([, r]) => r[4] === d.era)
        .sort(([, p], [, q]) => Math.abs(p[3] - d.age) - Math.abs(q[3] - d.age))[0][0],
      key = found || near,
      [short_, name, country, age] = valleys.regiones[key]
    return { key, lives: !!found, short: short_, name, country, age }
  }
  const door = (d, kind) => {
    const v = valley(d)
    return room('mesozoico', 'meridiano/' + v.key + (kind === 'fauna' && v.lives ? '/' + d.id : ''))
  }
  const landscape = (d) => inside('mesozoico', 'llegada/' + valley(d).key + (innerWidth < innerHeight ? '-v' : '') + '.webp')
  function doors(d) {
    const v = valley(d),
      one = (kind, ic, title, text) =>
        `<a class="dnDoor" data-door="${kind}" href="${door(d, kind)}">${I(ic, 24)}<span><strong>${title}</strong><small>${text}</small></span></a>`
    return `<div class="dnDoors${v.lives ? '' : ' one'}">${v.lives ? one('fauna', PawPrint, 'Fauna', 'Ponte frente a ' + esc(short(d).replace(' ', '\u00a0'))) : ''}${one('ambiente', Trees, 'Ambiente', ('Entra a ' + esc(v.short)).replace(' a el ', ' al '))}</div><p id="dnVia" class="dnVia">${via(d)}</p>`
  }
  // Con qué lugar está hecho el valle. Si el punto elegido es de otro lugar, se dice.
  function via(d) {
    const v = valley(d),
      s = d.sites[spot],
      same = valleys.regiones[v.key][5].some((k) => k === s[4] || k === s[2])
    return (
      (v.lives ? '' : `${esc(d.name)} todavía no vive en Mesozoico. Te llevamos a un valle de su época. `) +
      (same || !s[4] ? '' : `Este punto es de la formación ${esc(s[4])}. `) +
      `El valle recrea ${esc(v.name)}, en ${esc(v.country)}, hace ${v.age} millones de años.`
    )
  }
  // Antes de irse se anota el lugar y la época, para que «atrás» regrese justo aquí.
  let going = false
  function visit(kind) {
    if (going) return
    going = true
    const d = byID[id],
      at = place(d.sites[spot])
    play(false)
    trip = null
    write('#dinos/' + id + '/' + Math.round(ma) + '/' + spot)
    onReturn(() => (going = false))
    descend({ G, at, url: door(d, kind), photo: landscape(d), era: d.era })
  }
  // El valle se prepara cuando el cursor, el dedo o el teclado ya están sobre la entrada.
  const near = (e) => {
    const el = active && e.target.closest?.('.dnDoor')
    if (!el || going) return
    picture(landscape(byID[id]))
    ready(el.getAttribute('href'))
  }
  for (const type of ['pointerover', 'focusin', 'pointerdown']) panel.addEventListener(type, near, { passive: true })
  panel.addEventListener('click', (e) => {
    const el = e.target.closest('.dnDoor')
    if (!el || e.metaKey || e.ctrlKey || e.shiftKey || e.button) return
    e.preventDefault()
    visit(el.dataset.door)
  })
  const walker = (d, cls = '') =>
    `<i class="walker ${cls}" style="background-image:url('${folder + d.id}.webp')"></i>`

  // Tiempo
  function setTime(v) {
    ma = clamp(v, 0, OLD)
    G.era(ma)
    const input = $('eraRange')
    if (!input) return
    input.value = ma
    const e = period(ma)
    $('eraBig').textContent = ma < 1 ? 'Hoy' : 'Hace ' + when(ma) + ' millones de años'
    $('eraSub').textContent =
      ma < 1
        ? 'Donde aparecieron los fósiles'
        : e
          ? e.name + ' · ' + e.text
          : 'Sin dinosaurios gigantes. Las aves siguen aquí.'
    bar.style.setProperty('--tone', e?.color || '#b9cbe0')
    input.setAttribute('aria-valuetext', $('eraBig').textContent)
    for (const el of panel.querySelectorAll('.dnSwitch button'))
      el.classList.toggle('active', (el.dataset.do === 'dnToday') === ma < 1)
    const tale = $('dnTrip')
    if (tale && id) tale.innerHTML = story(byID[id])
  }
  // La cámara acompaña a los continentes mientras nadie esté girando el globo.
  const course = [
    [0, 32, -62],
    [75, 38, -48],
    [150, 26, -20],
    [218, 4, 6],
    [OLD, 0, 8],
  ]
  let free = false
  function heading(t) {
    let k = 0
    while (k < course.length - 2 && t > course[k + 1][0]) k++
    const [p, q] = [course[k], course[k + 1]],
      f = clamp((t - p[0]) / (q[0] - p[0]), 0, 1)
    return [p[1] + (q[1] - p[1]) * f, p[2] + (q[2] - p[2]) * f]
  }
  function follow(duration = 420) {
    if (!free && !id && !game && !blast) G.aim(...heading(ma), innerWidth < 821 ? 1.08 : 1.02, duration)
  }
  for (const event of ['pointerdown', 'wheel', 'keydown'])
    $('labels').addEventListener(event, () => (free = true), { passive: true })
  function travel(v, duration = 2600, target, zoom) {
    play(false)
    if (reduce) duration = 1
    if (target) G.aim(target[0], target[1], zoom ?? 1.02, duration)
    trip = { from: ma, to: clamp(v, 0, OLD), t: performance.now(), d: duration, then: null }
    wake()
    return trip
  }
  function play(v) {
    if (v === playing) return
    playing = v
    if (v) {
      trip = null
      free = false
      if (ma < 1) {
        setTime(OLD)
        follow(900)
      }
    }
    const el = $('eraPlay')
    if (el) {
      el.innerHTML = I(v ? Pause : Play, 17)
      el.title = v ? 'Pausar' : 'Ver el viaje completo'
      el.setAttribute('aria-label', el.title)
    }
    wake()
  }
  function controls() {
    const dots = list
      .map(
        (d) =>
          `<i style="right:${(d.age / OLD) * 100}%;background:${eras[d.era].color}" title="${short(d)}"></i>`,
      )
      .join('')
    bar.innerHTML = `<button id="eraPlay" data-do="dnPlay" title="Ver el viaje completo" aria-label="Ver el viaje completo">${I(Play, 17)}</button>
    <div class="eraText"><strong id="eraBig"></strong><small id="eraSub"></small></div>
    <div class="eraTrack"><div class="eraBand">${eras
      .map(
        (e) =>
          `<span style="right:${(e.to / OLD) * 100}%;width:${((Math.min(OLD, e.from) - e.to) / OLD) * 100}%;--c:${e.color}">${e.name}</span>`,
      )
      .join('')}<span class="later" style="right:0;width:${(IMPACT / OLD) * 100}%">Después</span></div>
    <input id="eraRange" type="range" min="0" max="${OLD}" step="0.5" aria-label="Millones de años atrás">
    <div class="eraDots">${dots}</div>
    <button id="eraImpact" data-do="dnImpact" style="right:${(IMPACT / OLD) * 100}%" title="Ver el asteroide de hace 66 millones de años" aria-label="Ver el asteroide de hace 66 millones de años">${I(Flame, 14)}</button></div>`
    $('eraRange').oninput = (e) => {
      play(false)
      trip = null
      blast = null
      setTime(+e.target.value)
      if (id) {
        const s = byID[id].sites[spot]
        G.aim(...place(s), G.state().zoom, 300)
      } else follow()
      wake()
    }
    $('tools').innerHTML = b('explore', I(ArrowLeft, 16) + 'Atlas', 'glass layers')
    $('hint').innerHTML = ''
    setTime(ma)
  }

  // Panel
  function header(title, back) {
    return `<div class="dnTop">${back ? icon('dnList', ArrowLeft, 'Ver todos', 'trIcon', 18) : `<span class="dnMark">${I(Bone, 17)}</span>`}<b>${title}</b>${id ? icon('dnLink', Link, 'Copiar enlace', 'trIcon', 16) : ''}${icon('explore', X, 'Volver al atlas', 'trIcon', 18)}</div>`
  }
  function sync() {
    write(active ? '#dinos' + (id ? '/' + id : '') : '')
  }
  // En celular el globo queda arriba de la ficha.
  const lift = () => innerWidth <= 820 && window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' })
  function show(html) {
    document.body.classList.toggle('quiz', !!game && !game.over)
    panel.innerHTML = html
    panel.scrollTop = 0
    if (innerWidth <= 820) window.scrollTo(0, 0)
  }
  function home(country = '') {
    id = ''
    game = null
    from = country
    sync()
    const group = (e, i) => {
      const some = list.filter((d) => d.era === i && (!from || d.sites.some((s) => s[3] === from)))
      if (!some.length) return ''
      return `<section style="--c:${e.color}"><div class="dnEra"><div><h3>${e.name}</h3><small>Hace ${e.from} a ${e.to} millones de años</small></div>${b('dnEra:' + i, I(Clock3, 15) + 'Ver ese mundo', 'dnGo')}</div><div class="dnGrid">${some
        .map((d) =>
          b(
            'dnPick:' + d.id,
            walker(d) + '<strong>' + short(d) + '</strong><small>' + esc(place_(d)) + '</small>',
            'dnCard',
            d.name,
          ),
        )
        .join('')}</div></section>`
    }
    show(
      header(from ? 'Dinosaurios de ' + esc(C[from].name) : 'Mundo de dinosaurios') +
        `<div class="dnBody">${
          from
            ? b('dnList', I(X, 14) + 'Quitar filtro', 'dnGo')
            : `<p class="dnLead">Toca un dinosaurio para ver dónde encontraron sus fósiles y en qué parte del planeta vivía.</p>${b('dnGame', I(Gamepad2, 24) + '<span><strong>¿Dónde lo encontraron?</strong><small>Juego de 5 rondas en el mapa</small></span>' + I(ArrowRight, 18), 'dnPlay')}`
        }${eras.map(group).join('')}<p class="dnFoot">${b('dnAbout', I(Info, 14) + 'Cómo leer este mapa', 'goldlink')}</p></div>`,
    )
  }
  const place_ = (d) => C[d.sites[0][3]]?.name || d.sites[0][2]
  function story(d) {
    const s = d.sites[0],
      then = place(s, d.age),
      far = km(s, then),
      turn = Math.abs(then[0]) - Math.abs(s[0])
    const lat = (v) => fmt(Math.abs(v), 0) + '° ' + (v >= 0 ? 'norte' : 'sur')
    return ma < 1
      ? `Su fósil está en <b>${esc(site(s))}</b>. Pulsa <b>Cuando vivía</b> para mover los continentes.`
      : `Cuando vivía, ese lugar estaba a ${lat(then[0])}. Hoy está a ${lat(s[0])}. El suelo se movió unos <b>${fmt(Math.round(far / 100) * 100, 0)} km</b>${Math.abs(turn) > 6 ? ' y quedó más ' + (turn > 0 ? 'cerca del ecuador' : 'lejos del ecuador') : ''}.`
  }
  function detail() {
    const d = byID[id],
      e = eras[d.era],
      i = list.indexOf(d)
    show(
      header(e.name, true) +
        `<div class="dnStage" style="--c:${e.color}">${b('dnHop', walker(d, 'big'), 'dnHero', 'Haz saltar a ' + d.name)}${icon('dnPick:' + list.at(i - 1).id, ArrowLeft, 'Anterior', 'dnArrow prev', 18)}${icon('dnPick:' + list[(i + 1) % list.length].id, ArrowRight, 'Siguiente', 'dnArrow next', 18)}</div>
      ${doors(d)}<div class="dnBody"><h2>${d.name}</h2><p class="dnTags"><span>${fmt(d.length, 1)} m de largo</span><span>${d.diet}</span><span>Hace ${d.age} millones de años</span></p>
      <div class="dnSwitch">${b('dnToday', I(MapPin, 16) + 'Hoy', ma < 1 ? 'active' : '', 'Dónde encontraron sus fósiles')}${b('dnThen', I(Clock3, 16) + 'Cuando vivía', ma < 1 ? '' : 'active', 'Mover los continentes a su época')}</div>
      <p id="dnTrip" class="dnTrip" aria-live="polite">${story(d)}</p>
      <p class="dnText"><b>${esc(d.headline)}.</b> ${esc(d.text)}</p>
      <h4>Dónde han aparecido</h4>${d.sites
        .map((s, k) =>
          b(
            'dnSite:' + k,
            (C[s[3]]?.iso ? flag(C[s[3]]) : I(MapPin, 18)) +
              `<span><strong>${esc(s[2])}</strong><small>${esc(C[s[3]]?.name || '')}${s[4] ? ' · Formación ' + esc(s[4]) : ''}</small></span>${s[6] ? '<em>Por confirmar</em>' : ''}`,
            'dnSite',
            'Ver ' + site(s) + ' en el mapa',
          ),
        )
        .join('')}${d.note ? `<p class="dnNote">${esc(d.note)}</p>` : ''}
      <p class="dnFoot">Sitios de la ${ext(['Paleobiology Database', 'https://paleobiodb.org/'])}, colecciones ${d.sites.map((s) => s[5]).join(', ')}. ${b('dnAbout', 'Cómo leer este mapa', 'goldlink')}</p></div>`,
    )
  }
  function pick(next, then = ma >= 1, k = 0) {
    if (!byID[next]) return home()
    const d = byID[next]
    game = blast = null
    id = next
    spot = d.sites[k] ? k : 0
    from = ''
    detail()
    sync()
    const t = then ? d.age : 0
    travel(t, Math.abs(t - ma) > 1 ? 2400 : 950, place(d.sites[spot], t), 1.75)
  }
  // Quien regresa de Mesozoico encuentra el mapa como lo dejó: mismo animal, misma época y mismo lugar.
  function resume(which, t, k) {
    pick(which, false, k)
    if (!t) return
    G.warm()
      .then(() => {
        if (!active || id !== which) return
        setTime(t)
        travel(t, 700, place(byID[which].sites[spot], t), 1.75)
      })
      .catch(() => {})
  }

  // Juego
  function round() {
    const d = game.deck[game.n]
    game.tap = game.answer = null
    show(
      header('Ronda ' + (game.n + 1) + ' de 5', true) +
        `<div class="dnStage" style="--c:${eras[d.era].color}"><div class="dnHero">${walker(d, 'big')}</div></div><div class="dnBody dnQuiz"><h2>${d.name}</h2><p class="dnAsk">¿Dónde encontraron sus fósiles? Gira el globo y toca el lugar.</p><p class="dnNote">Pista: ${esc(clue(d))}</p><p class="dnStars">${stars(game.points, 15)}</p></div>`,
    )
    G.aim(18, -20 + game.n * 25, 0.95, 900)
  }
  const continent = {
    DEU: 'Europa',
    BEL: 'Europa',
    GBR: 'Europa',
    USA: 'América del Norte',
    CAN: 'América del Norte',
    ARG: 'América del Sur',
    MAR: 'África',
  }
  const clue = (d) =>
    game.n % 2
      ? 'vivió en el ' + eras[d.era].name.toLowerCase() + ', hace ' + d.age + ' millones de años.'
      : 'busca en ' + continent[d.sites[0][3]] + '.'
  const stars = (n, of) => `${I(Star, 18)}<b>${n}</b> de ${of} estrellas`
  function start() {
    id = ''
    from = ''
    blast = null
    sync()
    // Una especie por región para que las rondas recorran todo el planeta.
    const mix = (a) =>
      a
        .map((x) => [Math.random(), x])
        .sort((x, y) => x[0] - y[0])
        .map((x) => x[1])
    const where = (...codes) => mix(list.filter((d) => codes.includes(d.sites[0][3])))
    const deck = mix([
      ...where('ARG').slice(0, 1),
      ...where('MAR').slice(0, 1),
      ...where('GBR', 'BEL', 'DEU').slice(0, 1),
      ...where('USA').slice(0, 1),
      ...where('CAN').slice(0, 1),
    ])
    game = { n: 0, points: 0, deck }
    if (ma > 0) travel(0, 1200)
    round()
  }
  function guess(p) {
    const d = game.deck[game.n]
    const near = d.sites
      .filter((s) => !s[6])
      .map((s) => [km(p, s), s])
      .sort((x, y) => x[0] - y[0])[0]
    const won = near[0] < 900 ? 3 : near[0] < 2200 ? 2 : near[0] < 4500 ? 1 : 0
    game.points += won
    game.tap = p
    game.answer = { d, s: near[1], t: clock, won }
    const [u, v, z] = view.xy(near[1])
    if (won > 1 && z > 0) burst(u, v, 46, eras[d.era].color)
    const mid = near[0] < 6000 ? [(p[0] + near[1][0]) / 2, near[1][1]] : [near[1][0], near[1][1]]
    G.aim(...mid, clamp(2600 / Math.max(900, near[0]), 0.95, 1.7), 1100)
    const quiz = panel.querySelector('.dnQuiz')
    quiz.innerHTML = `<h2>${['Está más lejos', '¡Vas bien!', '¡Muy cerca!', '¡Le atinaste!'][won]}</h2><p class="dnWon">${[1, 2, 3].map((k) => `<i class="${k <= won ? 'on' : ''}">${I(Star, 30)}</i>`).join('')}</p><p class="dnAsk">${d.name} apareció en <b>${esc(site(near[1]))}</b>. Tocaste a ${fmt(Math.round(near[0] / 10) * 10, 0)} km.</p><p class="dnText">${esc(d.text)}</p>${b('dnNext', (game.n === 4 ? 'Ver resultado' : 'Siguiente ronda') + I(ArrowRight, 17), 'primary')}<p class="dnStars">${stars(game.points, 15)}</p>`
    quiz.querySelector('button').focus({ preventScroll: true })
  }
  function finish() {
    const n = game.points
    game.over = true
    show(
      header('Fin del juego', true) +
        `<div class="dnStage crowd">${game.deck.map((d) => walker(d)).join('')}</div><div class="dnBody dnQuiz"><h2>${n > 11 ? '¡Eres paleontólogo!' : n > 6 ? '¡Buen rastreador!' : 'Sigue explorando'}</h2><p class="dnWon score">${I(Star, 34)}<strong>${n}</strong><span>de 15</span></p>${b('dnGame', I(Gamepad2, 18) + 'Jugar otra vez', 'primary')}${b('dnList', 'Ver todos los dinosaurios', 'secondary')}</div>`,
    )
    if (view) for (const k of [0.3, 0.5, 0.7]) burst(view.w * k, view.h * 0.4, 40, eras[(k * 10) % 3 | 0].color)
  }

  // Asteroide
  function impact() {
    id = ''
    game = blast = null
    sync()
    show(
      header('Hace 66 millones de años', true) +
        `<div class="dnStage meteor" style="--c:#ff9a4d"><div class="dnHero">${walker(byID.tyrannosaurus, 'big')}</div></div><div class="dnBody"><h2>El asteroide de Yucatán</h2><p class="dnText">Una roca de unos 10 km de ancho cayó en lo que hoy es Chicxulub, México. Abrió un cráter de unos 180 km. El polvo oscureció el cielo y las plantas dejaron de crecer.</p><p class="dnText">Desaparecieron cerca de tres de cada cuatro especies. Un grupo de dinosaurios sobrevivió: <b>las aves</b>.</p>${b('dnImpact', I(Flame, 18) + 'Ver otra vez', 'primary')}${b('dnAfter', 'Ver qué pasó después' + I(ArrowRight, 16), 'secondary')}<p class="dnFoot">${ext(['Cráter de Chicxulub', 'https://en.wikipedia.org/wiki/Chicxulub_crater'])}. Edad: 66.04 millones de años.</p></div>`,
    )
    const p = place(crater, IMPACT + 0.4)
    travel(IMPACT + 0.4, Math.abs(ma - IMPACT) < 2 ? 900 : 2600, [p[0] - 8, p[1] + 6], 1.25).then = () => {
      blast = { t: 0, p, hit: false }
      wake()
    }
  }

  // Dibujo
  function project(v) {
    view = v
    const { w, h, dpr } = v
    if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
      canvas.width = Math.round(w * dpr)
      canvas.height = Math.round(h * dpr)
    }
    wake()
  }
  function wake() {
    if (active && !raf) {
      last = performance.now()
      raf = requestAnimationFrame(tick)
    }
  }
  function burst(u, v, n, color) {
    if (reduce) return
    for (let i = 0; i < n; i++) {
      const a = Math.random() * 6.28,
        s = 60 + Math.random() * 260
      sparks.push({
        x: u,
        y: v,
        vx: Math.cos(a) * s,
        vy: Math.sin(a) * s - 130,
        life: 1,
        r: 2 + Math.random() * 3,
        c: i % 3 ? color : '#fff1c9',
      })
    }
  }
  function tick(t) {
    raf = 0
    if (!active) return
    // Con 60 cuadros por segundo basta, aunque la pantalla admita más.
    if (t - last < 11) {
      raf = requestAnimationFrame(tick)
      return
    }
    const dt = Math.min(0.05, (t - last) / 1000)
    last = t
    clock += dt
    if (trip) {
      const k = clamp((t - trip.t) / trip.d, 0, 1),
        done = trip.then
      setTime(trip.from + (trip.to - trip.from) * k * k * (3 - 2 * k))
      if (k === 1) {
        trip = null
        done?.()
      }
    } else if (playing) {
      const before = ma
      setTime(ma - dt * (ma > IMPACT ? 9.5 : 16))
      if (clock - beat > 0.4) {
        beat = clock
        follow(900)
      }
      if (before > IMPACT && ma <= IMPACT && !blast) blast = { t: 0.75, p: place(crater, IMPACT), hit: false }
      if (ma <= 0) play(false)
    }
    // Con menos movimiento nada aparece poco a poco: todo llega de una vez y ya no se dibuja más. La segunda
    // pasada los reparte con el tamaño que les tocó en la primera.
    if (view && reduce) draw(9)
    if (view) draw(reduce ? 9 : dt)
    if (!document.hidden && !(reduce && !trip && !playing)) raf = requestAnimationFrame(tick)
  }
  function dotmark(u, v, r, fill, line) {
    ctx.beginPath()
    ctx.arc(u, v, r, 0, 7)
    if (fill) {
      ctx.fillStyle = fill
      ctx.fill()
    }
    if (line) {
      ctx.lineWidth = 1.8
      ctx.strokeStyle = line
      ctx.stroke()
    }
  }
  function label(text, u, v, size = 11.5, strong) {
    const font = (strong ? '650 ' : '560 ') + size + 'px Inter',
      w = view.measure(text, font, '0px') + 10,
      h = size + 12,
      s = view.sprite('dino' + size + !!strong + text, w, h, (k) => {
        k.font = font
        k.textAlign = 'center'
        k.lineJoin = 'round'
        k.lineWidth = 3.4
        k.strokeStyle = '#04101ccc'
        k.strokeText(text, w / 2, h / 2)
        k.fillStyle = strong ? '#fff5de' : '#eaf2fa'
        k.fillText(text, w / 2, h / 2)
      }),
      d = view.dpr
    ctx.drawImage(s.c, Math.round((u - w / 2) * d) / d, Math.round((v - h / 2) * d) / d, s.w, s.h)
  }
  function line(points, color, width, dash) {
    ctx.beginPath()
    let pen = false
    for (const p of points) {
      const [u, v, z] = view.xy(p)
      if (z < 0) {
        pen = false
        continue
      }
      if (pen) ctx.lineTo(u, v)
      else ctx.moveTo(u, v)
      pen = true
    }
    ctx.setLineDash(dash || [])
    ctx.strokeStyle = color
    ctx.lineWidth = width
    ctx.lineCap = 'round'
    ctx.stroke()
    ctx.setLineDash([])
  }
  function draw(dt) {
    const { w, h, dpr, x, y, R, zoom } = view,
      phone = w < 520
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    ctx.clearRect(0, 0, w, h)
    const d = byID[id]
    if (d) trail(d)
    if (game?.answer) answer()
    // Quién aparece: el elegido, los de su época o todos cuando el mapa está en el presente.
    const shown = []
    for (const m of animals) {
      const s = m.d.sites[d ? (m.d === d ? spot : 0) : 0]
      let goal = 0
      if (game) goal = !game.over && game.answer?.d === m.d ? 1 : 0
      else if (d) goal = m.d === d ? 1 : 0
      else if (blast?.hit) goal = 0
      else if (from && !m.d.sites.some((q) => q[3] === from)) goal = 0
      else goal = ma < 1 ? 1 : clamp(1.6 - Math.abs(ma - m.d.age) / 11, 0, 1)
      m.a += (goal - m.a) * (1 - Math.exp(-dt * 7))
      if (m.a < 0.02) {
        m.box = null
        continue
      }
      const at = game?.answer ? game.answer.s : from ? m.d.sites.find((q) => q[3] === from) || s : s
      const [u, v, z] = view.xy(place(at))
      m.z = z
      if (z < 0.08) {
        m.box = null
        continue
      }
      const solo = d || game
      m.u = u
      m.v = v
      m.w =
        (phone ? 62 : clamp((R / zoom) * 0.3, 46, 98)) *
        (0.8 + 0.5 * Math.sqrt(m.d.length / 26)) *
        clamp(zoom ** 0.45, 0.85, 1.9) *
        (solo ? 1.75 : apretado)
      m.h = (m.w * FH) / FW
      m.solo = solo
      m.text = view.measure(short(m.d), '560 ' + (phone ? 10 : 11.5) + 'px Inter', '0px')
      m.tag = Math.max(m.w * 0.92, m.text + 10)
      // Lo que ocupa a cada lado, con su paseo y mire a donde mire.
      m.reach = Math.max(m.w * Math.max(m.d.foot[0], 1 - m.d.foot[0]) + 8, m.text / 2) + 4
      shown.push(m)
    }
    // Cuando hay muchos a la vista se dibujan un poco más chicos, para que quepan.
    apretado += (clamp(1.2 - shown.length * 0.0155, 0.72, 1) - apretado) * (1 - Math.exp(-dt * 4))
    spread(shown, w, h, dt)
    // Los nombres que no caben se desvanecen en lugar de encimarse.
    const named = []
    for (const m of [...shown].sort((p, q) => q.d.length - p.d.length)) {
      const at = [m.u + m.dx, m.v + m.dy, m.text / 2 + 2],
        fits = !named.some((q) => Math.abs(at[0] - q[0]) < at[2] + q[2] + 4 && Math.abs(at[1] - q[1]) < (phone ? 14 : 16))
      if (fits) named.push(at)
      m.name = (m.name ?? 0) + (fits - (m.name ?? 0)) * (1 - Math.exp(-dt * 8))
    }
    shown.sort((p, q) => p.v + p.dy - q.v - q.dy)
    for (const m of shown) {
      if (Math.hypot(m.dx, m.dy) > 14) {
        ctx.globalAlpha = m.a * 0.75
        ctx.beginPath()
        ctx.moveTo(m.u, m.v)
        ctx.lineTo(m.u + m.dx, m.v + m.dy)
        ctx.strokeStyle = eras[m.d.era].color
        ctx.lineWidth = 1.2
        ctx.stroke()
      }
      ctx.globalAlpha = m.a
      dotmark(m.u, m.v, 3.6, '#fff8e6', eras[m.d.era].color)
    }
    for (const m of shown) beast(m, dt)
    for (const m of shown) if (!m.solo) name(m)
    ctx.globalAlpha = 1
    if (d) spots(d)
    if (game?.tap) flagpin(game.tap)
    if (blast) boom(dt, x, y, R, w, h)
    for (const p of sparks) {
      p.life -= dt * 0.85
      p.vy += 420 * dt
      p.x += p.vx * dt
      p.y += p.vy * dt
      ctx.globalAlpha = clamp(p.life, 0, 1)
      dotmark(p.x, p.y, p.r, p.c)
    }
    sparks = sparks.filter((p) => p.life > 0)
    ctx.globalAlpha = 1
  }
  // Los botones sobre el mapa. Se miden de vez en cuando, porque cambian de tamaño con la pantalla.
  let walls = [],
    measured = 0
  function fence() {
    if (performance.now() - measured < 600) return walls
    measured = performance.now()
    const o = document.getElementById('view').getBoundingClientRect()
    return (walls = [...document.querySelectorAll('#tools > *, #zoom')]
      .map((e) => e.getBoundingClientRect())
      .filter((q) => q.width)
      .map((q) => [q.left - o.left, q.top - o.top, q.right - o.left, q.bottom - o.top]))
  }
  // Los fósiles de una misma región se reparten alrededor de su punto.
  function spread(shown, w, h, dt) {
    if (shown.length < 2) {
      for (const m of shown) m.dx = m.dy = 0
      return
    }
    const next = shown.map((m) => ({ m, x: m.u + m.dx, y: m.v + m.dy }))
    for (let k = 0; k < 14; k++) {
      for (const p of next) {
        p.x += (p.m.u - p.x) * 0.045
        p.y += (p.m.v - p.y) * 0.045
      }
      for (let i = 0; i < next.length; i++)
        for (let j = 0; j < i; j++) {
          const p = next[i],
            q = next[j],
            gx = (p.m.tag + q.m.tag) * 0.5,
            gy = (p.m.h + q.m.h) * 0.41 + 6
          let ex = p.x - q.x,
            ey = p.y - q.y
          if (Math.abs(ex) >= gx || Math.abs(ey) >= gy) continue
          if (!ex && !ey) ex = i % 2 ? 1 : -1
          const px = gx - Math.abs(ex),
            py = gy - Math.abs(ey)
          if (px / gx < py / gy) {
            const f = (Math.sign(ex) || 1) * px * 0.5
            p.x += f
            q.x -= f
          } else {
            const f = (Math.sign(ey) || (i % 2 ? 1 : -1)) * py * 0.5
            p.y += f
            q.y -= f
          }
        }
      for (const p of next) {
        // Nadie se para debajo de un botón: sale por donde esté más cerca.
        for (const [l, t, right, bottom] of fence()) {
          const side = right - p.x + p.m.tag / 2,
            down = t < h / 2 ? bottom - p.y + p.m.h * 0.78 : p.y + 17 - t
          if (side <= 0 || down <= 0 || p.x + p.m.tag / 2 < l || (t < h / 2 ? p.y + 17 < t : p.y - p.m.h * 0.78 > bottom)) continue
          if (side < down) p.x += side
          else p.y += t < h / 2 ? down : -down
        }
        p.x = clamp(p.x, p.m.reach, w - p.m.reach)
        p.y = clamp(p.y, p.m.h * 0.8, h - 26)
      }
    }
    const ease = 1 - Math.exp(-dt * 9)
    for (const { m, x, y } of next) {
      m.dx += (x - m.u - m.dx) * ease
      m.dy += (y - m.v - m.dy) * ease
    }
  }
  function beast(m, dt) {
    const img = sheet(m.d)
    // Pasea unos pasos, da la vuelta y regresa.
    const range = m.solo ? 26 : 8,
      speed = 0.62 + 5 / (m.d.length + 9)
    if (!reduce) m.walk += dt * speed
    const lap = (m.walk * 0.21) % 2,
      side = lap < 1 ? lap * 2 - 1 : 3 - lap * 2,
      dir = lap < 1 ? 1 : -1
    m.dir += (dir - m.dir) * Math.min(1, dt * 9)
    m.hop = Math.max(0, m.hop - dt * 1.7)
    const up = Math.abs(Math.sin(m.hop * Math.PI * 2)) * m.hop * 30,
      u = m.u + m.dx + side * range,
      v = m.v + m.dy
    m.box = [u - m.w / 2, v - m.h * 0.78, u + m.w / 2, v + 16]
    if (!img) return
    m.born = Math.min(1, (m.born || 0) + dt * 4)
    // Sombra en el suelo: se aclara cuando salta.
    const shade = view.sprite('sombra', 128, 128, (k) => {
      const g = k.createRadialGradient(64, 64, 0, 64, 64, 64)
      g.addColorStop(0, '#02070c')
      g.addColorStop(1, '#02070c00')
      k.fillStyle = g
      k.fillRect(0, 0, 128, 128)
    })
    ctx.globalAlpha = m.a * m.born * 0.5 * (1 - m.hop * 0.4)
    ctx.drawImage(shade.c, u - m.w * 0.36, v - m.w * 0.0864, m.w * 0.72, m.w * 0.1728)
    ctx.globalAlpha = m.a * m.born
    const f = Math.floor(m.walk * 16) % 16
    ctx.save()
    ctx.translate(u, v - up)
    const flip = Math.abs(m.dir) < 0.15 ? 0.15 * (Math.sign(m.dir) || 1) : m.dir
    ctx.scale(flip, 1)
    ctx.imageSmoothingQuality = 'high'
    // Un borde de luz separa al animal del terreno.
    const glow = halo(m.d, img),
      cw = glow.width / 4,
      ch = glow.height / 4,
      px = m.w / (FW / GLOW),
      py = m.h / (FH / GLOW)
    ctx.drawImage(
      glow,
      (f % 4) * cw,
      (f >> 2) * ch,
      cw,
      ch,
      -m.w * m.d.foot[0] - 8 * px,
      -m.h * m.d.foot[1] - 8 * py,
      cw * px,
      ch * py,
    )
    ctx.drawImage(
      img,
      (f % 4) * FW,
      (f >> 2) * FH,
      FW,
      FH,
      -m.w * m.d.foot[0],
      -m.h * m.d.foot[1],
      m.w,
      m.h,
    )
    ctx.restore()
  }
  // El nombre no se pasea con el animal: así nunca alcanza al de junto.
  function name(m) {
    if (!m.box || !m.born || m.name < 0.03) return
    ctx.globalAlpha = m.a * m.born * m.name
    label(short(m.d), m.u + m.dx, m.v + m.dy + 9, view.w < 520 ? 10 : 11.5)
  }
  // Lugares de un nombre alrededor de su punto, del mejor al menos bueno: abajo, derecha, izquierda, arriba y los de en medio.
  // Los últimos seis quedan más lejos y solo los usa el sitio elegido, que ya resalta por sí mismo.
  const sides = [[0, 1], [1, 0], [-1, 0], [0, -1], [1, 0.4], [-1, 0.4], [1, -0.4], [-1, -0.4], [0.7, 1], [-0.7, 1], [0.7, -1], [-0.7, -1],
    [1.1, 0.9], [-1.1, 0.9], [1.1, -0.9], [-1.1, -0.9], [0, 1.8], [0, -1.8]]
  function spots(d) {
    const pulse = 0.5 + 0.5 * Math.sin(clock * 1.1),
      { color } = eras[d.era],
      dots = []
    d.sites.forEach((s, k) => {
      const [u, v, z] = view.xy(place(s))
      s.at = z > 0.04 ? [u, v] : null
      if (!s.at) return
      if (k === spot) dotmark(u, v, 9 + pulse * 4, null, color + '66')
      dotmark(u, v, k === spot ? 6 : 4.6, s[6] ? '#0b182699' : color, s[6] ? color : '#fffaf0')
      dots.push([u - 7, v - 7, u + 7, v + 7])
    })
    const taken = animals
      .filter((m) => m.d === d && m.box)
      .map(({ box: [l, t, r, q] }) => [l + 20, t, r - 20, q - 14])
      .concat(dots)
    // Mientras un nombre quepa donde está, no cambia de lugar. Si no cabe en ninguno, no se escribe.
    // El del sitio elegido se ve siempre: solo esquiva los puntos.
    const order = [spot, ...d.sites.keys()].filter((k, i) => i === 0 || k !== spot)
    for (const k of order) {
      const s = d.sites[k]
      s.box = null
      if (!s.at) continue
      const [u, v] = s.at,
        text = (ma < 1 ? '' : 'Hoy ') + s[2],
        half = view.measure(text, '600 12px Inter', '0px') / 2 + 4,
        at = (n) => [u + sides[n][0] * (half + 9), v + sides[n][1] * 18],
        fits = (n) => {
          const [x, y] = at(n),
            box = [x - half, y - 9, x + half, y + 9]
          return (k === spot ? dots : taken).some((q) => box[0] < q[2] && box[2] > q[0] && box[1] < q[3] && box[3] > q[1]) ? null : box
        }
      for (const n of [s.side || 0, ...sides.keys()])
        if ((n < 12 || k === spot) && (s.box = fits(n))) {
          s.side = n
          taken.push(s.box)
          label(text, ...at(n), 12, k === spot)
          break
        }
    }
  }
  // Camino que recorrió el sitio junto con su placa, desde su época hasta hoy.
  function trail(d) {
    if (ma < 4) return
    const s = d.sites[spot],
      path = []
    for (let t = 0; t <= ma; t += 3) path.push(place(s, t))
    path.push(place(s, ma))
    line(path, '#ffffffb0', 2.2, [2, 7])
    const [u, v, z] = view.xy(s)
    if (z > 0.05) {
      dotmark(u, v, 5, '#ffffff', '#0b1826')
      label('Dónde está hoy', u, v - 15, 11.5)
    }
  }
  function flagpin(p) {
    const [u, v, z] = view.xy(p)
    if (z < 0) return
    ctx.strokeStyle = '#fff'
    ctx.lineWidth = 2.4
    ctx.beginPath()
    ctx.moveTo(u, v)
    ctx.lineTo(u, v - 28)
    ctx.stroke()
    ctx.fillStyle = '#ff7a66'
    ctx.beginPath()
    ctx.moveTo(u, v - 28)
    ctx.lineTo(u + 19, v - 22)
    ctx.lineTo(u, v - 15)
    ctx.fill()
    dotmark(u, v, 3.5, '#fff')
  }
  function answer() {
    const { s, t, won } = game.answer,
      k = clamp((clock - t) / 0.8, 0, 1),
      a = vec(game.tap),
      z = vec(s),
      total = Math.acos(clamp(a[0] * z[0] + a[1] * z[1] + a[2] * z[2], -1, 1)),
      path = []
    if (total > 0.01)
      for (let i = 0; i <= 40; i++) {
        const f = (i / 40) * k,
          m = Math.sin((1 - f) * total) / Math.sin(total),
          n = Math.sin(f * total) / Math.sin(total),
          q = a.map((c, j) => c * m + z[j] * n)
        path.push([Math.asin(clamp(q[2], -1, 1)) / rad, Math.atan2(q[1], q[0]) / rad])
      }
    line(path, won > 1 ? '#8ff0c0' : '#ffd58a', 2.6, [7, 7])
  }
  function boom(dt, x, y, R, w, h) {
    const f = blast
    const [u, v, z] = view.xy(f.p),
      fall = 1.15,
      seen = z > 0
    // Con menos movimiento se queda quieta la imagen del golpe, con sus ondas.
    f.t = reduce && !playing ? fall + 1.2 : f.t + dt
    if (f.t < fall && seen) {
      const k = (f.t / fall) ** 1.7,
        sx = u + (w * 0.42 + 120) * (1 - k),
        sy = v - (h * 0.62 + 120) * (1 - k),
        tx = sx + 190 * (0.35 + 0.65 * k),
        ty = sy - 250 * (0.35 + 0.65 * k),
        g = ctx.createLinearGradient(sx, sy, tx, ty)
      g.addColorStop(0, '#fff6d8')
      g.addColorStop(0.15, '#ffb04acc')
      g.addColorStop(1, '#ff5a1e00')
      ctx.beginPath()
      ctx.moveTo(sx - 7, sy - 4)
      ctx.lineTo(tx, ty)
      ctx.lineTo(sx + 7, sy + 5)
      ctx.fillStyle = g
      ctx.fill()
      ctx.shadowColor = '#ffa23c'
      ctx.shadowBlur = 38
      dotmark(sx, sy, 8, '#fffbe9')
      ctx.shadowBlur = 0
    } else if (!f.hit && f.t >= fall) {
      f.hit = true
      if (seen) burst(u, v, 90, '#ff8a3c')
      if (!reduce && f.t < 3) {
        $('view').classList.remove('quake')
        void $('view').offsetWidth
        $('view').classList.add('quake')
      }
    }
    if (f.t < fall) return
    const s = f.t - fall
    ctx.save()
    ctx.beginPath()
    ctx.arc(x, y, R, 0, 7)
    ctx.clip()
    const veil = clamp(s / 2.6, 0, 1) * (1 - clamp((s - 5.4) / 3, 0, 1))
    ctx.fillStyle = 'rgba(38,24,17,' + 0.62 * veil + ')'
    ctx.fillRect(0, 0, w, h)
    for (let k = 0; k < 3; k++) {
      const r = (s - k * 0.32) * 0.62
      if (r <= 0 || r > 3) continue
      const ring = []
      for (let i = 0; i <= 80; i++) ring.push(around(f.p, r, (i / 80) * Math.PI * 2))
      ctx.globalAlpha = clamp(1.15 - r / 2.4, 0, 1)
      line(ring, ['#fff0cf', '#ffb45e', '#ff7437'][k], 5 - k * 1.2)
    }
    ctx.globalAlpha = 1
    if (seen) {
      const glow = Math.exp(-s * 0.55),
        r = 30 + 230 * (1 - Math.exp(-s * 2.4)),
        g = ctx.createRadialGradient(u, v, 0, u, v, r)
      g.addColorStop(0, 'rgba(255,244,214,' + glow + ')')
      g.addColorStop(0.3, 'rgba(255,150,58,' + 0.75 * glow + ')')
      g.addColorStop(1, 'rgba(255,82,20,0)')
      ctx.globalCompositeOperation = 'lighter'
      ctx.fillStyle = g
      ctx.fillRect(u - r, v - r, 2 * r, 2 * r)
    }
    const flash = Math.exp(-s * 5)
    if (flash > 0.02) {
      ctx.globalCompositeOperation = 'source-over'
      ctx.fillStyle = 'rgba(255,240,214,' + 0.85 * flash + ')'
      ctx.fillRect(0, 0, w, h)
    }
    ctx.restore()
    if (seen && s > 0.8) label('Chicxulub, Yucatán', u, v + 24, 13, true)
    if (s > 9) blast = null
  }

  // Interacción con el globo
  function hit(u, v) {
    if (game) {
      if (game.answer || game.over || trip) return
      const p = G.where(u, v)
      return p && { tip: 'Aquí', guess: p }
    }
    if (blast) return
    if (id) {
      const k = byID[id].sites.findIndex((s) => s.at && Math.hypot(s.at[0] - u, s.at[1] - v) < 13)
      if (k >= 0) return { tip: site(byID[id].sites[k]), site: k }
    }
    let best,
      near = 1
    for (const m of animals)
      if (m.box && m.a > 0.5 && u > m.box[0] && u < m.box[2] && v > m.box[1] && v < m.box[3]) {
        const q = Math.abs(u - (m.box[0] + m.box[2]) / 2) / m.w + Math.abs(v - (m.box[1] + m.box[3]) / 2) / m.h
        if (q < near) {
          near = q
          best = m
        }
      }
    if (best) return { tip: best.d.name + ' · ' + site(best.d.sites[id ? spot : 0]), pick: best }
  }
  function hop(m) {
    m.hop = 1
    if (m.box) burst((m.box[0] + m.box[2]) / 2, m.v + m.dy, 14, eras[m.d.era].color)
    wake()
  }
  function press(q) {
    if (q.guess) guess(q.guess)
    else if (q.site !== undefined) focus(q.site)
    else if (q.pick.d.id === id) hop(q.pick)
    else pick(q.pick.d.id)
  }
  function focus(k) {
    spot = +k
    const s = byID[id].sites[k]
    G.aim(...place(s), 2.1, 900)
    if ($('dnVia')) $('dnVia').textContent = via(byID[id])
    for (const [i, el] of [...panel.querySelectorAll('.dnSite')].entries())
      el.classList.toggle('active', i === spot)
    wake()
  }
  function country(code) {
    if (game || blast || ma >= 1) return
    const some = list.filter((d) => d.sites.some((s) => s[3] === code))
    if (!some.length) return toast(C[code].name + ': sin hallazgos de estos ' + list.length + ' dinosaurios')
    if (some.length === 1) return pick(some[0].id, false)
    home(code)
  }
  function about() {
    id = ''
    game = null
    sync()
    show(
      header('Cómo leer este mapa', true) +
        `<div class="dnBody"><h4>Los puntos</h4><p class="dnText">Cada punto es un sitio con fósiles registrado en la ${ext(['Paleobiology Database', 'https://paleobiodb.org/'])}, consultada el 28 y el 30 de diciembre de 2026. Se muestra una selección, no todos los hallazgos. El círculo hueco indica una identificación por confirmar.</p><h4>Los continentes</h4><p class="dnText">Las posiciones salen del modelo de ${ext(['Merdith y colaboradores (2021)', 'https://doi.org/10.1016/j.earscirev.2020.103477'])}, consultado en ${ext(['GPlates Web Service', 'https://gws.gplates.org/'])}. Usamos la silueta de los países de hoy para que los reconozcas. Las costas de entonces eran distintas y varios mares cubrían parte de la tierra.</p><h4>Los colores</h4><p class="dnText">El relieve es el actual. Los bosques y desiertos son una ilustración según la latitud. También es ilustrativo el color de la piel de los animales.</p><h4>Los dinosaurios</h4><p class="dnText">Los modelos vienen de ${ext(['Mesozoico', 'https://martincerda17.github.io/mesozoico/'])}. No están a escala con el globo.</p></div>`,
    )
  }

  function enter(which = '', t = 0, k = 0) {
    active = true
    close()
    layer('')
    document.body.classList.add('dinos')
    panel.hidden = canvas.hidden = bar.hidden = false
    nav('dinos')
    G.go(null, false)
    G.overlay(project, hit, press)
    controls()
    list.forEach(sheet)
    setTimeout(() => active && G.warm().catch(() => {}), 1300)
    if (byID[which]) resume(which, t, k)
    else {
      home()
      free = false
      follow(1100)
    }
    wake()
  }
  function leave() {
    if (!active) return
    active = false
    play(false)
    trip = blast = game = null
    id = from = ''
    ma = 0
    G.era(0)
    G.overlay(null, null, null)
    ctx.clearRect(0, 0, canvas.width, canvas.height)
    canvas.hidden = bar.hidden = true
    document.body.classList.remove('dinos', 'quiz')
    $('view').classList.remove('quake')
    sync()
    tools()
    G.go(state.c?.id || null, false)
  }
  function restore() {
    if (!/^#dinos(\/|$)/.test(location.hash)) return false
    const [, which = '', t, k] = location.hash.split('/')
    if (!active) enter(which, clamp(+t || 0, 0, OLD), +k || 0)
    else if (which !== id) which ? pick(which) : home()
    return true
  }
  function handle(cmd, arg) {
    const d = byID[id]
    // El mapa antiguo se descarga aparte. Lo que calcula un lugar de otra época espera a que llegue.
    if (!G.aged && ['dnThen', 'dnEra', 'dnImpact', 'dnPlay'].includes(cmd)) {
      G.warm()
        .then(() => active && handle(cmd, arg))
        .catch(() => toast('No se pudo descargar el mapa antiguo. Revisa la conexión.'))
      return
    }
    if (['dnToday', 'dnThen', 'dnSite', 'dnEra', 'dnAfter'].includes(cmd)) lift()
    if (cmd === 'dnPick') pick(arg)
    else if (cmd === 'dnList') {
      const back = blast || game
      blast = null
      home()
      if (back && ma > 1) travel(0, 1600, heading(0), 1.05)
      else {
        free = false
        follow(900)
      }
    } else if (cmd === 'dnEra') {
      blast = null
      if (id) home()
      travel(eras[arg].at, 3000, heading(eras[arg].at))
    } else if (cmd === 'dnPlay') {
      if (!playing && (id || game || blast)) home()
      blast = null
      play(!playing)
    } else if (cmd === 'dnToday') travel(0, 2600, d.sites[spot], 1.75)
    else if (cmd === 'dnThen') travel(d.age, 2600, place(d.sites[spot], d.age), 1.75)
    else if (cmd === 'dnSite') focus(arg)
    else if (cmd === 'dnHop') hop(animals.find((m) => m.d === d))
    else if (cmd === 'dnGame') start()
    else if (cmd === 'dnNext') {
      if (++game.n > 4) finish()
      else round()
    } else if (cmd === 'dnImpact') impact()
    else if (cmd === 'dnAfter') {
      blast = null
      travel(0, 6500, [24, -80], 1.05)
    } else if (cmd === 'dnAbout') about()
    else if (cmd === 'dnLink')
      navigator.clipboard
        ?.writeText('https://martincerda17.github.io/meridiano/#dinos/' + id)
        .then(() => toast('Enlace copiado'))
        .catch(() => toast('No se pudo copiar el enlace'))
  }
  function escape() {
    if (id || game || from) handle('dnList')
    else return false
    return true
  }
  document.addEventListener('visibilitychange', wake)
  return {
    enter,
    leave,
    restore,
    handle,
    country,
    escape,
    controls,
    // La lista, sin nada corriendo y, si se pide, en el presente. La usa la guía antes de cada paso.
    calm(today) {
      play(false)
      trip = blast = game = null
      if (id || from || !panel.querySelector('.dnGrid')) home()
      if (today && ma > 0) travel(0, 1400)
      free = false
      follow(900)
    },
    center() {
      const d = byID[id]
      if (d) G.aim(...place(d.sites[spot]), 1.75)
      else {
        free = false
        follow(700)
      }
    },
    get active() {
      return active
    },
    // Hay una ficha, un juego o un país abierto encima de la lista.
    get deep() {
      return !!(id || game || from)
    },
    // Para las pruebas.
    look: () => ({
      ...{ id, ma, trip: !!trip, blast: !!blast, game, animals, guess, doors },
      // Lo que ocupa cada nombre que se lee y hasta dónde llega cada figura.
      tags: animals.filter((m) => m.box && !m.solo && m.name > 0.5).map((m) => [short(m.d), m.u + m.dx - m.text / 2, m.v + m.dy + 2, m.u + m.dx + m.text / 2, m.v + m.dy + 16]),
      edge: animals.filter((m) => m.box && !m.solo).map((m) => [short(m.d), m.box[0], m.box[2]]),
      ready: Object.values(sheets).filter(Boolean).length,
      at: blast?.p,
      sites: byID[id]?.sites.map(({ 2: name, at, box }) => ({ name, at, box })) || [],
      spot,
    }),
  }
}
