// Gente, animales y barcos que recorren el mapa. Se dibujan con código, de perfil y mirando a la derecha,
// una vez por imperio. Son figuras de estudio: ropa y equipo resumidos, sin insignias inventadas.
export const CUADROS = 12
export const ANCHO = 132,
  ALTO = 116
const SUELO = 100, // altura del piso dentro del cuadro
  T = Math.PI * 2

// Cómo se ve cada columna. «piel» y «ropa» son tonos naturales; el color del imperio va en tela y estandarte.
const base = { piel: '#b98a62', ropa: '#a8926c', tocado: 'casco', metal: '#b9b7ab', escudo: 'redondo', arma: 'lanza', caballo: '#6b4630', barco: 'galera' }
export const trajes = {
  mongol: { ropa: '#5f5443', tocado: 'gorro', arma: 'arco', escudo: '', caballo: '#7a5233', barco: 'junco' },
  romano: { ropa: '#8d3b2e', metal: '#c9a35c', escudo: 'alto' },
  otomano: { ropa: '#6d5a4c', tocado: 'turbante', barco: 'galera' },
  espanol: { piel: '#cfa27c', ropa: '#4f4a48', metal: '#c4c8cc', barco: 'nao' },
  britanico: { piel: '#d3a985', ropa: '#8b3a34', tocado: 'sombrero', escudo: '', arma: 'fusil', barco: 'nao' },
  persa: { ropa: '#8a6f3f', tocado: 'gorro', escudo: 'alto' },
  mexica: { piel: '#96643f', ropa: '#e0d5bd', tocado: 'plumas', arma: 'maza', barco: 'canoa' },
  inca: { piel: '#96643f', ropa: '#8a3f35', tocado: 'plumas', arma: 'maza', barco: 'canoa' },
  mali: { piel: '#5d3d29', ropa: '#d8cbb0', tocado: 'turbante', escudo: '', barco: 'canoa' },
  egipto: { piel: '#9b6a45', ropa: '#e6dcc4', tocado: 'cabello', escudo: 'alto', barco: 'nilo' },
  sumeria: { piel: '#a5764f', ropa: '#cdbb95', tocado: 'cabello', barco: 'nilo' },
  grecia: { ropa: '#d9cfb8', metal: '#c9a35c', tocado: 'cresta' },
  maya: { piel: '#96643f', ropa: '#d9cbaa', tocado: 'plumas', barco: 'canoa' },
  han: { piel: '#c79a70', ropa: '#5b4a45', tocado: 'cabello', escudo: 'alto', barco: 'junco' },
  caral: { piel: '#96643f', ropa: '#d9cdb0', tocado: 'cabello', escudo: '', arma: '', barco: 'canoa' },
  indo: { piel: '#8f6240', ropa: '#e3d8c0', tocado: 'cabello', escudo: '', arma: '', barco: 'nilo' },
  minoica: { piel: '#a5764f', ropa: '#a34f3b', tocado: 'cabello', escudo: '', arma: '', barco: 'galera' },
  olmeca: { piel: '#96643f', ropa: '#d9cdb0', tocado: 'cabello', escudo: '', arma: '', barco: 'canoa' },
  cartago: { ropa: '#d9cfb8', metal: '#c9a35c' },
  maurya: { piel: '#8f6240', ropa: '#e6dcc4', tocado: 'turbante', escudo: 'alto', barco: 'nilo' },
  teotihuacan: { piel: '#96643f', ropa: '#d9cdb0', tocado: 'plumas', arma: 'maza', barco: 'canoa' },
  aksum: { piel: '#5d3d29', ropa: '#e6dcc4', tocado: 'cabello', barco: 'vela' },
  abasi: { ropa: '#33302f', tocado: 'turbante', barco: 'vela' },
  vikingos: { piel: '#d3a985', ropa: '#5a5347', metal: '#a9adad', barco: 'drakkar' },
  polinesia: { piel: '#8f6240', ropa: '#c9b48a', tocado: 'cabello', escudo: '', arma: '', barco: 'doble' },
  purepecha: { piel: '#96643f', ropa: '#d9cbaa', tocado: 'plumas', arma: 'maza', barco: 'canoa' },
  omeya: { ropa: '#cfc3a6', tocado: 'turbante', barco: 'vela' },
  jemer: { piel: '#96643f', ropa: '#d9cdb0', tocado: 'cabello', escudo: 'alto', barco: 'canoa' },
  alejandro: { ropa: '#cdbf9f', tocado: 'cresta', metal: '#b98a4a', escudo: 'redondo', arma: 'lanza', caballo: '#5a3c28', barco: 'galera' },
  mogoles: { piel: '#9a6a47', ropa: '#e3d2b4', tocado: 'turbante', metal: '#b9b7ab', escudo: 'redondo', arma: 'arco', caballo: '#6b4630', barco: 'nilo' },
}
export const traje = (id) => ({ ...base, ...trajes[id] })

// Aclara (k > 0) u oscurece (k < 0) un color. Siempre devuelve seis cifras, para poder encadenarlo.
const tono = (hex, k) =>
  '#' +
  [1, 3, 5]
    .map((i) => {
      const c = parseInt(hex.slice(i, i + 2), 16)
      return Math.round(k < 0 ? c * (1 + k) : c + (255 - c) * k).toString(16).padStart(2, '0')
    })
    .join('')
