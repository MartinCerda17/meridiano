// Dibuja una escena de 360 grados desde adentro. Es una sola pasada en la tarjeta gráfica sobre una imagen
// equirectangular. Lo que se mueve (nubes, humo, agua, telas, fuego) sale de una máscara pequeña que dice
// cuánto y cómo se mueve cada zona: no hay video.
const VS = `#version 300 es
in vec2 p; out vec2 v; void main(){ v = p; gl_Position = vec4(p, 0., 1.); }`
// El radio en pantalla crece con tan(ángulo·K)/K: con K = 1 es una cámara común y con K = 0.5 cabe hasta lo que queda atrás.
const FS = `#version 300 es
precision highp float; precision highp sampler2D;
in vec2 v; out vec4 o;
uniform sampler2D A, B, M; uniform float mez, t, vivo, asp, lluvia, grano; uniform vec4 cam, sol, luna; uniform vec2 cielo, sombra;
uniform vec4 fuego[6];
const float PI = 3.14159265;
float h2(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float vn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3. - 2.*f);
  return mix(mix(h2(i), h2(i + vec2(1, 0)), f.x), mix(h2(i + vec2(0, 1)), h2(i + vec2(1, 1)), f.x), f.y); }
vec3 rumbo(vec2 p){
  float r = length(p) * cam.z, th = min(atan(r * cam.w) / cam.w, PI);
  vec3 d = vec3(p * (sin(th) / max(length(p), 1e-5)), -cos(th));
  float c = cos(cam.y), s = sin(cam.y); d = vec3(d.x, d.y*c - d.z*s, d.y*s + d.z*c);
  c = cos(cam.x); s = sin(cam.x); return vec3(d.x*c - d.z*s, d.y, d.x*s + d.z*c); }
vec2 gx, gy;
vec3 toma(vec2 u){ return mix(textureGrad(A, u, gx, gy).rgb, textureGrad(B, u, gx, gy).rgb, mez); }
vec3 pasa(vec2 q, vec2 vel, float T){ float f = fract(t / T), g = fract(t / T + .5);
  return mix(toma(q - vel * (f - .5) * T), toma(q - vel * (g - .5) * T), abs(1. - 2.*f)); }
void main(){
  vec2 p = v * vec2(asp, 1.); vec3 d = rumbo(p);
  vec2 u = vec2(atan(d.x, -d.z) / (2.*PI) + .5, .5 - asin(clamp(d.y, -1., 1.)) / PI);
  gx = dFdx(u); gy = dFdy(u);
  if (abs(gx.x) > .5) gx.x -= sign(gx.x);
  if (abs(gy.x) > .5) gy.x -= sign(gy.x);
  vec3 c; float brillo = 0.;
  if (vivo > .001) {
    vec3 m = texture(M, vec2(u.x, u.y * .5)).rgb * vivo, n = texture(M, vec2(u.x, .5 + u.y * .5)).rgb * vivo;
    vec2 q = u;
    // Telas, crines y pasto: un vaivén corto que no avanza parejo.
    if (n.r > .004) { float r = .55 + .45 * sin(t * .37 + u.x * 9.);
      q += n.r * r * vec2((sin(t*1.9 + u.x*130. + u.y*60.) + sin(t*1.1 + u.x*47.)) * .00055, sin(t*1.5 + u.x*90.) * .00026); }
    // Agua: ondas finas y destellos donde coinciden.
    if (m.b > .004) { float a = vn(vec2(u.x*300., u.y*620. + t*1.1)), b = vn(vec2(u.x*470. - t*.8, u.y*900. - t*.4));
      q += m.b * vec2(a - .5, (b - .5) * .55) * .0021; brillo = m.b * smoothstep(.62, .95, a * b * 1.35) * .5; }
    if (m.g > .004) q.x += m.g * (vn(vec2(u.x*70., u.y*64. + t*.55)) - .5) * .006;
    // Nubes y humo avanzan: dos copias desfasadas se relevan y nunca se ve el corte.
    c = m.r > .002 ? pasa(q, vec2(cielo.x * m.r, 0.), 26.) : toma(q);
    if (m.g > .004) c = mix(c, pasa(q, vec2(cielo.x * m.r, -cielo.y * m.g), 5.), smoothstep(0., .3, m.g));
    c += brillo * (c * .9 + .05);
    // La luz del fuego tiembla sobre lo que tiene cerca.
    for (int i = 0; i < 6; i++) { vec4 f = fuego[i]; if (f.w == 0.) break;
      float k = t * 6.5 + float(i) * 13.7, z = vn(vec2(k, 1.)) * .65 + vn(vec2(k * 2.7, 5.)) * .35 - .5;
      c *= 1. + z * .85 * smoothstep(f.w, 0., distance(d, f.xyz)); }
  } else c = toma(u);
  // Un poco de contraste fino disimula que la imagen se amplió.
  float lod = log2(max(length(gx * vec2(4096., 2048.)), length(gy * vec2(4096., 2048.))));
  if (lod < 1.) c += (c - textureLod(B, u, max(lod, 0.) + 2.).rgb) * .22 * mez * (1. - max(lod, 0.));
  if (sol.w > 0.) { float s = max(dot(d, sol.xyz), 0.); c += vec3(1., .82, .55) * sol.w * (pow(s, 900.) * .5 + pow(s, 60.) * .13 + pow(s, 9.) * .045) * (1. + .05 * vivo * sin(t * .8)); }
  // La luna va aparte para que salga redonda y nítida. «sombra» es el centro de la sombra de la Tierra, en radios de la luna.
  // El borde se calcula con el tamaño del pixel, no con fwidth: dentro de un «if» fwidth da basura y pinta una raya en el cielo.
  if (luna.w > 0. && dot(d, luna.xyz) > .5) { vec3 e = normalize(vec3(-luna.z, 0., luna.x)); vec2 q = vec2(dot(d, e), dot(d, cross(e, luna.xyz))) / luna.w;
    float r = length(q), b = length(vec2(gx.y, gy.y)) * PI / luna.w, z = smoothstep(2.82, 2.5, length(q - sombra));
    vec3 l = vec3(1., .95, .84) * (1.02 - .3 * smoothstep(.42, .68, vn(q * 1.7 + 4.3) * .62 + vn(q * 3.9 + 9.) * .38) - .1 * r * r);
    c += vec3(1., .9, .72) * exp(-r * .5) * .16 * (1. - z * .5);
    c = mix(c, mix(l, vec3(.24, .2, .25) * l + c * .25, z), smoothstep(1. + b, 1. - b, r)); }
  if (lluvia > 0.) for (int k = 0; k < 3; k++) { float z = 1. + float(k) * .8; vec2 r = vec2(atan(d.x, -d.z) * 34. * z, d.y * 5. * z + t * (5.5 + float(k))); r.x += r.y * .35;
    vec2 i = floor(r), f = fract(r); c += vec3(.55, .62, .72) * smoothstep(.1, 0., abs(f.x - .5)) * smoothstep(0., .3, f.y) * smoothstep(1., .5, f.y) * step(.62, h2(i + float(k) * 17.)) * .16 * lluvia; }
  c *= 1. - .16 * smoothstep(.55, 1.5, length(v));
  c += (h2(gl_FragCoord.xy + fract(t) * 91.) - .5) * grano;
  o = vec4(c, 1.);
}`
// Polvo, brasas, nieve y aves: puntos sueltos alrededor de quien mira.
const PV = `#version 300 es
in vec4 a; uniform vec4 cam, sol; uniform float t, asp, px; uniform vec3 aire; uniform vec4 boca; uniform int tipo; out vec4 k; out float giro;
const float PI = 3.14159265;
void main(){
  vec3 w; float luz = 1., tam = 1.;
  if (tipo == 1) { float e = fract(a.w + t * (.13 + .1 * a.x)); w = boca.xyz * 7. + vec3((a.x - .5) * .5 + sin(t * 1.3 + a.w * 40.) * .25 * e, e * 3.1, (a.z - .5) * .5); luz = (1. - e) * smoothstep(0., .06, e); tam = 1.1; }
  else if (tipo == 2) { float g = t * (.028 + .012 * a.y) * (a.z > .5 ? 1. : -1.) + a.w * .35 + boca.x; float al = boca.y + (a.x - .5) * .16 + sin(t * .31 + a.w * 9.) * .012; w = vec3(sin(g) * cos(al), sin(al), -cos(g) * cos(al)) * 9.; giro = t * (6.5 + 3. * a.y) + a.w * 30.; tam = 1.; }
  else { w = mod(a.xyz * 12. + aire * t + vec3(sin(t * .6 + a.w * 20.), sin(t * .45 + a.w * 31.), 0.) * .18, 12.) - 6.; w.y *= .5; float r = length(w); luz = smoothstep(.5, 1.6, r) * smoothstep(6., 3.5, r); tam = 1. / r; }
  float c = cos(cam.x), s = sin(cam.x); vec3 d = vec3(w.x*c + w.z*s, w.y, -w.x*s + w.z*c);
  c = cos(cam.y); s = sin(cam.y); d = vec3(d.x, d.y*c + d.z*s, -d.y*s + d.z*c);
  float l = length(d), th = acos(clamp(-d.z / l, -1., 1.)); vec2 q = d.xy / max(length(d.xy), 1e-5);
  if (th * cam.w > 1.45) { gl_Position = vec4(2., 2., 2., 1.); gl_PointSize = 1.; k = vec4(0.); return; }
  vec2 r = q * tan(th * cam.w) / cam.w / cam.z;
  gl_Position = vec4(r.x / asp, r.y, 0., 1.);
  float cerca = sol.w > 0. ? pow(max(dot(w / length(w), sol.xyz), 0.), 3.) : .35;
  if (tipo == 1) { k = vec4(1., .55 + .3 * a.y, .2, luz); gl_PointSize = px * (2.2 + 2.5 * a.y) / cam.z; }
  else if (tipo == 2) { k = vec4(.06, .055, .05, .75); gl_PointSize = px * (9. + 7. * a.y) / cam.z; }
  else { k = vec4(1., .93, .8, luz * (aire.y < -.3 ? .8 : .1 + .55 * cerca)); gl_PointSize = px * (aire.y < -.3 ? 13. : 8.) * tam / cam.z; }
}`
const PF = `#version 300 es
precision highp float; precision highp int; in vec4 k; in float giro; uniform int tipo; out vec4 o;
void main(){ vec2 p = gl_PointCoord * 2. - 1.; float a;
  if (tipo == 2) { // Alas en arco que suben y bajan, más delgadas hacia la punta, y un cuerpo corto.
    float b = sin(giro), x = abs(p.x), g = .13 * (1. - x) + .03, y = p.y + .1 + b * .5 * x - .34 * x * x + .12 * x;
    a = max(smoothstep(g, g * .35, abs(y)) * smoothstep(.98, .8, x), smoothstep(1., .5, length((p + vec2(0., .1)) * vec2(7., 3.6)))); }
  else a = smoothstep(1., .1, length(p));
  o = vec4(k.rgb, 1.) * k.a * a; }`
