// Prepara los estados, provincias y regiones de cada país a partir de Natural Earth.
//
//   node scripts/estados.mjs <carpeta con ne_10m_admin_1_states_provinces.shp y .dbf>
//
// Escribe fuentes/estados.json, que ya está en el repositorio: solo hace falta repetirlo si cambia el
// mapa de origen o la forma de agrupar. Los nombres viven aparte, en datos/estados.json.
//
// Los vecinos comparten sus vértices exactos. Por eso cada frontera se guarda una sola vez, como arco:
// al simplificar no quedan huecos y para unir provincias basta con quitar los arcos que las separan.
import fs from 'node:fs'
import { bytes } from './arcos.mjs'

const from = process.argv[2]
if (!from) throw Error('Falta la carpeta con el mapa de Natural Earth.')
const file = from + '/ne_10m_admin_1_states_provinces'
const rad = Math.PI / 180

// ---------- Lectura del shapefile
const dbf = fs.readFileSync(file + '.dbf'),
  shp = fs.readFileSync(file + '.shp')
const rows = []
{
  const n = dbf.readUInt32LE(4),
    head = dbf.readUInt16LE(8),
    size = dbf.readUInt16LE(10),
    fields = []
  for (let o = 32, at = 1; dbf[o] !== 13; o += 32) {
    const name = dbf.toString('latin1', o, o + 11).split('\0')[0]
    fields.push([name, at, dbf[o + 16]])
    at += dbf[o + 16]
  }
  const wanted = new Set('adm0_a3 adm1_code iso_3166_2 name name_es name_en name_local type type_en region geonunit gu_a3 wikidataid'.split(' '))
  let p = 100
  for (let i = 0; i < n; i++) {
    const row = {}
    for (const [name, at, len] of fields)
      if (wanted.has(name)) row[name] = dbf.toString('utf8', head + i * size + at, head + i * size + at + len).replaceAll('\0', '').trim()
    const long = shp.readInt32BE(p + 4) * 2,
      o = p + 8,
      parts = shp.readInt32LE(o + 36),
      total = shp.readInt32LE(o + 40),
      xy = o + 44 + parts * 4,
      starts = Array.from({ length: parts }, (_, k) => shp.readInt32LE(o + 44 + k * 4)).concat(total)
    row.rings = starts.slice(0, -1).map((a, k) => {
      const ring = []
      for (let j = a; j < starts[k + 1]; j++) ring.push([shp.readDoubleLE(xy + j * 16), shp.readDoubleLE(xy + j * 16 + 8)])
      return ring
    })
    rows.push(row)
    p += 8 + long
  }
}