// Trazo con puntas redondas que se adelgaza: piernas, brazos y trompas.
function rama(c, puntos, a, b, color) {
  c.fillStyle = color
  c.beginPath()
  const n = puntos.length - 1,
    borde = [[], []]
  puntos.forEach(([x, y], i) => {
    const [x0, y0] = puntos[Math.max(0, i - 1)],
      [x1, y1] = puntos[Math.min(n, i + 1)],
      l = Math.hypot(x1 - x0, y1 - y0) || 1,
      w = (a + ((b - a) * i) / n) / 2
    borde[0].push([x - ((y1 - y0) / l) * w, y + ((x1 - x0) / l) * w])
    borde[1].unshift([x + ((y1 - y0) / l) * w, y - ((x1 - x0) / l) * w])
  })
  borde.flat().forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)))
  c.closePath()
  c.fill()
  for (const [[x, y], r] of [
    [puntos[0], a / 2],
    [puntos[n], b / 2],
  ]) {
    c.beginPath()
    c.arc(x, y, r, 0, T)
    c.fill()
  }
}
const pinta = (c, d, relleno, borde, ancho = 1) => {
  const p = new Path2D(d)
  if (relleno) {
    c.fillStyle = relleno
    c.fill(p)
  }
  if (borde) {
    c.strokeStyle = borde
    c.lineWidth = ancho
    c.stroke(p)
  }
}
const linea = (c, d, color, ancho) => pinta(c, d, null, color, ancho)
const disco = (c, x, y, r, relleno, borde, ancho = 1) => {
  c.beginPath()
  c.arc(x, y, r, 0, T)
  c.fillStyle = relleno
  c.fill()
  if (borde) {
    c.strokeStyle = borde
    c.lineWidth = ancho
    c.stroke()
  }
}
function sombra(c, x, w, y = 0) {
  c.save()
  c.translate(x, y)
  c.scale(1, 0.2)
  const g = c.createRadialGradient(0, 0, 0, 0, 0, w)
  g.addColorStop(0, 'rgba(4,10,16,.62)')
  g.addColorStop(0.6, 'rgba(4,10,16,.38)')
  g.addColorStop(1, 'rgba(4,10,16,0)')
  c.fillStyle = g
  c.fillRect(-w, -w, 2 * w, 2 * w)
  c.restore()
}
// Pierna de dos tramos: «f» es el momento del paso, «amplio» cuánto se abre y «dobla» cuánto se recoge.
function pierna(c, x, y, l1, l2, f, amplio, dobla, a, b, color, atras = 0) {
  const h = Math.sin(f) * amplio - atras,
    k = Math.max(0, Math.cos(f)) * dobla + atras * 1.7,
    rx = x + Math.sin(h) * l1,
    ry = y + Math.cos(h) * l1,
    px = rx + Math.sin(h - k + atras * 1.6) * l2,
    py = Math.min(0, ry + Math.cos(h - k + atras * 1.6) * l2)
  rama(c, [[x, y], [rx, ry], [px, py]], a, b, color)
  return [px, py]
}

function cabeza(c, x, y, t, color) {
  disco(c, x, y, 4.3, t.piel)
  pinta(c, `M${x + 3.4} ${y - 1.5}l2 2.4-1.9.9z`, t.piel)
  c.save()
  c.translate(x, y)
  if (t.tocado === 'casco' || t.tocado === 'cresta') {
    pinta(c, 'M-4.9 1.2C-5.4-6.4 4.4-7.6 4.9-.9L1.5-.6 1.2 3.4-2.6 3.6Z', t.metal)
    linea(c, 'M-3.6-3.6C-1.6-5.7 1.6-5.6 3.4-3.4', tono(t.metal, 0.5), 1)
    if (t.tocado === 'cresta') pinta(c, 'M-7 2.6C-8.4-6.4-2.4-10.6 3.4-8.4 0-7.4-3.4-5.6-4.4 1.6Z', color)
  } else if (t.tocado === 'turbante') {
    pinta(c, 'M-5.3-.6C-6.4-6.6 5.8-8 5.4-1.4 2-3-2-2.4-5.3-.6Z', '#efe7d6')
    linea(c, 'M-4.6-2.4C-1.6-4.6 2-5 4.7-3.4', '#b9ad95', 0.9)
  } else if (t.tocado === 'gorro') {
    pinta(c, 'M-5-.4C-4.4-5.6-1-8.6.4-8.8 2-8 4.6-4 5-.9 1.6-2.4-2-2-5-.4Z', tono(t.ropa, -0.25))
    linea(c, 'M-5-.6C-2-2.4 2-2.6 5-1.1', '#c9b28a', 1.9)
  } else if (t.tocado === 'sombrero') pinta(c, 'M-7.4-1.4C-4-3-3.4-6.6 0-6.8 3.4-6.6 3.6-3.4 7.4-2.6 4-.6-4 .2-7.4-1.4Z', '#26231f')
  else {
    pinta(c, 'M-4.6 2.4C-6-6 4.4-7 4.6-1.4 2-2.6-.6-2.4-1.6 2.6Z', '#231a14')
    if (t.tocado === 'plumas')
      for (const [a, l] of [[-1.25, 9], [-0.85, 11], [-0.45, 11.5], [-0.05, 10]]) {
        const x = Math.sin(a),
          y = -Math.cos(a)
        rama(c, [[x * 3.6, y * 3.6], [x * l, y * l]], 2.4, 1.2, a < -0.6 ? color : tono(color, 0.35))
      }
  }
  c.restore()
}

