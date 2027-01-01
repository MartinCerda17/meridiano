import { motor, PHOTO } from './motor.js'
import { unpack, strokes, graticule, View, rad, clamp } from './mapa.js'
import { ancient } from './placas.js'
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches
const $ = (id) => document.getElementById(id)
export const center = (c) => (c.id === 'CHL' ? [-18, -65] : c.p)
// Colores con opacidad en el formato de la tarjeta gráfica.
export const ink = (hex) => [1, 3, 5, 7].map((i) => (hex.length > i ? parseInt(hex.slice(i, i + 2), 16) / 255 : 1))
export const land = unpack(D.map)
// Lo más lejos que se ve el globo antes de que empiece a resistirse.
const FAR = 0.68

export function globe(select, renderLegend) {
  const node = $('view'),
    out = $('labels'),
    ctx = out.getContext('2d'),
    small = Math.min(innerWidth, innerHeight) < 700,
    M = motor($('planet')),
    view = new View()
  const { countries: C } = D,
    byID = new Map(
      Object.values(C)
        .filter((x) => x.num)
        .map((c) => [c.num, c.id]),
    ),
    lookup = {}
  for (const r of land.countries) {
    r.code =
      byID.get(r.id) ||
      { Kosovo: 'UNK', 'N. Cyprus': 'CYP', Somaliland: 'SOM', 'Indian Ocean Ter.': 'AUS' }[r.name]
    if (r.code) (lookup[r.code] ??= []).push(r)
  }
  const items = Object.values(C).sort((a, b) => b.area - a.area),
    tiny = items.filter((c) => c.area < 30000)

  // Dos versiones de las fronteras: la vista completa no necesita los 80 mil puntos.
  const grid = M.lines(graticule()),
    coarse = M.lines(strokes(land.arcs, 3.2e-4))
  let detailed = null

  let w,
    h,
    x,
    y,
    R,
    base,
    zoom = 1,
    lat = -18,
    lon = -65,
    active = 'CHL',
    hover = '',
    layer = '',
    showNames = true,
    historical = false,
    fly = null,
    glide = null,
    guide = null,
    drag = null,
    vel = [0, 0],
    rotating = false,
    raf = 0,
    prev = 0,
    dirty = false,
    labels = [],
    dpr = 1
  // Valores que se acercan poco a poco a su meta. Así ninguna capa aparece de golpe.
  const now = { listo: 0, thematic: 0, capa: 0, border: 1, sel: 0, hot: 0, flash: 0, air: 0, costa: 0, div: 0, part: 0, liga: 0, malla: 1 },
    goal = { listo: 0, thematic: 0, capa: 0, border: 1, sel: 1, hot: 0, flash: 0, air: 1, costa: 0, div: 0, part: 0, liga: 0, malla: 1 },
    pace = { listo: 420, thematic: 150, capa: 150, border: 120, sel: 90, hot: 45, flash: 420, air: 300, costa: 90, div: 260, part: 130, liga: 110, malla: 260 }

  // Centro y radio del globo en su lugar de siempre.
  const seat = (mobile) => [
    w * 0.5 + (mobile ? 0 : Math.min(17, w * 0.019)),
    h * (mobile ? 0.51 : 0.49),
    Math.min(w * (mobile ? 0.454 : 0.446), h * (mobile ? 0.434 : 0.439)),
  ]
  function resize() {
    w = node.clientWidth
    h = node.clientHeight
    dpr = Math.min(2, Math.max(1.3, window.devicePixelRatio))
    const mobile = innerWidth < 821
    ;[x, y, base] = seat(mobile)
    // En pantallas grandes el mapa sigue por detrás de la ficha y de las barras.
    const frame = mobile ? node : node.parentElement
    let W = Math.max(w, frame.clientWidth),
      H = Math.max(h, frame.clientHeight)
    // En un vuelo los lienzos se acomodan a la ventana completa y se mide desde su esquina.
    if (trip) [W, H] = [innerWidth, innerHeight]
    const corner = trip ? node.getBoundingClientRect() : null
    for (const el of [$('planet'), out, $('fauna')]) el.style.translate = corner ? -corner.left + 'px ' + -corner.top + 'px' : ''
    $('planet').style.width = W + 'px'
    $('planet').style.height = H + 'px'
    M.size(W, H, dpr)
    full = [W, H]
    if (out.width !== Math.round(w * dpr) || out.height !== Math.round(h * dpr)) {
      out.width = Math.round(w * dpr)
      out.height = Math.round(h * dpr)
    }
    sprites.clear()
    if (trip) hold(trip.at)
    paint()
  }
  let full = [1, 1]

  // ---------- más allá del mapa ----------
  // En el tope de lejanía el globo se resiste, como una liga. «liga» va de 0 a 1 y al llegar a 1 el globo se suelta.
  // Nadie se va sin querer: el primer jalón solo avisa, y hace falta otro, ya con el aviso a la vista.
  const LIGA = 0.62
  let outside = null, // { puede(), estira(k), suelta() }, de quien usa el globo
    strain = 0, // lo jalado de más, en la misma escala que el acercamiento
    armed = false,
    told = -1e9,
    shown = 0,
    rest = 0
  const target = () => (innerWidth < innerHeight ? innerWidth * 0.3 : innerHeight * 0.17),
    squeeze = () => 1 - (1 - clamp(target() / (base * FAR), 0.74, 0.9)) * now.liga * (2 - now.liga),
    warned = () => performance.now() - told < 7000
  function pull(more, hold = 650) {
    if (!outside?.puede() || trip) return false
    if (!warned()) {
      told = performance.now()
      armed = false
    }
    strain = Math.max(0, strain + more)
    if (!armed) strain = Math.min(strain, LIGA * 0.45)
    goal.liga = Math.min(1, strain / LIGA)
    clearTimeout(rest)
    rest = setTimeout(relax, hold)
    wake()
    if (strain >= LIGA) {
      clearTimeout(rest)
      outside.suelta()
    }
    return true
  }
  function relax() {
    clearTimeout(rest)
    strain = goal.liga = 0
    armed = false
    wake()
  }
  // Vuelos de pantalla completa: además de girar y cambiar de tamaño, el globo cambia de lugar.
  // «u» y «v» son el centro y «R» el radio, en pixeles de la ventana.
  let trip = null
  function spot() {
    const r = trip ? { left: 0, top: 0 } : node.getBoundingClientRect()
    return { lat, lon, u: r.left + x, v: r.top + y, R: base * zoom * squeeze() }
  }
  function hold(at) {
    trip.at = at
    lat = at.lat
    lon = at.lon
    x = at.u
    y = at.v
    zoom = at.R / base
    now.liga = goal.liga = strain = 0
    dirty = true
  }
  // Va de «from» a «to» y se queda ahí hasta que alguien llame a «home». Cumple su promesa al llegar.
  function voyage(to, { from = spot(), ms = 1200, curve = (k) => k * k * (3 - 2 * k) } = {}) {
    vel = [0, 0]
    fly = glide = guide = drag = null
    rotating = false
    const turn = ((((to.lon - from.lon) % 360) + 540) % 360) - 180
    return new Promise((done) => {
      // El reloj empieza con el primer cuadro: la página puede estar preparada desde antes de que alguien la vea.
      trip = { from, at: from, to: { ...to, lon: from.lon + turn }, ms: reduce ? 1 : ms, curve, t: 0, done }
      resize()
    })
  }
  function sail(t) {
    if (!trip.done) return
    trip.t ||= t
    const { from: a, to: b, curve } = trip,
      k = clamp((t - trip.t) / trip.ms, 0, 1),
      q = curve(k),
      mix = (i) => a[i] + (b[i] - a[i]) * q
    hold({ lat: mix('lat'), lon: mix('lon'), u: mix('u'), v: mix('v'), R: a.R * (b.R / a.R) ** q })
    if (k === 1) {
      const { done } = trip
      trip.done = null
      done()
    }
  }
  // En dónde queda el globo, en la ventana: pequeño y al centro, o en su lugar de siempre.
  const tucked = () => ({ u: innerWidth / 2, v: innerHeight / 2, R: target() })
  function usual(z = 1) {
    const r = node.getBoundingClientRect()
    ;[w, h] = [node.clientWidth, node.clientHeight]
    const [a, b, size] = seat(innerWidth < 821)
    return { u: r.left + a, v: r.top + b, R: size * z }
  }
  // Para irse, el mapa se quita sus líneas y queda solo la Tierra; al volver las recupera.
  function bare(on) {
    goal.malla = on ? 0 : 1
    goal.border = on || historical ? 0 : 1
    goal.sel = on ? 0 : 1
    wake()
  }
  // De vuelta al mapa de siempre, sin rastro del vuelo.
  function home(z = 1) {
    trip = null
    relax()
    bare(false)
    now.liga = 0
    vel = [0, 0]
    fly = glide = guide = drag = null
    zoom = clamp(z, FAR, 18)
    resize()
  }

  // Recortes de países: relleno y contorno se preparan una vez y se guardan.
  const areas = new Map(),
    pad = 3
  const paper = document.createElement('canvas'),
    pen = paper.getContext('2d')
  // Une regiones en una textura. «parts» es [[región, color], …]. Con «inside» se recortan con la costa de
  // esas otras regiones y «grow» las ensancha antes, en grados: así dos mapas de distinto detalle encajan
  // sin dejar una orilla vacía. «minus» quita a los vecinos lo que creció de más.
  function area(parts, { most = 2048, sharp = 230, inside, minus = [], grow = 0, edges = true } = {}) {
    let box
    const placed = parts.map(([r, color]) => {
      const m0 = (r.zona?.orilla ?? 0) * 1.6 + grow,
        b = [r.box[0] - m0 * 1.3, r.box[1] - m0, r.box[2] + m0 * 1.3, r.box[3] + m0]
      let shift = 0
      if (box) shift = Math.round(((box[0] + box[2]) / 2 - (b[0] + b[2]) / 2) / 360) * 360
      const m = [b[0] + shift, b[1], b[2] + shift, b[3]]
      box = box
        ? [Math.min(box[0], m[0]), Math.min(box[1], m[1]), Math.max(box[2], m[2]), Math.max(box[3], m[3])]
        : m
      return [r, color, shift]
    })
    if (!box) return null
    const [W, S, E, N] = box,
      wide = Math.min(360, Math.max(0.02, E - W)),
      tall = Math.max(0.02, N - S),
      squash = clamp(Math.cos(((N + S) / 2) * rad), 0.3, 1),
      k = Math.min(sharp, (most - pad * 2) / Math.max(wide * squash, tall)),
      cw = Math.ceil(wide * squash * k) + pad * 2,
      ch = Math.ceil(tall * k) + pad * 2,
      sx = (cw - pad * 2) / wide,
      sy = (ch - pad * 2) / tall
    paper.width = cw
    paper.height = ch
    const cut = (list) => {
      pen.beginPath()
      for (const r of list) {
        const shift = Math.round(((W + E) / 2 - (r.box[0] + r.box[2]) / 2) / 360) * 360
        r.trace(pen, W - pad / sx, N + pad / sy, sx, sy, shift)
      }
    }
    if (grow) {
      pen.lineWidth = grow * 2 * sy
      pen.lineJoin = 'round'
      for (const [r, color, shift] of placed) {
        pen.beginPath()
        r.trace(pen, W - pad / sx, N + pad / sy, sx, sy, shift)
        pen.strokeStyle = color
        pen.stroke()
      }
    }
    for (const [r, color, shift] of placed) {
      if (r.zona) {
        blot(r, color, W - pad / sx, N + pad / sy, sx, sy, shift)
        continue
      }
      pen.beginPath()
      r.trace(pen, W - pad / sx, N + pad / sy, sx, sy, shift)
      pen.fillStyle = color
      pen.fill('evenodd')
    }
    if (minus.length) {
      pen.globalCompositeOperation = 'destination-out'
      // Uno por uno: dos vecinos encimados no deben anularse.
      for (const r of minus) {
        cut([r])
        pen.fill('evenodd')
      }
    }
    if (inside) {
      pen.globalCompositeOperation = 'destination-in'
      cut(inside)
      pen.fill('evenodd')
    }
    pen.globalCompositeOperation = 'source-over'
    const tex = M.image(paper, { mips: true, flat: true }),
      points = edges ? strokes(placed.flatMap(([r]) => (r.zona ? [] : r.lines))) : []
    return {
      tex,
      box: [((W + E) / 2) * rad, (N + pad / sy) * rad, sx / (cw * rad), sy / (ch * rad)],
      lines: points.length ? M.lines(points) : null,
    }
  }
  // Una zona aproximada no tiene frontera: su orilla se difumina y sobre el mar casi se pierde.
  const wet = document.createElement('canvas'),
    brush = wet.getContext('2d'),
    mask = document.createElement('canvas'),
    soil = mask.getContext('2d')
  function blot(r, color, west, north, sx, sy, shift) {
    const { orilla, mar } = r.zona,
      far = 20000
    for (const c of [wet, mask]) {
      c.width = paper.width
      c.height = paper.height
    }
    // La tierra pasa completa; el mar, solo en parte.
    soil.globalAlpha = mar
    soil.fillRect(0, 0, mask.width, mask.height)
    soil.globalAlpha = 1
    soil.beginPath()
    for (const c of land.countries)
      for (const p of c.polygons)
        for (const turn of [-360, 0, 360]) {
          if (p.e + turn < west || p.w + turn > west + mask.width / sx || p.n < north - mask.height / sy || p.s > north) continue
          // Sin «closePath»: «fill» cierra cada anillo solo, y con todo el planeta costaba setenta milésimas.
          for (const ring of p.rings)
            for (let i = 0; i < ring.length; i += 2) soil[i ? 'lineTo' : 'moveTo']((ring[i] + turn - west) * sx, (north - ring[i + 1]) * sy)
        }
    soil.fill()
    // Solo se ve la sombra de la figura, que cae dentro del lienzo: así se difumina en cualquier navegador.
    brush.shadowColor = color
    brush.shadowBlur = orilla * sy * 1.5
    brush.shadowOffsetX = far
    brush.beginPath()
    r.trace(brush, west + far / sx, north, sx, sy, shift)
    brush.fill('evenodd')
    brush.shadowColor = 'transparent'
    brush.globalCompositeOperation = 'destination-in'
    brush.drawImage(mask, 0, 0)
    pen.globalAlpha = r.zona.fuerza ?? 1
    pen.drawImage(wet, 0, 0)
    pen.globalAlpha = 1
    wet.width = wet.height = mask.width = mask.height = 0
  }
  // Litoral exacto de lo que se ve. Se traza cuando el globo se detiene cerca de la superficie, en
  // rebanadas de cuatro milésimas para que no estorbe si alguien vuelve a mover el globo.
  const chart = document.createElement('canvas'),
    crayon = chart.getContext('2d')
  let shore = null,
    looked = '',
    waitShore = 0
  function coast() {
    if (R * dpr < PHOTO * 1.5) return
    const [W, H] = full,
      far = Math.hypot(Math.max(x, W - x), Math.max(y, H - y)),
      reach = Math.asin(Math.min(1, far / R)) / rad,
      turn = ((((lon - (shore?.lon ?? 0)) % 360) + 540) % 360) - 180
    // El trazo anterior todavía cubre la vista con suficiente detalle.
    if (
      shore &&
      R * dpr < shore.k * 2.6 &&
      Math.abs(lat - shore.lat) + reach < shore.tall &&
      Math.abs(turn) + reach / Math.cos(clamp(Math.abs(lat) + reach, 0, 80) * rad) < shore.wide
    )
      return
    const most = small ? 2048 : 3072,
      tall = Math.min(90, reach * 1.3),
      wide = Math.min(180, tall / Math.cos(clamp(Math.abs(lat) + tall * 0.6, 0, 78) * rad)),
      k = Math.min(R * dpr, most / (2 * tall * rad)),
      sy = k * rad,
      sx = Math.min(sy * Math.cos(clamp(Math.abs(lat), 0, 78) * rad), most / (2 * wide)),
      next = { lat, lon, tall, wide, k },
      west = lon - wide,
      north = lat + tall,
      jobs = []
    for (const r of land.countries) {
      const [w, s, e, n] = r.box
      if (n < lat - tall || s > north || (e - w < 350 && Math.cos((((w + e) / 2 - lon) * Math.PI) / 180) < Math.cos(Math.min(180, wide + (e - w) / 2) * rad))) continue
      for (const p of r.polygons)
        for (const shift of [-360, 0, 360])
          if (p.w + shift < lon + wide && p.e + shift > west && p.n > lat - tall && p.s < north)
            for (const ring of p.rings) jobs.push([ring, shift])
    }
    chart.width = Math.ceil(2 * wide * sx)
    chart.height = Math.ceil(2 * tall * sy)
    crayon.beginPath()
    let job = 0,
      at = 0
    function slice() {
      const until = performance.now() + 4
      while (job < jobs.length) {
        const [ring, shift] = jobs[job]
        let u = Infinity,
          v = 0
        for (; at < ring.length; at += 2) {
          // La siguiente rebanada retoma el mismo contorno donde se quedó.
          if (at && !(at & 255) && performance.now() > until) return (waitShore = setTimeout(slice))
          const a = (ring[at] + shift - west) * sx,
            b = (north - ring[at + 1]) * sy
          // Los puntos que caen en el mismo pixel no aportan nada.
          if (Math.abs(a - u) + Math.abs(b - v) < 0.8) continue
          if (at) crayon.lineTo(a, b)
          else crayon.moveTo(a, b)
          u = a
          v = b
        }
        crayon.closePath()
        job++
        at = 0
        if (performance.now() > until) return (waitShore = setTimeout(slice))
      }
      crayon.fill('evenodd')
      if (!shore) now.costa = 0
      shore = {
        ...next,
        tex: M.image(chart, { mips: true, flat: true, into: shore?.tex }),
        box: [next.lon * rad, north * rad, sx / (chart.width * rad), sy / (chart.height * rad)],
      }
      goal.costa = 1
      paint()
    }
    slice()
  }
  function release(a) {
    if (!a) return
    if (a.tex) M.gl.deleteTexture(a.tex)
    if (a.lines) M.drop(a.lines)
  }
  function nation(code) {
    if (areas.has(code)) {
      const a = areas.get(code)
      areas.delete(code)
      areas.set(code, a)
      return a
    }
    const a = lookup[code] ? area(lookup[code].map((r) => [r, '#fff'])) : null
    areas.set(code, a)
    if (areas.size > 14)
      for (const [k, old] of areas)
        if (k !== active && k !== hover && k !== code) {
          release(old)
          areas.delete(k)
          break
        }
    return a
  }

  // Estados y provincias del país elegido: un mosaico, sus fronteras interiores y el que está elegido.
  // Mientras se ve, lo que se toca dentro del país son sus divisiones. Se nombran «·» y su número.
  const GROW = 0.09
  let parts = null
  const split = () => (parts && parts.code === active && !historical && !scenario && !onProject && !(ma > 0) ? parts : null)
  // Lado aproximado en la pantalla de algo que mide «km2».
  const side = (km2) => (Math.sqrt(km2) * R) / 6371
  function forget(k) {
    if (!parts?.[k]) return
    release(parts[k])
    parts[k] = null
  }
  function divide(set, onPart) {
    if (parts) {
      M.drop(parts.lines)
      for (const k of ['all', 'one', 'over']) forget(k)
    }
    parts = null
    now.div = now.part = goal.div = goal.part = 0
    if (set) {
      parts = {
        ...set,
        onPart,
        all: area(set.list.map((d) => [d.region, d.color]), { inside: lookup[set.code], grow: GROW, edges: false }),
        lines: M.lines(strokes(set.inner)),
        one: null,
        over: null,
        chosen: -1,
        hover: -1,
      }
      goal.div = 1
    }
    seen.clear()
    clear()
  }
  function choose(i) {
    if (!parts || parts.chosen === i) return
    forget('one')
    parts.chosen = i
    now.part = goal.part = 0
    if (i >= 0) {
      const d = parts.list[i],
        [w, s, e, n] = d.region.box,
        near = parts.list.filter((x) => x !== d && x.region.box[0] < e + 1 && x.region.box[2] > w - 1 && x.region.box[1] < n + 1 && x.region.box[3] > s - 1)
      parts.one = area([[d.region, '#fff']], { inside: lookup[parts.code], minus: near.map((x) => x.region), grow: GROW, edges: false })
      parts.one.lines = d.inner.length ? M.lines(strokes(d.inner)) : null
      goal.part = 1
    }
    point('')
    hint(-1)
    paint()
  }
  // Contorno de la división que está bajo el cursor.
  function hint(i) {
    if (!parts || parts.hover === i) return
    if (parts.over) M.drop(parts.over.lines)
    parts.over = null
    parts.hover = i
    if (i >= 0 && i !== parts.chosen) parts.over = { lines: M.lines(strokes(parts.list[i].region.lines)) }
    paint()
  }
  function partAt(u, v, reach) {
    const { list } = parts
    // Las más pequeñas, como una capital, se tocan cerca de su centro aunque midan unos cuantos pixeles.
    let near = reach,
      best = -1
    for (const d of list) {
      if (side(d.km2) > 15) continue
      const [a, b, z] = view.xy(d.p),
        far = Math.hypot(a - u, b - v)
      if (z > 0 && far < near) {
        near = far
        best = d.i
      }
    }
    if (best >= 0) return best
    // En la orilla del mar los dos mapas pueden diferir unos pixeles: se prueba también alrededor.
    for (const r of [0, 4, 8])
      for (let k = 0; k < (r ? 8 : 1); k++) {
        const at = view.where(u + r * Math.cos((k * Math.PI) / 4), v + r * Math.sin((k * Math.PI) / 4)),
          hit = at && list.find((d) => d.region.contains(at[1], at[0]))
        if (hit) return hit.i
      }
    return -1
  }

  let getValue, onProject, onPick, onHit, importColor
  // Mapa de otra época: 0 es hoy y el resto son millones de años.
  let ma = 0,
    past = null,
    waking = null,
    settle = 0
  const wakePast = () =>
    (waking ??= ancient(M, { source: D.plates, photos, countries: land.countries, small }).then(
      (p) => {
        past = p
        paint()
      },
      (e) => {
        // Se podrá intentar otra vez dentro de unos segundos.
        setTimeout(() => (waking = null), 4000)
        throw e
      },
    ))
  function era(v) {
    ma = Math.max(0, v)
    if (ma > 0) {
      wakePast().catch(() => {})
      // Mientras el tiempo corre se usa un mapa ligero; al detenerse se dibuja el fino.
      clearTimeout(settle)
      settle = setTimeout(() => {
        settle = 0
        paint()
      }, 130)
    }
    paint()
  }

  // Capas temáticas
  let sheet = null,
    overlay = null
  function setLayer(name, colors, display) {
    getValue = display
    layer = name
    goal.thematic = name ? 1 : historical ? 0.52 : 0
    goal.capa = name ? 1 : 0
    if (name) {
      sheet ??= document.createElement('canvas')
      const width = small ? 2048 : 4096,
        k = width / 360,
        c = sheet.getContext('2d')
      sheet.width = width
      sheet.height = width / 2
      for (const r of land.countries) {
        c.fillStyle = colors[r.code] || '#354554'
        for (const shift of r.box[0] < -180 || r.box[2] > 180 ? [-360, 0, 360] : [0]) {
          c.beginPath()
          r.trace(c, -180, 90, k, k, shift)
          c.fill('evenodd')
        }
      }
      overlay = M.image(sheet, { into: overlay, mips: true, flat: true, repeat: true, sharp: 4 })
      sheet.width = sheet.height = 0
      now.capa = 0
    }
    renderLegend(name)
    paint()
  }

  const GRID = ink('#aed7f72f'),
    BORDER = ink('#eef4eaa6'),
    THEME = ink('#c5def5a8')
  let scene = null
  function render() {
    if (settle || (ma > 0 && past)) scene = past?.set(ma, !!settle) ?? null
    const deep = clamp(ma / 14, 0, 1) * (past ? 1 : 0)
    const show = !historical && !scenario
    const set = split(),
      one = set?.one,
      a = show && active ? nation(active) : null,
      b = show && hover && hover !== active ? nation(hover) : (set?.over ?? null)
    const near = view.R * dpr > 1500
    if (near && !detailed) detailed = M.lines(strokes(land.arcs))
    const edge = (layer ? THEME : BORDER).slice()
    edge[3] *= now.border * (1 - deep)
    const sel = now.sel,
      tint = layer ? ink('#ffdd8721') : importColor ? ink('#38d8b89f') : ink('#ffb538ce')
    tint[3] *= sel
    // Con sus estados a la vista, el país deja el dorado y se vuelve un mosaico que deja ver el relieve.
    const field = set?.all ?? a,
      paint0 = set ? [1, 1, 1, 0.5 * now.div] : tint,
      gold = [...ink('#ffb538').slice(0, 3), 0.86 * now.part],
      fill1 = one ? gold : b?.tex ? [1, 0.973, 0.831, 0.24 * now.hot] : [0, 0, 0, 0],
      zone1 = one ?? (b?.tex ? b : null)
    const s = {
      lines: [
        { data: grid, width: 0.65, channel: [1, 0, 0, 0] },
        edge[3] > 0.01 && { data: near ? detailed : coarse, width: zoom > 2 ? 1 : 0.81, channel: [0, 1, 0, 0] },
        set && { data: set.lines, width: zoom > 2 ? 1.05 : 0.8, channel: [0, 0.95 * now.div, 0, 0] },
        a && { data: a.lines, width: set ? 1.35 : 1.7, channel: [0, 0, 1, 0] },
        one?.lines && { data: one.lines, width: 1.8, channel: [0, 0, now.part, 0] },
        b && { data: b.lines, width: 1.15, channel: [0, 0, 0, 1] },
      ].filter(Boolean),
      line0: a ? ink(importColor ? '#8ff9e6' : '#ffdb70') : [0, 0, 0, 0],
      line1: b ? [...ink('#fff2b6').slice(0, 3), b.tex ? now.hot : 1] : [0, 0, 0, 0],
      uniforms: {
        listo: now.listo,
        thematic: now.thematic,
        capa: overlay ? now.capa : 0,
        layer: overlay,
        nitido: shore ? now.costa * (1 - deep) * clamp((view.R * dpr) / PHOTO - 1.15, 0, 1) : 0,
        costa: shore?.tex,
        boxc: shore?.box || [0, 0, 1, 1],
        era: deep,
        old: scene,
        glow: now.air,
        grid: now.malla < 1 ? [...GRID.slice(0, 3), GRID[3] * now.malla] : GRID,
        border: edge,
        ink0: a ? paint0 : [0, 0, 0, 0],
        ink1: fill1,
        z0: field?.tex,
        z1: zone1?.tex,
        box0: field?.box || [0, 0, 1, 1],
        box1: zone1?.box || [0, 0, 1, 1],
        shine0: a ? [...ink(importColor ? '#54ead3' : '#ff9f12').slice(0, 3), (set ? 0.75 : 1.35) * sel + 2.4 * now.flash] : [0, 0, 0, 0],
        shine1: [1, 0.9, 0.6, 0.35 * now.hot],
        rim: 0,
        spread: 1,
        tinta: 0,
      },
    }
    if (scenario) scenario.scene(s, now)
    M.paint(view, s, moving() ? quality : 1, !!motion)
  }
  // «scenario» sustituye los países por territorios de otra época; «motion» anima los flujos.
  let scenario = null,
    motion = null

  // Nombres en imágenes pequeñas: el texto se dibuja una vez y después solo se mueve.
  const sprites = new Map(),
    seen = new Map()
  function sprite(key, width, height, draw) {
    let s = sprites.get(key)
    if (s) return s
    if (sprites.size > 700) sprites.clear()
    const c = document.createElement('canvas')
    c.width = Math.ceil(width * dpr)
    c.height = Math.ceil(height * dpr)
    const k = c.getContext('2d')
    k.scale(dpr, dpr)
    k.textBaseline = 'middle'
    draw(k)
    s = { c, w: c.width / dpr, h: c.height / dpr }
    sprites.set(key, s)
    return s
  }
  const snap = (v) => Math.round(v * dpr) / dpr
  const stamp = (s, u, v) => ctx.drawImage(s.c, snap(u), snap(v), s.w, s.h)
  const flags = new Map(),
    widths = new Map()
  function measure(text, font, spacing) {
    const key = font + spacing + text
    if (!widths.has(key)) {
      ctx.font = font
      ctx.letterSpacing = spacing
      widths.set(key, ctx.measureText(text).width)
      ctx.letterSpacing = '0px'
    }
    return widths.get(key)
  }
  let lastNames = 0
  function names(t) {
    const boxes = [],
      c = C[active],
      step = reduce ? 1 : clamp((t - lastNames) / 170, 0.02, 0.4)
    lastNames = t
    let changing = false
    labels = []
    // Con sus estados a la vista, el letrero es del estado elegido; de lejos vuelve a ser el del país.
    const set = split(),
      inside = set && side(C[active].area) > 130,
      mark = inside ? (set.chosen >= 0 ? { ...set.list[set.chosen], id: '·' + set.chosen } : null) : c
    const tag = mark && view.xy(mark.p)
    if (tag && tag[2] > 0.05 && tag[0] > -8 && tag[0] < w + 8 && tag[1] > -5 && tag[1] < h + 5) {
      const [a, b] = tag,
        ww = measure(mark.name, '600 14px Inter', '0px') + (mark.iso ? 54 : 30),
        left = a > ww + 50,
        tx = clamp(left ? a - ww - 42 : a + 42, 6, Math.max(6, w - ww - 6)),
        ty = clamp(b - 37, 4, h - 39)
      boxes.push([tx - 4, ty - 4, tx + ww + 4, ty + 38], [a - 13, b - 13, a + 13, b + 13])
      ctx.strokeStyle = '#ffe1a2'
      ctx.lineWidth = 1.1
      ctx.beginPath()
      ctx.moveTo(a, b)
      ctx.lineTo(a + (left ? -17 : 17), ty + 17)
      ctx.lineTo(left ? tx + ww : tx, ty + 17)
      ctx.stroke()
      const pin = sprite('pin', 44, 44, (k) => {
        const disc = (r, fill, line, wide = 1) => {
          k.beginPath()
          k.arc(22, 22, r, 0, 7)
          k.fillStyle = fill
          k.fill()
          k.lineWidth = wide
          k.strokeStyle = line
          k.stroke()
        }
        k.shadowBlur = 12
        k.shadowColor = '#ffc144'
        disc(9, '#ffac3a62', '#ffdf8790')
        disc(4.7, '#fffcee', '#ffb926', 2)
      })
      stamp(pin, a - 22, b - 22)
      let f = mark.iso && flags.get(mark.id)
      if (mark.iso && !f) {
        f = new Image()
        f.onload = () => {
          sprites.delete('tag' + mark.id)
          paint()
        }
        f.src = D.flag(mark.iso)
        flags.set(mark.id, f)
      }
      const plate = sprite('tag' + (inside ? active : '') + mark.id, ww + 32, 66, (k) => {
        k.translate(16, 16)
        k.shadowColor = '#0008'
        k.shadowBlur = 14
        k.beginPath()
        k.roundRect(0, 0, ww, 34, 9)
        k.fillStyle = '#081622f0'
        k.fill()
        k.shadowBlur = 0
        k.shadowColor = '#0000'
        k.lineWidth = 1.1
        k.strokeStyle = '#f3cb78'
        k.stroke()
        if (f?.naturalWidth) {
          k.save()
          k.beginPath()
          k.roundRect(11, 10, 21, 14, 2)
          k.clip()
          k.drawImage(f, 11, 10, 21, 14)
          k.restore()
        }
        k.font = '600 14px Inter'
        k.fillStyle = '#ffdd95'
        k.fillText(mark.name, mark.iso ? 39 : 15, 17.5)
      })
      stamp(plate, tx - 16, ty - 16)
      labels.push([tx, ty, tx + ww, ty + 34, mark.id])
    }
    if (!showNames) return false
    const tight = w < 550,
      extra = (zoom > 1.6 ? 1 : 0) - (tight ? 1.6 : 0)
    if (inside) changing = partNames(set, boxes, step) || changing
    for (const c of items) {
      if (c.id === active || !c.area) continue
      const [u, v, z] = view.xy(c.p),
        before = seen.get(c.id) || 0
      if (z < 0.05 && !before) continue
      const big = c.area > 1100000,
        size = (big ? 11.2 : 9.7) + extra,
        font = '550 ' + size + 'px Inter',
        text = (c.upper ??= c.name.toLocaleUpperCase('es'))
      let box = null
      if (
        z >= 0.36 &&
        v >= 16 &&
        v <= h - 16 &&
        u >= 20 &&
        u <= w - 20 &&
        (c.area * R * R >= 1.45e10 || zoom >= 6)
      ) {
        const ww = measure(text, font, (big ? 1.64 : 0.83) + 'px')
        if (
          Math.hypot(Math.abs(u - x) + ww / 2, Math.abs(v - y) + size / 2) <= R - 4 &&
          (ww + 8 <= (Math.sqrt(c.area) * R) / 3950 || zoom >= 4.5)
        ) {
          const a = u - ww / 2,
            b = v - size / 2
          if (!boxes.some((k) => a < k[2] + 6 && b < k[3] + 6 && a + ww > k[0] - 6 && b + size > k[1] - 6))
            box = [a, b, a + ww, b + size]
        }
      }
      const alpha = box ? Math.min(1, before + step) : before - step
      if (alpha !== before && (box || before)) changing = true
      if (alpha <= 0) {
        seen.delete(c.id)
        continue
      }
      seen.set(c.id, alpha)
      if (box) {
        boxes.push(box)
        labels.push([box[0] - 2, box[1] - 4, box[2] + 2, box[3] + 4, c.id])
      }
      if (z < 0) continue
      const spacing = (big ? 1.64 : 0.83) + 'px',
        s = sprite(c.id + size, measure(text, font, spacing) + 16, size + 16, (k) => {
          k.font = font
          k.letterSpacing = spacing
          k.textAlign = 'center'
          k.shadowColor = '#010814'
          k.shadowBlur = 5
          k.lineWidth = 2
          k.strokeStyle = '#05101b50'
          const cx = k.canvas.width / dpr / 2,
            cy = k.canvas.height / dpr / 2
          k.strokeText(text, cx, cy)
          k.fillStyle = '#fafcfc'
          k.fillText(text, cx, cy)
        })
      ctx.globalAlpha = alpha * clamp(z * 1.8, 0.52, 0.91)
      stamp(s, u - s.w / 2, v - s.h / 2)
    }
    if (R >= 220)
      for (const [a, b, n] of oceans) {
        const [u, v, z] = view.xy([a, b])
        if (
          z < 0.58 ||
          u < 40 ||
          u > w - 40 ||
          v < 40 ||
          v > h - 40 ||
          boxes.some((k) => u < k[2] + 49 && v < k[3] + 19 && u > k[0] - 49 && v > k[1] - 19)
        )
          continue
        const s = sprite('mar' + n, 120, 48, (k) => {
          k.font = 'italic 15px Georgia,serif'
          k.letterSpacing = '1.4px'
          k.textAlign = 'center'
          k.fillStyle = '#b1dbf0'
          k.fillText('Océano', 60, 15)
          k.fillText(n, 60, 33)
        })
        ctx.globalAlpha = 0.62 * clamp((z - 0.58) * 9, 0, 1)
        stamp(s, u - 60, v - 24)
      }
    ctx.globalAlpha = 1
    return changing
  }
  // Un nombre en un renglón o partido en dos, por el espacio o guion más cercano a la mitad.
  function breaks(name) {
    const cuts = [...name.matchAll(/ |-/g)].map((m) => m.index).filter((i) => i > 2 && i < name.length - 3)
    if (!cuts.length || name.length < 9) return [[name]]
    const at = cuts.reduce((a, b) => (Math.abs(b - name.length / 2) < Math.abs(a - name.length / 2) ? b : a))
    return [[name], [name.slice(0, name[at] === '-' ? at + 1 : at), name.slice(at + 1)]]
  }
  // Los nombres de los estados aparecen cuando caben dentro de su propio contorno.
  function partNames(set, boxes, step) {
    let changing = false
    for (const d of set.order ?? (set.order = set.list.toSorted((a, b) => b.km2 - a.km2))) {
      if (d.i === set.chosen) continue
      const key = '·' + d.i,
        before = seen.get(key) || 0,
        [u, v, z] = view.xy(d.p),
        size = clamp(9.4 + side(d.km2) / 60, 9.6, 12.5),
        font = '560 ' + size.toFixed(1) + 'px Inter'
      let box = null,
        rows
      if (z > 0.2 && u > 8 && u < w - 8 && v > 10 && v < h - 10) {
        // «room» es la distancia del centro a su frontera más cercana, en grados.
        const wide = Math.max(d.room * rad * R * 3.1, side(d.km2) * 0.92),
          tall = d.room * rad * R * 1.9
        // Un nombre largo se intenta en un renglón y luego en dos.
        for (rows of (d.rows ??= breaks(d.name))) {
          const ww = Math.max(...rows.map((t) => measure(t, font, '0px'))),
            hh = size * (1.18 * rows.length - 0.18)
          if (ww + 4 > wide || hh > tall) continue
          const a = u - ww / 2,
            b = v - hh / 2
          if (boxes.some((k) => a < k[2] + 3 && b < k[3] + 3 && a + ww > k[0] - 3 && b + hh > k[1] - 3)) continue
          box = [a, b, a + ww, b + hh]
          break
        }
      }
      // Mientras se desvanece conserva la forma que tenía.
      if (box) d.shown = rows
      else rows = d.shown ?? [d.name]
      const alpha = box ? Math.min(1, before + step) : before - step
      if (alpha !== before && (box || before)) changing = true
      if (alpha <= 0) {
        seen.delete(key)
        continue
      }
      seen.set(key, alpha)
      if (box) {
        boxes.push(box)
        labels.push([box[0] - 2, box[1] - 3, box[2] + 2, box[3] + 3, key])
      }
      const s = sprite(active + key + size.toFixed(1) + rows.length, Math.max(...rows.map((t) => measure(t, font, '0px'))) + 14, size * 1.18 * rows.length + 14, (k) => {
        k.font = font
        k.textAlign = 'center'
        k.shadowColor = '#010814'
        k.shadowBlur = 4
        k.lineWidth = 2.4
        k.strokeStyle = '#05101b99'
        const cx = k.canvas.width / dpr / 2,
          cy = k.canvas.height / dpr / 2,
          at = (i) => cy + (i - (rows.length - 1) / 2) * size * 1.18
        rows.forEach((t, i) => k.strokeText(t, cx, at(i)))
        k.fillStyle = '#fbfaf4'
        rows.forEach((t, i) => k.fillText(t, cx, at(i)))
      })
      ctx.globalAlpha = alpha * 0.96
      stamp(s, u - s.w / 2, v - s.h / 2)
    }
    ctx.globalAlpha = 1
    return changing
  }
  const oceans = [
    [-16, -105, 'Pacífico'],
    [-18, -22, 'Atlántico'],
    [40, -38, 'Atlántico'],
    [14, -144, 'Pacífico'],
    [-20, 77, 'Índico'],
    [24, 157, 'Pacífico'],
    [-25, -170, 'Pacífico'],
    [79, 2, 'Ártico'],
  ]
  const xy = (p) => view.xy(p),
    coords = $('coords')
  let settling = false
  function draw(t) {
    if (shown !== now.liga) outside?.estira((shown = now.liga))
    dirty = false
    R = base * zoom * squeeze()
    if (R < 2) return
    view.set(lat, lon, x, y, R)
    render()
    if (R * dpr > PHOTO * 1.5 && !moving() && !ma) {
      const place = [lat, lon, R, ...full].join()
      if (place !== looked) {
        looked = place
        clearTimeout(waitShore)
        waitShore = setTimeout(coast, 50)
      }
    }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    ctx.clearRect(0, 0, w, h)
    if (onProject) {
      labels = []
      settling = !!onProject({ x, y, w, h, dpr, xy, R, zoom, ctx, stamp, sprite, measure, t, matrix: view.matrix })
    } else settling = names(t)
    coords.textContent =
      Math.abs(lat).toFixed(2) +
      '° ' +
      (lat >= 0 ? 'N' : 'S') +
      '   ' +
      Math.abs(lon).toFixed(2) +
      '° ' +
      (lon >= 0 ? 'E' : 'O')
  }
  function pick(e) {
    const b = out.getBoundingClientRect(),
      u = e.clientX - b.left,
      v = e.clientY - b.top
    if (ma > 1 || historical) return
    for (const k of labels) if (u >= k[0] && v >= k[1] && u <= k[2] && v <= k[3]) return k[4]
    const pt = view.where(u, v)
    if (!pt) return
    let nearest = 8,
      hit
    for (const c of tiny) {
      const [a, b, z] = view.xy(c.p),
        dist = Math.hypot(u - a, v - b)
      if (z > 0 && dist < nearest) {
        nearest = dist
        hit = c.id
      }
    }
    const code = hit || land.countries.find((r) => r.code && r.contains(pt[1], pt[0]))?.code
    if ((!code || code === active) && split() && side(C[active].area) > 130) {
      const i = partAt(u, v, e.pointerType === 'mouse' ? 8 : 13)
      if (i >= 0) return '·' + i
    }
    return code
  }
  function point(code) {
    if (code === hover) return
    if (code) {
      hover = code
      now.hot = 0
      goal.hot = 1
    } else {
      hover = ''
      goal.hot = now.hot = 0
    }
    paint()
  }
  function clear() {
    point('')
    hint(-1)
    out.style.cursor = 'grab'
    $('tip').hidden = true
    paint()
  }
  function norm() {
    lon = ((((lon + 540) % 360) + 360) % 360) - 180
    lat = clamp(lat, -89.9, 89.9)
  }

  // Un solo reloj para todo. Dibuja como máximo una vez por cuadro y se detiene cuando no hay cambios.
  const moving = () => !!(trip?.done || fly || glide || guide || drag || rotating || Math.hypot(...vel) > 0.001)
  let quality = 1,
    beat = 16.7,
    slow = 0,
    good = 0,
    ran = false,
    lastLive = 0
  function rhythm(dt) {
    if (!ran || dt > 250) return
    if (dt > 4 && dt < beat) beat = Math.max(6.9, dt)
    slow = dt > Math.max(21, beat * 1.7) ? slow + 1 : Math.max(0, slow - 0.34)
    good = dt < beat * 1.25 + 2 ? good + 1 : 0
    if (slow > 9 && quality > 0.5) {
      quality = Math.max(0.5, quality * 0.8)
      slow = 0
    }
    if (good > 240 && quality < 1) {
      quality = Math.min(1, quality * 1.2)
      good = 0
    }
  }
  let frames = 0
  function tick(t) {
    raf = 0
    frames++
    const gap = t - prev,
      dt = clamp(gap, 0, 42)
    prev = t
    const before = moving()
    if (before) rhythm(gap)
    ran = before
    if (trip) sail(t)
    else if (guide) {
      // Quien narra lleva la cámara hasta que alguien toque el globo.
      const at = guide(t)
      if (at) [lat, lon, zoom] = at
      else guide = null
      dirty = true
    } else if (fly) {
      const k = clamp((t - fly.t) / fly.d, 0, 1),
        q = k * k * k * (k * (k * 6 - 15) + 10)
      lat = fly.a + q * fly.da
      lon = fly.b + q * fly.db
      // El cambio de escala es proporcional, como al acercar un lente.
      zoom = fly.z * (fly.to / fly.z) ** q
      if (k === 1) fly = null
      dirty = true
    } else if (glide) {
      const rest = Math.log(glide.to / zoom),
        z = Math.abs(rest) < 0.001 ? glide.to : zoom * Math.exp(rest * (1 - Math.exp(-dt / 48)))
      magnify(z, glide.u, glide.v)
      if (z === glide.to) glide = null
      dirty = true
    } else if (!drag && Math.hypot(...vel) > 0.001) {
      lon += vel[0] * dt
      lat += vel[1] * dt
      const f = Math.exp(-dt / 260)
      vel = [vel[0] * f, vel[1] * f]
      dirty = true
    } else if (rotating && !drag) {
      lon += (dt * 0.007) / Math.max(1, zoom * 0.65)
      dirty = true
    }
    let easing = false
    for (const k in now) {
      const d = goal[k] - now[k]
      if (!d) continue
      now[k] = Math.abs(d) < 0.004 ? goal[k] : now[k] + d * (reduce ? 1 : 1 - Math.exp(-Math.max(dt, 4) / pace[k]))
      easing = dirty = true
    }
    if (before && !moving()) dirty = true
    norm()
    const redraw = dirty || settling || scenario?.busy(t)
    if (redraw) draw(t)
    // Los flujos avanzan a 60 cuadros aunque la pantalla admita más.
    if (motion && (redraw || t - lastLive > 11)) {
      motion.draw(view, t)
      lastLive = t
    }
    if (moving() || easing || settling || motion?.on || scenario?.busy(t)) wake()
  }
  let dormido = false
  function wake() {
    if (raf || dormido) return
    if (performance.now() - prev > 60) prev = performance.now() - 8
    raf = requestAnimationFrame(tick)
  }
  function paint() {
    dirty = true
    wake()
  }
  function aim(a, b, z = 1, duration = 720) {
    if (trip) return
    vel = [0, 0]
    glide = guide = null
    clear()
    fly = {
      a: lat,
      b: lon,
      z: zoom,
      to: clamp(z, FAR, 30),
      da: a - lat,
      db: ((((b - lon) % 360) + 540) % 360) - 180,
      d: reduce ? 1 : duration,
      t: performance.now(),
    }
    wake()
  }
  // Cambia la escala sin mover el punto que está bajo el cursor.
  function magnify(z, u, v) {
    if (Math.hypot(u - x, v - y) < R) {
      const k = 1 - zoom / z
      lon += (((u - x) / R / rad) * k) / Math.max(0.42, Math.cos(lat * rad))
      lat -= ((v - y) / R / rad) * k
    }
    zoom = z
    R = base * zoom
  }
  const ptr = new Map()
  // Cuántos grados giró y cuánto acercó la persona. Los vuelos de la cámara no cuentan: así lo sabe la guía.
  const hands = { turn: 0, near: 0 }
  const closer = (from, to) => (hands.near += Math.max(0, Math.log(to / from)))
  let scale = 0,
    pinch = false
  out.addEventListener('pointerdown', (e) => {
    if (e.button !== 0) return
    clear()
    ptr.set(e.pointerId, e)
    out.setPointerCapture(e.pointerId)
    fly = glide = guide = null
    vel = [0, 0]
    if (ptr.size === 2) {
      const [a, b] = ptr.values()
      scale = zoom / Math.max(1, Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY))
      pinch = true
      armed = warned() && zoom < FAR * 1.15
      drag = null
      return
    }
    drag = { x: e.clientX, y: e.clientY, m: 0, t: e.timeStamp }
    out.style.cursor = 'grabbing'
  })
  let nextHover = 0
  out.addEventListener('pointermove', (e) => {
    if (ptr.has(e.pointerId)) ptr.set(e.pointerId, e)
    if (pinch) {
      if (ptr.size === 2) {
        const [a, b] = ptr.values(),
          box = out.getBoundingClientRect(),
          want = scale * Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY)
        closer(zoom, clamp(want, FAR, 18))
        magnify(clamp(want, FAR, 18), (a.clientX + b.clientX) / 2 - box.left, (a.clientY + b.clientY) / 2 - box.top)
        // Con dos dedos la liga sigue la distancia entre ellos, de ida y de vuelta.
        if (want < FAR || strain) pull(Math.max(0, Math.log(FAR / want)) - strain, 1e6)
        paint()
      }
      return
    }
    if (drag) {
      const dx = e.clientX - drag.x,
        dy = e.clientY - drag.y,
        dt = Math.max(8, e.timeStamp - drag.t)
      drag.m += Math.abs(dx) + Math.abs(dy)
      const du = -dx / R / rad / Math.max(0.43, Math.cos(lat * rad)),
        dv = dy / R / rad
      lon += du
      lat += dv
      hands.turn += Math.abs(du) + Math.abs(dv)
      vel = [clamp(0.6 * vel[0] + (0.4 * du) / dt, -0.3, 0.3), clamp(0.6 * vel[1] + (0.4 * dv) / dt, -0.18, 0.18)]
      drag.x = e.clientX
      drag.y = e.clientY
      drag.t = e.timeStamp
      norm()
      paint()
    } else if (e.pointerType === 'mouse' && !fly && !glide && e.timeStamp > nextHover) {
      nextHover = e.timeStamp + 15
      const rect = out.getBoundingClientRect(),
        target = onHit?.(e.clientX - rect.left, e.clientY - rect.top),
        found = target ? null : pick(e),
        part = found?.[0] === '·' ? parts.list[+found.slice(1)] : null,
        c = part ? null : found,
        tip = $('tip')
      point(c || '')
      hint(part ? part.i : -1)
      out.style.cursor = target || c || part ? 'pointer' : 'grab'
      const text = target
        ? target.tip
        : part
          ? part.name
        : c && (layer || c !== active)
          ? C[c].name + (layer && getValue ? ' · ' + getValue(c) : '')
          : ''
      tip.hidden = !text
      if (!text) return
      if (tip.textContent !== text) tip.textContent = text
      tip.style.left = clamp(e.clientX + 14, 5, innerWidth - tip.offsetWidth - 10) + 'px'
      tip.style.top = Math.min(innerHeight - tip.offsetHeight - 8, e.clientY + 16) + 'px'
    }
  })
  function end(e) {
    ptr.delete(e.pointerId)
    if (!ptr.size) pinch = false
    if (strain) relax()
    if (!drag) return
    const d = drag
    drag = null
    clear()
    if (e.type === 'pointerup' && d.m < 6) {
      const c = pick(e),
        rect = out.getBoundingClientRect(),
        hit = onHit?.(e.clientX - rect.left, e.clientY - rect.top)
      vel = [0, 0]
      if (hit) onPick(hit)
      else if (c?.[0] === '·') parts.onPart(+c.slice(1))
      else if (c) select(c)
    } else if (e.timeStamp - d.t > 80 || reduce) vel = [0, 0]
    wake()
  }
  out.addEventListener('pointerup', end)
  out.addEventListener('pointercancel', end)
  out.addEventListener('pointerleave', () => {
    if (!drag) clear()
  })
  // Una misma pasada de rueda termina cuando descansa casi medio segundo: así, varios empujones seguidos del dedo
  // son una sola. El impulso que le queda al panel
  // táctil no cuenta como otro jalón.
  let rolled = 0,
    since = 0
  out.addEventListener(
    'wheel',
    (e) => {
      e.preventDefault()
      if (trip) return
      const step = -clamp(e.deltaY * (e.ctrlKey ? 0.012 : 0.00165), -0.3, 0.3),
        want = (glide?.to ?? zoom) * Math.exp(step)
      if (e.timeStamp - rolled > 420) {
        since = 0
        armed = warned() && zoom < FAR * 1.02
      }
      rolled = e.timeStamp
      if (want < FAR) {
        since ||= e.timeStamp
        if (warned() && e.timeStamp - since > 1300 && Math.abs(e.deltaY) >= 40) armed = true
        pull(Math.log(FAR / want))
        if (trip) return
      } else if (strain) relax()
      closer(glide?.to ?? zoom, clamp(want, FAR, 18))
      fly = guide = null
      vel = [0, 0]
      clear()
      const b = out.getBoundingClientRect()
      glide = {
        to: clamp(want, FAR, 18),
        u: e.clientX - b.left,
        v: e.clientY - b.top,
      }
      wake()
    },
    { passive: false },
  )
  function bump(dir) {
    // En el tope, la primera vez avisa y da un tirón; la siguiente suelta el globo.
    if (dir < 0 && (fly ? fly.to : zoom) < FAR * 1.03 && outside?.puede()) {
      if (warned() && performance.now() - told < 350) return
      armed = warned()
      pull(armed ? LIGA : LIGA * 0.4, 420)
      return
    }
    if (strain) relax()
    if (dir > 0) closer(1, 1.44)
    aim(lat, lon, (fly ? fly.to : zoom) * (dir > 0 ? 1.44 : 1 / 1.44), 250)
  }
  out.onkeydown = (e) => {
    // Dejar la tecla apretada aleja hasta el tope, pero no saca a nadie del mapa.
    if (['+', '=', '-'].includes(e.key) && !(e.repeat && e.key === '-' && zoom < FAR * 1.03)) bump(e.key === '-' ? -1 : 1)
    if (e.key.startsWith('Arrow')) {
      e.preventDefault()
      const k = 16 / zoom
      hands.turn += k
      aim(
        lat + (e.key === 'ArrowDown' ? -k : e.key === 'ArrowUp' ? k : 0),
        lon + (e.key === 'ArrowLeft' ? -k : e.key === 'ArrowRight' ? k : 0),
        zoom,
        240,
      )
    }
  }

  // La fotografía llega después; mientras tanto el globo ya gira con sus fronteras.
  async function bitmap(url, width) {
    const blob = await (await fetch(url)).blob(),
      options = { premultiplyAlpha: 'none', colorSpaceConversion: 'none' }
    if (width) Object.assign(options, { resizeWidth: width, resizeHeight: width / 2, resizeQuality: 'high' })
    return createImageBitmap(blob, options)
  }
  async function photos() {
    const src = await D.photos(),
      [day, relief] = await Promise.all([bitmap(src.day, small && 2048), bitmap(src.relief)])
    return { day: M.image(day, { repeat: true }), relief: M.image(relief, { repeat: true, one: true }) }
  }
  const photo = D.photos()
    .then(async (src) => {
      const [day, relief] = await Promise.all([bitmap(src.day), bitmap(src.relief)])
      M.terrain(day, relief)
      day.close()
      relief.close()
      goal.listo = 1
      // Quien regresa del espacio ya venía viendo la Tierra: aquí no entra poco a poco.
      if (trip) now.listo = 1
      paint()
    })
    .catch((e) => console.error('No se pudo abrir la fotografía de la Tierra.', e))

  // El navegador puede quitarle la tarjeta gráfica a la página. Cuando la devuelve, el atlas se abre
  // de nuevo en el mismo lugar, que está escrito en la dirección.
  $('planet').addEventListener('webglcontextlost', (e) => e.preventDefault())
  $('planet').addEventListener('webglcontextrestored', () => {
    let before = 0
    try {
      before = +sessionStorage.getItem('meridiano-mapa')
      sessionStorage.setItem('meridiano-mapa', Date.now())
    } catch {}
    if (Date.now() - before > 20000) location.reload()
    else $('error').textContent = 'El navegador detuvo el mapa. Recarga la página para continuar.'
  })

  new ResizeObserver(resize).observe(node)
  new ResizeObserver(resize).observe(node.parentElement)
  document.fonts.ready.then(() => {
    sprites.clear()
    widths.clear()
    paint()
  })
  resize()
  return {
    M,
    area,
    release,
    view,
    aim,
    orbit(v) {
      rotating = v
      wake()
    },
    overlay(projectPaths, hitTest, pickPath, imp = false) {
      importColor = imp
      onProject = projectPaths
      onHit = hitTest
      onPick = pickPath
      paint()
    },
    // Fondo sobrio y sin fronteras actuales. «stage» describe los territorios que se pintan.
    chronicle(value, stage = null) {
      historical = value
      scenario = value ? stage : null
      goal.thematic = value ? 0.52 : layer ? 1 : 0
      goal.border = value ? 0 : 1
      clear()
      paint()
    },
    // Cámara de una escena: «fn» recibe la hora y devuelve [lat, lon, escala], o nada cuando termina.
    // Sin función, suelta la cámara y deja seguir el vuelo que ya hubiera.
    guide(fn) {
      guide = fn
      if (!fn) return
      fly = glide = null
      vel = [0, 0]
      wake()
    },
    // Animación continua encima del globo ya dibujado.
    animate(fn) {
      motion = fn
      paint()
    },
    paint,
    wake,
    layer: setLayer,
    era,
    get ma() {
      return ma
    },
    move: (place, t) => {
      if (t <= 0) return place
      wakePast().catch(() => {})
      return past ? past.move(place, t) : place
    },
    // Prepara el mapa antiguo sin mostrarlo. «aged» avisa si ya se pueden calcular posiciones de otra época.
    warm: wakePast,
    get aged() {
      return !!past
    },
    // Punto del mapa bajo el cursor, en grados.
    where: (u, v) => view.where(u, v),
    labels: (v) => {
      showNames = v
      seen.clear()
      paint()
    },
    // Estados y provincias. «onPart» recibe el número de la división que alguien toca.
    divide,
    choose,
    // Acomoda la cámara para que un recuadro [oeste, sur, este, norte] ocupe «part» de la vista.
    fit([W, S, E, N], part = 0.86, duration = 900) {
      const a = (S + N) / 2,
        // Hacia los polos un recuadro se angosta: cuenta su lado más ancho.
        wide = ((E - W) / 2) * Math.cos(Math.min(Math.abs(S), Math.abs(N), S * N < 0 ? 0 : 90) * rad),
        half = (d) => Math.sin(Math.min(d, 80) * rad),
        k = Math.min((w * part) / 2 / half(Math.max(wide, 0.05)), (h * part * 0.92) / 2 / half(Math.max((N - S) / 2, 0.05)))
      aim(a, (W + E) / 2, clamp(k / base, 1, 30), duration)
    },
    bump,
    // Lo que hay más allá del mapa. «puede» dice si aquí se vale salir; «estira» recibe de 0 a 1 cuánto se ha jalado.
    beyond(fns) {
      outside = fns
    },
    spot,
    small: tucked,
    usual,
    bare,
    voyage,
    home,
    // Hay un vuelo de pantalla completa, o el globo se quedó en donde terminó.
    get away() {
      return !!trip
    },
    // Se cumple cuando la fotografía de la Tierra ya está puesta.
    photo,
    reset() {
      aim(...(C[active] ? center(C[active]) : [-18, -65]))
    },
    go(c, move = true, close = false) {
      if (c !== active) {
        now.sel = 0
        now.flash = c && !reduce ? 1 : 0
      }
      active = c
      clear()
      if (c && move) {
        const dest = C[c],
          normal = dest.area < 150000 ? clamp(550 / Math.sqrt(dest.area || 1), 1, 5.5) : 1
        aim(
          ...(close ? dest.p : center(dest)),
          close ? clamp(4700 / Math.sqrt(dest.area || 1), 1.6, 16) : normal,
        )
      }
    },
    state: () => ({ lat, lon, zoom, R, w, h, quality, liga: now.liga, listo: now.listo }),
    moving,
    // Algo opaco lo tapa por completo: no dibuja nada hasta que se quite.
    duerme(si) {
      if (dormido === si) return
      dormido = si
      if (si) {
        cancelAnimationFrame(raf)
        raf = 0
      } else paint()
    },
    // Con «reducir movimiento» no hay vuelos ni marchas.
    still: reduce,
    hands,
    // Cuadros dibujados: en reposo no debe aumentar.
    frames: () => frames,
  }
}
