// La expansión, contada: columnas que marchan, la tinta que avanza detrás de ellas y una cámara que acompaña.
// Un solo reloj mueve todo. En pausa y al terminar no se dibuja nada.
import { clamp, place, vec } from './mapa.js'
import { agua, encuadre, punto, trazo } from './rutas.js'
import { ALTO, ANCHO, CUADROS, tira } from './figuras.js'
import { ink } from './globo.js'
import { WAVE } from './motor.js'

const HEAD = '#version 300 es\nprecision highp float;\n'
// Huella de cada columna: polvo suave detrás de ella y, después, un camino punteado que se queda.
const HUELLA =
  HEAD +
  `
layout(location=0) in vec3 p0; layout(location=1) in vec3 p1; layout(location=2) in vec3 p2; layout(location=3) in vec3 k;
uniform mat3 M; uniform vec2 C,S; uniform float R,E; out float v,t,z; flat out int id;
void main(){id=int(k.z); vec3 a=M*p0,b=M*p1,c=M*p2; vec2 d=(c.xy-a.xy)*R; float l=length(d); d=l>1e-4?d/l:vec2(1.,0.);
 v=k.y*11.*E; t=k.x; z=b.z; vec2 q=C+b.xy*R+vec2(-d.y,d.x)*v; gl_Position=vec4(q/S*2.-1.,0.,1.);}`
const HUELLA_COLOR =
  HEAD +
  `
in float v,t,z; flat in int id; uniform vec4 F[8]; uniform vec3 tono; uniform float E,R,fin; out vec4 o;
void main(){
 vec4 f=F[id]; // frente, largo de la ruta en radianes, aliento de la estela, puntos
 float d=abs(v)/E,atras=(f.x-t)*f.y*R/E; if(atras<0.)discard;
 float polvo=exp(-d*d/26.)*exp(-atras/130.)*smoothstep(0.,9.,atras)*f.z;
 float paso=abs(fract(t*f.w)-.5)*2.,punta=1.-smoothstep(.46,.62,paso),ancho=clamp(1.5-d,0.,1.)*punta,borde=clamp(2.6-d,0.,1.)*(1.-smoothstep(.62,.8,paso));
 float vive=smoothstep(4.,26.,atras)*mix(.95,.62,fin);
 vec4 c=vec4(mix(tono,vec3(1.,.97,.9),.35)*polvo*.62,polvo*.62);
 c=vec4(vec3(.03,.06,.09)*borde*.5*vive,borde*.5*vive)+c*(1.-borde*.5*vive);
 c=vec4(vec3(1.,.965,.88)*ancho*vive,ancho*vive)+c*(1.-ancho*vive);
 o=c*smoothstep(.0,.12,z);}`
// Las figuras siempre van de pie en la pantalla. Se mezclan dos cuadros para que el paso sea continuo.
const FIGURA =
  HEAD +
  `
layout(location=0) in vec4 a; layout(location=1) in vec4 b; uniform vec2 S; uniform float E; out vec2 u,w; flat out vec2 m;
void main(){vec2 q=vec2(gl_VertexID&1,gl_VertexID>>1); float i=floor(b.x); m=vec2(fract(b.x),b.z);
 vec2 e=vec2((q.x-.5)*${ANCHO}.*a.w,(${ALTO}.*q.y-16.)*a.z);
 vec2 s=vec2(1./${CUADROS}.,.25),c=vec2(q.x,(b.y+1.-q.y))*s; u=c+vec2(i*s.x,0.); w=c+vec2(mod(i+1.,${CUADROS}.)*s.x,0.);
 gl_Position=vec4((vec2(a.x,S.y/E-a.y)+e)*E/S*2.-1.,0.,1.);}`
const FIGURA_COLOR = HEAD + 'in vec2 u,w; flat in vec2 m; uniform sampler2D tira; out vec4 o; void main(){o=mix(texture(tira,u),texture(tira,w),m.x)*m.y;}'

const MUCHAS = 72,
  PREVIO = 700,
  CIERRE = 1500