// Persona a pie. El origen es el suelo bajo sus pies.
function andante(c, t, color, f, { carga = 0, mando = false } = {}) {
  const salto = Math.abs(Math.cos(f)) * 1.1 - 0.4,
    y = -21 + salto,
    piel = t.piel,
    lejos = tono(piel, -0.35)
  sombra(c, 1, 13)
  pierna(c, 0, y, 10.6, 10.8, f + Math.PI, 0.5, 0.75, 5, 3.2, lejos)
  rama(c, [[1, y - 13], [3 + Math.sin(f) * 4, y - 6], [7 + Math.sin(f) * 5, y - 3]], 3.4, 2.4, lejos)
  // Mitad de atrás del manto.
  if (!carga) pinta(c, `M-3 ${y - 16}C-9 ${y - 10}-9.5 ${y - 2}-8.5 ${y + 5 + Math.sin(f * 2)}L-1 ${y + 4}Z`, tono(color, -0.18))
  pierna(c, 0, y, 10.6, 10.8, f, 0.5, 0.75, 5.4, 3.4, piel)
  const v = Math.sin(f) * 2.4
  pinta(c, `M-4.6 ${y - 14}C-2 ${y - 17.6} 3 ${y - 17.4} 4.8 ${y - 14}L5 ${y - 1}L${6 + v} ${y + 6.4}L${-5.6 + v * 0.5} ${y + 6.8}Z`, t.ropa)
  pinta(c, `M1 ${y - 15}L4.8 ${y - 14} 5 ${y - 1} ${6 + v} ${y + 6.4} 2 ${y + 6}Z`, 'rgba(255,240,205,.2)')
  linea(c, `M-4.8 ${y - 0.6}L5.2 ${y - 1}`, tono(color, -0.05), 2.2)
  cabeza(c, 0.8, y - 21, t, color)
  if (carga) {
    // Un bulto a la espalda con su mecapal, o un cesto.
    pinta(c, carga === 1 ? `M-12 ${y - 16}C-15 ${y - 8}-13 ${y - 1}-7 ${y - 1}L-3.4 ${y - 3}-3.6 ${y - 17}Z` : `M-12.4 ${y - 15}L-10.8 ${y - 2}-4 ${y - 2}-3 ${y - 15}Z`, carga === 1 ? tono(color, -0.1) : '#9c7a4a')
    linea(c, `M-10 ${y - 15}C-6 ${y - 23} 0 ${y - 25} 4 ${y - 22.6}`, '#d8c7a0', 1.1)
    linea(c, carga === 1 ? `M-13 ${y - 10}C-9 ${y - 8}-6 ${y - 8}-3.6 ${y - 9}` : `M-12 ${y - 11}L-3.4 ${y - 11}M-11.4 ${y - 7}L-3.6 ${y - 7}`, 'rgba(30,20,10,.45)', 1)
    rama(c, [[2, y - 13], [6, y - 7], [9 - Math.sin(f) * 3, y - 6]], 3.4, 2.4, piel)
    return [9, y - 6]
  }
  const mx = 8 + Math.sin(f + Math.PI) * 1.6,
    my = y - 7
  if (t.arma === 'lanza') {
    linea(c, `M${mx - 3} ${y + 14}L${mx + 3} ${y - 36}`, '#3d2a1b', 1.7)
    pinta(c, `M${mx + 3.9} ${y - 44}l1.7 6.6-2.4 2-2-2.4z`, t.metal)
  } else if (t.arma === 'fusil') linea(c, `M${mx - 9} ${y - 2}L${mx + 1} ${y - 27}`, '#2c2622', 2)
  else if (t.arma === 'maza') {
    linea(c, `M${mx - 1} ${y - 3}L${mx + 6} ${y - 21}`, '#5a3f28', 2.6)
    linea(c, `M${mx + 2.8} ${y - 14}L${mx + 6} ${y - 22}`, '#2b2a2c', 4)
  }
  rama(c, [[2, y - 13], [5.4, y - 8], [mx, my]], 3.6, 2.6, piel)
  if (t.escudo && !mando) {
    const x = 1.5,
      s = y - 6
    if (t.escudo === 'alto') {
      pinta(c, `M${x - 5.4} ${s - 9.6}C${x - 2} ${s - 11.6} ${x + 3.4} ${s - 11.4} ${x + 6} ${s - 9}L${x + 6} ${s + 8.6}C${x + 3} ${s + 11}${x - 2} ${s + 11} ${x - 5.4} ${s + 8.8}Z`.replaceAll('}-', '} -'), tono(color, -0.2), 'rgba(12,14,18,.65)', 1)
      pinta(c, `M${x - 4} ${s - 8.4}L${x + 0.4} ${s - 9.4}L${x + 0.4} ${s + 9}L${x - 4} ${s + 7.6}Z`, 'rgba(255,240,210,.18)')
      disco(c, x + 0.3, s, 2, t.metal)
    } else {
      disco(c, x, s, 7.8, tono(color, -0.22), 'rgba(12,14,18,.65)', 1)
      disco(c, x, s, 5, 'rgba(255,240,210,.16)')
      disco(c, x, s, 1.9, t.metal)
    }
  }
  return [mx, my]
}

const CABALLO =
  'M-23-35C-23-41-13-42-4-38.6 4-36.6 10-38.6 14-43 19-50 23-57 29-60.4L30.6-64.4 32.8-60.4C36-57 40-50 42.6-45.4 43.4-42.4 39.6-41 37.4-42.6 34-46 31-47.6 28.6-47 26-42 24-36 20.4-29.6 17-23.6 8-21.8 0-22.4-8-23-13-24-17-23.6-23-25-25-29.6-23-35Z'
