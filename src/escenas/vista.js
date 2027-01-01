// Dibuja una escena de 360 grados desde adentro. Es una sola pasada en la tarjeta gráfica sobre una imagen
// equirectangular. Tres cosas le dan vida: un video en ciclo donde está la gente, que solo se ve en lo que se mueve; una
// máscara pequeña que dice cuánto se mueven nubes, humo, agua y telas en lo demás; y lo que se dibuja encima: polvo,
// humareda, brasas, flechas, destellos y el vaivén de quien mira.
const VS = `#version 300 es
in vec2 p; out vec2 v; void main(){ v = p; gl_Position = vec4(p, 0., 1.); }`
// El radio en pantalla crece con tan(ángulo·K)/K: con K = 1 es una cámara común y con K = 0.5 cabe hasta lo que queda atrás.
const FS = `#version 300 es
precision highp float; precision highp sampler2D;
in vec2 v; out vec4 o;
uniform sampler2D A, B, M; uniform float mez, t, vivo, asp, lluvia, grano; uniform vec4 cam, sol, luna; uniform vec2 cielo, sombra;
uniform vec4 fuego[6];
uniform sampler2D W0, N0, W1, N1; uniform vec4 zona[2]; uniform vec2 hayv; uniform vec4 bruma, destello; uniform vec3 tinte, plana; uniform float ladeo;
const float PI = 3.14159265;
float h2(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float vn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3. - 2.*f);
  return mix(mix(h2(i), h2(i + vec2(1, 0)), f.x), mix(h2(i + vec2(0, 1)), h2(i + vec2(1, 1)), f.x), f.y); }
float h3(vec3 p){ p = fract(p * .3183099 + .1); p *= 17.; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
float vn3(vec3 x){ vec3 i = floor(x), f = fract(x); f = f*f*(3. - 2.*f);
  return mix(mix(mix(h3(i), h3(i + vec3(1,0,0)), f.x), mix(h3(i + vec3(0,1,0)), h3(i + vec3(1,1,0)), f.x), f.y),
             mix(mix(h3(i + vec3(0,0,1)), h3(i + vec3(1,0,1)), f.x), mix(h3(i + vec3(0,1,1)), h3(i + vec3(1,1,1)), f.x), f.y), f.z); }
vec3 gy3(vec3 d, float a){ float c = cos(a), s = sin(a); return vec3(d.x*c - d.z*s, d.y, d.x*s + d.z*c); }
// El video entra solo donde su máscara dice que algo se mueve.
float tapa = 0.; // cuánto del video se ve en este punto
vec3 video(sampler2D W, sampler2D N, vec4 z, float k, vec2 u, vec3 c){ vec2 w = vec2(fract(u.x - z.x) / z.z, (u.y - z.y) / z.w);
  if (w.x > 1. || w.y < 0. || w.y > 1.) return c; float a = textureLod(N, w, 0.).r * k; tapa = max(tapa, a); return mix(c, textureLod(W, w, 0.).rgb, a); }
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
  vec2 p = v * vec2(asp, 1.); p = vec2(p.x*cos(ladeo) - p.y*sin(ladeo), p.x*sin(ladeo) + p.y*cos(ladeo)); vec3 d = rumbo(p);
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
      q += n.r * r * vec2((sin(t*1.9 + u.x*130. + u.y*60.) + sin(t*1.1 + u.x*47.)) * .0011, sin(t*1.5 + u.x*90.) * .0005); }
    // Agua: ondas finas y destellos donde coinciden.
    if (m.b > .004) { float a = vn(vec2(u.x*300., u.y*620. + t*1.1)), b = vn(vec2(u.x*470. - t*.8, u.y*900. - t*.4));
      q += m.b * vec2(a - .5, (b - .5) * .55) * .0021; brillo = m.b * smoothstep(.62, .95, a * b * 1.35) * .5; }
    if (m.g > .004) q.x += m.g * (vn(vec2(u.x*70., u.y*64. + t*.55)) - .5) * .006;
    // Nubes y humo avanzan: dos copias desfasadas se relevan y nunca se ve el corte.
    c = m.r > .002 ? pasa(q, vec2(cielo.x * m.r, 0.), 26.) : toma(q);
    if (m.g > .004) c = mix(c, pasa(q, vec2(cielo.x * m.r, -cielo.y * m.g), 5.), smoothstep(0., .3, m.g));
    c += brillo * (c * .9 + .05);
    // Si la imagen se dibujó plana, el video también: aquí se regresa a su renglón original.
    vec2 pl = plana.z > 0. ? vec2(u.x, plana.x - (log(tan(PI * .25 + (.5 - u.y) * PI * .5)) - plana.y) / PI) : u;
    if (hayv.x > 0.) c = video(W0, N0, zona[0], hayv.x, pl, c);
    if (hayv.y > 0.) c = video(W1, N1, zona[1], hayv.y, pl, c);
    // La luz del fuego tiembla sobre lo que tiene cerca.
    for (int i = 0; i < 6; i++) { vec4 f = fuego[i]; if (f.w == 0.) break;
      float k = t * 6.5 + float(i) * 13.7, z = vn(vec2(k, 1.)) * .65 + vn(vec2(k * 2.7, 5.)) * .35 - .5;
      c *= 1. + z * .85 * smoothstep(f.w, 0., distance(d, f.xyz)); }
  } else c = toma(u);
  // Un poco de contraste fino disimula que la imagen se amplió. El video ya trae el suyo: compararlo con la imagen dejaría un fantasma.
  float lod = log2(max(length(gx * vec2(4096., 2048.)), length(gy * vec2(4096., 2048.))));
  if (lod < 1.) c += (c - textureLod(B, u, max(lod, 0.) + 2.).rgb) * .22 * mez * (1. - max(lod, 0.)) * (1. - tapa);
  if (sol.w > 0.) { float s = max(dot(d, sol.xyz), 0.); c += vec3(1., .82, .55) * sol.w * (pow(s, 900.) * .5 + pow(s, 60.) * .13 + pow(s, 9.) * .045) * (1. + .05 * vivo * sin(t * .8)); }
  // Humareda o polvareda que da la vuelta alrededor de quien mira.
  if (bruma.z * vivo > 0.) { float e = (asin(clamp(d.y, -1., 1.)) - bruma.x) / bruma.y; e = exp(-e * e);
    if (e > .02) { vec3 a = gy3(d, t * bruma.w), b = gy3(d, -t * bruma.w * .55);
      float n = (vn3(a * vec3(3.4, 7., 3.4) + vec3(0., -t * .07, 0.)) * .6 + vn3(a * vec3(8., 15., 8.) - vec3(0., t * .12, 3.)) * .4) * (.45 + .9 * vn3(b * vec3(5., 9., 5.) + 7.));
      c = mix(c, tinte * (.55 + .75 * n) * (.35 + .65 * dot(c, vec3(.34))) * 1.5, smoothstep(.16, .72, n) * e * bruma.z * vivo); } }
  // Un fogonazo lejano que alumbra el cielo y lo que tiene cerca.
  if (destello.w > 0.) { float s = max(dot(d, destello.xyz), 0.); c += vec3(1., .74, .42) * destello.w * (pow(s, 220.) * .8 + pow(s, 14.) * .22 + .02) + c * destello.w * .12; }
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
in vec4 a; uniform vec4 cam, sol; uniform float t, asp, px; uniform vec3 aire; uniform vec4 boca; uniform int tipo; uniform float ladeo; out vec4 k; out float giro;
const float PI = 3.14159265;
// De un lugar alrededor de quien mira a la pantalla. El tercer número dice si quedó atrás.
vec3 proy(vec3 w){ float c = cos(cam.x), s = sin(cam.x); vec3 d = vec3(w.x*c + w.z*s, w.y, -w.x*s + w.z*c);
  c = cos(cam.y); s = sin(cam.y); d = vec3(d.x, d.y*c + d.z*s, -d.y*s + d.z*c);
  float th = acos(clamp(-d.z / length(d), -1., 1.)); if (th * cam.w > 1.45) return vec3(0., 0., 1.);
  vec2 q = d.xy / max(length(d.xy), 1e-5) * tan(th * cam.w) / cam.w / cam.z;
  return vec3(q.x*cos(ladeo) + q.y*sin(ladeo), -q.x*sin(ladeo) + q.y*cos(ladeo), 0.); }
// Una flecha sale de un lado, hace su arco y cae del otro. Solo se ve en lo alto: nunca cruza por delante de una cara.
vec3 flecha(float e){ float a0 = boca.x + (a.x - .5) * 1.1, lejos = 30. + 14. * a.y; vec3 v = vec3(sin(a0), 0., -cos(a0)), l = vec3(cos(a0), 0., sin(a0));
  return v * lejos * (1. - 1.75 * e) + l * (a.z - .5) * 30. + vec3(0., 1. + 62. * e * (1. - e) * (.55 + .3 * a.y), 0.); }
void main(){
  vec3 w; float luz = 1., tam = 1.;
  if (tipo == 1) { float e = fract(a.w + t * (.13 + .1 * a.x)); w = boca.xyz * 7. + vec3((a.x - .5) * .5 + sin(t * 1.3 + a.w * 40.) * .25 * e, e * 3.1, (a.z - .5) * .5); luz = (1. - e) * smoothstep(0., .06, e); tam = 1.1; }
  else if (tipo == 2) { float g = t * (.028 + .012 * a.y) * (a.z > .5 ? 1. : -1.) + a.w * .35 + boca.x; float al = boca.y + (a.x - .5) * .16 + sin(t * .31 + a.w * 9.) * .012; w = vec3(sin(g) * cos(al), sin(al), -cos(g) * cos(al)) * 9.; giro = t * (6.5 + 3. * a.y) + a.w * 30.; tam = 1.; }
  else if (tipo == 3) { float T = 4.6, e = fract(a.w + t / T + a.y * .15), tanda = step(.35, fract((floor(a.w + t / T + a.y * .15) + a.w * 3.) * .618)); w = flecha(e); vec3 p0 = proy(w), p1 = proy(flecha(e + .012));
    if (p0.z + p1.z > 0. || tanda < .5) { gl_Position = vec4(2., 2., 2., 1.); gl_PointSize = 1.; k = vec4(0.); return; }
    vec2 r = p1.xy - p0.xy; giro = atan(r.y, r.x); gl_Position = vec4(p0.x / asp, p0.y, 0., 1.);
    gl_PointSize = clamp(px * 1500. / (length(w) * cam.z), 12., 130.); k = vec4(.1, .075, .055, .8 * smoothstep(0., .05, e) * smoothstep(1., .9, e) * smoothstep(.42, .58, w.y / length(w))); return; }
  else if (tipo == 4) { w = mod(a.xyz * 12. + vec3(boca.x, .55, boca.z) * t + vec3(sin(t * 1.1 + a.w * 20.), sin(t * .8 + a.w * 31.), cos(t * .9 + a.w * 11.)) * .35, 12.) - 6.; w.y *= .6; float r = length(w); luz = smoothstep(.6, 1.6, r) * smoothstep(6., 3.5, r) * (.55 + .45 * sin(t * 9. + a.w * 60.)); tam = 1. / r; }
  else { w = mod(a.xyz * 12. + aire * t + vec3(sin(t * .6 + a.w * 20.), sin(t * .45 + a.w * 31.), 0.) * .18, 12.) - 6.; w.y *= .5; float r = length(w); luz = smoothstep(.5, 1.6, r) * smoothstep(6., 3.5, r); tam = 1. / r; }
  vec3 r = proy(w);
  if (r.z > 0.) { gl_Position = vec4(2., 2., 2., 1.); gl_PointSize = 1.; k = vec4(0.); return; }
  gl_Position = vec4(r.x / asp, r.y, 0., 1.);
  float cerca = sol.w > 0. ? pow(max(dot(w / length(w), sol.xyz), 0.), 3.) : .35;
  if (tipo == 1) { k = vec4(1., .55 + .3 * a.y, .2, luz); gl_PointSize = px * (2.2 + 2.5 * a.y) / cam.z; }
  else if (tipo == 2) { k = vec4(.06, .055, .05, .75); gl_PointSize = px * (9. + 7. * a.y) / cam.z; }
  else if (tipo == 4) { k = vec4(1., .5 + .3 * a.y, .16, luz); gl_PointSize = px * (9. + 8. * a.y) * tam / cam.z; }
  else { k = vec4(1., .93, .8, luz * (aire.y < -.3 ? .8 : .1 + .55 * cerca)); gl_PointSize = px * (aire.y < -.3 ? 13. : 8.) * tam / cam.z; }
}`
const PF = `#version 300 es
precision highp float; precision highp int; in vec4 k; in float giro; uniform int tipo; out vec4 o;
void main(){ vec2 p = gl_PointCoord * 2. - 1.; float a;
  if (tipo == 2) { // Alas en arco que suben y bajan, más delgadas hacia la punta, y un cuerpo corto.
    float b = sin(giro), x = abs(p.x), g = .13 * (1. - x) + .03, y = p.y + .1 + b * .5 * x - .34 * x * x + .12 * x;
    a = max(smoothstep(g, g * .35, abs(y)) * smoothstep(.98, .8, x), smoothstep(1., .5, length((p + vec2(0., .1)) * vec2(7., 3.6)))); }
  else if (tipo == 3) { // Vara delgada, punta de hierro y plumas atrás.
    p.y = -p.y; p = vec2(p.x*cos(giro) + p.y*sin(giro), -p.x*sin(giro) + p.y*cos(giro)); float y = abs(p.y), e = fwidth(p.y) * 1.2;
    a = smoothstep(.022 + e, .012, y) * step(abs(p.x), .9);
    a = max(a, smoothstep(0., e + .01, .05 * (1. - (p.x - .8) / .17) - y) * step(.8, p.x) * step(p.x, .97));
    a = max(a, smoothstep(0., e + .01, .075 * smoothstep(-.58, -.8, p.x) - y) * step(-.94, p.x) * step(p.x, -.58) * .75); }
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
  // Hasta dos zonas con video: { el, tela, mask, zona, k, visto }.
  let videos = []
  let chica = negro,
    grande = negro,
    capa = negro,
    datos = {}
  const suelta = () => {
    for (const t of [chica, grande, capa]) if (t !== negro) g.deleteTexture(t)
    chica = grande = capa = negro
    for (const v of videos) { g.deleteTexture(v.tela); g.deleteTexture(v.mask) }
    videos = []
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
    ladeo: 0,
    vaiven: [0, 0],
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
    // Una zona con video: [lon, lat, ancho, alto] en grados.
    video(el, mask, [lon, lat, a, b]) {
      videos.push({ el, tela: g.createTexture(), mask: textura(mask), zona: [(lon - a / 2 + 180) / 360, (90 - lat - b / 2) / 180, a / 360, b / 180], k: 0, visto: -1 })
    },
    get conVideo() {
      return videos.filter((v) => v.k > 0).length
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
      const gs = Math.sin(V.ladeo), gc = Math.cos(V.ladeo)
      let d = [(X * gc - Y * gs) * s, (X * gs + Y * gc) * s, -Math.cos(th)],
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
      const cam = { ...V.cam, x: V.cam.x + V.vaiven[0], y: V.cam.y + V.vaiven[1] },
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
      const gs = Math.sin(V.ladeo), gc = Math.cos(V.ladeo)
      return [w / 2 + (x * gc + y * gs) * r, h / 2 - (y * gc - x * gs) * r]
    },
    dibuja({ t, mez, vivo, dpr }) {
      const w = Math.round(lienzo.clientWidth * dpr),
        h = Math.round(lienzo.clientHeight * dpr),
        { cam } = V
      if (lienzo.width !== w || lienzo.height !== h) Object.assign(lienzo, { width: w, height: h })
      if (!w || !h) return
      // El vaivén de quien mira: respira, va en barco o siente el golpe de un cañonazo. «mece»: [ladeo, cabeceo, segundos].
      const [ml = 0.12, mc = 0.22, ms = 7] = datos.mece || [],
        [dx = 0, dy = 0, cada = 0, tarde = 0] = datos.destello || [],
        desde = cada ? (((t - tarde) % cada) + cada) % cada : 9,
        golpe = vivo && cada ? Math.exp(-desde * 4.5) : 0,
        f1 = (t * 2 * Math.PI) / ms
      V.ladeo = vivo ? (ml * Math.sin(f1) + golpe * 0.5 * Math.sin(desde * 42)) * RAD : 0
      V.vaiven = vivo ? [mc * 0.6 * Math.sin(f1 * 0.61 + 1), mc * Math.sin(f1 * 1.13) + golpe * 0.7 * Math.sin(desde * 51)] : [0, 0]
      const camara = [(cam.x + V.vaiven[0]) * RAD, (cam.y + V.vaiven[1]) * RAD, V.z(), cam.k],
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
      const hay = [0, 0]
      videos.forEach((v, i) => {
        g.activeTexture(g.TEXTURE0 + 3 + i * 2)
        g.bindTexture(g.TEXTURE_2D, v.tela)
        if (v.el.readyState >= 2 && v.el.currentTime !== v.visto) {
          if (v.visto < 0) for (const [a, b] of [[g.TEXTURE_MIN_FILTER, g.LINEAR], [g.TEXTURE_MAG_FILTER, g.LINEAR], [g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE], [g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE]]) g.texParameteri(g.TEXTURE_2D, a, b)
          v.visto = v.el.currentTime
          g.texImage2D(g.TEXTURE_2D, 0, g.RGB, g.RGB, g.UNSIGNED_BYTE, v.el)
        }
        if (v.visto >= 0) v.k = Math.min(1, v.k + 0.045)
        hay[i] = v.k * v.k * (3 - 2 * v.k)
        g.uniform4fv(S.u(`zona[${i}]`), v.zona)
        g.activeTexture(g.TEXTURE0 + 4 + i * 2)
        g.bindTexture(g.TEXTURE_2D, v.mask)
      })
      for (let i = videos.length; i < 2; i++) for (const k of [3, 4]) { g.activeTexture(g.TEXTURE0 + k + i * 2); g.bindTexture(g.TEXTURE_2D, negro) }
      ;['W0', 'N0', 'W1', 'N1'].forEach((n, i) => g.uniform1i(S.u(n), 3 + i))
      g.uniform2fv(S.u('hayv'), hay)
      const pl = datos.mueve?.plana
      g.uniform3f(S.u('plana'), pl?.[0] ?? 0, pl ? Math.log(Math.tan(Math.PI / 4 + ((pl[1] || 0) * RAD) / 2)) : 0, pl ? 1 : 0)
      // «bruma»: [latitud, alto, fuerza, vueltas por segundo, color].
      const [by = 0, bh = 10, bf = 0, bv = 0.01, bc = '#cbb89c'] = datos.bruma || []
      g.uniform4f(S.u('bruma'), by * RAD, bh * RAD, bf, bv * 2 * Math.PI)
      g.uniform3fv(S.u('tinte'), [1, 3, 5].map((i) => parseInt(bc.slice(i, i + 2), 16) / 255))
      g.uniform4fv(S.u('destello'), [...hacia([dx, dy]), golpe])
      g.uniform1f(S.u('ladeo'), V.ladeo)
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
      g.uniform1f(P.u('ladeo'), V.ladeo)
      g.bindVertexArray(puntos)
      for (const [tipo, n, x = 0, y = 0, z = 0] of datos.sueltos) {
        const k = { polvo: 0, nieve: 0, brasas: 1, aves: 2, flechas: 3, pavesas: 4 }[tipo]
        // Aves y flechas son oscuras: tapan el cielo. Lo demás suma luz.
        k === 2 || k === 3 ? g.blendFunc(g.ONE, g.ONE_MINUS_SRC_ALPHA) : g.blendFunc(g.ONE, tipo === 'nieve' ? g.ONE_MINUS_SRC_ALPHA : g.ONE)
        g.uniform1i(P.u('tipo'), k)
        g.uniform3f(P.u('aire'), ...(tipo === 'nieve' ? [0.35, -0.55, 0.1] : [x || 0.16, y || 0.03, z || 0.05]))
        g.uniform4f(P.u('boca'), ...(k === 2 || k === 3 ? [x * RAD, y * RAD, 0, 0] : k === 4 ? [x || 1.1, 0, z || 0.4, 0] : [...hacia([x, y]), 0]))
        g.drawArrays(g.POINTS, (k % 3) * 130, Math.min(n, 130))
      }
    },
  }
  return V
}