// Tamaño en pantalla y distancia entre figuras según quién marcha.
const orden = {
  pie: { talla: 0.48, hueco: 11, filas: 2, lados: 9, paso: 1.05, papel: (i) => i % 2 },
  gente: { talla: 0.46, hueco: 12, filas: 1, lados: 4, paso: 0.95, papel: (i) => (i * 7) % 3 ? 1 : 0 },
  caballo: { talla: 0.37, hueco: 18, filas: 2, lados: 12, paso: 1.15, papel: (i) => (i % 3 ? 0 : 1) },
  camello: { talla: 0.36, hueco: 23, filas: 1, lados: 0, paso: 0.8, papel: (i) => i % 2 },
  caravana: { talla: 0.36, hueco: 21, filas: 1, lados: 0, paso: 0.8, papel: (i) => (i % 3 === 2 ? 1 : 0) },
  elefante: { talla: 0.4, hueco: 14, filas: 1, lados: 5, paso: 0.62, papel: (i) => (i % 3 === 1 ? 1 : 0) },
  carro: { talla: 0.4, hueco: 17, filas: 1, lados: 6, paso: 1.1, papel: (i) => (i % 3 === 1 ? 1 : 0) },
}
const suave = (a, b, x) => {
  const t = clamp((x - a) / (b - a), 0, 1)
  return t * t * (3 - 2 * t)
}