function corcel(c, pelo, f, x = 0, patas = true) {
  c.save()
  c.translate(x, Math.sin(f * 2) * 0.7)
  const lejos = tono(pelo, -0.42)
  if (patas) {
    pierna(c, 13.4, -27, 13, 14.6, f + 1.5 * Math.PI, 0.42, 0.9, 6.4, 2.7, lejos)
    pierna(c, -17, -29, 14, 16, f + Math.PI, 0.4, 0.55, 9, 2.8, lejos, 0.24)
  }
  const cola = Math.sin(f) * 2
  pinta(c, `M-22-37C-29-38-31-28${-30 + cola} -15 -27-17-24.6-25-21-32Z`.replaceAll('--', '-'), tono(pelo, -0.55))
  const g = c.createLinearGradient(0, -62, 4, -20)
  g.addColorStop(0, tono(pelo, 0.22))
  g.addColorStop(0.5, pelo)
  g.addColorStop(1, tono(pelo, -0.4))
  pinta(c, CABALLO, g)
  // Crin, ojo, ollar y rienda.
  pinta(c, 'M13-43C18-51 22-58 29-61.4 28-58 24-54 23-49 21-46 17-43.6 13.4-40Z', tono(pelo, -0.6))
  disco(c, 34.6, -53, 0.95, '#120c08')
  linea(c, 'M41-44.6C38-45.6 36-47 35-49.6 30-46 22-42.6 14-44', '#2a1c12', 1.1)
  if (patas) {
    pierna(c, -16, -28, 14, 16, f, 0.4, 0.55, 10, 3, pelo, 0.24)
    pierna(c, 15, -26.4, 13, 14.6, f + 0.5 * Math.PI, 0.42, 0.9, 7, 2.9, pelo)
  }
  c.restore()
}
function jinete(c, t, color, f, { mando = false } = {}) {
  const y = -40 + Math.sin(f * 2 + 0.5) * 1.1
  // Manto que cae sobre la grupa.
  pinta(c, `M-3 ${y - 17}C-12 ${y - 12}-17 ${y - 4}-19 ${y + 5 + Math.sin(f) * 1.6}C-13 ${y + 6}-6 ${y + 4} 1 ${y + 1}Z`, tono(color, -0.12))
  pinta(c, `M-9 ${y - 0.4}C-3 ${y - 3} 5 ${y - 3} 9.6 ${y - 1}L8 ${y + 7}-8 ${y + 7.6}Z`, tono(color, -0.34))
  pinta(c, `M-4.4 ${y - 14.6}C-2 ${y - 18} 3 ${y - 18} 4.8 ${y - 14.6}L5.4 ${y + 1}-5 ${y + 1.4}Z`, t.ropa)
  pinta(c, `M1 ${y - 16}L4.8 ${y - 14.6} 5.4 ${y + 1} 1.6 ${y + 1}Z`, 'rgba(255,240,205,.2)')
  rama(c, [[1, y], [9, y + 6.6], [6.4, y + 17]], 6.6, 3.4, tono(t.ropa, -0.18))
  rama(c, [[6.4, y + 17], [11, y + 18.4]], 3.4, 2.4, '#2a1d14')
  cabeza(c, 1, y - 21.4, t, color)
  if (t.arma === 'arco') {
    linea(c, `M-9 ${y - 15}L-4 ${y + 1}`, '#4a3322', 4)
    linea(c, `M-10.6 ${y - 19}L-8.6 ${y - 14}M-8.8 ${y - 19.6}L-7.4 ${y - 14.4}`, '#e9dfc6', 1)
    linea(c, `M12 ${y - 19}C17.4 ${y - 14} 17.4 ${y - 6} 11.4 ${y + 0.6}`, '#3a2616', 1.9)
  } else if (t.arma === 'lanza' && !mando) {
    linea(c, `M4 ${y + 13}L17 ${y - 40}`, '#3d2a1b', 1.7)
    pinta(c, `M18.8 ${y - 48}l1 6.8-2.8 2-1.4-3z`, t.metal)
  } else if (t.arma === 'fusil') linea(c, `M-8 ${y - 24}L1 ${y - 2}`, '#2c2622', 2)
  rama(c, [[2, y - 13], [6.6, y - 7], [12, y - 7.4]], 3.6, 2.6, t.arma ? tono(t.ropa, 0.08) : t.piel)
  return [12, y - 7]
}

function elefante(c, t, color, f, { mando = false } = {}) {
  const gris = '#85807b',
    lejos = '#4f4c4a',
    s = Math.sin(f * 2) * 0.6
  sombra(c, 4, 40)
  pierna(c, 14, -27, 14, 14, f + 1.5 * Math.PI, 0.26, 0.42, 12, 9.4, lejos)
  pierna(c, -20, -27, 14, 14, f + Math.PI, 0.26, 0.42, 13, 9.4, lejos)
  c.save()
  c.translate(0, s)
  const g = c.createLinearGradient(0, -60, 0, -18)
  g.addColorStop(0, '#aba59e')
  g.addColorStop(0.55, gris)
  g.addColorStop(1, '#5a5653')
  const v = Math.sin(f) * 2.6
  linea(c, `M-32-42C-36-36-35-28-34.6 ${-22 + v * 0.4}`, '#5a5653', 1.7)
  pinta(c, 'M-32-34C-33-50-18-58-2-57.4 10-57 16-54 20-51.4 26-58 36-56 38-47 39.6-40 37-33 33-31 28-30 24-27 20-22 8-17-12-17-23-20-30-23-31.6-28-32-34Z', g)
  rama(c, [[35, -42], [40, -33], [41.4 + v * 0.3, -22], [40.6 + v * 0.7, -11], [43.6 + v, -5.4], [47 + v, -7]], 8.6, 3, gris)
  pinta(c, 'M34-33.6C39-31 44-31.6 48-35.6 44-28.6 38-27.4 33.4-30.4Z', '#efe6cf')
  pinta(c, `M22-52C13-52 10-42 13-33 15-28 20-28.6 23-34 26-40 27-48 22-52Z`, '#77726d', 'rgba(30,28,27,.5)', 1)
  disco(c, 32.4, -45.4, 1, '#17120f')
  // Paño con el color del imperio.
  pinta(c, 'M-22-55.4C-12-59 2-58.6 9-56.4L8-32C-2-30-14-30-22-32.4Z', tono(color, -0.24))
  linea(c, 'M-22-35C-12-32.6 0-32.6 8-34.6', tono(color, 0.4), 1.7)
  c.restore()
  pierna(c, -17, -26, 13, 14, f, 0.26, 0.42, 14, 10, gris)
  pierna(c, 17, -26, 13, 14, f + 0.5 * Math.PI, 0.26, 0.42, 13, 10, gris)
  c.save()
  c.translate(0, s)
  // Quien guía va en el cuello; detrás, quien vigila.
  pinta(c, 'M10-66C12-69 17-69 19-66L20-55 9-55Z', t.ropa)
  cabeza(c, 15.4, -72.6, t, color)
  if (!mando) {
    pinta(c, 'M-14-73C-12-76-6-76-4-73L-3-57-15-57Z', tono(t.ropa, -0.15))
    cabeza(c, -8.4, -80, t, color)
    linea(c, 'M-5-56L2-97', '#3d2a1b', 1.7)
    pinta(c, 'M3-104l1.4 6.6-2.7 2-1.6-3z', t.metal)
    rama(c, [[-8, -72], [-3.4, -68], [-2.4, -72]], 3.6, 2.6, t.piel)
  }
  c.restore()
  return [-14, -70]
}

