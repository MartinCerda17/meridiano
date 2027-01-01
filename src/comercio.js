import {
  ArrowLeft,
  ArrowRight,
  ArrowRightLeft,
  ChevronDown,
  ChevronRight,
  Globe,
  Search,
  Pause,
  Play,
  X,
  Info,
  Link,
  PackageOpen,
  ListFilter,
  MoveUpRight,
  MoveDownLeft,
  Waves,
  Activity,
  Orbit,
  TrendingUp,
} from 'lucide'
import { C, compact, fmt } from './datos.js'
import { timeline } from './tiempo.js'
import { catalog } from './flujos.js'
import { arcs } from './arcos.js'

const featured = {
  lithium: ['283691', 'Carbonatos de litio', 'crystal'],
  copper: ['260300', 'Minerales de cobre y concentrados', 'copper'],
  chips: ['854231', 'Procesadores y controladores', 'chip'],
  silver: ['710691', 'Plata en bruto', 'silver'],
  gold: ['710812', 'Oro en bruto de uso no monetario', 'gold'],
  cobalt: ['260500', 'Minerales de cobalto y concentrados', 'cobalt'],
  nickel: ['260400', 'Minerales de níquel y concentrados', 'nickel'],
  'iron-ore': ['260111', 'Mineral de hierro sin aglomerar', 'iron'],
  'iron-steel': ['720712', 'Productos intermedios de hierro o acero', 'steel'],
  'rare-earths': ['280530', 'Metales de tierras raras, escandio e itrio', 'rare'],
  'bauxite-alumina': ['260600', 'Minerales de aluminio y concentrados', 'bauxite'],
  tin: ['260900', 'Minerales de estaño y concentrados', 'tin'],
  graphite: ['250410', 'Grafito natural en polvo o escamas', 'graphite'],
  potash: ['310420', 'Cloruro de potasio para abonos', 'potash'],
  solar: ['854143', 'Módulos y paneles fotovoltaicos', 'solar'],
  wind: ['850231', 'Generadores eólicos', 'wind'],
  oil: ['270900', 'Petróleo crudo', 'oil'],
  gas: ['271111', 'Gas natural licuado', 'gas'],
  coal: ['270112', 'Carbón bituminoso', 'coal'],
  grain: ['100199', 'Trigo común y morcajo, excepto para siembra', 'grain'],
  forest: ['440321', 'Madera de pino en bruto de gran sección', 'tree'],
}
const labels = Object.fromEntries(
  [
    ...Object.values(featured),
    ['080440', 'Aguacates frescos o secos', 'food', 'palta aguacate'],
    ['854232', 'Memorias electrónicas', 'chip'],
    ['854233', 'Amplificadores electrónicos', 'chip'],
    ['854239', 'Otros circuitos integrados', 'chip'],
    ['282520', 'Óxido e hidróxido de litio', 'crystal'],
    ['850760', 'Baterías de iones de litio', 'battery', 'acumuladores pilas'],
    ['740311', 'Cátodos de cobre refinado', 'copper'],
    ['271000', 'Aceites y combustibles de petróleo', 'oil'],
    ['870323', 'Autos de gasolina de más de 1.5 a 3 L', 'factory', 'coches carros'],
    ['870322', 'Autos de gasolina de más de 1 a 1.5 L', 'factory', 'coches carros'],
    ['870380', 'Automóviles eléctricos', 'factory', 'autos coches carros'],
    ['851713', 'Teléfonos inteligentes', 'chip', 'celulares smartphones móviles'],
    ['851762', 'Equipos de transmisión de datos'],
    ['847130', 'Computadoras portátiles', 'chip', 'laptop ordenadores'],
    ['847150', 'Unidades de procesamiento digital', 'chip'],
    ['847330', 'Partes y accesorios de computadoras', 'chip'],
    ['300490', 'Otros medicamentos dosificados o envasados', 'lab'],
    ['300215', 'Productos inmunológicos dosificados o envasados', 'lab'],
    ['271121', 'Gas natural en estado gaseoso', 'gas'],
    ['120190', 'Soya, excepto para siembra', 'grain', 'soja'],
    ['090111', 'Café sin tostar ni descafeinar', 'food'],
    ['100590', 'Maíz, excepto para siembra', 'grain'],
    ['220300', 'Cerveza de malta', 'food'],
    ['180100', 'Cacao en grano', 'food'],
    ['854142', 'Células fotovoltaicas sueltas', 'solar'],
  ].map(([k, name, model, extra]) => [k, { name, model, extra }]),
)
export function resourceTrade(id, b, I, battery) {
  const item = id === 'lithium' && battery ? ['850760', 'Baterías de iones de litio'] : featured[id]
  return item
    ? b(
        'worldTrade:' + item[0],
        I(ArrowRightLeft, 16) + 'Comercio mundial · ' + item[1],
        'secondary onMap toCommerce',
      )
    : ''
}

