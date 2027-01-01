import { CalendarDays, ChevronLeft, ChevronRight, Globe2, Link, Pause, Play, RotateCcw, X } from 'lucide'
import { notes, region, zonal } from './territorios.js'
import { clamp, dot, vec } from './mapa.js'

// Todas las historias del atlas en un mismo mapa. Cada una lleva su color, sus años y los contornos
// que la describen: [desde, contorno]. Un contorno vacío deja solo la marca de su ciudad de referencia
// porque el mapa disponible queda lejos de esa fecha.
const course = {
  sumeria: ['#ff9b6a', -3500, -2004, [[-3500, 31.32, 45.64]], [[-3500, 'su']]],
  egipto: [
    '#ffd24a',
    -3100,
    -30,
    [
      [-3100, 29.85, 31.25],
      [-1550, 25.7, 32.65],
      [-1070, 29.85, 31.25],
      [-331, 31.2, 29.9],
    ],
    [
      [-3100, 'eg'],
      [-1457, 'eg2'],
      [-1180, 'eg'],
    ],
  ],
  grecia: ['#59c5ff', -734, -338, [[-734, 37.98, 23.73]], [[-734, 'gr'], [-404, 'gr2']]],
  persa: ['#c18dff', -550, -331, [[-550, 29.94, 52.89]], [[-550, 'pe1'], [-539, 'pe2'], [-525, 'pe']]],
  romano: [
    '#ff6f61',
    -400,
    1453,
    [
      [-400, 41.89, 12.49],
      [330, 41.01, 28.96],
    ],
    [
      [-400, 'r0'],
      [-300, ''],
      [-146, 'r1'],
      [-50, 'r2'],
      [43, 'r3'],
      [117, 'r4'],
      [118, 'r3'],
      [395, 'ro+re'],
      [440, 're'],
      [476, 'r5'],
      [636, ''],
    ],
  ],
  maya: [
    '#46e08d',
    -300,
    1697,
    [
      [-300, 17.22, -89.62],
      [950, 20.68, -88.57],
      [1450, 16.93, -89.89],
    ],
    [
      [-300, 'my'],
      [950, 'my2'],
    ],
  ],
  han: [
    '#ff8fb1',
    -202,
    220,
    [
      [-202, 34.3, 108.9],
      [25, 34.72, 112.6],
    ],
    [
      [-202, 'ha'],
      [-111, 'ha2'],
      [25, 'ha3'],
    ],
  ],
  mongol: [
    '#5fd9ee',
    1206,
    1368,
    [
      [1206, 47.2, 102.83],
      [1271, 39.92, 116.4],
    ],
    [
      [1206, 'm06'],
      [1215, 'm15'],
      [1220, 'm20'],
      [1227, 'm27'],
      [1234, 'm34'],
      [1241, 'm41'],
      [1258, 'm58'],
      [1271, 'yu+ch+or+il'],
      [1335, 'yu+ch+or'],
    ],
  ],
  mali: [
    '#ffe875',
    1235,
    1600,
    [[1235, 12.6, -8]],
    [
      [1235, 'ma1200'],
      [1270, 'ma1300'],
      [1360, 'ma1400'],
      [1440, 'ma1500'],
    ],
  ],
  mexica: [
    '#ff9438',
    1325,
    1521,
    [[1325, 19.43, -99.13]],
    [
      [1325, 'mx0'],
      [1480, 'mx'],
    ],
  ],
  otomano: [
    '#b592ff',
    1326,
    1922,
    [
      [1326, 40.19, 29.06],
      [1453, 41.01, 28.96],
    ],
    [
      [1326, 'o26'],
      [1370, ''],
      [1400, 'o53'],
      [1517, 'o1530'],
      [1600, 'o1650'],
      [1774, ''],
      [1830, 'o1878'],
      [1913, 'o1914'],
      [1920, 'o20'],
    ],
  ],
  inca: [
    '#ff7ccd',
    1438,
    1572,
    [
      [1438, -13.52, -71.97],
      [1537, -12.9, -73.2],
    ],
    [
      [1438, 'in0'],
      [1463, 'in1'],
      [1493, 'in'],
      [1533, ''],
    ],
  ],
  espanol: [
    '#ff6868',
    1492,
    1956,
    [
      [1492, 39.86, -4.02],
      [1561, 40.42, -3.7],
    ],
    [
      [1492, 'es'],
      [1521, 'es1'],
      [1533, 'es33'],
      [1545, 'es45'],
      [1571, 'es2'],
      [1763, 'es3'],
      [1821, 'es4'],
      [1898, 'es5'],
    ],
  ],
  caral: ['#e8c07a', -3000, -1800, [[-3000, -10.89, -77.52]], [[-3000, 'cr1'], [-1900, 'cr3']]],
  indo: ['#7fd06a', -3300, -1900, [[-3300, 30.63, 72.86], [-2600, 27.33, 68.14]], [[-3300, 'id0'], [-2600, 'id1'], [-1950, 'id3']]],
  minoica: ['#6fc4ff', -1900, -1350, [[-1900, 35.3, 25.16]], [[-1900, 'mi1+mi2'], [-1700, 'mi1+mi3'], [-1450, 'mi1'], [-1400, 'mi4']]],
  olmeca: ['#4fd6b0', -1600, -400, [[-1600, 17.75, -94.76], [-900, 18.1, -94.04]], [[-1600, 'ol1'], [-1200, 'ol2'], [-420, 'ol4']]],
  cartago: ['#c08cff', -814, -146, [[-814, 36.85, 10.32]], [[-814, 'ca1'], [-510, 'ca2'], [-237, 'ca3'], [-220, 'ca4'], [-206, 'ca5']]],
  maurya: ['#ffa94d', -321, -185, [[-321, 25.61, 85.13]], [[-321, 'mu1'], [-303, 'mu2'], [-261, 'mu3'], [-200, 'mu4']]],
  teotihuacan: ['#ff8a5c', -100, 650, [[-100, 19.69, -98.84]], [[-100, 'te1'], [150, 'te2'], [550, 'te1']]],
  aksum: ['#e3d45c', 50, 750, [[50, 14.12, 38.73]], [[50, 'ak1'], [270, 'ak2'], [525, 'ak2+ak5'], [570, 'ak2'], [615, 'ak1']]],
  abasi: ['#4fd0a5', 747, 1258, [[747, 37.66, 62.19], [762, 33.32, 44.37]], [[747, 'ab1'], [750, 'ab2'], [836, 'ab3'], [892, 'ab5'], [945, 'ab4'], [1160, 'ab5']]],
  vikingos: [
    '#8fb8ff', 793, 1066, [[793, 59.34, 17.55]],
    [[793, 'vk1'], [840, 'vk1+vk2'], [865, 'vk1+vk2+vk3'], [874, 'vk1+vk2+vk3+vk4'], [954, 'vk1+vk2+vk4'], [985, 'vk1+vk2+vk4+vk5'], [1016, 'vk1+vk2+vk4+vk5+vk6+vk7'], [1035, 'vk1+vk4+vk5']],
  ],
  polinesia: [
    '#5fe0e6', -850, 1756, [[-850, -21.15, -175.13], [1050, -16.84, -151.36]],
    [[-850, 'po1'], [1050, 'po1+po2'], [1100, 'po1+po2+po3+po4'], [1220, 'po1+po2+po3+po4+po5'], [1270, 'po1+po2+po3+po4+po5+po6']],
  ],
  purepecha: ['#e98bd0', 1350, 1530, [[1350, 19.62, -101.57]], [[1350, 'pu1'], [1450, 'pu2'], [1460, 'pu3']]],
  omeya: [
    '#b5e655',
    661,
    1031,
    [[661, 33.51, 36.31], [744, 36.86, 39.03], [756, 37.88, -4.78]],
    [
      [661, 'om1'], [670, 'om2'], [683, 'om1'], [698, 'om2'], [709, 'om3'], [719, 'om3+om4'], [750, 'om4'], [756, 'om5'], [929, 'om6+om7'],
      [1013, 'om8'],
    ],
  ],
  jemer: [
    '#ffb0c8',
    802,
    1431,
    [[802, 13.61, 104.11], [877, 13.33, 103.97], [889, 13.41, 103.87], [928, 13.78, 104.55], [944, 13.41, 103.87], [1431, 11.56, 104.92]],
    [[802, 'je3'], [889, 'je1'], [1050, 'je2'], [1203, 'je2+je5'], [1220, 'je2'], [1290, 'je6'], [1400, 'je4']],
  ],
  alejandro: [
    '#c4e86b',
    -359,
    -146,
    [[-359, 40.76, 22.52], [-331, 32.54, 44.42], [-321, 40.76, 22.52]],
    [[-359, 'al1'], [-338, 'al2'], [-332, 'al3'], [-326, 'alx'], [-301, 'alk+all+alp+als'], [-281, 'al1'], [-168, '']],
  ],
  mogoles: [
    '#ffb43d',
    1526,
    1857,
    [[1526, 27.18, 78.02], [1571, 27.094, 77.668], [1585, 31.59, 74.31], [1598, 27.18, 78.02], [1648, 28.656, 77.241]],
    [[1526, 'mo1'], [1540, ''], [1555, 'mo1'], [1575, 'mo2'], [1600, 'moa'], [1687, 'mog'], [1739, 'mo5'], [1803, 'mo6']],
  ],
  britanico: [
    '#63a8ff',
    1607,
    1997,
    [[1607, 51.51, -0.12]],
    [
      [1607, 'uk0'],
      [1730, 'uk57'],
      [1783, 'uk83'],
      [1840, 'uk58'],
      [1900, 'uk2+ukd'],
      [1920, 'uk2+ukd+ukm'],
      [1947, 'uk4'],
      [1965, 'uk5'],
    ],
  ],
}
const at = (steps, y) => steps.findLast((s) => s[0] <= y)
// La regla dedica más espacio a los siglos con más historias.
const knots = [
  [-3500, 0],
  [-1000, 0.17],
  [-600, 0.24],
  [500, 0.49],
  [1200, 0.58],
  [1600, 0.8],
  [2000, 1],
]
function pos(y) {
  const i = clamp(knots.findIndex((k) => k[0] >= y) - 1, 0, knots.length - 2),
    [a, b] = [knots[i], knots[i + 1]]
  return a[1] + ((y - a[0]) / (b[0] - a[0])) * (b[1] - a[1])
}
function when(p) {
  const i = clamp(knots.findIndex((k) => k[1] >= p) - 1, 0, knots.length - 2),
    [a, b] = [knots[i], knots[i + 1]],
    y = Math.round(a[0] + ((p - a[1]) / (b[1] - a[1])) * (b[0] - a[0]))
  return y || 1 // No existe el año cero.
}
const FROM = -3500,
  TO = 1997