function camello(c, t, color, f, { mando = false, carga = 0 } = {}) {
  const pelo = '#b98f5c',
    lejos = tono(pelo, -0.4),
    s = Math.sin(f * 2) * 0.8
  sombra(c, 2, 32)
  pierna(c, 13, -32, 16, 17, f + Math.PI, 0.36, 0.6, 7, 3.6, lejos)
  pierna(c, -16, -33, 16, 18, f + Math.PI + 0.7, 0.36, 0.5, 8, 3.6, lejos, 0.12)
  c.save()
  c.translate(0, s)
  const g = c.createLinearGradient(0, -70, 0, -26)
  g.addColorStop(0, '#dbb887')
  g.addColorStop(0.6, pelo)
  g.addColorStop(1, '#7d5c37')
  pinta(c, 'M-23-40C-23-50-15-51-9-54-5-66 3-66 7-54 12-51 17-49 21-44 25-38 30-41 32-50 33-58 33-65 37-68.6 42-70.6 48-66 51-62.4 52-59.6 48-58.6 45-59.6 41-60 40-57 39.6-50 38-38 31-30 21-29 12-25-10-26-18-29-23-31-24-35-23-40Z', g)
  disco(c, 41.6, -65.6, 0.95, '#120c08')
  linea(c, 'M49-61.6C44-62-1 41-66', '#5a3a22', 1)
  linea(c, 'M-23-42C-27-38-27-32-26-26', '#7d5c37', 1.8)
  c.restore()
  pierna(c, -14, -32, 16, 18, f + 0.7, 0.36, 0.5, 9, 3.8, pelo, 0.12)
  pierna(c, 15, -31, 16, 17, f, 0.36, 0.6, 7.6, 3.8, pelo)
  c.save()
  c.translate(0, s)
  if (carga) {
    pinta(c, 'M-16-54C-16-61 14-62 14-54L15-36C6-31-8-31-16-36Z', '#8f6b42')
    pinta(c, 'M-13-51L2-52 2-34-13-36Z', tono(color, -0.2))
    linea(c, 'M-16-46L15-47M-6-59L-6-33M6-59L6-33', 'rgba(25,16,8,.5)', 1.2)
  } else {
    pinta(c, 'M-13-60C-6-67 6-67 12-60L14-42-14-42Z', tono(color, -0.25))
    linea(c, 'M-14-45L14-45', tono(color, 0.4), 1.6)
    pinta(c, 'M-6-79C-3-83 4-83 6-79L9-58-8-58Z', t.ropa)
    pinta(c, 'M1-81L6-79 9-58 3-58Z', 'rgba(255,240,205,.2)')
    rama(c, [[2, -61], [11, -55], [12, -45]], 6.6, 3.4, tono(t.ropa, -0.14))
    cabeza(c, 1, -86.6, t, color)
    rama(c, [[2, -77], [8, -71], [14, -71]], 3.6, 2.6, t.piel)
    if (t.arma === 'lanza' && !mando) {
      linea(c, 'M7-52L18-104', '#3d2a1b', 1.7)
      pinta(c, 'M20-111l.6 6.8-2.8 2-1.4-3z', t.metal)
    }
  }
  c.restore()
  return [13, -71 + s]
}

function carro(c, t, color, f) {
  sombra(c, 4, 46)
  corcel(c, tono(t.caballo, -0.25), f + 0.8, 21)
  corcel(c, t.caballo, f, 15)
  linea(c, 'M-20-18L14-31', '#5a3d22', 2)
  // Rueda de seis rayos.
  const x = -30,
    r = 12.4
  pinta(c, 'M-45-39C-36-41-25-40-17-37L-18-17-44-17Z', tono(color, -0.16), 'rgba(20,14,8,.55)', 1)
  linea(c, 'M-43-34C-35-36-26-35-18-33', tono(color, 0.4), 1.4)
  for (let i = 0; i < 6; i++) {
    const a = f + (i * T) / 6
    linea(c, `M${x} ${-r}L${x + Math.cos(a) * r} ${-r + Math.sin(a) * r}`, '#6b4a2a', 1.5)
  }
  c.beginPath()
  c.arc(x, -r, r - 1, 0, T)
  c.strokeStyle = '#4a321c'
  c.lineWidth = 2.4
  c.stroke()
  disco(c, x, -r, 2.2, '#c9a35c')
  for (const [px, arma] of [[-37, 0], [-26, 1]]) {
    pinta(c, `M${px - 4.6} -52C${px - 2} -56 ${px + 3} -56 ${px + 5} -52L${px + 5} -34L${px - 5} -34Z`, arma ? t.ropa : t.piel)
    cabeza(c, px + 1, -59.6, t, color)
    rama(c, [[px + 2, -51], [px + 8, -46], [px + 15, -46]], 3.4, 2.4, t.piel)
  }
  linea(c, 'M-9-58C-4-52-4-42-10-36', '#3a2616', 1.8)
  return [-37, -52]
}

