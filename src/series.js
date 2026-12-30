// Las series anuales viajan por columnas y como diferencias entre años (scripts/series.mjs).
// Aquí vuelven a su forma: { PAÍS: { …, s: { clave: [primer año, valor, valor, …] } } }.
export function unfold({ list, columns, order }) {
  const keys = Object.keys(columns),
    out = {}
  const row = (k, i) => {
    const [places, rows] = columns[k],
      f = 10 ** places
    let last = 0
    return rows[i].map((v, n) => (n ? (v == null ? null : (last += v) / f) : v))
  }
  list.forEach((c, i) => {
    out[c.id] = { ...c, s: Object.fromEntries(order[i].map((n) => [keys[n], row(keys[n], i)])) }
  })
  return out
}
