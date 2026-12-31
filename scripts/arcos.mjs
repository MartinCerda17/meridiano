// Compacta el mapa TopoJSON: las diferencias entre puntos caben casi siempre en un byte.
export function bytes(arcs) {
  const bytes = []
  const number = (n) => {
    n >>>= 0
    while (n > 127) {
      bytes.push((n & 127) | 128)
      n >>>= 7
    }
    bytes.push(n)
  }
  number(arcs.length)
  for (const arc of arcs) {
    number(arc.length)
    for (const p of arc) for (const d of p) number((d << 1) ^ (d >> 31))
  }
  return Buffer.from(bytes).toString('base64')
}
export function pack(geo) {
  return {
    packed: bytes(geo.arcs),
    ...geo.transform,
    shapes: geo.objects.countries.geometries.map((g) => [
      g.id ?? '',
      g.properties.name,
      g.type === 'Polygon' ? [g.arcs] : (g.arcs ?? []),
    ]),
  }
}