// ——— Barcos. El origen es la línea de agua, al centro. ———
function vela(c, d, t, color, listas = 0) {
  const g = c.createLinearGradient(-22, 0, 26, 0)
  g.addColorStop(0, '#cfc2a4')
  g.addColorStop(0.55, '#f3ead4')
  g.addColorStop(1, '#d8cbad')
  pinta(c, d, g, 'rgba(40,28,14,.55)', 0.9)
  if (!listas) return
  c.save()
  c.clip(new Path2D(d))
  c.fillStyle = tono(color, -0.12)
  c.globalAlpha = 0.86
  if (listas === 1) c.fillRect(-60, -52, 120, 9)
  else for (let x = -40; x < 60; x += 13) c.fillRect(x, -110, 6.5, 110)
  c.restore()
}
function espuma(c, f, a, b) {
  c.save()
  c.lineCap = 'round'
  for (let i = 0; i < 4; i++) {
    const k = (i + (f / T) * 1) % 4,
      x = b - ((b - a) * k) / 3.4
    linea(c, `M${x} ${1.6 + i * 0.7}q-7 1.4-14 .4`, `rgba(226,242,248,${0.55 * Math.sin((Math.PI * k) / 4)})`, 1.4)
  }
  linea(c, `M${b} 1.4C${b + 5} -1 ${b + 7} -2 ${b + 9} 1.6`, 'rgba(236,248,252,.8)', 1.5)
  linea(c, `M${a - 12} 2.6L${b} 2.2`, 'rgba(214,234,242,.34)', 1.4)
  c.restore()
}
function casco(c, d, color, orla) {
  const g = c.createLinearGradient(0, -20, 0, 3)
  g.addColorStop(0, tono(color, 0.22))
  g.addColorStop(1, tono(color, -0.5))
  pinta(c, d, g, 'rgba(14,9,5,.6)', 1)
  if (orla) linea(c, orla[0], orla[1], orla[2])
}
function remos(c, f, desde, hasta, cuantos, y = -5) {
  for (let i = 0; i < cuantos; i++) {
    const x = desde + ((hasta - desde) * i) / (cuantos - 1),
      a = Math.sin(f) * 0.5
    linea(c, `M${x} ${y}L${x - 5 + Math.sin(a) * 11} ${3.4 - Math.max(0, Math.cos(f)) * 2.6}`, '#c7a878', 1.2)
  }
}
const barcos = {
  galera(c, t, color, f) {
    linea(c, 'M2-10L2-66', '#4a321c', 2)
    linea(c, 'M-22-58L26-60', '#5d4126', 1.7)
    vela(c, 'M-20-57.6C-8-55 14-56 24-59.4 28-44 27-30 22-21 8-17-10-18-19-21-15-34-15-46-20-57.6Z', t, color, 1)
    linea(c, 'M2-66L46-12M2-66L-44-16', 'rgba(230,215,180,.5)', 0.7)
    casco(c, 'M-50-24C-48-15-47-9-42-8L46-8 60-3 45 .8C10 3-30 3-41 1-50-3-55-12-56-23-55-28-51-28-50-24Z', '#7a4f2c', ['M-46-5.4L47-5.4', tono(color, -0.05), 2])
    remos(c, f, -34, 36, 11)
    pinta(c, 'M43-7.4a2.6 1.9 0 1 0 .1 0', '#f2ead6')
  },
  nao(c, t, color, f) {
    for (const [x, h] of [[-31, 52], [-3, 82], [26, 66]]) linea(c, `M${x}-12L${x} ${-h}`, '#46301c', 2)
    linea(c, 'M40-20L62-34', '#46301c', 1.9)
    vela(c, 'M-20-49C-8-47 8-47 15-50 20-39 19-29 14-21 2-18-12-18-19-21-14-30-15-40-20-49Z', t, color)
    vela(c, 'M-14-75C-6-73.6 4-73.6 9-76 12-68 12-60 10-54 2-52-8-52-13-54-10-61-10-68-14-75Z', t, color)
    vela(c, 'M16-60C24-58.6 34-59 40-61 44-50 43-38 39-29 31-26 22-26.4 17-28.6 20-38 20-50 16-60Z', t, color)
    vela(c, 'M-47-22L-27-54C-23-42-24-30-30-20Z', t, color)
    casco(c, 'M-50-31L-34-29-32-16C-10-12 18-12 36-17L48-22C47-12 43-4 36 1 10 3.4-26 3.4-40 1-47-6-50-18-50-31Z', '#6b4426', ['M-48-21L-33-17C-10-11.6 20-11.6 45-18', '#c39a5c', 1.7])
    pinta(c, `M-3-82L-3-90C5-92 10-87 ${17 + Math.sin(f)}-90L${16 + Math.sin(f)}-83C10-81 4-85-3-82Z`, color)
  },
  junco(c, t, color, f) {
    for (const [x, h] of [[-27, 56], [4, 82], [32, 60]]) linea(c, `M${x}-10L${x} ${-h}`, '#46301c', 1.9)
    for (const [d, l] of [
      ['M-14-24L-10-70C0-78 12-82 20-80L23-22Z', [[-13, 23, -34], [-12.4, 22.4, -45], [-11.4, 21.8, -56], [-10.6, 21, -67]]],
      ['M22-20L25-52C31-58 38-60 45-58L47-19Z', [[23, 47, -30], [24, 46, -40], [24.6, 45.4, -49]]],
      ['M-42-23L-39-48C-33-53-26-55-20-53L-19-22Z', [[-41, -19, -31], [-40, -19.6, -40]]],
    ]) {
      pinta(c, d, '#b98a55', 'rgba(38,22,10,.6)', 0.9)
      for (const [a, b, y] of l) linea(c, `M${a} ${y}L${b} ${y - 3}`, 'rgba(58,32,14,.75)', 1.3)
    }
    casco(c, 'M-55-30L-42-28-38-13C-10-9 24-9 44-14L52-20C50-10 46-3 40 1 12 3-24 3-40 1-49-6-54-18-55-30Z', '#6e4a2c', ['M-50-19C-20-9 20-7.6 47-13', tono(color, -0.05), 2])
  },
  canoa(c, t, color, f) {
    casco(c, 'M-46-10C-34-4 32-4 46-11 44-3 38 1 30 2-6 3-26 3-34 1.6-41 0-45-5-46-10Z', '#7d5530', ['M-40-5.4C-20-2.4 20-2.4 41-6', tono(color, -0.05), 1.7])
    for (let i = 0; i < 4; i++) {
      const x = -26 + i * 16,
        a = Math.sin(f) * 5
      pinta(c, `M${x - 4} -18C${x - 1} -21 ${x + 3} -21 ${x + 5} -17L${x + 4.6} -6L${x - 5} -6Z`, i === 1 ? tono(color, -0.15) : t.ropa)
      cabeza(c, x + 2 + a * 0.12, -25, { ...t, tocado: t.tocado === 'plumas' && i !== 3 ? 'cabello' : t.tocado }, color)
      linea(c, `M${x + 2} -15L${x + 9 + a * 0.4} -13L${x + 6 + a} 3`, '#d9bd8a', 1.5)
    }
  },
  doble(c, t, color, f) {
    linea(c, 'M4-8L10-78', '#5a3d22', 2)
    // Vela en forma de pinza de cangrejo.
    pinta(c, 'M4-13C22-36 30-62 26-92 20-80 14-76 8-76-2-76-12-82-20-92-22-58-12-32 4-13Z', '#dcc089', 'rgba(60,36,14,.65)', 1.2)
    linea(c, 'M4-13C10-36 10-58 8-76M4-13C18-36 22-58 20-79M4-13C-8-36-12-60-11-83', 'rgba(110,72,32,.5)', 0.9)
    casco(c, 'M-52-20C-46-11-34-9-20-9L40-9C48-10 54-14 58-21 58-9 50 0 40 2-10 3-30 3-40 1-48-3-53-11-52-20Z', '#70492a', ['M-46-6.6C-20-4.6 20-4.6 50-8', '#d9bd8a', 1.4])
    pinta(c, 'M-28-10L-24-20C-16-24-8-24-2-20L0-10Z', '#b08d55', 'rgba(40,25,10,.5)', 0.9)
    pinta(c, 'M24-24C27-27 31-27 33-23L33-10 23-10Z', t.ropa)
    cabeza(c, 29.6, -30, t, color)
    linea(c, `M-40-12L${-52 + Math.sin(f) * 2} 4`, '#d9bd8a', 1.8)
  },
  drakkar(c, t, color, f) {
    linea(c, 'M0-10L0-72', '#46301c', 2)
    linea(c, 'M-26-66L28-68', '#5d4126', 1.7)
    vela(c, 'M-24-65.6C-10-63 14-64 26-67.4 32-50 31-34 26-23 10-18-12-19-23-23-17-38-17-52-24-65.6Z', t, tono(color, -0.38), 2)
    linea(c, 'M0-72L50-22M0-72L-46-22', 'rgba(230,215,180,.45)', 0.7)
    casco(c, 'M-52-40C-56-40-57-35-53-34-49-24-44-12-34-9L36-9C46-13 50-24 52-37 50-41 53-46 58-45 63-44 63-39 59-39 57-24 50-6 38 1 10 3.4-20 3.4-36 1-50-5-59-22-58-37-57-43-52-43-52-40Z', '#5d4027')
    linea(c, 'M-45-14C-30-3 30-3 47-15M-38-5C-20 .6 20 .6 40-6', 'rgba(214,176,122,.42)', 0.9)
    remos(c, f, -28, 30, 7, -7)
    for (let i = 0; i < 8; i++) disco(c, -30 + i * 8.6, -9.4, 4.3, i % 2 ? '#d9cfb8' : tono(color, -0.2), 'rgba(12,10,8,.7)', 0.9)
  },
  nilo(c, t, color, f) {
    linea(c, 'M4-8L4-74', '#5a3d22', 2)
    linea(c, 'M-18-68L28-70M-20-20L30-20', '#6b4a2a', 1.6)
    vela(c, 'M-17-67.6C-4-65 16-66 26-69.4 31-52 31-36 28-21 12-18-8-18-18-21-13-36-13-54-17-67.6Z', t, color, 1)
    casco(c, 'M-56-31C-51-15-38-8-20-7L26-7C42-9 52-18 58-33 57-15 48-1 32 1.6 0 3.6-20 3.6-32 1.6-48-2-56-14-56-31Z', '#a5814c', ['M-48-13C-30-2 32-2 50-15', 'rgba(70,45,18,.6)', 1.2])
    pinta(c, 'M-34-9L-34-22-17-22-17-8Z', tono(color, -0.2), 'rgba(30,18,8,.5)', 0.9)
    linea(c, `M-46-14L${-55 + Math.sin(f) * 2} 4`, '#c7a878', 2)
  },
  vela(c, t, color, f) {
    linea(c, 'M6-8L10-66', '#5a3d22', 2)
    vela(c, 'M-34-32C-6-52 18-74 38-94 44-66 40-38 30-18 10-15-14-20-34-32Z', t, color)
    linea(c, 'M-38-30C-8-50 18-74 41-97', '#6b4a2a', 1.8)
    casco(c, 'M-50-25L-36-19C-12-9 18-9 38-15L58-27C54-12 46-1 34 1.6 4 3.4-22 3.4-36 1-46-4-50-14-50-25Z', '#70492a', ['M-48-18C-24-5 24-4 52-19', tono(color, -0.05), 1.9])
    linea(c, `M-46-16L${-53 + Math.sin(f) * 1.6} 4`, '#c7a878', 2)
  },
}

