import { times, plates, cuts, young } from './placas-datos.js'
import { rad, vec, place as spot } from './mapa.js'

// Los continentes viajan con la fotografía satelital de hoy. Un solo pase dibuja el mapa antiguo
// y el globo lo usa como textura, así que girar el planeta no cuesta más que en el modo normal.
const N = plates.length + 1,
  W = 2048,
  H = 1024

// Rotaciones como cuaterniones [x, y, z, w]. Ejes: x = Greenwich, y = 90° este, z = polo norte.
const steps = plates.map((p) => [
  [0, 0, 0, 1],
  ...p.r.map(([lon, lat, a]) => {
    const s = Math.sin((a * rad) / 2)
    return [...vec([lat, lon]).map((c) => c * s), Math.cos((a * rad) / 2)]
  }),
])
const marks = [0, ...times]
export function turn(i, ma) {
  let k = 0
  while (k < marks.length - 2 && ma > marks[k + 1]) k++
  const f = Math.max(0, Math.min(1, (ma - marks[k]) / (marks[k + 1] - marks[k]))),
    a = steps[i][k]
  let b = steps[i][k + 1],
    c = a[0] * b[0] + a[1] * b[1] + a[2] * b[2] + a[3] * b[3]
  if (c < 0) {
    b = b.map((v) => -v)
    c = -c
  }
  const w = Math.acos(Math.min(1, c)),
    s = Math.sin(w),
    m = s < 1e-6 ? 1 - f : Math.sin((1 - f) * w) / s,
    n = s < 1e-6 ? f : Math.sin(f * w) / s
  return a.map((v, j) => v * m + b[j] * n)
}
const rotate = ([x, y, z, w], [a, b, c]) => {
  const p = 2 * (y * c - z * b),
    q = 2 * (z * a - x * c),
    r = 2 * (x * b - y * a)
  return [a + w * p + y * r - z * q, b + w * q + z * p - x * r, c + w * r + x * q - y * p]
}

const HEAD = '#version 300 es\nprecision highp float;\nprecision highp int;\n',
  FULL = '#version 300 es\nvoid main(){vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);gl_Position=vec4(p*2.-1.,0.,1.);}'