// ---------- Qué se muestra en cada país
// El archivo trae el nivel más fino. Aquí se une hasta la división que la gente conoce.
const CODE = { SDS: 'SSD', PSX: 'PSE', SAH: 'ESH', KOS: 'UNK', ALD: 'ALA', KAB: 'KAZ', CYN: 'CYP', SOL: 'SOM' }
const BY_REGION = new Set('PHL UGA ITA FRA ESP BFA GIN UNK LKA'.split(' '))
const to = (name, list) => Object.fromEntries(list.split('|').map((n) => [n, name]))
const JOIN = {
  GBR: (r) => r.geonunit,
  BIH: (r) => ({ 'Brčko Distrikt': 'Brčko', Posavina: 'Federacija Bosna i Hercegovina' })[r.name] ?? r.region,
  ISL: (r) => (r.name === 'Reykjavík' ? 'ISL-709' : null),
  // Letonia movió municipios entre regiones en 2021, y Eslovenia, en 2015.
  LVA: (r) =>
    ({
      ...to('Kurzeme', 'Tukums|Engures|Jaunpils|Kandavas'),
      ...to('Vidzeme', 'Limbaži|Alojas|Salacgrivas|Ogre|Ikskiles|Keguma|Lielvardes|Saulkrastu|Sejas'),
    })[r.name] ?? r.region,
  SVN: (r) =>
    ({ Litija: 'Zasavska', Ormož: 'Podravska', ...to('Spodnjeposavska', 'Radece|Bistrica ob Sotli|Krsko') })[r.name] ?? r.region,
  IRL: (r) => ({ ...to('Dublin', 'Dún Laoghaire–Rathdown|Fingal|South Dublin'), ...to('Tipperary', 'North Tipperary|South Tipperary') })[r.name] ?? r.name,
  HUN: (r) =>
    r.type_en !== 'Urban county'
      ? r.name
      : {
          ...to('Gyor-Moson-Sopron', 'Sopron|Gyôr'),
          ...to('Csongrád', 'Szeged|Hódmezôvásárhely'),
          ...to('Fejér', 'Dunaújváros|Székesfehérvár'),
          ...to('Zala', 'Zalaegerszeg|Nagykanizsa'),
          Salgótarján: 'Nógrád', Szolnok: 'Jász-Nagykun-Szolnok', Érd: 'Pest', Eger: 'Heves', Miskolc: 'Borsod-Abaúj-Zemplén',
          Kecskemét: 'Bács-Kiskun', Tatabánya: 'Komárom-Esztergom', Szombathely: 'Vas', Veszprém: 'Veszprém', Kaposvár: 'Somogy',
          Pécs: 'Baranya', Szekszárd: 'Tolna', Békéscsaba: 'Békés', Debrecen: 'Hajdú-Bihar', Nyíregyháza: 'Szabolcs-Szatmár-Bereg',
        }[r.name],
  // El archivo trae varios municipios en la región equivocada, o sin región.
  MKD: (r) =>
    ({
      ...to('Pelagonia', 'Resen|Demir Hisar|Mogila'),
      ...to('Eastern', 'Berovo|Probištip|Zrnovci'),
      ...to('Vardar', 'Demir Kapija|Sveti Nikole|Rosoman'),
      ...to('Southeastern', 'Radoviš|Strumitsa|Gevgelija|Bosilovo'),
      ...to('Northeastern', 'Lipkovo|Staro Nagoričane'),
      ...to('Southwestern', 'Brod|Oslomej|Drugovo|Plasnica'),
      ...to('Polog', 'Jegunovce|Tearce|Tetovo|Vrapcište'),
      Skopje: 'Skopje',
    })[r.name] ?? r.region.replace('Greater ', ''),
  MUS: (r) => ({ ...to('Plaines Wilhems', 'Beau Bassin-Rose Hill|Quatre Bornes|Vacoas-Phoenix|Curepipe'), 'Port Louis city': 'Port Louis' })[r.name] ?? r.name,
  AUS: (r) => ({ 'Macquarie Island': 'Tasmania', 'Lord Howe Island': 'New South Wales' })[r.name] ?? r.name,
  NZL: (r) => (/ Islands$|Snares/.test(r.name) && r.name !== 'Chatham Islands Territory' ? 'Outlying Islands' : r.name),
  SYR: (r) => (r.name === 'UNDOF' ? 'Quneitra' : r.name),
}
// Lo que pertenece a otra ficha del atlas o es una base militar.
const SKIP = new Set(['Svalbard', 'Bouvet Island', 'Tokelau', 'Paracel Islands'])
const countries = JSON.parse(fs.readFileSync('datos/mundo.json', 'utf8')).countries

const groups = {}
for (const r of rows) {
  const code = CODE[r.adm0_a3] ?? r.adm0_a3
  if (!countries[code] || !r.name || SKIP.has(r.name)) continue
  if (r.adm0_a3 === 'KAB') r.join = 'Qyzylorda'
  const key = r.join ?? (JOIN[code] ? JOIN[code](r) : BY_REGION.has(code) ? r.region : null)
  const list = (groups[code] ??= new Map())
  const id = key ?? r.adm1_code
  if (!list.has(id)) list.set(id, [])
  list.get(id).push(r)
}
// El cosmódromo de Baikonur se une a la región que lo rodea.
if (groups.KAZ?.has('Qyzylorda')) {
  const host = [...groups.KAZ].find(([k, l]) => k !== 'Qyzylorda' && /yzyl-?orda|Kyzylorda|Qyzylorda/i.test(l[0].name))
  if (!host) throw Error('No se encontró la región de Baikonur.')
  host[1].push(...groups.KAZ.get('Qyzylorda'))
  groups.KAZ.delete('Qyzylorda')
}