// Estandarte liso, sin escudo ni símbolo: solo el color del imperio.
function estandarte(c, [x, y], tela, f, alto = 46) {
  // Un poco más hondo que el mapa, para que se distinga sobre su propio territorio.
  const color = tono(tela, -0.16)
  const top = y - alto
  linea(c, `M${x} ${y + 13}L${x} ${top}`, '#2e1f14', 2)
  disco(c, x, top - 1, 2, '#e9d3a0')
  const arriba = [],
    abajo = [],
    n = 12,
    largo = 40
  for (let i = 0; i <= n; i++) {
    const u = i / n,
      s = Math.sin(u * 5.2 - f) * 3.1 * u
    arriba.push([x - u * largo, top + 2.6 + s + u * 1.6])
    abajo.push([x - u * largo, top + 26 + s * 1.06 + u * 0.4])
  }
  // La cola en pico.
  abajo[n][0] = arriba[n][0]
  const punta = [x - largo + 8, (arriba[n][1] + abajo[n][1]) / 2]
  c.beginPath()
  arriba.forEach(([a, b], i) => (i ? c.lineTo(a, b) : c.moveTo(a, b)))
  c.lineTo(...punta)
  abajo.reverse().forEach(([a, b]) => c.lineTo(a, b))
  c.closePath()
  const g = c.createLinearGradient(x, 0, x - largo, 0)
  for (let i = 0; i <= 8; i++) g.addColorStop(i / 8, tono(color, 0.1 + Math.cos((i / 8) * 5.2 - f) * 0.24))
  c.fillStyle = g
  c.fill()
  c.lineJoin = 'round'
  c.strokeStyle = 'rgba(12,14,20,.75)'
  c.lineWidth = 3.4
  c.stroke()
  c.strokeStyle = '#fff3d6'
  c.lineWidth = 1.7
  c.stroke()
  c.fill()
}