// Costa, plataforma continental y fronteras de hoy en tres canales.
const DETAIL = HEAD + 'uniform sampler2D land,shelf,line; uniform vec2 S; out vec4 o; void main(){vec2 p=gl_FragCoord.xy/S;o=vec4(texture(land,p).r,texture(shelf,p).r,texture(line,p).r,1.);}'
const SOFT = HEAD + 'uniform sampler2D src; uniform vec2 D,S; out vec4 o; void main(){vec2 p=gl_FragCoord.xy/S;float a=0.,w=0.;for(int i=-9;i<=9;i++){float k=exp(-float(i*i)/40.);a+=texture(src,p+D*float(i)/S).r*k;w+=k;}o=vec4(a/w);}'
const WORLD =
  HEAD +
  `
uniform sampler2D day,relief,plate,detail; uniform vec2 S; uniform mat3 turns[${N}]; uniform vec4 caps[${N}]; uniform float ma; out vec4 o;
const float PI=3.14159265;
void main(){
 vec2 st=gl_FragCoord.xy/S; float lo=(st.x-.5)*2.*PI,la=(.5-st.y)*PI;
 vec3 d=vec3(cos(la)*cos(lo),cos(la)*sin(lo),sin(la));
 float land=0.,shelf=0.,line=0.,patchy=0.; vec2 from=st,mend=st;
 for(int i=1;i<${N};i++){
  vec3 m=turns[i]*d;
  if(dot(m,caps[i].xyz)<caps[i].w)continue;
  vec2 u=vec2(atan(m.y,m.x)/(2.*PI)+.5,.5-asin(clamp(m.z,-1.,1.))/PI);
  ivec2 id=ivec2(textureLod(plate,u,0.).rg*255.+.5);
  if(id.r!=i&&id.g!=i)continue;
  vec3 s=textureLod(detail,u,0.).rgb;
  if(id.r==i){shelf=max(shelf,s.g); if(s.r>land){land=s.r;from=u;line=s.b;}}
  else if(s.r>patchy){patchy=s.r;mend=u;}
 }
 if(land<.5&&patchy>land){land=patchy;from=mend;line=0.;}
 vec3 t=textureLod(day,from,0.).rgb; float r=textureLod(relief,from,0.).r;
 // Sin casquetes de hielo: el blanco de hoy se vuelve bosque o roca.
 float L=dot(t,vec3(.3,.59,.11)),ice=smoothstep(.55,.82,L)*smoothstep(.25,.08,t.r-t.b);
 L=mix(L,.30+.16*r,ice);
 float lat=abs(st.y-.5)*180.,dry=exp(-pow((lat-24.)/13.,2.))*mix(.42,1.,smoothstep(90.,215.,ma));
 dry=clamp(dry*(.62+1.5*smoothstep(.12,.42,L))+smoothstep(.36,.62,L)*.3-.42*smoothstep(12.,2.,lat),0.,1.);
 vec3 green=mix(vec3(.085,.185,.075),vec3(.27,.34,.13),smoothstep(.08,.5,L));
 green=mix(green,vec3(.13,.21,.15),smoothstep(48.,72.,lat));
 vec3 sand=mix(vec3(.40,.235,.13),vec3(.71,.50,.30),smoothstep(.1,.62,L)),col=mix(green,sand,dry);
 col*=.72+.95*mix(min(L,.34),L,dry); col=mix(col,vec3(.43,.38,.32),smoothstep(.35,.85,r)*.6);
 col=mix(col,col*.58,line*.42);
 vec3 sea=mix(vec3(.020,.098,.190),vec3(.085,.345,.40),smoothstep(.02,.62,shelf));
 float k=smoothstep(.32,.66,land); o=vec4(mix(sea,col,k),k*(.3+.7*r));
}`

function expand(text) {
  const raw = atob(text),
    out = new Uint8Array(W * H)
  let i = 0
  for (let at = 0; at < raw.length; ) {
    const v = raw.charCodeAt(at++)
    let n = 0,
      s = 0,
      c
    do {
      c = raw.charCodeAt(at++)
      n |= (c & 127) << s
      s += 7
    } while (c > 127)
    for (; n > 0; n--, i++) out[i] = v ^ (i >= W ? out[i - W] : 0)
  }
  return out
}