// ---------- Geometría
const sphere = (ring) => {
  // Superficie sobre la esfera, en km². Positiva si el anillo gira como las manecillas del reloj.
  let s = 0
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++)
    s += (ring[i][0] - ring[j][0]) * rad * (2 + Math.sin(ring[i][1] * rad) + Math.sin(ring[j][1] * rad))
  return (s / 2) * 6371.0088 ** 2
}
const inside = ([x, y], ring) => {
  let yes = false
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [a, b] = ring[i],
      [c, d] = ring[j]
    if (b > y !== d > y && x < ((c - a) * (y - b)) / (d - b) + a) yes = !yes
  }
  return yes
}
// Douglas-Peucker con la longitud encogida según la latitud.
function thin(line, tol) {
  if (line.length < 3) return line
  const keep = new Uint8Array(line.length)
  keep[0] = keep[line.length - 1] = 1
  const jobs = [[0, line.length - 1]]
  while (jobs.length) {
    const [a, b] = jobs.pop()
    if (b - a < 2) continue
    const k = Math.cos(line[a][1] * rad),
      dx = (line[b][0] - line[a][0]) * k,
      dy = line[b][1] - line[a][1],
      len = dx * dx + dy * dy
    let far = 0,
      at = -1
    for (let i = a + 1; i < b; i++) {
      const px = (line[i][0] - line[a][0]) * k,
        py = line[i][1] - line[a][1],
        t = len ? Math.max(0, Math.min(1, (px * dx + py * dy) / len)) : 0,
        d = Math.hypot(px - t * dx, py - t * dy)
      if (d > far) {
        far = d
        at = i
      }
    }
    if (far > tol || (line[a] === line[b] && at > 0 && jobs.length === 0 && far > 0)) {
      keep[at] = 1
      jobs.push([a, at], [at, b])
    }
  }
  return line.filter((_, i) => keep[i])
}
// El punto más interior: ahí cabe mejor el nombre.
function heart(rings) {
  let w = 1e9, s = 1e9, e = -1e9, n = -1e9
  for (const [x, y] of rings[0]) {
    w = Math.min(w, x); e = Math.max(e, x); s = Math.min(s, y); n = Math.max(n, y)
  }
  const k = Math.cos(((s + n) / 2) * rad)
  const room = (x, y) => {
    let best = Infinity,
      yes = false
    for (const ring of rings)
      for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
        const [a, b] = ring[i],
          [c, d] = ring[j]
        if (b > y !== d > y && x < ((c - a) * (y - b)) / (d - b) + a) yes = !yes
        const ux = (c - a) * k,
          uy = d - b,
          t = Math.max(0, Math.min(1, ((x - a) * k * ux + (y - b) * uy) / (ux * ux + uy * uy || 1)))
        best = Math.min(best, Math.hypot((x - a) * k - t * ux, y - b - t * uy))
      }
    return yes ? best : -best
  }
  let top = [-Infinity]
  let cx = (w + e) / 2, cy = (s + n) / 2, rx = (e - w) / 2, ry = (n - s) / 2
  for (let round = 0; round < 5; round++) {
    const N = round ? 6 : 16
    const [x0, y0] = [cx, cy]
    for (let i = -N; i <= N; i++)
      for (let j = -N; j <= N; j++) {
        const x = x0 + (rx * i) / N, y = y0 + (ry * j) / N, r = room(x, y)
        if (r > top[0]) { top = [r, x, y]; cx = x; cy = y }
      }
    rx /= round ? 4 : 10
    ry /= round ? 4 : 10
  }
  return [+top[2].toFixed(2), +top[1].toFixed(2), +top[0].toFixed(3)]
}

const INNER = 0.0035, // grados: menos de medio pixel con el mayor acercamiento
  OUTER = 0.011,
  GRID = 0.002
