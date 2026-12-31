// Junta los contornos (fuentes/estados.json) con los nombres (datos/estados.json) y escribe un archivo
// por país en docs/estados. La lista para el buscador va aparte y solo se descarga al buscar.
import fs from 'node:fs'
import { createHash } from 'node:crypto'

const plural = (type) =>
  type.replace(/^[^,]*?(?= (?:de|del|con|en)(?: |$)|$)/, (t) =>
    t.replace(/\p{L}+/gu, (w) => (/ión$/.test(w) ? w.slice(0, -3) + 'iones' : /[aeiouáéó]$/.test(w) ? w + 's' : /s$/.test(w) ? w : w + 'es')),
  )
// «28 estados y 8 territorios de la unión», no «36 estados». Con «juntas», el nombre general las abarca a todas.
function title({ varios, juntas }, rows) {
  const others = rows.filter((r) => r.more.t),
    n = rows.length - others.length,
    types = new Set(others.map((r) => r.more.t))
  if (juntas || !others.length) return
  if (n < 2) return rows.length + ' divisiones'
  if (others.length === 1) return n + ' ' + varios + ' y ' + others[0].name
  return types.size === 1 ? n + ' ' + varios + ' y ' + others.length + ' ' + plural(others[0].more.t) : rows.length + ' divisiones'
}

export function divisions(parsed) {
  const shapes = JSON.parse(fs.readFileSync('fuentes/estados.json', 'utf8')),
    names = JSON.parse(fs.readFileSync('datos/estados.json', 'utf8')),
    dir = 'docs/estados/',
    order = new Intl.Collator('es'),
    files = {},
    index = {},
    list = {}
  for (const [code, { m, packed, d }] of Object.entries(shapes)) {
    const { uno, varios, nota, fuente, d: called } = names[code]
    const rows = Object.entries(d)
      .map(([id, [km2, p, polygons]]) => {
        const [name, more = {}] = called[id]
        return { name, more, row: [name, more.t ?? 0, km2, p, polygons, ...(more.aviso ? [[more.aviso, ...more.fuente]] : [])] }
      })
      .sort((a, b) => order.compare(a.name, b.name))
    files[code + '.js'] =
      'window.ESTADOS_' + code + '=' + parsed({ code, uno, varios, ...(nota && { nota, fuente }), m, packed, d: rows.map((r) => r.row) })
    const said = title(names[code], rows)
    index[code] = [rows.length, varios, ...(said ? [said] : [])]
    // «|» separa divisiones y «~» añade cómo se llama en otros idiomas.
    list[code] = rows.map((r) => r.name + (r.more.b ? '~' + r.more.b : '')).join('|')
  }
  files['lista.js'] = 'window.ESTADOS_LISTA=' + parsed(list)
  fs.mkdirSync(dir, { recursive: true })
  for (const old of fs.readdirSync(dir)) if (!files[old]) fs.unlinkSync(dir + old)
  const sha = createHash('sha1')
  for (const [name, text] of Object.entries(files)) {
    fs.writeFileSync(dir + name, text)
    sha.update(text)
  }
  return { v: '?v=' + sha.digest('hex').slice(0, 8), n: index }
}