// Cada fila es una figura distinta; devuelve qué fila usar para cada papel.
//   tropa 0 y 1: el grueso de la columna · 2: quien lleva el estandarte · 3: el barco
export function tira(id, color, tropa) {
  const t = traje(id),
    escala = 1.3,
    lienzo = document.createElement('canvas'),
    civil = tropa === 'gente' || tropa === 'caravana'
  lienzo.width = Math.round(ANCHO * escala) * CUADROS
  lienzo.height = Math.round(ALTO * escala) * 4
  const c = lienzo.getContext('2d'),
    a = lienzo.width / CUADROS,
    b = lienzo.height / 4
  c.lineCap = c.lineJoin = 'round'
  const montado = (f, o) => {
    sombra(c, 4, 32)
    corcel(c, t.caballo, f)
    return jinete(c, t, color, f, o)
  }
  const papeles = {
    pie: [(f) => andante(c, t, color, f), (f) => andante(c, { ...t, ropa: tono(t.ropa, -0.2)}, color, f), (f) => andante(c, t, color, f, { mando: true })],
    caballo: [montado, (f) => { sombra(c, 4, 32); corcel(c, '#3c2c24', f); return jinete(c, { ...t, ropa: tono(t.ropa, -0.2) }, color, f) }, (f) => montado(f, { mando: true })],
    elefante: [(f) => andante(c, t, color, f), (f) => elefante(c, t, color, f), (f) => elefante(c, t, color, f, { mando: true })],
    camello: [(f) => camello(c, t, color, f), (f) => camello(c, t, color, f, { carga: 1 }), (f) => camello(c, t, color, f, { mando: true })],
    carro: [(f) => andante(c, t, color, f), (f) => carro(c, t, color, f), (f) => carro(c, t, color, f)],
    gente: [(f) => andante(c, t, color, f, { carga: 1 }), (f) => andante(c, t, color, f, { carga: 2 }), (f) => andante(c, t, color, f, { carga: 1 })],
    caravana: [(f) => camello(c, t, color, f, { carga: 1 }), (f) => andante(c, t, color, f, { carga: 1 }), (f) => camello(c, t, color, f)],
  }[tropa]
  for (let i = 0; i < CUADROS; i++) {
    const f = (i / CUADROS) * T
    for (let fila = 0; fila < 4; fila++) {
      c.save()
      c.beginPath()
      c.rect(i * a, fila * b, a, b)
      c.clip()
      c.translate(i * a + a / 2, fila * b + SUELO * (b / ALTO))
      c.scale(escala, escala)
      if (fila === 3) {
        c.rotate(Math.sin(f) * 0.022)
        c.translate(0, Math.sin(f + 1) * 0.9)
        espuma(c, f, -46, 46)
        barcos[t.barco](c, t, color, f)
        // El casco se pierde en el agua.
        c.globalCompositeOperation = 'destination-out'
        const g = c.createLinearGradient(0, 0, 0, 6)
        g.addColorStop(0, 'rgba(0,0,0,0)')
        g.addColorStop(1, 'rgba(0,0,0,.8)')
        c.fillStyle = g
        c.fillRect(-66, 0, 132, 16)
      } else {
        const mano = papeles[fila](f)
        if (fila === 2 && !civil) estandarte(c, mano, color, f, tropa === 'elefante' || tropa === 'camello' ? 24 : tropa === 'pie' ? 46 : 36)
      }
      c.restore()
    }
  }
  return lienzo
}