function prepare(list) {
  const ids = new Map(), // vértice → número
    points = []
  const vertex = (p) => {
    const k = p[0].toFixed(7) + ',' + p[1].toFixed(7)
    if (!ids.has(k)) {
      ids.set(k, points.length)
      points.push(p)
    }
    return ids.get(k)
  }
  // Cada lado se apunta con quién queda a su derecha. Si los dos lados son del mismo grupo, desaparece.
  const edges = new Map()
  const owners = [...list.keys()],
    areas = owners.map(() => 0)
  owners.forEach((id, g) => {
    for (const r of list.get(id))
      for (const ring of r.rings) {
        areas[g] += sphere(ring)
        const v = ring.map(vertex)
        for (let i = 1; i < v.length; i++) {
          if (v[i] === v[i - 1]) continue
          const a = Math.min(v[i], v[i - 1]),
            b = Math.max(v[i], v[i - 1]),
            k = a * 4194304 + b,
            e = edges.get(k) ?? edges.set(k, { a, b, go: -1, back: -1 }).get(k)
          if (v[i - 1] === a) e.go = g
          else e.back = g
        }
      }
  })
  const at = new Map()
  for (const [k, e] of edges) {
    if (e.go === e.back) {
      edges.delete(k)
      continue
    }
    for (const v of [e.a, e.b]) at.set(v, [...(at.get(v) ?? []), e])
  }
  const pair = (e, v) => (e.a === v ? [e.go, e.back] : [e.back, e.go])
  const node = (v) => {
    const l = at.get(v)
    if (l.length !== 2) return true
    const [p, q] = pair(l[0], v),
      [r, s] = pair(l[1], v)
    return p !== s || q !== r
  }
  // Arcos: de un nudo al siguiente, siempre entre los mismos dos vecinos.
  const arcs = []
  const walk = (e, v) => {
    const [right, left] = pair(e, v),
      line = [v]
    let now = v
    for (;;) {
      e.used = true
      now = e.a === now ? e.b : e.a
      line.push(now)
      if (now === v || node(now)) break
      const next = at.get(now).find((x) => !x.used)
      if (!next) break
      e = next
    }
    arcs.push({ line, right, left })
  }
  for (const [v, l] of at) if (node(v)) for (const e of l) if (!e.used) walk(e, v)
  for (const e of edges.values()) if (!e.used) walk(e, e.a)

  // Primero las fronteras interiores: son las únicas que se dibujan como línea.
  arcs.sort((a, b) => Number(a.right < 0 || a.left < 0) - Number(b.right < 0 || b.left < 0))
  const inner = arcs.filter((a) => a.right >= 0 && a.left >= 0).length
  const snap = ([x, y]) => [Math.round((x + 180) / GRID), Math.round((y + 90) / GRID)]
  arcs.forEach((a, i) => {
    const full = a.line.map((v) => points[v])
    a.full = full
    let slim
    if (a.line[0] === a.line.at(-1) && full.length > 8) {
      // Un contorno cerrado se parte en dos para que no se reduzca a un punto.
      let far = 0, half = 1
      full.forEach((p, k) => {
        const d = Math.hypot(p[0] - full[0][0], p[1] - full[0][1])
        if (d > far) { far = d; half = k }
      })
      const tol = Math.min(i < inner ? INNER : OUTER, far / 6)
      slim = [...thin(full.slice(0, half + 1), tol), ...thin(full.slice(half), tol).slice(1)]
    } else slim = thin(full, i < inner ? INNER : OUTER)
    const q = slim.map(snap)
    a.q = q.filter((p, k) => !k || p[0] !== q[k - 1][0] || p[1] !== q[k - 1][1])
    if (a.q.length < 2) a.q = [q[0], q.at(-1)]
  })

  // Anillos de cada grupo: arcos con el grupo a la derecha, uno detrás de otro.
  const shapes = owners.map((id, g) => {
    const mine = []
    arcs.forEach((a, i) => {
      if (a.right === g) mine.push({ i, from: a.line[0], to: a.line.at(-1), line: a.full })
      if (a.left === g) mine.push({ i: ~i, from: a.line.at(-1), to: a.line[0], line: a.full.toReversed() })
    })
    const starts = new Map()
    for (const m of mine) starts.set(m.from, [...(starts.get(m.from) ?? []), m])
    const rings = []
    for (const m of mine) {
      if (m.used) continue
      const ring = [m]
      m.used = true
      while (ring.at(-1).to !== ring[0].from) {
        const next = starts.get(ring.at(-1).to)?.find((x) => !x.used)
        if (!next) throw Error('Contorno abierto en ' + id)
        next.used = true
        ring.push(next)
      }
      const line = ring.flatMap((x, k) => (k ? x.line.slice(1) : x.line))
      rings.push({ ids: ring.map((x) => x.i), line, area: sphere(line) })
    }
    const outer = rings.filter((r) => r.area > 0).sort((a, b) => b.area - a.area),
      holes = rings.filter((r) => r.area <= 0)
    if (!outer.length) throw Error('Sin contorno: ' + id)
    // Islotes que no se distinguen ni de cerca.
    const kept = outer.filter((r, k) => !k || r.area > Math.min(8, outer[0].area / 400))
    const polygons = kept.map((r) => [r])
    for (const h of holes) {
      if (Math.abs(h.area) < 2) continue
      const p = h.line[0],
        host = polygons.filter((q) => inside(p, q[0].line) || q[0].line.includes(p)).at(-1)
      host?.push(h)
    }
    return {
      id,
      area: areas[g],
      // Sobre el contorno que se dibuja: en una isla diminuta, el original puede dejarlo en el agua.
      heart: heart(polygons[0].map((r) => r.ids.flatMap((i) => (i < 0 ? arcs[~i].q.toReversed() : arcs[i].q)).map(([x, y]) => [x * GRID - 180, y * GRID - 90]))),
      polygons: polygons.map((q) => q.map((r) => r.ids)),
    }
  })
  // Solo se guardan los arcos que alguien usa.
  const order = [...new Set(shapes.flatMap((s) => s.polygons.flat(2).map((i) => (i < 0 ? ~i : i))))].sort((a, b) => a - b),
    place = new Map(order.map((i, k) => [i, k]))
  const geo = {
    transform: { scale: [GRID, GRID], translate: [-180, -90] },
    arcs: order.map((i) => arcs[i].q.map((p, k, l) => (k ? [p[0] - l[k - 1][0], p[1] - l[k - 1][1]] : p))),
  }
  return {
    m: order.filter((i) => i < inner).length,
    packed: bytes(geo.arcs),
    d: Object.fromEntries(
      shapes.map((s) => [
        s.id,
        [Math.round(s.area * 10) / 10, s.heart, s.polygons.map((q) => q.map((r) => r.map((i) => (i < 0 ? ~place.get(~i) : place.get(i)))))],
      ]),
    ),
  }
}

