// Las series anuales viajan por columnas y como diferencias entre años: ocupan la mitad.
// Conservan todo lo que el atlas muestra: enteros desde mil y tres decimales por debajo.
export const tidy = (v) => (v == null ? null : Math.abs(v) >= 1000 ? Math.round(v) : +v.toFixed(3))
export function series(countries) {
  const list = Object.values(countries),
    keys = [...new Set(list.flatMap((c) => Object.keys(c.s)))],
    columns = {}
  for (const k of keys) {
    let places = 0
    for (const c of list)
      for (const v of c.s[k]?.slice(1) || [])
        if (v != null && Math.abs(v) < 1000) places = Math.max(places, (String(tidy(v)).split('.')[1] || '').length)
    const f = 10 ** places
    columns[k] = [
      places,
      list.map((c) => {
        const s = c.s[k]
        if (!s) return 0
        let last = 0
        return [
          s[0],
          ...s.slice(1).map((v) => {
            if (v == null) return null
            const n = Math.round(tidy(v) * f),
              step = n - last
            last = n
            return step
          }),
        ]
      }),
    ]
  }
  // El orden de las series de cada país se conserva porque decide cómo se listan.
  const order = list.map((c) => Object.keys(c.s).map((k) => keys.indexOf(k)))
  return { list: list.map(({ s, ...c }) => c), columns, order }
}