export function commerce({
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
}) {
  // El catálogo se descarga la primera vez que se abre esta sección.
  let ids = [],
    archive = null,
    places = [],
    map = null
  const time = timeline({
      $,
      b,
      I,
      icon,
      onSelect: moveYear,
      cancel: () => {
        if ($('trBody')?.querySelector('.trSource')) desired++
      },
    }),
    panel = $('panel')
  const extra = {
    IOT: { name: 'Territorio Británico del Océano Índico', id: 'IOT', p: [-6, 71.5] },
    ATF: { name: 'Tierras Australes Francesas', id: 'ATF', p: [-49, 69] },
  }
  async function open() {
    if (archive) return
    const found = await catalog()
    if (archive) return
    archive = found
    ids = archive.ids
    places.push(...ids.map((id) => (id === 'TWN' ? { ...C.TWN, name: 'Taiwán*' } : C[id] || extra[id])))
  }
  let year = 2024,
    products = [],
    byCode = new Map(),
    years = [],
    frames = new Map(),
    selectedRoute = null,
    desired = 0,
    amount = 7
  const terms = new Map()
  const yearOf = (y) => {
    year = y
    ;({ products, byCode } = archive.catalog.get(y))
  }
  const short = (p) => labels[p[0]]?.name || p[1]
  function productTerms() {
    if (!terms.has(year))
      terms.set(
        year,
        products.map((p) =>
          normalize(
            [
              p[0],
              short(p),
              p[1],
              labels[p[0]]?.extra,
              p[0].startsWith('8542') ? 'chips microchips semiconductores circuitos integrados' : '',
            ].join(' '),
          ),
        ),
      )
    return terms.get(year)
  }
  // La edición ligera guarda los montos redondeados y lo dice en cada cifra.
  const cerca = () => (archive?.corte ? '≈\u00a0' : '')
  const money = (v) => cerca() + '$' + compact(v, 2)
  const exact = (v) => cerca() + fmt(v, 0) + ' USD'
  // Una lista para sacar partes: cuánto suma y cuánto puede moverse esa suma por el redondeo de sus montos. Unos
  // suben y otros bajan, así que el margen se suma en cuadratura: contra los datos exactos falla una décima de
  // cada 17 mil. El total de la fuente lo acota más; «fino» es su margen si trae más cifras que los montos.
  const conjunto = (montos, real, fino = archive.holgura(real)) => {
    let t = 0,
      margen = 0
    for (const v of montos) {
      t += v
      margen += (v * archive.holgura(v)) ** 2
    }
    return { t, margen, error: real ? Math.abs(t - real) + real * fino : Math.sqrt(margen) }
  }
  // Qué parte de la lista es «v». Se calculan la menor y la mayor posibles: el decimal sale si las dos lo
  // comparten, y si ni el entero es seguro, lleva ≈.
  const share = (v, { t, margen, error }) => {
    const p = (v / t) * 100,
      e = v * archive.holgura(v),
      resto = t - v,
      vaiven = Math.sqrt(Math.max(margen - e * e, 0)),
      menor = Math.max((v - e) / (v - e + resto + vaiven), (v - e) / (t + error)),
      mayor = Math.min((v + e) / (v + e + Math.max(resto - vaiven, 0)), (v + e) / (t - error)),
      fijo = (n) => fmt(menor * 100, n) === fmt(mayor * 100, n)
    if (v === t) return '100\u00a0%'
    if (p < 0.05 && mayor < 0.0005) return '&lt;0.05\u00a0%'
    if (!archive.corte || fijo(1)) return fmt(p, 1) + '\u00a0%'
    if (p < 0.5 || p >= 99.5) return (p < 1 ? '&lt;1' : '&gt;99') + '\u00a0%'
    return (fijo(0) ? '' : '≈\u00a0') + fmt(p, 0) + '\u00a0%'
  }
  const emblem = (c) => (c?.iso ? flag(c) : I(Globe, 20))
  const world = 'MUNDO'
  map = arcs(G, places, (row) => focus(row), (v) => exact(v))
  let active = false,
    id = world,
    product = null,
    imp = false,
    pair = null,
    rows = [],
    total = 0,
    otros = { n: 0, v: 0 },
    suma, // lo enlistado más lo que no: contra esto se sacan las partes
    seq = 0,
    page = 0
  const main = () => places[ids.indexOf(id)] || C[id]
  const label = () => main()?.name || 'Todo el mundo'
  const direction = () => (id === world ? 'Comercio mundial' : imp ? 'Importaciones' : 'Exportaciones')
  const sourceURL = 'https://www.cepii.fr/CEPII/en/bdd_modele/bdd_modele_item.asp?id=37'
  const source = () =>
    `<p class="trSource">${ext(['CEPII · BACI 202601', sourceURL])} · 30 ene 2026 · ${ext(['Etalab 2.0', 'https://github.com/etalab/licence-ouverte/blob/master/open-licence.md'])}<br>Mercancías en USD corrientes, valor FOB. Datos revisables. La variación compara con el año anterior. El grosor refleja el valor en dólares. Cada arco une socios comerciales y representa el sentido del intercambio. El recorrido físico puede variar.${archive?.corte ? ' Los montos van redondeados (≈): 3,473,359,932 se guarda como 3,473,000,000. No se enlistan los intercambios muy pequeños: los que ningún año llegaron a 100 mil dólares ni al 5 % de lo que alguno de los dos países comercia de ese producto, salvo los diez productos principales de cada pareja. Entre dos países salen los productos principales y todos los que algún año llegaron a un millón. Lo demás se cuenta y se suma aparte.' : ''}</p>`
  let spinning = false
  function orbit(v) {
    spinning = v
    G.orbit?.(v)
    if (active) controls()
  }
  for (const event of ['pointerdown', 'wheel', 'keydown'])
    $('labels').addEventListener(
      event,
      () => {
        if (spinning) orbit(false)
      },
      { passive: true },
    )
  function controls() {
    $('tools').innerHTML =
      b('explore', I(ArrowLeft, 16) + 'Atlas', 'glass layers') +
      icon(
        'trPause',
        Waves,
        map.paused ? 'Animar flujos' : 'Pausar flujos',
        'glass surprise' + (map.paused ? '' : ' living'),
        17,
      ) +
      (pair
        ? b('trPeak', I(TrendingUp, 16) + 'Máximo', 'glass layers density', 'Ir al año de mayor valor')
        : b(
            'trDensity',
            I(Activity, 16) + '<span>' + amount + '</span>',
            'glass layers density',
            'Cantidad máxima de flujos visibles',
          )) +
      icon(
        'trOrbit',
        Orbit,
        spinning ? 'Detener giro' : 'Girar el globo',
        'glass surprise' + (spinning ? ' living' : ''),
        17,
      )
    $('hint').innerHTML = `<span>Exportador</span>${I(ArrowRight, 17)}<span>Importador</span>`
  }
  function href() {
    return (
      '#comercio/' +
      id +
      '/' +
      (product?.[0] || 'todos') +
      '/' +
      (imp ? 'imp' : 'exp') +
      (selectedRoute ? '/' + ids[selectedRoute.a] + '-' + ids[selectedRoute.b] : '') +
      (year === 2024 ? '' : '/' + year)
    )
  }
  function sync() {
    write(active ? href() : '')
  }
  async function enter(code, hs, dir = 'exp', route = '', at = '') {
    const ticket = ++seq
    active = true
    close()
    layer('')
    nav('commerce')
    panel.hidden = false
    document.body.classList.add('trading')
    controls()
    if (!archive) {
      G.go(null, false)
      waiting('<p class="trMessage">Abriendo ocho años de comercio mundial…</p>')
      try {
        await open()
      } catch {
        if (ticket === seq && active) {
          retry = () => enter(code, hs, dir, route, at)
          waiting(error())
        }
        return
      }
      if (ticket !== seq || !active) return
    }
    if (/^20\d\d$/.test(route)) {
      at = route
      route = ''
    }
    yearOf(archive.catalog.has(+at) ? +at : 2024)
    if (hs && hs !== 'todos' && !byCode.has(hs) && archive.item(2024, hs)) yearOf(2024)
    id = ids.includes(code) || Object.hasOwn(C, code) ? code : world
    imp = dir === 'imp' && id !== world
    product = products[byCode.get(hs)] || null
    update(route)
  }
  let retry = null
  function waiting(body) {
    panel.innerHTML = `<div class="trHeader"><div class="trTop"><span>${I(ArrowRightLeft, 15)} Comercio</span>${icon('explore', X, 'Volver al atlas', 'trIcon', 18)}</div></div><div id="trBody">${body}</div>`
  }
  function leave() {
    if (!active) return
    active = false
    time.hide()
    orbit(false)
    frames.clear()
    desired++
    seq++
    map.clear()
    document.body.classList.remove('trading')
    sync()
    tools()
    G.go(state.c?.id || null, false)
  }
  function restore() {
    if (location.hash.startsWith('#comercio/')) {
      enter(...location.hash.slice(1).split('/').slice(1))
      return true
    }
    return false
  }
  function header() {
    const name = product ? short(product) : 'Todos los productos'
    const model = product
      ? labels[product[0]]?.model || (+product[0].slice(0, 2) <= 24 ? 'food' : 'cargo')
      : 'cargo'
    return `<div class="trHeader">
    <div class="trTop"><span>${I(ArrowRightLeft, 15)} Comercio · <strong id="tradeDate">${year}</strong></span>
    ${icon('trLink', Link, 'Copiar enlace', 'trIcon', 16)}${icon('explore', X, 'Volver al atlas', 'trIcon', 18)}</div>
    ${b('trCountries', emblem(main()) + '<span>' + esc(label()) + '</span>' + I(ChevronDown, 19), 'trCountry')}
    ${id === world ? '' : `<div class="trTabs">${b('trDir:exp', I(MoveUpRight, 17) + 'Exporta', !imp ? 'active' : '')}${b('trDir:imp', I(MoveDownLeft, 17) + 'Importa', imp ? 'active' : '')}</div>`}
    ${b('trProducts', `<img alt="" src="${D.previews(model)}"><span><small>${product ? 'SA ' + product[0] + ' · Cambiar producto' : 'Buscar entre <span id="trCount">' + fmt(products.length, 0) + '</span> productos'}</small><strong>${esc(name)}</strong></span>${I(Search, 19)}`, 'trProduct', name)}
    ${product ? `<div class="trInfo">${b('trProduct:todos', 'Todos los productos', 'goldlink')}${b('trDefinition', I(Info, 14) + 'Detalle SA', 'goldlink')}</div>` : ''}
    </div>`
  }
  function error() {
    return `<p class="trMessage">${location.protocol === 'file:' ? 'El comercio se consulta con el sitio encendido. Abre «Abrir Meridiano.command» en la carpeta del proyecto o ' + ext(['usa el mapa en línea', 'https://martincerda17.github.io/meridiano/' + href()]) : 'No se pudo cargar el detalle. Revisa la conexión y vuelve a intentarlo.'}</p>${b('trRetry', 'Volver a intentar', 'secondary')}`
  }
  async function update(route = '') {
    const ticket = ++seq
    time.hide()
    orbit(false)
    desired++
    close()
    rows = []
    pair = null
    selectedRoute = null
    if (route) {
      const [from, to] = route.split('-'),
        a = ids.indexOf(from),
        b = ids.indexOf(to)
      if (a >= 0 && b >= 0 && a !== b && (id === world || id === ids[imp ? b : a]))
        selectedRoute = { a, b }
    }
    frames = new Map()
    page = 0
    const index = ids.indexOf(id)
    if (C[id]) {
      state.c = C[id]
      state.tab = 'Resumen'
    }
    controls()
    sync()
    map.clear()
    panel.innerHTML =
      header() +
      '<div id="trBody" aria-live="polite"><p class="trMessage">Consultando intercambios…</p></div>'
    panel.scrollTop = 0
    if (innerWidth <= 820) window.scrollTo(0, 0)
    if (id !== world && index < 0) {
      sync()
      map.show([], main(), false, imp)
      $('trBody').innerHTML =
        `<p class="trMessage">BACI ${year} no desglosa ${esc(label())} por separado. Esto puede deberse a que pertenece a otra zona aduanera.</p>${b('trCountries', 'Cambiar de economía', 'secondary')}${source()}`
      return
    }
    years = archive.available(product?.[0], year)
    time.init(years, year)
    const ok = await moveYear(year, true)
    if (ticket !== seq || ok === false) return
    // Dos descargas simultáneas mantienen libre la red para las selecciones del usuario.
    const queue = years
      .filter((y) => y !== year)
      .sort((a, b) => Number(b === year - 1) - Number(a === year - 1))
    async function fill() {
      while (ticket === seq && queue.length) {
        const next = queue.shift()
        try {
          await read(next)
        } catch {}
        if (ticket === seq) {
          refresh()
          map.rescale(peak())
          if (next === year - 1 && !pair) markChanges()
        }
      }
    }
    fill()
    fill()
  }
  async function read(y) {
    const local = frames
    if (!local.has(y) || local.get(y).failed) {
      const f = {}
      local.set(y, f)
      f.loading = archive
        .read(y, product?.[0], ids.indexOf(id), imp)
        .then((data) => {
          Object.assign(f, data)
          return f
        })
        .catch((error) => {
          f.failed = true
          throw error
        })
    }
    return local.get(y).loading
  }
  const match = (r, route) => r.a === route.a && r.b === route.b
  function amountAt(y, route) {
    const f = frames.get(y)
    if (f?.failed) return false
    if (!f?.rows) return
    return route ? (f.rows.find((r) => match(r, route))?.v ?? null) : f.total || null
  }
  // Una pareja que no se enlista pudo comerciar poco: no es lo mismo que no tener registro.
  const apartada = (y) => !!(product && selectedRoute && frames.get(y)?.oculta?.(selectedRoute.a, selectedRoute.b))
  const hueco = (y) => (apartada(y) ? 'Muy pequeño o sin registro' : 'Sin registro')
  function peak() {
    return Math.max(
      1,
      ...years.map((y) =>
        selectedRoute ? amountAt(y, selectedRoute) || 0 : frames.get(y)?.rows?.[0]?.v || 0,
      ),
    )
  }
  function refresh() {
    if (active && !$('timeline').hidden) {
      time.set(
        year,
        years.map((y) => amountAt(y, selectedRoute)),
        {
          breve: (v) => money(v).replace('mil M', 'mil\u00a0M'),
          exacto: exact,
          holgura: selectedRoute || product ? archive.holgura : () => 0,
          hueco,
        },
      )
    }
  }
  async function moveYear(y, initial = false) {
    const request = ++desired
    const code = product?.[0]
    try {
      const f = await read(y)
      if (!active || request !== desired) return
      yearOf(y)
      product = archive.item(y, code) || null
      rows = f.rows
      total = f.total
      otros = f.otros
      suma = conjunto([...rows.map((r) => r.v), otros.v], total, product ? undefined : 5e-6)
      pair = selectedRoute
        ? rows.find((r) => match(r, selectedRoute)) || { ...selectedRoute, v: null }
        : null
      $('tradeDate').textContent = year
      $('trCount')?.replaceChildren(document.createTextNode(fmt(products.length, 0)))
      refresh()
      render(!initial)
      return true
    } catch (e) {
      if (request === desired && active) {
        refresh()
        if (initial) $('trBody').innerHTML = error()
        else toast('No se pudo cargar ' + y + '. Selecciona el año para reintentar.')
      }
      return false
    }
  }
  function focus(row) {
    if (!row) return
    time.stop()
    desired++
    orbit(false)
    selectedRoute = selectedRoute && match(row, selectedRoute) ? null : { a: row.a, b: row.b }
    pair = selectedRoute ? row : null
    refresh()
    render()
    panel.scrollTop = 0
    if (innerWidth <= 820) window.scrollTo(0, 0)
  }
  const other = (r) => places[imp ? r.a : r.b]
  function rowButton(r, n) {
    const name =
      id === world ? esc(places[r.a].name) + ' → ' + esc(places[r.b].name) : esc(other(r).name)
    return b(
      'trRow:' + n,
      `<span class="trRank">${rankHtml(r)}</span>${emblem(id === world ? places[r.a] : other(r))}<span class="trName">${name}<span class="trBar"><i style="width:${(100 * r.v) / rows[0].v}%"></i></span></span><span class="trVal">${money(r.v)}<small>${share(r.v, suma)}</small></span>${I(ChevronRight, 14)}`,
      'trRow',
      places[r.a].name + ' → ' + places[r.b].name + ' · ' + exact(r.v),
    )
  }
  const warning =
    '<p class="trNote">* BACI agrupa a Taiwán en «Otros países de Asia, n. e.». La cifra es una aproximación y puede incluir otras economías.</p>'
  function detail() {
    const { a, b: dest, v } = pair
    const partner = (idx, dir) =>
      b(
        'trCountry:' + ids[idx] + ',' + dir,
        emblem(places[idx]) + '<span>' + esc(places[idx].name) + '</span>',
        'trPartner',
      )
    return `<div class="trDetail">
      ${b('trBack', I(ArrowLeft, 15) + 'Todos los intercambios', 'goldlink')}
      <div class="trPair">${partner(a, 'exp')}${b('trReverse', I(ArrowRight, 18) + '<small>Invertir</small>', 'tmReverse', 'Intercambiar exportador e importador')}${partner(dest, 'imp')}</div>
      <div class="trAmount">${v ? exact(v) : hueco(year) + ' en ' + year}</div><p>${v ? share(v, suma) + ' de ' + (id === world ? 'las exportaciones mundiales' : (imp ? 'lo que importó ' : 'lo que exportó ') + esc(label())) + (product ? ' de este producto' : '') + '.' : hueco(year) !== 'Sin registro' ? 'Esta pareja nunca llegó a 100 mil dólares en un año con este producto. Si hubo algo en ' + year + ', se cuenta en el total.' : 'El par sigue seleccionado. La fuente no reporta este flujo para el año elegido.'}</p>
      ${b('trPairProducts', I(PackageOpen, 17) + 'Productos entre ambos países' + I(ChevronRight, 15), 'primary')}
      ${id === world ? '' : b('trMirror', I(ArrowRightLeft, 16) + 'Ver ' + (imp ? 'exportaciones de ' : 'importaciones de ') + esc(other(pair).name), 'trMirror')}
      </div>`
  }
  // Entre qué lugares está cada socio en un año. Los montos iguales empatan, y uno que no se enlista podría ir
  // antes de los más chicos: nunca llegan a 100 mil dólares ni al 5 % del total. A esos no se les da un número.
  function lugares(f) {
    const lugar = new Map(),
      filas = f?.rows || [],
      fuera = f?.otros?.n || 0,
      mayor = (v) => v * (1 + archive.holgura(v)),
      tope = fuera ? Math.min(1e5, mayor(f.total) * 0.05, mayor(f.otros.v)) : 0
    for (let i = 0, j; i < filas.length; i = j) {
      const firme = filas[i].v * (1 - archive.holgura(filas[i].v)) > tope
      for (j = i; j < filas.length && filas[j].v === filas[i].v; ) j++
      for (let n = i; n < j; n++)
        lugar.set(filas[n].a * 256 + filas[n].b, { firme, alto: i, bajo: j - 1 + (firme ? 0 : fuera) })
    }
    return lugar
  }
  // La flecha cuenta los puestos que se movió con seguridad.
  function markChanges(updateList = true) {
    const ahora = lugares({ rows, total, otros }),
      antes = lugares(frames.get(year - 1))
    for (const r of rows) {
      const key = r.a * 256 + r.b,
        x = ahora.get(key),
        z = antes.get(key)
      r.place = x.firme ? x.alto + 1 : 0
      r.jump = !z || !x.firme ? 0 : z.alto > x.bajo ? z.alto - x.bajo : Math.min(z.bajo - x.alto, 0)
    }
    if (!updateList) return
    for (const el of panel.querySelectorAll('.trRow')) {
      const r = rows[Number(el.dataset.do.slice(6))]
      if (r) el.querySelector('.trRank').innerHTML = rankHtml(r)
    }
  }
  function rankHtml(r) {
    return (
      (r.place || '<span title="Sin lugar: alguno que no se enlista podría ir antes">–</span>') +
      (r.jump
        ? '<small title="Puestos respecto al año anterior" class="' +
          (r.jump > 0 ? 'gain' : 'loss') +
          '">' +
          (r.jump > 0 ? '↑' : '↓') +
          Math.abs(r.jump) +
          '</small>'
        : '')
    )
  }
  function render(steady = false) {
    const previous = new Map()
    if (steady && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
      for (const el of panel.querySelectorAll('.trRow'))
        previous.set(el.dataset.key, el.getBoundingClientRect().top)
    }
    sync()
    if (!!pair !== !!$('tools').querySelector('[data-do="trPeak"]')) controls()
    const shown = pair ? (pair.v ? [pair] : []) : rows.slice(0, amount)

    const max = peak()
    map.show(shown, main(), !!pair, imp, steady, max, pair)
    markChanges(false)
    const noteTime =
      years.length < 8
        ? '<p class="trNote">Esta categoría tiene una serie comparable de ' +
          years[0] +
          ' a ' +
          years.at(-1) +
          '. Las clasificaciones de 2017 y 2022 separan algunos productos de forma distinta.</p>'
        : ''
    const note = id === 'TWN' || (pair ? shown : rows).some((r) => [ids[r.a], ids[r.b]].includes('TWN'))
    const heading = id === world ? 'Intercambios' : imp ? 'Orígenes' : 'Destinos'
    $('trBody').innerHTML = `${
      pair
        ? detail()
        : rows.length
          ? `<div class="trTotal"><div><small>${direction()} · USD</small><strong title="${exact(total)}">${money(total)}</strong></div>
      ${b('trFind', I(ListFilter, 16) + heading + ' (' + fmt(rows.length + otros.n, 0) + ')', 'trFind')}</div>
      ${product ? '' : '<div id="trLeaders"></div>'}<div class="trCaption">${shown.length === 1 ? '1 flujo en el globo' : shown.length + ' flujos en el globo'} · Selecciona uno para verlo en detalle</div>
      <div id="trList"></div>`
          : `<p class="trMessage">Sin intercambios registrados para esta selección en ${year}. Prueba con otro producto, país o sentido.</p>${b('trCountry:MUNDO', 'Ver este producto en el mundo', 'secondary')}`
    }
      ${noteTime}${note ? warning : ''}${source()}`
    if (!pair && rows.length) {
      page = 0
      more()
      if (!product) leaders()
      if (previous.size) {
        for (const el of panel.querySelectorAll('.trRow')) {
          const old = previous.get(el.dataset.key)
          const distance =
            old === undefined ? 14 : Math.max(-110, Math.min(110, old - el.getBoundingClientRect().top))
          if (distance)
            el.animate(
              [
                { transform: 'translateY(' + distance + 'px)', opacity: 0.38 },
                { transform: 'none', opacity: 1 },
              ],
              { duration: 420, easing: 'cubic-bezier(.2,.7,.3,1)' },
            )
        }
      }
    }
  }
  async function leaders() {
    const box = $('trLeaders')
    if (!box) return
    const idx = ids.indexOf(id)
    try {
      const data =
        idx === -1 ? products.map((p, i) => [i, p[3]]) : await archive.products(year, idx, imp)
      if (!box.isConnected) return
      const top = [...data].sort((a, b) => b[1] - a[1]).slice(0, 3)
      box.innerHTML =
        '<div>Principales productos' +
        b('trProducts', 'Ver todos ' + I(ChevronRight, 13), 'goldlink') +
        '</div>' +
        top
          .map(([i, v]) => {
            const p = products[i],
              name = short(p)
            return b(
              'trProduct:' + p[0],
              '<span>' + esc(name) + '</span><strong>' + money(v) + '</strong>',
              'trLeader',
              name + ' · ' + exact(v),
            )
          })
          .join('')
    } catch {
      if (box.isConnected) box.innerHTML = b('trProducts', 'Consultar principales productos', 'goldlink')
    }
  }
  // Los que no se enlistan: cuántos son y cuánto suman.
  const socios = () => (id === world ? ['intercambio', 'intercambios'] : imp ? ['origen', 'orígenes'] : ['destino', 'destinos'])
  const sueltos = (guion) => {
    const [uno, varios] = socios()
    return !otros.n
      ? ''
      : '<p class="trNote">' +
          (otros.n === 1 ? 'Otro ' + uno + ' que no se enlista: ' : 'Otros ' + fmt(otros.n, 0) + ' ' + varios + ' que no se enlistan suman ') +
          money(otros.v) + ' (' + share(otros.v, suma) + ').' +
          (guion && rows.some((r) => !r.place) ? ' Con\u00a0–, no se sabe su lugar exacto.' : '') +
          '</p>'
  }
  function more() {
    $('trMore')?.remove()
    const end = page + 20
    $('trList').insertAdjacentHTML(
      'beforeend',
      rows
        .slice(page, end)
        .map((r, i) => rowButton(r, i + page))
        .join('') +
        (rows.length > end
          ? '<div id="trMore">' + b('trMore', 'Ver más ' + I(ChevronDown, 15), 'goldlink') + '</div>'
          : sueltos(true)),
    )
    for (const el of $('trList').querySelectorAll('.trRow:not([data-key])')) {
      const r = rows[Number(el.dataset.do.split(':')[1])]
      el.dataset.key = r.a + '-' + r.b
      el.onpointerenter = (e) => {
        if (e.pointerType === 'mouse') map.highlight(r)
      }
      el.onpointerleave = () => map.highlight(null)
      el.onfocus = () => map.highlight(r)
      el.onblur = () => map.highlight(null)
    }
    page = end
  }

  function picker(title, sub, placeholder, choices, action, match, first = '', nada = '') {
    dialog(
      'commerce',
      title,
      field('trQuery', placeholder) + '<div id="trChoices"></div>',
      'mediumD trPicker',
      sub,
    )
    nav('commerce')
    const input = $('trQuery'),
      list = $('trChoices')
    let filtered, limit
    function draw(reset = true) {
      const query = normalize(input.value)
      if (reset) {
        limit = 0
        list.innerHTML = query ? '' : first
        filtered = query ? choices.filter((item) => match(item, query)) : choices
        list.parentElement.scrollTop = 0
      }
      $('trNext')?.remove()
      list.insertAdjacentHTML(
        'beforeend',
        filtered
          .slice(limit, limit + 35)
          .map(action)
          .join(''),
      )
      limit += 35
      if (filtered.length > limit) {
        list.insertAdjacentHTML(
          'beforeend',
          '<button id="trNext" class="secondary">Ver más resultados</button>',
        )
        $('trNext').onclick = () => draw(false)
      }
      if (!list.children.length)
        list.innerHTML = nada
          ? '<p class="empty">No está entre los que se enlistan. Puede no tener registro o ser uno de los pequeños.</p>'
          : '<p class="empty">No hay coincidencias. Prueba con otro término.</p>'
      // Lo que no se enlista se dice al final de la lista, y arriba si es muy larga.
      if (filtered.length <= limit) list.insertAdjacentHTML('beforeend', nada)
    }
    input.oninput = () => draw()
    input.onkeydown = (e) => {
      if (e.key === 'Enter') list.querySelector('button')?.click()
    }
    draw()
    input.focus({ preventScroll: true })
  }
  function countries() {
    const list = [...places].sort((a, b) => a.name.localeCompare(b.name, 'es'))
    const option = (c) =>
      b(
        'trCountry:' + (c?.id || world),
        emblem(c) + '<span>' + esc(c?.name || 'Todo el mundo') + '</span>' + I(ChevronRight, 15),
        'trOption',
      )
    picker(
      'Economías y territorios',
      '226 zonas comerciales · BACI ' + year + ' · * Aproximación del grupo 490 para Taiwán',
      'País, territorio o código',
      list,
      option,
      matches,
      option(null),
    )
  }
  function find() {
    picker(
      id === world ? 'Buscar intercambio' : imp ? 'Buscar origen' : 'Buscar destino',
      label() + ' · ' + (product ? short(product) : 'Todas las mercancías'),
      'Nombre o código del país',
      rows.map((r, i) => i),
      (i) => rowButton(rows[i], i),
      (i, term) => {
        const r = rows[i]
        return id === world
          ? matches(places[r.a], term) ||
              matches(places[r.b], term) ||
              normalize(places[r.a].name + ' ' + places[r.b].name).includes(term)
          : matches(other(r), term)
      },
      rows.length > 35 ? sueltos() : '',
      sueltos(),
    )
  }
  async function choose(bilateral) {
    const ticket = seq,
      idx = ids.indexOf(id)
    const sub = bilateral
      ? places[pair.a].name + ' → ' + places[pair.b].name
      : direction() + (idx === -1 ? '' : ' de ' + label())
    dialog('commerce', 'Productos', '<p class="trMessage">Cargando productos…</p>', 'mediumD')
    const body = $('shade').querySelector('.dbody')
    try {
      const [data, todo] = await Promise.all([
        bilateral
          ? archive.between(year, pair.a, pair.b)
          : idx === -1
            ? products.map((p, n) => [n, p[3]])
            : archive.products(year, idx, imp),
        bilateral ? archive.pareja(year, pair.a, pair.b) : archive.entero(year, idx, imp),
      ])
      if (seq !== ticket || !body.isConnected) return
      const choices = [...data].sort((a, b) => b[1] - a[1])
      const otros = data.otros?.n ? data.otros : { n: 0, v: 0 },
        count = choices.length + otros.n
      // Los que faltan en la lista también se pueden buscar y abrir.
      if (idx !== -1 || bilateral) {
        const seen = new Set(data.map(([i]) => i))
        for (let i = 0; i < products.length; i++) if (!seen.has(i)) choices.push([i, null])
      }
      const cmd = bilateral ? 'trPairProduct:' : 'trProduct:'
      const sum = conjunto([...data.map(([, v]) => v), otros.v], todo, bilateral ? undefined : 5e-6),
        falta = bilateral && otros.n ? 'Consultar' : 'Sin registro'
      const faltan = otros.n
        ? '<p class="trNote">Se enlistan los principales. ' +
          (otros.n === 1 ? 'Falta un producto: ' : 'Otros ' + fmt(otros.n, 0) + ' productos suman ') +
          money(otros.v) + ' (' + share(otros.v, sum) + ').' +
          (bilateral ? ' Los muy pequeños no traen su monto.' : '') +
          '</p>'
        : ''
      const option = ([i, v]) => {
        const p = products[i],
          desc = p ? short(p) : 'Todos los productos'
        return b(
          cmd + (p ? p[0] : 'todos'),
          `<span><strong>${esc(desc)}</strong><small>${p ? 'SA ' + p[0] : 'Suma de las partidas'}${p && p[1] !== desc ? ' · ' + esc(p[1]) : ''}</small></span><span class="trVal">${v ? money(i < 0 ? todo || v : v) : falta}${v ? '<small>' + share(v, sum) + '</small>' : ''}</span>${I(ChevronRight, 15)}`,
          'trOption',
          desc + (v ? ' · ' + exact(i < 0 ? todo || v : v) : ''),
        )
      }
      picker(
        'Productos',
        sub + ' · ' + fmt(count, 0) + ' con registro en ' + year + ' · USD',
        'Aguacate, chips, litio o código SA',
        choices,
        option,
        ([i], term) => term.split(/\s+/).every((word) => productTerms()[i].includes(word)),
        option([-1, sum.t]) + faltan,
      )
    } catch (e) {
      if (body.isConnected) {
        console.error(e)
        body.innerHTML = error()
      }
    }
  }
  function pick(country, dir) {
    id = country
    imp = id !== world && (dir ? dir === 'imp' : imp)
    update()
  }
  async function handle(cmd, arg) {
    if (['trPlay', 'trPrev', 'trNextYear', 'trYear', 'trSpeed', 'trLoop'].includes(cmd))
      return time.action(cmd, arg)
    if (!['trLink', 'trOrbit', 'trDensity', 'trPause'].includes(cmd)) time.stop()
    switch (cmd) {
      case 'trOrbit':
        orbit(!spinning)
        break
      case 'trReverse': {
        if (!pair) return
        const route = ids[pair.b] + '-' + ids[pair.a]
        if (id !== world) imp = !imp
        update(route)
        break
      }
      case 'trPeak': {
        const ticket = seq,
          route = selectedRoute
        if (!route) return
        try {
          await Promise.all(years.map((y) => read(y)))
          if (ticket !== seq || route !== selectedRoute) return
          const highest = years.reduce((best, y) =>
            (amountAt(y, route) || 0) > (amountAt(best, route) || 0) ? y : best,
          )
          if (amountAt(highest, route)) time.action('trYear', highest)
          else toast(years.some(apartada) ? 'Muy pequeño o sin registro en todo el periodo' : 'Sin registros en el periodo')
        } catch {
          toast('No se pudo consultar toda la serie. Vuelve a intentarlo.')
        }
        break
      }
      case 'trDensity':
        amount = amount === 7 ? 15 : amount === 15 ? 30 : 7
        controls()
        if (rows.length) render(true)
        break
      case 'trCountry':
        pick(...arg.split(','))
        break
      case 'trCountries':
        countries()
        break
      case 'trProducts':
        choose(false)
        break
      case 'trFind':
        find()
        break
      case 'trPairProducts':
        choose(true)
        break
      case 'trProduct':
      case 'trPairProduct': {
        const withPair = cmd === 'trPairProduct'
        if (withPair && id === world) {
          id = ids[pair.a]
          imp = false
        }
        product = products[byCode.get(arg)] || null
        update(withPair ? ids[pair.a] + '-' + ids[pair.b] : '')
        break
      }
      case 'trMirror':
        id = other(pair).id
        imp = !imp
        update(ids[pair.a] + '-' + ids[pair.b])
        break
      case 'trDir':
        imp = arg === 'imp'
        update()
        break
      case 'trBack':
        focus(pair)
        break
      case 'trMore':
        more()
        break
      case 'trRow':
        close()
        focus(rows[Number(arg)])
        break
      case 'trRetry':
        if (!archive) return retry?.()
        update(selectedRoute ? ids[selectedRoute.a] + '-' + ids[selectedRoute.b] : '')
        break
      case 'trPause':
        map.toggle()
        controls()
        break
      case 'trLink':
        try {
          await navigator.clipboard.writeText('https://martincerda17.github.io/meridiano/' + href())
          toast('Enlace copiado')
        } catch {
          toast('Puedes copiar la dirección de esta página')
        }
        break
      case 'trDefinition':
        dialog(
          'commerce',
          'Sistema Armonizado',
          '<article><h4>SA ' +
            (year < 2022 ? '2017' : '2022') +
            ' · ' +
            product[0] +
            '</h4><p>' +
            esc(product[1]) +
            '</p><p>Los seis dígitos identifican una categoría de mercancías. Los nombres breves resumen esa categoría.</p>' +
            source() +
            '</article>',
          'mediumD',
        )
        break
    }
  }
  return {
    enter,
    leave,
    restore,
    pick,
    handle,
    controls,
    center: () => map.center(),
    look: () => map.look(),
    pause: time.stop,
    play: () => time.action('trPlay'),
    get active() {
      return active
    },
  }
}