const out = {},
  catalogue = {}
for (const code of Object.keys(groups).sort()) {
  const list = groups[code],
    area = countries[code].area
  // En un país muy pequeño las divisiones no se distinguen ni con el mayor acercamiento.
  if (list.size < 2 || area < 1000 || ['ATA', 'ALA', 'KIR', 'UMI'].includes(code)) continue
  out[code] = prepare(list)
  catalogue[code] = [...list].map(([id, l]) => ({
    id,
    ne: l.length > 1 ? l.map((r) => r.name).slice(0, 6).join(', ') : l[0].name,
    es: l.length > 1 ? id : l[0].name_es,
    en: l.length > 1 ? id : l[0].name_en,
    tipo: l[0].type_en,
    iso: l.length > 1 ? '' : l[0].iso_3166_2,
    wd: l.length > 1 ? '' : l[0].wikidataid,
    km2: Math.round(out[code].d[id][0]),
    p: out[code].d[id][1].slice(0, 2),
  }))
}
fs.writeFileSync('fuentes/estados.json', JSON.stringify(out))
if (process.argv[3]) fs.writeFileSync(process.argv[3], JSON.stringify(catalogue, null, 1))
const n = Object.values(out).reduce((t, c) => t + Object.keys(c.d).length, 0)
console.log(Object.keys(out).length + ' países · ' + n + ' divisiones · ' + (fs.statSync('fuentes/estados.json').size / 1024).toFixed(0) + ' KB')