export function marchas(G) {
  const { M } = G,
    { gl } = M,
    huella = M.program(HUELLA, HUELLA_COLOR),
    figura = M.program(FIGURA, FIGURA_COLOR),
    datos = new Float32Array(MUCHAS * 8),
    ordenadas = new Float32Array(MUCHAS * 8),
    turno = new Int16Array(MUCHAS),
    frente = new Float32Array(32),
    p = [0, 0, 0],
    q = [0, 0, 0],
    tiras = new Map(),
    nada = new Float32Array(128)
  let plan = null,
    cinta = null,
    campo = null,
    bufer = null,
    corre = false,
    pausa = false,
    e = 0, // milisegundos contados
    ritmo = 1,
    antes = 0,
    reposo = 0,
    onda = 0,
    ultima = 0,
    fin = null

  // Junta todo lo que hace falta para contar un cambio. No dibuja nada: se puede preparar con tiempo.
  // «historia» identifica la ropa y el barco; «final» es la vista completa [lat, lon, escala].
  function planea({ historia, color, antes, ahora, campañas = [], sede, esTierra, tropa = 'pie', mar, final }) {
    const t = trazo({ antes, ahora, campañas, sede, esTierra, mar })
    if (!t) return null
    t.rutas.forEach((r, i) => {
      const c = campañas[i]
      r.tropa = c?.tropa || tropa
      r.color = c?.ajena || color
      r.quien = c?.ajena ? c.traje || historia : historia
      r.nombre = c?.nombre
      r.ilustra = c?.ilustra
      r.fuente = c?.fuente
    })
    const largo = Math.max(0, ...t.rutas.map((r) => r.total))
    t.dura = t.rutas.length ? 4300 + 2500 * Math.min(1, largo / 0.75) + 350 * (t.rutas.length - 1) : 2100
    t.final = final
    if (t.rutas.length) t.camara = vuelo(t)
    return t
  }

  // Camino de la cámara: sigue a las columnas de cerca y al final se abre hasta el territorio completo.
  function vuelo({ rutas, final }) {
    const n = 90,
      filas = []
    for (let i = 0; i <= n; i++) {
      const m = i / n,
        puntos = []
      for (const r of rutas) {
        const s = clamp((m - r.sale) / (r.llega - r.sale), 0, 1)
        if (m < r.sale - 0.06 && puntos.length) continue
        for (const k of [s, Math.max(0, s - 0.22), Math.min(1, s + 0.1)]) puntos.push([...punto(r, k, p)])
      }
      const { centro, radio } = encuadre(puntos),
        escala = clamp(0.62 / Math.sin(clamp(radio * 1.12 + 0.035, 0.05, 1.45)), Math.min(1, final[2]), Math.max(final[2], Math.min(15, final[2] * 2.1))),
        w = suave(0.66, 0.95, m),
        a = vec(centro),
        b = vec(final),
        v = a.map((c, j) => c + (b[j] - c) * w)
      filas.push([...v, Math.log(escala) + (Math.log(final[2]) - Math.log(escala)) * w])
    }
    // Varias pasadas de promedio quitan cualquier tirón.
    let a = filas
    for (let vez = 0; vez < 4; vez++)
      a = a.map((_, i) => [0, 1, 2, 3].map((c) => {
        let s = 0
        for (let j = -5; j <= 5; j++) s += a[clamp(i + j, 0, n)][c]
        return s / 11
      }))
    return a.map(([x, y, z, k]) => {
      const l = Math.hypot(x, y, z) || 1
      return [...place([x / l, y / l, z / l]), Math.exp(k)]
    })
  }
  const total = () => PREVIO + plan.dura + CIERRE
  // Avance de la historia, de 0 a 1. Arranca y frena con suavidad.
  const parte = () => {
    if (!plan) return 1
    const x = clamp((e - PREVIO * (plan.rutas.length ? 1 : 0)) / plan.dura, 0, 1)
    return 0.72 * x + 0.28 * x * x * (3 - 2 * x)
  }
  function reloj(t) {
    if (!corre || pausa || t <= antes) return
    e += clamp(t - antes, 0, 50) * ritmo
    antes = t
    if (e >= (plan.rutas.length ? total() : plan.dura)) {
      e = 1e9
      corre = false
      reposo = t + WAVE * 0.8
      const f = fin
      fin = null
      f?.()
    }
  }

  // La cámara sale de donde esté y se une al vuelo sin saltar.
  function acompaña() {
    if (!plan?.camara) return
    const { lat, lon, zoom } = G.state(),
      desde = e
    G.guide((t) => {
      reloj(t)
      if (pausa) return null
      const x = parte() * (plan.camara.length - 1),
        i = Math.min(plan.camara.length - 2, Math.floor(x)),
        k = x - i,
        [a, b] = [plan.camara[i], plan.camara[i + 1]],
        w = corre ? suave(0, 1500, e - desde) : 1,
        gira = (de, a) => ((((a - de) % 360) + 540) % 360) - 180,
        meta = [a[0] + (b[0] - a[0]) * k, a[1] + gira(a[1], b[1]) * k, a[2] * (b[2] / a[2]) ** k]
      if (!corre) return null
      return [lat + (meta[0] - lat) * w, lon + gira(lon, meta[1]) * w, zoom * (meta[2] / zoom) ** w]
    })
  }

  function vestido(r) {
    const k = r.quien + r.color + r.tropa
    let t = tiras.get(k)
    if (!t) {
      const lienzo = tira(r.quien, r.color, r.tropa)
      t = M.image(lienzo, { mips: true, flat: true })
      lienzo.width = lienzo.height = 0
      tiras.set(k, t)
      if (tiras.size > 4) {
        const [viejo, tex] = tiras.entries().next().value
        gl.deleteTexture(tex)
        tiras.delete(viejo)
      }
    }
    return t
  }

  // Calcula dónde va cada figura de una ruta. Devuelve cuántas se ven.
  function forma(view, r, m) {
    const o = orden[r.tropa],
      movil = view.R && G.state().w < 520 ? 0.88 : 1,
      varias = plan.rutas.length,
      largo = Math.max(40, r.total * view.R),
      // La columna nunca ocupa más de un tercio de su camino.
      gente = Math.min(varias === 1 ? (o.hueco > 20 ? 7 : 13) : varias === 2 ? (o.hueco > 20 ? 5 : 9) : 7, 3 + Math.floor((largo * 0.33 * o.filas) / o.hueco)),
      barcos = varias === 1 ? 5 : 3,
      s0 = clamp((m - r.sale) / (r.llega - r.sale), 0, 1),
      adios = 1 - suave(PREVIO + plan.dura - 250, PREVIO + plan.dura + CIERRE - 250, e),
      { matrix: a } = view
    let n = 0
    if (m < r.sale || adios <= 0) return 0
    const agrega = (i, cuantas, hueco, mar) => {
      const f = Math.ceil(i / (mar ? 1 : o.filas)),
        s = s0 - (f * hueco * movil) / largo
      if (s < 0) return
      punto(r, s, p)
      const z = a[2] * p[0] + a[5] * p[1] + a[8] * p[2]
      if (z < 0.04) return
      const enMar = agua(r, s),
        nace = suave(0, 0.035, s + (i ? 0 : 0.012)),
        ve = suave(0.04, 0.2, z) * nace * adios * (mar ? suave(0.45, 0.8, enMar) : 1 - suave(0.35, 0.7, enMar))
      if (ve < 0.01) return
      punto(r, Math.min(1, s + 0.02), q)
      if (s > 0.98) {
        punto(r, 0.98, q)
        for (let c = 0; c < 3; c++) q[c] = 2 * p[c] - q[c]
      }
      const x = view.x + view.R * (a[0] * p[0] + a[3] * p[1] + a[6] * p[2]),
        y = view.y - view.R * (a[1] * p[0] + a[4] * p[1] + a[7] * p[2]),
        dx = view.x + view.R * (a[0] * q[0] + a[3] * q[1] + a[6] * q[2]) - x,
        dy = view.y - view.R * (a[1] * q[0] + a[4] * q[1] + a[7] * q[2]) - y,
        l = Math.hypot(dx, dy) || 1,
        // Un poco de desorden, siempre el mismo para cada figura.
        azar = ((i * 7919) % 97) / 97 - 0.5,
        lado = mar ? (i ? (i % 2 ? 1 : -1) * 11 : 0) : i ? (o.filas === 2 ? (i % 2 ? 0.5 : -0.5) * o.lados : azar * o.lados) + azar * 2.6 : 0,
        talla = (mar ? 0.4 : o.talla) * movil * (i ? (mar ? 0.86 : 1) : mar ? 1 : 1.2),
        rumbo = dx / l,
        k = n++ * 8
      datos[k] = x + (-dy / l) * lado * movil + azar * 2
      datos[k + 1] = y + (dx / l) * lado * movil
      datos[k + 2] = talla
      // Al dar la vuelta se ven un poco más angostas.
      datos[k + 3] = talla * (rumbo < 0 ? -1 : 1) * clamp(Math.abs(rumbo) * 2.6, 0.62, 1)
      datos[k + 4] = ((((e / 1000) * (mar ? 0.42 : o.paso) + (azar + 0.5) * 0.93) % 1) + 0) * CUADROS
      datos[k + 5] = mar ? 3 : i ? o.papel(i) : 2
      datos[k + 6] = ve
      datos[k + 7] = i ? y : 1e6
    }
    for (let i = gente - 1; i >= 0; i--) agrega(i, gente, o.hueco, false)
    for (let i = barcos - 1; i >= 0; i--) agrega(i, barcos, 30, true)
    return n
  }

  function figuras(view, comun) {
    const m = parte()
    for (const r of plan.rutas) {
      const n = forma(view, r, m)
      if (!n) continue
      // Las de más abajo quedan delante, y quien lleva el estandarte, siempre a la vista.
      for (let i = 0; i < n; i++) {
        let j = i
        while (j && datos[turno[j - 1] * 8 + 7] > datos[i * 8 + 7]) turno[j] = turno[--j]
        turno[j] = i
      }
      for (let i = 0; i < n; i++) for (let c = 0; c < 8; c++) ordenadas[i * 8 + c] = datos[turno[i] * 8 + c]
      if (!bufer) {
        bufer = { vao: gl.createVertexArray(), buf: gl.createBuffer() }
        gl.bindVertexArray(bufer.vao)
        gl.bindBuffer(gl.ARRAY_BUFFER, bufer.buf)
        gl.bufferData(gl.ARRAY_BUFFER, ordenadas.byteLength, gl.DYNAMIC_DRAW)
        for (const i of [0, 1]) {
          gl.enableVertexAttribArray(i)
          gl.vertexAttribPointer(i, 4, gl.FLOAT, false, 32, i * 16)
          gl.vertexAttribDivisor(i, 1)
        }
      }
      const tex = vestido(r)
      figura({ S: comun.S, E: comun.E, tira: tex })
      gl.bindVertexArray(bufer.vao)
      gl.bindBuffer(gl.ARRAY_BUFFER, bufer.buf)
      gl.bufferSubData(gl.ARRAY_BUFFER, 0, ordenadas, 0, n * 8)
      gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, n)
    }
  }
  function estelas(comun) {
    if (!cinta) return
    const m = parte(),
      queda = 1 - suave(PREVIO + plan.dura - 200, PREVIO + plan.dura + 1100, e)
    plan.rutas.forEach((r, i) => {
      frente[i * 4] = m < r.sale ? -1 : clamp((m - r.sale) / (r.llega - r.sale), 0, 1)
      frente[i * 4 + 1] = r.total
      frente[i * 4 + 2] = queda
      // Un punto cada tantos pixeles de la vista final: no cambian mientras la cámara se mueve.
      frente[i * 4 + 3] = Math.max(3, Math.round((r.total * G.state().R * (plan.final[2] / G.state().zoom)) / 8))
    })
    const c = ink(plan.rutas[0].color)
    huella({ ...comun, F: frente, tono: c.slice(0, 3), fin: 1 - queda })
    gl.bindVertexArray(cinta.vao)
    gl.drawElements(gl.TRIANGLES, cinta.size * plan.rutas.length, gl.UNSIGNED_SHORT, 0)
  }

  const motion = {
    on: false,
    draw(view, t) {
      reloj(t)
      if (!pausa) onda += clamp(t - ultima, 0, 60)
      ultima = t
      M.live(view, {
        A: nada,
        B: nada,
        time: onda,
        still: pausa,
        order: [],
        debajo: plan?.rutas.length ? estelas : null,
        encima: plan?.rutas.length && e < 1e8 ? (comun) => figuras(view, comun) : null,
      })
      motion.on = !pausa && (corre || t < reposo || onda % WAVE > 120)
    },
  }
  return {
    planea,
    // Textura con el momento en que la tinta llega a cada lugar.
    tinta(t) {
      campo = M.field(t.campo, t.cols, t.rows, campo || undefined)
      return campo
    },
    // Dibuja de antemano la ropa de las columnas, para que la escena no empiece con un tirón.
    viste: (t) => t?.rutas.forEach(vestido),
    empieza(t, { velocidad = 1, señal = [], camara = true, alTerminar } = {}) {
      plan = t
      e = 0
      onda = 0
      ritmo = velocidad
      corre = true
      pausa = false
      fin = alTerminar
      antes = ultima = performance.now()
      M.cut(cinta)
      M.flows([])
      M.marks(señal)
      cinta = t.rutas.length ? M.strip(t.rutas.map((r) => r.xyz)) : null
      motion.on = true
      G.animate(motion)
      if (camara && t.camara) acompaña()
      G.wake()
    },
    avance: parte,
    pausa() {
      if (!corre || pausa) return false
      pausa = true
      motion.on = false
      G.guide(null)
      G.paint()
      return true
    },
    sigue() {
      if (!corre || !pausa) return
      pausa = false
      antes = ultima = performance.now()
      motion.on = true
      acompaña()
      G.wake()
    },
    // Salta al resultado, sin contar el resto.
    termina() {
      if (!corre) return
      e = 1e9
      corre = pausa = false
      fin = null
      reposo = performance.now()
      G.guide(null)
      G.paint()
    },
    // Quita la marcha del globo sin tirar la ropa ya dibujada.
    quita() {
      plan = fin = null
      corre = pausa = false
      motion.on = false
      M.cut(cinta)
      cinta = null
      G.guide(null)
    },
    olvida() {
      this.quita()
      for (const t of tiras.values()) gl.deleteTexture(t)
      tiras.clear()
    },
    velocidad: (v) => (ritmo = v),
    // Los lugares con nombre por los que ya pasó una columna, del más reciente al más antiguo.
    lugares() {
      if (!plan?.rutas.length) return []
      const m = parte(),
        lista = []
      for (const r of plan.rutas)
        for (const l of r.nombres) {
          const falta = (m - (r.sale + (r.llega - r.sale) * l.en)) * plan.dura
          if (falta > -120) lista.push({ ...l, hace: e > 1e8 ? 1e9 : falta + 120 })
        }
      return lista.sort((a, b) => a.hace - b.hace)
    },
    get plan() {
      return plan
    },
    get corre() {
      return corre && !pausa
    },
    get pausada() {
      return pausa
    },
    get activa() {
      return corre
    },
    motion,
    // Para las pruebas.
    look: () => ({ corre, pausa, avance: parte(), rutas: plan?.rutas.length ?? 0, dura: plan?.dura, e }),
  }
}
