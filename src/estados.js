// Estados, provincias y regiones. Cada país es un archivo que se descarga cuando alguien entra a verlo.
import { piece } from './carga.js'
import { unpack } from './mapa.js'

// Cuántas divisiones tiene un país y cómo se llaman: [32, 'entidades federativas'].
export const divided = (code) => D.estados.n[code]
export const howMany = (code) => D.estados.n[code][2] ?? D.estados.n[code].slice(0, 2).join(' ')
const slug = (s) =>
  s
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
// Tonos apagados: el dorado se reserva para lo que está elegido.
const tones = ['#3f9f9a', '#5a86c9', '#86a862', '#9b72b4', '#c07562', '#78b7cf']

const file = (name) => {
  D.pieces['ESTADOS_' + name] ??= 'estados/' + (name === 'LISTA' ? 'lista' : name) + '.js' + D.estados.v
  return piece('ESTADOS_' + name)
}
const ready = {}
export const divisions = (code) =>
  (ready[code] ??= file(code).then(open, (e) => {
    delete ready[code]
    throw e
  }))

function open({ code, uno, varios, nota, fuente, m, packed, d }) {
  const { arcs, countries } = unpack({
    packed,
    scale: [0.002, 0.002],
    translate: [-180, -90],
    shapes: d.map((row, i) => [i, row[0], row[4]]),
  })
  const sides = new Map(),
    total = d.reduce((n, row) => n + row[2], 0)
  const list = d.map(([name, type, km2, [lat, lon, room], polygons, notice], i) => {
    // Solo las fronteras con otro estado: la costa ya la dibuja el país.
    const inner = [...new Set(polygons.flat(2).map((a) => (a < 0 ? ~a : a)))].filter((a) => a < m)
    for (const a of inner) sides.set(a, [...(sides.get(a) ?? []), i])
    return { i, name, slug: slug(name), type: type || uno, other: !!type, km2, share: km2 / total, p: [lat, lon], room, notice, region: countries[i], inner: inner.map((a) => arcs[a]), next: new Set() }
  })
  for (const [a, b] of sides.values())
    if (b !== undefined && a !== b) {
      list[a].next.add(b)
      list[b].next.add(a)
    }
  // Dos vecinos nunca llevan el mismo tono; entre los que quedan libres se usa el menos repetido.
  const used = tones.map(() => 0)
  for (const x of list.toSorted((a, b) => b.next.size - a.next.size)) {
    const taken = new Set([...x.next].map((n) => list[n].tone)),
      free = tones.map((_, k) => k).filter((k) => !taken.has(k)),
      k = (free.length ? free : tones.map((_, k) => k)).reduce((a, b) => (used[b] < used[a] ? b : a))
    x.tone = k
    x.color = tones[k]
    used[k]++
  }
  list.toSorted((a, b) => b.km2 - a.km2).forEach((x, k) => (x.rank = k + 1))
  return { code, uno, varios, nota, fuente, list, inner: arcs.slice(0, m), box: whole(list) }
}

// Recuadro de la parte principal de una división, sin sus islas lejanas.
export const frame = (x) => {
  const { w, s, e, n } = x.region.polygons[0]
  return [w, s, e, n]
}
// Recuadro del país que se ve de un vistazo: el grupo de divisiones más grande y las que le quedan cerca.
// Así Hawái, Canarias o la Guayana Francesa no obligan a alejarse.
function whole(list) {
  const groups = [],
    seen = new Set()
  for (const x of list) {
    if (seen.has(x.i)) continue
    const group = [],
      queue = [x.i]
    seen.add(x.i)
    while (queue.length) {
      const y = list[queue.pop()]
      group.push(y)
      for (const n of y.next)
        if (!seen.has(n)) {
          seen.add(n)
          queue.push(n)
        }
    }
    groups.push(group)
  }
  const size = (g) => g.reduce((n, x) => n + x.km2, 0),
    grow = (a, b) => [Math.min(a[0], b[0]), Math.min(a[1], b[1]), Math.max(a[2], b[2]), Math.max(a[3], b[3])]
  groups.sort((a, b) => size(b) - size(a))
  const main = size(groups[0]),
    span = (b) => Math.max(b[2] - b[0], b[3] - b[1], 1.5)
  let box = groups.shift().map(frame).reduce(grow)
  for (let more = true; more; ) {
    more = false
    for (let i = 0; i < groups.length; i++) {
      const other = groups[i].map(frame).reduce(grow),
        both = grow(box, other),
        gap = Math.max(other[0] - box[2], box[0] - other[2], other[1] - box[3], box[1] - other[3])
      // Entra lo que está cerca sin alejar demasiado la vista, o lo que es casi tan grande como lo demás.
      if (size(groups[i]) < main * 0.35 && (gap > span(box) * 0.42 || span(both) > span(box) * 1.6)) continue
      box = both
      groups.splice(i, 1)
      more = true
      break
    }
  }
  return box
}

// Buscador: nombres de todas las divisiones del mundo.
let names
export const directory = () =>
  (names ??= file('LISTA').then(
    (all) =>
      Object.entries(all).flatMap(([code, text]) =>
        text.split('|').map((t) => {
          const [name, ...other] = t.split('~')
          return { code, name, slug: slug(name), key: slug([name, ...other].join(' ')).replaceAll('-', ' ') }
        }),
      ),
    (e) => {
      names = null
      throw e
    },
  ))