// «source» entrega el reparto de placas y «photos» las texturas originales, ambos bajo demanda.
export async function ancient(M, { source, photos, countries, small }) {
  const breathe = () => new Promise((ok) => setTimeout(ok, 12)),
    { gl } = M,
    data = await source(),
    ids = data.maps.map(expand)
  await breathe()
  const world = M.program(FULL, WORLD),
    detail = M.program(FULL, DETAIL),
    soft = M.program(FULL, SOFT),
    DW = small ? 2048 : 4096,
    DH = DW / 2
  const pairs = new Uint8Array(W * H * 2)
  for (let i = 0; i < W * H; i++) {
    pairs[i * 2] = ids[0][i]
    pairs[i * 2 + 1] = ids[1][i]
  }
  const plate = gl.createTexture()
  gl.activeTexture(gl.TEXTURE0)
  gl.bindTexture(gl.TEXTURE_2D, plate)
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RG8, W, H, 0, gl.RG, gl.UNSIGNED_BYTE, pairs)
  M.params({ near: true, repeat: true })
  await breathe()

  // El lienzo se sube a la tarjeta gráfica sin leerlo de vuelta.
  const c = document.createElement('canvas')
  c.width = DW
  c.height = DH
  const x = c.getContext('2d'),
    visible = countries.filter((r) => r.code && !young.includes(r.code)),
    k = DW / 360
  const sheet = (draw) => {
    x.fillStyle = '#000'
    x.fillRect(0, 0, DW, DH)
    x.fillStyle = x.strokeStyle = '#fff'
    draw()
    gl.activeTexture(gl.TEXTURE0)
    return M.image(c, { repeat: true })
  }
  const land = sheet(() => {
    for (const r of visible)
      for (const shift of r.box[0] < -180 || r.box[2] > 180 ? [-360, 0, 360] : [0]) {
        x.beginPath()
        r.trace(x, -180, 90, k, k, shift)
        x.fill('evenodd')
      }
    x.fillStyle = '#000'
    for (const [, id, w, e, s, n] of cuts) if (!id) x.fillRect((w + 180) * k, (90 - n) * k, (e - w) * k, (n - s) * k)
  })
  await breathe()
  const line = sheet(() => {
    x.lineWidth = DW / 3400
    for (const r of visible)
      for (const shift of r.box[0] < -180 || r.box[2] > 180 ? [-360, 0, 360] : [0]) {
        x.beginPath()
        r.trace(x, -180, 90, k, k, shift)
        x.stroke()
      }
  })
  c.width = c.height = 0
  await breathe()
  const { day, relief } = await photos()
  const a = M.target(1024, 512, [{ one: true, repeat: true }]),
    b = M.target(1024, 512, [{ one: true, repeat: true }]),
    full = M.target(DW, DH, [{ repeat: true }])
  gl.disable(gl.BLEND)
  M.onto(a)
  // Desenfoque amplio a baja resolución: la plataforma continental.
  soft({ src: land, D: [0.06, 0.03], S: [1024, 512] })
  M.quad()
  M.onto(b)
  soft({ src: a, D: [0.75, 0] })
  M.quad()
  M.onto(a)
  soft({ src: b, D: [0, 0.75] })
  M.quad()
  M.onto(full)
  detail({ land, shelf: a, line, S: [DW, DH] })
  M.quad()
  gl.deleteTexture(land)
  gl.deleteTexture(line)
  M.free(a)
  M.free(b)

  const quick = M.target(2048, 1024, [{ repeat: true }]),
    fine = small ? quick : M.target(4096, 2048, [{ repeat: true, mips: true, sharp: 4 }]),
    turns = new Float32Array(N * 9)
  let now = [-1, -1]
  function set(ma, draft) {
    const t = draft ? quick : fine,
      slot = draft ? 0 : 1
    if (now[slot] === ma) return t.tex
    now[slot] = ma
    for (let i = 1; i < N; i++) {
      // Del mapa antiguo al lugar de hoy.
      const [p, q, r, w] = turn(i - 1, ma),
        back = [-p, -q, -r, w]
      ;[
        [1, 0, 0],
        [0, 1, 0],
        [0, 0, 1],
      ].forEach((e, j) => turns.set(rotate(back, e), i * 9 + j * 3))
    }
    gl.disable(gl.BLEND)
    M.onto(t)
    world({ day, relief, plate, detail: full, S: [t.w, t.h], turns, caps: data.caps, ma })
    M.quad()
    if (t === fine && !small) {
      gl.activeTexture(gl.TEXTURE0)
      gl.bindTexture(gl.TEXTURE_2D, t.tex)
      gl.generateMipmap(gl.TEXTURE_2D)
    }
    return t.tex
  }
  function plateAt([lat, lon]) {
    const at = (la, lo) =>
      ids[0][
        Math.min(H - 1, Math.max(0, Math.floor(((90 - la) / 180) * H))) * W +
          ((Math.floor(((lo + 180) / 360) * W) % W) + W) % W
      ]
    return at(lat, lon) || at(lat + 0.4, lon) || at(lat - 0.4, lon) || at(lat, lon + 0.4) || at(lat, lon - 0.4)
  }
  // Lleva un sitio actual a su posición de hace «ma» millones de años.
  function move(place, ma) {
    if (ma <= 0) return place
    const i = plateAt(place)
    return i ? spot(rotate(turn(i - 1, ma), vec(place))) : place
  }
  return { set, move }
}