const moments = [
  [-2550, 'Pirámides y Sumeria'],
  [-480, 'Griegos y persas'],
  [-250, 'Cartago y los mauryas'],
  [117, 'Roma y los Han'],
  [900, 'Vikingos y abasíes'],
  [1260, 'Mongoles y Malí'],
  [1500, 'Mexicas e incas'],
  [1783, 'España y Gran Bretaña'],
  [1920, 'Tras la Gran Guerra'],
]

export function centuries({ G, $, I, b, icon, atlas, lands, march, chart, mini, lens, year, date, open, write }) {
  const panel = $('panel'),
    bar = $('viaje'),
    stories = atlas.filter((a) => course[a.id]),
    events = atlas
      .flatMap((a) => a.trip.map((e) => ({ a, e })))
      .sort((p, q) => p.e.year - q.e.year)
  // Carriles de la regla: dos historias simultáneas nunca comparten renglón.
  const lanes = [],
    lane = {}
  for (const a of [...stories].sort((p, q) => course[p.id][1] - course[q.id][1])) {
    const [, from, to] = course[a.id]
    let k = lanes.findIndex((end) => end < pos(from) - 0.006)
    if (k < 0) k = lanes.length
    lanes[k] = pos(to)
    lane[a.id] = k
  }
  let active = false,
    y = 1500,
    live = [],
    seen = '',
    drawn = '',
    targets = [],
    playing = false,
    raf = 0,
    hold = 0,
    p = 0,
    before = 0,
    rate = 1,
    look = 0

  const button = (cmd, img, title, cls = 'hxRound', n = 17) => icon(cmd, img, title, cls, n)
  const alive = (t) => stories.filter((a) => t >= course[a.id][1] && t <= course[a.id][2])
  const shapes = (a, t = y) => (at(course[a.id][4], t)?.[1] || '').split('+').filter(Boolean)
  const seat = (a, t = y) => at(course[a.id][3], t).slice(1)
  const latest = (a) => a.trip.findLast((e) => e.year <= y) || a.trip[0]

  function set(value, quick = false) {
    y = clamp(Math.round(value) || 1, FROM, TO)
    live = alive(y)
    const parts = live.flatMap((a) => shapes(a).map((id) => [id, course[a.id][0]])),
      now = events.findLast((x) => x.e.year <= y),
      mark = live.map((a) => a.id + latest(a).year + shapes(a)).join() + now.e.year
    $('hxYr').textContent = year(y)
    const input = $('hxRange')
    if (document.activeElement !== input || !quick) input.value = pos(y) * 1000
    input.setAttribute('aria-valuetext', 'Año ' + year(y) + ' · ' + live.map((a) => a.name).join(', '))
    bar.style.setProperty('--pos', pos(y) * 100 + '%')
    const h = $('hxBig')
    if (h) h.textContent = year(y)
    if (mark === seen) return
    seen = mark
    for (const el of bar.querySelectorAll('.hxLanes i')) el.classList.toggle('lit', live.some((a) => a.id === el.dataset.id))
    $('hxMiniTitle').textContent = date(now.e) + ' · ' + now.e.title
    list()
    const map = parts.join()
    if (map !== drawn) {
      drawn = map
      lands.show(parts)
      chart(parts)
    }
    G.paint()
    return now
  }
  const link = () => write('#historia/mundo/' + y)
  function list() {
    const next = events.find((x) => x.e.year > y),
      count = live.length
    $('hxCount').textContent = !count
      ? 'Ninguna historia del atlas en esta fecha'
      : count === 1
        ? 'Una historia del atlas'
        : count + ' historias al mismo tiempo'
    $('hxEras').innerHTML = live
      .map((a) => {
        const e = latest(a),
          note = shapes(a).map(notes).filter(Boolean),
          mano = shapes(a).some(zonal)
        return b(
          'hxGo:' + a.id,
          `<img alt="" loading="lazy" style="object-position:${lens[a.id] || '50% 50%'}" src="${mini(a)}"><span><strong>${a.name}</strong><small>${date(e)} · ${e.title}</small><em>${shapes(a).length ? mano ? (note.length > 2 ? 'Zonas aproximadas, dibujadas a mano' : note.join(' · ') + ' · zona aproximada') : (note.length > 2 ? 'Contornos hacia ' + (a.id === 'alejandro' ? '300 a. C.' : y < 1300 || a.id === 'mongol' ? 1279 : 1920) : note.join(' · ')) : 'Sin contorno cercano a esta fecha. Se marca su ciudad de referencia.'}</em></span>${I(ChevronRight, 16)}`,
          'hxEraRow',
          'Abrir ' + a.name,
        ).replace('<button', `<button style="--h:${course[a.id][0]}"`)
      })
      .join('')
    $('hxNextUp').innerHTML = next
      ? b('hxYear:' + next.e.year, `<small>Lo que sigue · ${date(next.e)}</small><strong>${next.e.title}</strong><span>${next.a.name}</span>`, 'hxNextUp')
      : ''
    for (const el of panel.querySelectorAll('.hxMoments button')) el.classList.toggle('sel', +el.dataset.do.split(':')[1] === y)
  }
  function ui() {
    panel.innerHTML = `<div class="hxHeader hxWorldHead"><div class="hxHeaderNav">${b('hxMenu', I(Globe2, 15) + 'El mundo en el año…', 'hxBreadcrumb')}${button('hxLink', Link, 'Copiar enlace') + icon('explore', X, 'Volver al atlas', 'hxRound', 18)}</div>
      <h1 id="hxBig">${year(y)}</h1><strong id="hxCount"></strong></div>
      <div class="hxBody"><div class="hxMoments">${moments.map(([t, name]) => b('hxYear:' + t, `<small>${year(t)}</small>${name}`)).join('')}</div>
      <div id="hxEras"></div><div id="hxNextUp"></div>
      <p class="hxFine">El mapa reúne las ${stories.length} historias de este atlas. En cada fecha existían muchos otros pueblos y Estados. Los contornos son aproximados.</p></div>`
    panel.scrollTop = 0
    const bands = stories
      .map((a) => {
        const [tone, from, to] = course[a.id]
        return `<i data-id="${a.id}" title="${a.name}" style="--h:${tone};left:${pos(from) * 100}%;width:${Math.max(0.6, (pos(to) - pos(from)) * 100)}%;top:${(lane[a.id] / lanes.length) * 100}%;height:${100 / lanes.length}%"></i>`
      })
      .join('')
    bar.innerHTML = `<span class="hxMiniTitle" id="hxMiniTitle"></span><div class="hxTime hxAges">
      <div class="hxTimeHead"><div>${I(CalendarDays, 15)}<strong id="hxYr"></strong></div>
      <div>${button('hxPrev', ChevronLeft, 'Hecho anterior')}${button('hxPlay', Play, 'Recorrer la historia', 'hxRound run', 16)}${button('hxNext', ChevronRight, 'Hecho siguiente')}</div>
      <div>${b('hxSpeed', rate + '×', 'hxRate', 'Velocidad') + button('hxAgain', RotateCcw, 'Volver al inicio')}</div></div>
      <div class="hxSlider"><div class="hxLanes">${bands}</div><b class="hxNeedle"></b>
      <input type="range" min="0" max="1000" step="1" id="hxRange" aria-label="Elegir el año">
      <div class="hxTicks">${[-3500, -1000, -500, 1, 500, 1200, 1500, 1800, 2000].map((t) => `<span style="left:${pos(t) * 100}%">${t === 1 ? '1' : year(t)}</span>`).join('')}</div></div></div>`
    $('hxRange').oninput = (e) => {
      play(false)
      set(when(+e.target.value / 1000), true)
      link()
    }
    seen = drawn = ''
  }
  function play(v) {
    if (playing === v) return
    playing = v
    const el = bar.querySelector('[data-do=hxPlay]')
    if (el) {
      el.innerHTML = I(v ? Pause : Play, 16)
      el.title = v ? 'Pausar' : 'Recorrer la historia'
      el.setAttribute('aria-label', el.title)
    }
    cancelAnimationFrame(raf)
    // Al detenerse, la dirección pasa a la del año que se ve: es la que copia el botón de enlace.
    if (!v) return link()
    if (y >= TO) set(FROM)
    p = pos(y)
    before = performance.now()
    hold = 0
    raf = requestAnimationFrame(run)
  }
  // El recorrido se detiene un momento en cada hecho y gira hacia él si quedó del otro lado.
  function run(t) {
    if (!playing || !active) return
    const dt = Math.min(60, t - before)
    before = t
    if (t > hold && !document.hidden) {
      const target = p + (dt * rate) / 52000,
        stop = events.find((x) => x.e.year > y && pos(x.e.year) <= target)
      if (stop) {
        p = pos(stop.e.year)
        set(stop.e.year, true)
        flash(stop, t)
        hold = t + 1150 / rate
      } else {
        p = target
        set(when(p), true)
      }
      if (p >= pos(TO)) {
        play(false)
        return
      }
    }
    raf = requestAnimationFrame(run)
  }
  function flash({ a, e }, t = performance.now()) {
    march.set(null, [e.lat, e.lon], course[a.id][0])
    const [, , z] = G.view.xy([e.lat, e.lon])
    if (z < 0.42 && t > look) {
      look = t + 1500
      G.aim(clamp(e.lat * 0.62, -30, 38), e.lon, 1.04, 1250)
    }
  }
  // La vista que muestra más historias a la vez. Las del otro lado del planeta no cuentan.
  function widest() {
    const seats = live.map((a) => vec(seat(a)))
    let view = [18, G.state().lon],
      top = 0
    for (let lon = -180; lon < 180; lon += 5)
      for (const lat of [-10, 2, 14, 26]) {
        const eye = vec([lat, lon]),
          score = seats.reduce((sum, p) => sum + clamp((dot(eye, p) - 0.1) / 0.6, 0, 1) + dot(eye, p) * 0.02, 0)
        if (score > top) {
          top = score
          view = [lat, lon]
        }
      }
    return view
  }
  function jump(value, wide) {
    play(false)
    set(value)
    const now = events.findLast((x) => x.e.year <= y)
    look = wide ? Infinity : 0
    if (now.e.year === y) flash(now)
    look = 0
    if (wide) G.aim(...widest(), 1, 1100)
    link()
  }

  // Nombres sobre el mapa
  function project({ w, h, xy, sprite, stamp, measure }) {
    targets = []
    const used = [],
      font = '650 12.5px Inter'
    for (const a of live) {
      const [u, v, z] = xy(seat(a))
      if (z < 0.06 || u < 6 || u > w - 6 || v < 6 || v > h - 6) continue
      const tone = course[a.id][0],
        tw = measure(a.name, font, '0px') + 20,
        th = 25
      stamp(
        sprite('sede' + tone, 20, 20, (k) => {
          k.beginPath()
          k.arc(10, 10, 5, 0, 7)
          k.fillStyle = tone
          k.fill()
          k.lineWidth = 2.2
          k.strokeStyle = '#fffaf0'
          k.stroke()
        }),
        u - 10,
        v - 10,
      )
      for (const [x0, y0] of [
        [u - tw / 2, v - 11 - th],
        [u - tw / 2, v + 12],
        [u + 12, v - th / 2],
        [u - 12 - tw, v - th / 2],
      ]) {
        const x = clamp(x0, 5, w - tw - 5)
        if (y0 < 4 || y0 + th > h - 4 || used.some((q) => x < q[2] + 4 && x + tw > q[0] - 4 && y0 < q[3] + 3 && y0 + th > q[1] - 3)) continue
        stamp(
          sprite('era' + a.id, tw, th, (k) => {
            k.beginPath()
            k.roundRect(0.5, 0.5, tw - 1, th - 1, 8)
            k.fillStyle = '#071523ea'
            k.fill()
            k.strokeStyle = tone + 'a0'
            k.stroke()
            k.font = font
            k.fillStyle = tone
            k.textAlign = 'center'
            k.fillText(a.name, tw / 2, th / 2 + 0.5)
          }),
          x,
          y0,
        )
        const box = [x, y0, x + tw, y0 + th]
        used.push(box)
        targets.push({ box, a })
        break
      }
    }
  }
  function hit(u, v) {
    let a = targets.find(({ box: q }) => u >= q[0] && u <= q[2] && v >= q[1] && v <= q[3])?.a
    if (!a) {
      const at = G.where(u, v)
      if (at) a = live.findLast((x) => shapes(x).some((id) => region(id)?.contains(at[1], at[0])))
    }
    return a && { tip: a.name + ' · ' + date(latest(a)) + ' · ' + latest(a).title, a }
  }
  const go = (a) => open(a, a.trip.indexOf(latest(a)))
  return {
    get active() {
      return active
    },
    enter(value = y) {
      active = true
      document.body.classList.add('ages')
      document.body.style.setProperty('--epoch', '#f3c478')
      G.overlay(project, hit, (t) => go(t.a))
      ui()
      march.set(null, null, '#f3c478')
      set(value)
      link()
      G.aim(...widest(), 1, 1100)
    },
    leave() {
      if (!active) return
      play(false)
      active = false
      document.body.classList.remove('ages')
    },
    refresh() {
      seen = drawn = ''
      set(y)
    },
    pause: () => play(false),
    chart: () => chart(live.flatMap((a) => shapes(a).map((id) => [id, course[a.id][0]]))),
    center: () => G.aim(...widest(), 1, 800),
    handle(cmd, arg) {
      if (cmd === 'hxPlay') play(!playing)
      else if (cmd === 'hxSpeed') {
        rate = rate === 1 ? 1.5 : rate === 1.5 ? 2 : rate === 2 ? 0.5 : 1
        bar.querySelector('[data-do=hxSpeed]').textContent = rate + '×'
      } else if (cmd === 'hxPrev') jump(events.findLast((x) => x.e.year < y)?.e.year ?? FROM)
      else if (cmd === 'hxNext') jump(events.find((x) => x.e.year > y)?.e.year ?? TO)
      else if (cmd === 'hxAgain') jump(FROM)
      else if (cmd === 'hxYear') jump(+arg, moments.some(([t]) => t === +arg))
      else if (cmd === 'hxGo') go(stories.find((a) => a.id === arg))
      else return false
      return true
    },
    // Para las pruebas.
    look: () => ({ year: y, live: live.map((a) => a.id), entero: lands.entero(), playing, course, pos, when }),
  }
}