export const clamp = (x, a, b) => Math.min(b, Math.max(a, x))
const RAD = Math.PI / 180
// Longitud y latitud en grados, como se miden sobre la imagen: 0, 0 es el centro. Devuelve una dirección.
export const hacia = ([lon, lat]) => [Math.sin(lon * RAD) * Math.cos(lat * RAD), Math.sin(lat * RAD), -Math.cos(lon * RAD) * Math.cos(lat * RAD)]
export function vista(lienzo) {
  const g = lienzo.getContext('webgl2', { antialias: false, alpha: false, powerPreference: 'high-performance' })
  if (!g) return null
  const arma = (v, f) => {
    const p = g.createProgram()
    for (const [t, s] of [[g.VERTEX_SHADER, v], [g.FRAGMENT_SHADER, f]]) {
      const x = g.createShader(t)
      g.shaderSource(x, s)
      g.compileShader(x)
      if (!g.getShaderParameter(x, g.COMPILE_STATUS)) throw Error(g.getShaderInfoLog(x))
      g.attachShader(p, x)
    }
    g.linkProgram(p)
    if (!g.getProgramParameter(p, g.LINK_STATUS)) throw Error(g.getProgramInfoLog(p))
    const u = {}
    return { p, u: (n) => (u[n] ??= g.getUniformLocation(p, n)) }
  }
  const S = arma(VS, FS),
    P = arma(PV, PF),
    malla = (datos, prog, n) => {
      const a = g.createVertexArray(),
        b = g.createBuffer(),
        l = g.getAttribLocation(prog.p, n === 2 ? 'p' : 'a')
      g.bindVertexArray(a)
      g.bindBuffer(g.ARRAY_BUFFER, b)
      g.bufferData(g.ARRAY_BUFFER, datos, g.STATIC_DRAW)
      g.enableVertexAttribArray(l)
      g.vertexAttribPointer(l, n, g.FLOAT, false, 0, 0)
      return a
    },
    plano = malla(new Float32Array([-1, -1, 3, -1, -1, 3]), S, 2)
  let semilla = 7
  const azar = () => ((semilla = (semilla * 16807) % 2147483647) - 1) / 2147483646,
    puntos = malla(Float32Array.from({ length: 4 * 420 }, azar), P, 4),
    suave = g.getExtension('EXT_texture_filter_anisotropic')
  function textura(img, mapa) {
    const t = g.createTexture()
    g.bindTexture(g.TEXTURE_2D, t)
    if (img) g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, g.RGBA, g.UNSIGNED_BYTE, img)
    else g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, 1, 1, 0, g.RGBA, g.UNSIGNED_BYTE, new Uint8Array([0, 0, 0, 255]))
    if (img && mapa) {
      g.generateMipmap(g.TEXTURE_2D)
      if (suave) g.texParameterf(g.TEXTURE_2D, suave.TEXTURE_MAX_ANISOTROPY_EXT, 4)
    }
    g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MIN_FILTER, img && mapa ? g.LINEAR_MIPMAP_LINEAR : g.LINEAR)
    g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MAG_FILTER, g.LINEAR)
    g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_S, g.REPEAT)
    g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE)
    return t
  }
  const negro = textura()
  let chica = negro,
    grande = negro,
    capa = negro,
    datos = {}
  const suelta = () => {
    for (const t of [chica, grande, capa]) if (t !== negro) g.deleteTexture(t)
    chica = grande = capa = negro
  }
  const V = {
    lado: g.getParameter(g.MAX_TEXTURE_SIZE),
    cam: { x: 0, y: 0, fov: 80, k: 0.78 },
    suelta,
    // Al salir se devuelve la memoria de la tarjeta gráfica: el navegador solo permite unas cuantas ventanas 3D a la vez.
    adios() {
      suelta()
      g.getExtension('WEBGL_lose_context')?.loseContext()
    },
    eclipse: null,
    escena(d) {
      suelta()
      V.eclipse = null
      datos = d
    },
    pon(cual, img) {
      const t = textura(img, cual !== 'capa')
      if (cual === 'chica') {
        chica = t
        if (grande === negro) grande = t
      } else if (cual === 'grande') grande = t
      else capa = t
      return g.getError() === 0
    },
    get lista() {
      return chica !== negro || grande !== negro
    },
    z: () => Math.tan((V.cam.fov * RAD * V.cam.k) / 2) / V.cam.k,
    // De un punto de la pantalla a grados sobre la imagen.
    apunta(x, y, w, h) {
      const { cam } = V,
        X = (2 * x - w) / h,
        Y = (h - 2 * y) / h,
        l = Math.hypot(X, Y) || 1e-6,
        th = Math.atan(l * V.z() * cam.k) / cam.k,
        s = Math.sin(th) / l
      let d = [X * s, Y * s, -Math.cos(th)],
        c = Math.cos(cam.y * RAD),
        e = Math.sin(cam.y * RAD)
      d = [d[0], d[1] * c - d[2] * e, d[1] * e + d[2] * c]
      c = Math.cos(cam.x * RAD)
      e = Math.sin(cam.x * RAD)
      d = [d[0] * c - d[2] * e, d[1], d[0] * e + d[2] * c]
      return [Math.atan2(d[0], -d[2]) / RAD, Math.asin(clamp(d[1], -1, 1)) / RAD]
    },
    // De grados sobre la imagen a la pantalla. Lo que queda atrás no tiene lugar.
    lugar(punto, w, h) {
      const { cam } = V,
        [a, b, e] = hacia(punto)
      let c = Math.cos(cam.x * RAD),
        s = Math.sin(cam.x * RAD)
      const x = a * c + e * s,
        z = -a * s + e * c
      c = Math.cos(cam.y * RAD)
      s = Math.sin(cam.y * RAD)
      const y = b * c + z * s,
        Z = -b * s + z * c,
        th = Math.acos(clamp(-Z, -1, 1))
      if (th * cam.k > 1.3) return null
      const r = (Math.tan(th * cam.k) / cam.k / V.z() / (Math.hypot(x, y) || 1e-6)) * (h / 2)
      return [w / 2 + x * r, h / 2 - y * r]
    },
    dibuja({ t, mez, vivo, dpr }) {
      const w = Math.round(lienzo.clientWidth * dpr),
        h = Math.round(lienzo.clientHeight * dpr),
        { cam } = V
      if (lienzo.width !== w || lienzo.height !== h) Object.assign(lienzo, { width: w, height: h })
      if (!w || !h) return
      const camara = [cam.x * RAD, cam.y * RAD, V.z(), cam.k],
        sol = datos.sol ? [...hacia(datos.sol), datos.sol[2] ?? 1] : [0, 0, 0, 0]
      g.viewport(0, 0, w, h)
      g.disable(g.BLEND)
      g.useProgram(S.p)
      ;[chica, grande, capa].forEach((x, i) => {
        g.activeTexture(g.TEXTURE0 + i)
        g.bindTexture(g.TEXTURE_2D, x)
        g.uniform1i(S.u('ABM'[i]), i)
      })
      g.uniform4fv(S.u('cam'), camara)
      g.uniform4fv(S.u('sol'), sol)
      g.uniform1f(S.u('asp'), w / h)
      g.uniform1f(S.u('t'), t)
      g.uniform1f(S.u('mez'), grande === negro ? 0 : mez)
      g.uniform1f(S.u('vivo'), capa === negro ? 0 : vivo)
      g.uniform1f(S.u('lluvia'), datos.lluvia || 0)
      g.uniform1f(S.u('grano'), 0.028)
      g.uniform2f(S.u('cielo'), (datos.viento ?? 0.25) / 360, 0.45 / 180)
      // Cuánto del eclipse ha pasado: de 0, con casi tres cuartos tapados, a 1, cuando la sombra se va.
      const [lx = 0, ly = 0, lr = 0] = datos.luna || [],
        paso = V.eclipse ?? datos.luna?.[3] ?? 0,
        lejos = 2.24 + 1.56 * paso,
        giro = (-38 + 53 * Math.min(1, paso * 1.35)) * RAD
      g.uniform4fv(S.u('luna'), [...hacia([lx, ly]), lr * RAD])
      g.uniform2f(S.u('sombra'), Math.sin(giro) * lejos, Math.cos(giro) * lejos)
      const f = new Float32Array(24)
      ;(datos.fuego || []).slice(0, 6).forEach(([x, y, r], i) => f.set([...hacia([x, y]), 2 * Math.sin((r * RAD) / 2)], 4 * i))
      g.uniform4fv(S.u('fuego[0]'), f)
      g.bindVertexArray(plano)
      g.drawArrays(g.TRIANGLES, 0, 3)
      if (!vivo || !datos.sueltos) return
      g.enable(g.BLEND)
      g.useProgram(P.p)
      g.uniform4fv(P.u('cam'), camara)
      g.uniform4fv(P.u('sol'), sol)
      g.uniform1f(P.u('asp'), w / h)
      g.uniform1f(P.u('t'), t)
      g.uniform1f(P.u('px'), (h / 760) * 0.9)
      g.bindVertexArray(puntos)
      for (const [tipo, n, x = 0, y = 0, z = 0] of datos.sueltos) {
        const k = { polvo: 0, nieve: 0, brasas: 1, aves: 2 }[tipo]
        // Las aves son oscuras: tapan el cielo. Lo demás suma luz.
        k === 2 ? g.blendFunc(g.ONE, g.ONE_MINUS_SRC_ALPHA) : g.blendFunc(g.ONE, tipo === 'nieve' ? g.ONE_MINUS_SRC_ALPHA : g.ONE)
        g.uniform1i(P.u('tipo'), k)
        g.uniform3f(P.u('aire'), ...(tipo === 'nieve' ? [0.35, -0.55, 0.1] : [x || 0.16, y || 0.03, z || 0.05]))
        g.uniform4f(P.u('boca'), ...(k === 2 ? [x * RAD, y * RAD, 0, 0] : [...hacia([x, y]), 0]))
        g.drawArrays(g.POINTS, k * 130, Math.min(n, 130))
      }
    },
  }
  return V
}
