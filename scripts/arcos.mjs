// Compacta el mapa TopoJSON: las diferencias entre puntos caben casi siempre en un byte.
export function pack(geo) {
  const bytes = []
  const number = (n) => {
    n >>>= 0
    while (n > 127) {
      bytes.push((n & 127) | 128)
      n >>>= 7
    }
    bytes.push(n)
  }
  number(geo.arcs.length)
  for (const arc of geo.arcs) {
    number(arc.length)
    for (const p of arc) for (const d of p) number((d << 1) ^ (d >> 31))
  }
  return {
    packed: Buffer.from(bytes).toString('base64'),
    ...geo.transform,
    shapes: geo.objects.countries.geometries.map((g) => [
      g.id ?? '',
      g.properties.name,
      g.type === 'Polygon' ? [g.arcs] : (g.arcs ?? []),
    ]),
  }
}
