// Motor del globo. Todo lo que gira lo dibuja la tarjeta gráfica: relieve, fronteras, territorios,
// brillos y flujos. La página solo le dice hacia dónde mirar.
//
//   trazo    líneas del mapa en pantalla; cada canal guarda un tipo de línea
//   brillo   las líneas encendidas, desenfocadas a un cuarto de tamaño
//   mundo    la esfera terminada; se reutiliza mientras solo se mueven los flujos
const VERSION = '#version 300 es\n'
const FULL = VERSION + 'void main(){vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);gl_Position=vec4(p*2.-1.,0.,1.);}'
const HEAD = VERSION + 'precision highp float;\n#define PI 3.14159265\n'
// Puntos de la fotografía por radián. Más cerca que eso, el detalle se calcula.
export const PHOTO = 4096 / (2 * Math.PI)

// Una sola pasada convierte la fotografía y el relieve en el color final y la pendiente.
const PREPARE =
  HEAD +
  `
uniform sampler2D day,relief; uniform vec2 S; layout(location=0) out vec4 a; layout(location=1) out vec4 b;
void main(){
 vec2 st=gl_FragCoord.xy/S, d=vec2(1./4096.,0.);
 vec3 tex=texture(day,st).rgb; float r=texture(relief,st).r;
 float dx=texture(relief,st+d).r-texture(relief,st-d).r;
 float dy=texture(relief,st-d.yx*2.).r-texture(relief,st+d.yx*2.).r;
 float ocean=smoothstep(.00,.07,tex.b-tex.r)*smoothstep(-.04,.042,tex.b-tex.g)*(1.-smoothstep(.40,.72,tex.g));
 vec3 sea=vec3(.025,.105,.202)+tex*vec3(.39,.69,.68)+vec3(.016,.028,.032);
 vec3 land=pow(tex,vec3(.79))*vec3(1.07,1.17,1.07)+vec3(.048,.049,.047)+vec3(.17,.115,.068)*r;
 // Las cumbres nevadas pasan de 1, por eso el color se guarda a tres cuartos.
 a=vec4(mix(land,sea,ocean)*.75,ocean); b=vec4(clamp(dx+dy,-.19,.19)/.38+.5,0.,0.,1.);
}`

const LINE = `
layout(location=0) in vec4 a; layout(location=1) in vec4 b;
uniform mat3 M; uniform vec2 C,S; uniform float R,W; out vec2 P; flat out vec4 L;
void main(){
 vec3 p=M*a.xyz,q=M*b.xyz;
 if(a.w<.5||(p.z<0.&&q.z<0.)){gl_Position=vec4(2.,2.,2.,1.);return;}
 // Se corta en el horizonte.
 if(p.z<0.)p=mix(p,q,p.z/(p.z-q.z)); else if(q.z<0.)q=mix(q,p,q.z/(q.z-p.z));
 vec2 A=C+p.xy*R,B=C+q.xy*R,d=B-A; float l=length(d),e=W*.5+1.;
 vec2 t=l>1e-4?d/l:vec2(1.,0.),n=vec2(-t.y,t.x),s=vec2(gl_VertexID&1,gl_VertexID>>1)*2.-1.;
 P=(s.x<0.?A:B)+(t*s.x+n*s.y)*e; L=vec4(A,B); gl_Position=vec4(P/S*2.-1.,0.,1.);
}`
const LINE_COLOR =
  HEAD +
  `
in vec2 P; flat in vec4 L; uniform float W; uniform vec4 K; out vec4 o;
void main(){vec2 p=P-L.xy,b=L.zw-L.xy;
 float d=length(p-b*clamp(dot(p,b)/max(dot(b,b),1e-6),0.,1.)); o=K*clamp(W*.5+.5-d,0.,1.);}`

const SHRINK = HEAD + 'uniform sampler2D src; uniform vec2 S; out vec4 o; void main(){vec2 p=gl_FragCoord.xy*4.,e=1./S;o=.25*(texture(src,(p-1.)*e)+texture(src,(p+1.)*e)+texture(src,(p+vec2(-1.,1.))*e)+texture(src,(p+vec2(1.,-1.))*e));}'
const BLUR = HEAD + 'uniform sampler2D src; uniform vec2 D; out vec4 o; void main(){vec2 p=gl_FragCoord.xy;vec2 s=1./vec2(textureSize(src,0));o=texture(src,p*s)*.2270;o+=(texture(src,(p+D*1.3846)*s)+texture(src,(p-D*1.3846)*s))*.3162;o+=(texture(src,(p+D*3.2308)*s)+texture(src,(p-D*3.2308)*s))*.0703;}'

const SPHERE =
  HEAD +
  `
uniform vec2 C; uniform float R,E; uniform mat3 I;
uniform sampler2D base,slope,layer,old,trazo,brillo,z0,z1;
uniform float listo,thematic,capa,era,glow;
uniform vec4 grid,border,line0,line1,shine0,shine1,box0,box1;
uniform vec4 ink0,ink1; // tinte y opacidad de cada zona
uniform float rim;   // 1 en los mapas históricos: el color se concentra en la frontera
uniform float spread;// avance del nuevo territorio, de 0 a 1
uniform float tinta; // 1: avanza y se retira según «campo»; 0: un mapa se funde con el otro
uniform sampler2D campo; uniform vec4 boxk; // cuándo llega la tinta y cuándo se apaga cada lugar
uniform sampler2D costa; uniform vec4 boxc; uniform float nitido; // litoral exacto de la zona visible
uniform highp sampler3D grano;
out vec4 o;
const vec3 SUN=normalize(vec3(-.49,.65,.74));

float hash(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float noise(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);
 return mix(mix(mix(hash(i),hash(i+vec3(1,0,0)),f.x),mix(hash(i+vec3(0,1,0)),hash(i+vec3(1,1,0)),f.x),f.y),
  mix(mix(hash(i+vec3(0,0,1)),hash(i+vec3(1,0,1)),f.x),mix(hash(i+vec3(0,1,1)),hash(i+vec3(1,1,1)),f.x),f.y),f.z);}

// Resplandor de la atmósfera. Del lado del sol es más intenso.
vec4 shell(vec4 c,float a,float d,float s,float b){a*=1./(1.+exp(3.4*(d-s)/b));return vec4(c.rgb*a,a)+vec4(0.);}
vec4 air(vec2 p,float r){
 float d=(r-1.)*R/E, k=.74+.52*smoothstep(-1.,1.,dot(p/max(r,1e-4),normalize(SUN.xy)));
 vec4 a=shell(vec4(.071,.431,.765,1.),.17*k,d,46.,172.),b;
 b=shell(vec4(.153,.518,.788,1.),.26*k,d,14.,80.); a=b+a*(1.-b.a);
 b=shell(vec4(.275,.624,.933,1.),.41*k,d,4.,24.); a=b+a*(1.-b.a);
 b=shell(vec4(.537,.835,1.,1.),.80*k,d,1.,5.); return b+a*(1.-b.a);
}
// Una zona es un recorte del planisferio con su color ya mezclado.
vec4 zone(sampler2D t,vec4 b,float lo,float la,float more){
 float x=lo-b.x; x-=2.*PI*floor(x/(2.*PI)+.5);
 vec2 uv=vec2(x*b.z+.5,(b.y-la)*b.w);
 if(uv.x<0.||uv.x>1.||uv.y<0.||uv.y>1.)return vec4(0.);
 float l=log2(float(textureSize(t,0).x)*b.z/R);
 if(more<=0.)return textureLod(t,uv,max(0.,l));
 // Versión borrosa: el mismo ancho en pantalla sin importar la escala.
 return (textureLod(t,uv,max(0.,l+more-.7))+textureLod(t,uv,max(0.,l+more+.6)))*.5;
}
// Al acercarse, la fotografía no alcanza. El mar se recorta con el litoral exacto y cada orilla toma
// el color de su lado, que se deduce de cómo cambia la fotografía alrededor.
void shoreline(inout vec3 c,inout float sea,float lo,float la,vec2 st){
 float x=lo-boxc.x; x-=2.*PI*floor(x/(2.*PI)+.5);
 vec2 uv=vec2(x*boxc.z+.5,(boxc.y-la)*boxc.w),m=min(uv,1.-uv);
 float k=smoothstep(0.,.05,min(m.x,m.y))*nitido; if(k<=0.)return;
 float tall=float(textureSize(costa,0).y)*boxc.w,l=log2(tall/652.),near=textureLod(costa,uv,max(0.,l+1.5)).a,wide=textureLod(costa,uv,max(0.,l+3.6)).a;
 // Mar adentro el margen es mayor: hay aguas turbias que en la fotografía parecen tierra.
 k*=max(smoothstep(.004,.05,near),smoothstep(.001,.03,wide))*(1.-smoothstep(.95,.996,near)); if(k<=0.)return;
 float w=clamp(tall/R*.6,.12,.5),next=1.-smoothstep(.5-w,.5+w,textureLod(costa,uv,0.).a);
 // Ocho muestras cercanas dicen de qué color son aquí el agua y la tierra.
 vec4 mid=vec4(0.),s[8]; vec2 e=vec2(2.2/4096.,2.2/2048.);
 for(int i=0;i<8;i++){vec2 j=vec2(i&1,(i>>1)&1)*2.-1.;s[i]=i<4?textureLod(base,st+j*e,1.):textureLod(base,st+vec2(j.x,j.y*.6)*e*8.,3.6);s[i].rgb/=.75;mid+=s[i]*.125;}
 vec3 d=vec3(-.27,-.17,.10)*.09; float v=.09;
 for(int i=0;i<8;i++){float o=s[i].a-mid.a;d+=o*(s[i].rgb-mid.rgb);v+=o*o;}
 d/=v; vec3 water=max(mid.rgb+(1.-mid.a)*d,vec3(.02,.09,.17)),soil=max(mid.rgb-mid.a*d,vec3(.05)),to=next>sea?water:soil;
 c=mix(c,clamp(c+(next-sea)*d,min(c,to),max(c,to)),k); sea=mix(sea,next,k);
}
// Relieve fino: un grano que se repite, más marcado donde el terreno ya es quebrado.
float grit(vec3 g){return texture(grano,g*5.6).r*.5+texture(grano,g*13.7+.37).r*.3+texture(grano,g*31.+.71).r*.2;}
vec3 shine(vec3 c,vec3 k,float a){float m=min(a,1.);return mix(c,k,m*.8)+k*(m*.14+max(0.,a-1.)*.5);}
void main(){
 vec2 p=(gl_FragCoord.xy-C)/R; float r=length(p), edge=clamp((1.-r)*R+.5,0.,1.);
 vec2 q=r>1.?p/r:p; vec3 N=vec3(q,sqrt(max(0.,1.-dot(q,q)))),g=I*N;
 float lo=atan(g.y,g.x),la=asin(clamp(g.z,-1.,1.));
 vec2 st=vec2(lo/(2.*PI)+.5,.5-la/PI),sm=vec2(fract(st.x+.5),st.y);
 // Al cruzar el antimeridiano la textura salta; se usa la derivada más corta.
 vec2 ax=dFdx(st),ay=dFdy(st),bx=dFdx(sm),by=dFdy(sm);
 vec2 gx=abs(ax.x)<abs(bx.x)?ax:bx,gy=abs(ay.x)<abs(by.x)?ay:by;
 vec4 sky=edge<1.?air(p,r)*glow:vec4(0.);
 if(edge<=0.){o=sky;return;}
 vec4 t=textureGrad(base,st,gx,gy); float ocean=t.a;
 float hill=textureGrad(slope,st,gx,gy).r*.38-.19;
 vec3 c=t.rgb/.75; if(nitido>0.)shoreline(c,ocean,lo,la,st);
 c=mix(vec3(.030,.112,.196),c,listo); ocean=mix(1.,ocean,listo);
 float fine=smoothstep(1.5,4.6,R/652.)*(1.-ocean)*(1.-era)*listo;
 if(fine>0.){
  vec3 west=normalize(vec3(g.y,-g.x,1e-5)),L=normalize(west+cross(west,g)*-1.);
  float a=grit(g),b=grit(g+L*.00075),rough=.35+min(1.,abs(textureLod(slope,st,1.5).r-.5)*7.);
  hill+=(a-b)*fine*rough*.55; c*=1.+(a-.5)*fine*.42;
 }
 c=mix(c,vec3(.215,.292,.343),thematic*.84*(1.-ocean));
 if(capa>0.){vec4 v=textureGrad(layer,st,gx,gy)*capa;c=c*(1.-v.a)+v.rgb;}
 if(era>0.){
  vec4 v=texture(old,st); vec2 e=vec2(1./2048.,0.);
  float ox=texture(old,st+e).a-texture(old,st-e).a,oy=texture(old,st-e.yx*2.).a-texture(old,st+e.yx*2.).a,k=smoothstep(0.,.3,v.a);
  c=mix(c,v.rgb*1.12+vec3(.012,.016,.018),era); ocean=mix(ocean,1.-k,era);
  hill=mix(hill,clamp((ox+oy)*.62,-.16,.16)*smoothstep(.25,.33,v.a),era);
 }
 float sun=dot(N,SUN),side=1.-max(0.,N.z);
 vec3 lit=c*(.84+.29*sun-.22*side*side+clamp(hill*1.95,-.38,.45)*(1.-ocean));
 // Reflejo del sol sobre el mar.
 float sheen=max(0.,dot(N,normalize(SUN+vec3(0.,0.,1.))));
 lit+=vec3(.42,.62,.74)*ocean*(pow(sheen,26.)*.075+pow(sheen,150.)*.085)*listo;

 vec4 T=texelFetch(trazo,ivec2(gl_FragCoord.xy),0);
 lit=mix(lit,grid.rgb,grid.a*T.r); lit=mix(lit,border.rgb,border.a*T.g);
 if(ink0.a+ink1.a+line0.a+line1.a>0.){
  vec2 G=texture(brillo,gl_FragCoord.xy/vec2(textureSize(trazo,0))).ba;
  vec4 A=vec4(0.),B=vec4(0.),s; float ra=0.,rb=0.,blur=3.7+log2(E); vec3 ta=shine0.rgb,tb=shine1.rgb;
  if(ink0.a+line0.a>0.){A=zone(z0,box0,lo,la,0.);if(rim>0.){s=zone(z0,box0,lo,la,blur);ra=1.-smoothstep(.42,.97,s.a);ta=s.rgb/max(s.a,.04);}}
  if(ink1.a+line1.a>0.){B=zone(z1,box1,lo,la,0.);if(rim>0.){s=zone(z1,box1,lo,la,blur);rb=1.-smoothstep(.42,.97,s.a);tb=s.rgb/max(s.a,.04);}}
  float on=1.,off=1.,filo=0.,seca=0.;
  if(spread<1.){
   float s=smoothstep(0.,1.,spread);
   on=s;off=1.-s;
   if(tinta>0.){
    // Donde el territorio ya era suyo un mapa releva al otro sin que se note. En lo nuevo la tinta avanza
    // detrás de las columnas y en lo perdido se seca de lejos hacia el centro.
    float suyo=clamp(2.*min(A.a,B.a),0.,1.),x=lo-boxk.x; x-=2.*PI*floor(x/(2.*PI)+.5);
    vec2 k=texture(campo,vec2(x*boxk.z+.5,(boxk.y-la)*boxk.w)).rg;
    float z=15.*max(boxk.z,boxk.w),n=noise(g*z)*.56+noise(g*z*2.7)*.29+noise(g*z*7.3)*.15-.5;
    float f=spread*1.13-.02-k.r-n*.11,h=spread*1.13-.02-k.g-n*.11;
    on=mix(max(smoothstep(0.,.05,f),.3*smoothstep(-.05,.01,f)),s,suyo);
    off=mix(1.-smoothstep(0.,.13,h),1.-s,suyo);
    filo=smoothstep(-.012,.008,f)*exp(-max(f,0.)*30.)*(1.-suyo)*A.a*smoothstep(1.,.9,spread);
    seca=smoothstep(-.22,.02,h)*(1.-suyo)*smoothstep(0.,.08,spread);
   }
  }else if(rim>0.)off=0.;
  vec4 u=B*vec4(ink1.rgb,1.)*ink1.a*off*(1.+rim*(rb*.62-.27)),v=A*vec4(ink0.rgb,1.)*ink0.a*on*(1.+rim*(ra*.62-.27));
  u.rgb=mix(u.rgb,vec3(dot(u.rgb,vec3(.3,.55,.15))*.8),seca*.75);
  u+=v; u.rgb/=max(1.,u.a); u.a=min(u.a,1.); lit=lit*(1.-u.a)+u.rgb;
  // El filo de la tinta, todavía húmeda, es más oscuro.
  lit=mix(lit,ta*ta*.42,filo*.62);
  lit=shine(lit,tb,shine1.a*G.y*off); lit=mix(lit,line1.rgb,line1.a*T.a*off);
  lit=shine(lit,ta,shine0.a*G.x*on); lit=mix(lit,line0.rgb,line0.a*T.b*on);
 }
 lit+=vec3(.125,.375,.61)*side*side*side*(.86+.54*sun);
 lit+=vec3(.53,.78,1.)*pow(side,10.)*(.85+.4*sun);
 o=mix(sky,vec4(lit,1.),edge);
}`

// Un flujo es una cinta con su sombra, su resplandor, las estelas y una flecha.
const RIBBON =
  VERSION +
  `
layout(location=0) in vec3 p0; layout(location=1) in vec3 p1; layout(location=2) in vec3 p2; layout(location=3) in vec3 k;
uniform mat3 M; uniform vec2 C,S; uniform float R,E,steps; uniform vec4 A[32];
out float v,t,px; out vec3 X; flat out int id;
void main(){id=int(k.z);
 vec3 a=M*p0,b=M*p1,c=M*p2; vec2 d=(c.xy-a.xy)*R; float l=length(d); d=l>1e-4?d/l:vec2(1.,0.);
 // Píxeles que recorre el arco completo a este ritmo: miden la flecha y las estelas.
 px=max(1.,l*steps/(k.x<=0.||k.x>=1.?1.:2.));
 float w=(A[id].x*.5+13.)*E;
 // Por dentro de una curva cerrada la cinta se angosta para no doblarse sobre sí misma.
 vec2 e=(b.xy-a.xy)*R,g=(c.xy-b.xy)*R; float bend=(e.x*g.y-e.y*g.x)/max(1e-3,length(e)*length(g)*l*.5);
 if(bend*k.y>0.)w=min(w,.85/abs(bend));
 v=k.y*w; t=k.x; X=b;
 vec2 q=C+b.xy*R+vec2(-d.y,d.x)*v+d*(k.x<=0.?-3.*E:k.x>=1.?3.*E:0.);
 gl_Position=vec4(q/S*2.-1.,0.,1.);}`
const RIBBON_COLOR =
  HEAD +
  `
in float v,t,px; in vec3 X; flat in int id; uniform vec4 A[32],B[32]; uniform vec3 tint[3]; uniform float E,time,still; out vec4 o;
void over(inout vec4 c,vec3 k,float a){c=vec4(k*a,a)+c*(1.-a);}
void main(){
 vec4 a=A[id],b=B[id]; // grosor, opacidad, semilla, velocidad · avance, estelas, encendido, brillo
 float behind=X.z<0.?smoothstep(-.004,.012,dot(X.xy,X.xy)-1.):1.;
 float w=a.x*.5*E,d=abs(v),grown=clamp((b.x-t)*px/E,0.,1.);
 vec3 gold=tint[0],cream=tint[1],teal=tint[2];
 vec3 ink=t<.5?mix(gold,cream,smoothstep(.12,.5,t)):mix(cream,teal,smoothstep(.5,.8,t)),shade=mix(gold,teal,smoothstep(.3,.66,t));
 // Donde se juntan muchos flujos el brillo se atenúa para que no se queme el color.
 float ends=.25+.75*smoothstep(0.,.2,min(t,1.-t));
 vec4 c=vec4(0.);
 over(c,vec3(.016,.082,.149),clamp(w+E+.5-d,0.,1.)*.67*grown);
 vec3 light=shade*exp(-pow(max(d-w,0.)/(4.6*E),1.25))*b.w*grown*ends;
 over(c,mix(ink,vec3(1.),.10*b.z),clamp(w+.5-d,0.,1.)*grown);
 for(float n=0.;n<b.y;n++){
  float h=still>.5?.6:.012+.976*fract(a.z+time*a.w+n/b.y); if(h>b.x)continue;
  float soft=still>.5?1.:smoothstep(0.,.05,h)*smoothstep(.99,.92,h); // nace y llega sin saltos
  float x=(t-h)*px,tail=x<0.?exp(x/(px*.052)):0.; vec3 tint=h<.5?gold:teal;
  if(still<.5){
   over(c,vec3(1.),clamp(max(.5*E,w*.55)+.5-d,0.,1.)*tail*.80*soft);
   light+=tint*tail*exp(-d*d/(9.*E*E+w*w))*.42*soft;
   float z=length(vec2(x,v)); light+=tint*exp(-z*z/((w+3.2*E)*(w+3.2*E)))*.6*soft;
   over(c,vec3(1.,.996,.949),clamp(max(1.6*E,w*1.14)+.5-z,0.,1.)*soft);
  }
  if(n<.5){ // punta de flecha
   float ax=x/E,ay=d/E,h2=(7.-ax)*.375,s=min(min((h2-ay)*.936,ax+5.-2.*(1.-ay/4.5)),7.-ax);
   over(c,vec3(.043,.094,.149),clamp((s+1.)*E+.5,0.,1.)*soft); over(c,vec3(1.),clamp(s*E+.5,0.,1.)*soft);
  }
 }
 o=vec4(c.rgb+light*(1.-c.a*.9),c.a)*a.y*behind;
}`

// Señales redondas: puertos de un flujo o el lugar de un acontecimiento.
// Cada una suelta una onda tranquila. Este es su periodo, en milisegundos como el reloj «time».
export const WAVE = 5600
const MARK =
  VERSION +
  `
layout(location=0) in vec4 a; layout(location=1) in vec4 c; uniform mat3 M; uniform vec2 C,S; uniform float R,E; out vec2 p; flat out vec4 K; flat out float z,f;
void main(){vec3 q=M*a.xyz; K=c; z=q.z; f=a.w; p=(vec2(gl_VertexID&1,gl_VertexID>>1)*2.-1.)*26.; gl_Position=vec4((C+q.xy*R+p*E)/S*2.-1.,0.,1.);}`
const MARK_COLOR =
  HEAD +
  `
in vec2 p; flat in vec4 K; flat in float z,f; uniform float E,time,still; out vec4 o;
void over(inout vec4 c,vec3 k,float a){c=vec4(k*a,a)+c*(1.-a);}
void main(){if(z<0.)discard; float d=length(p),s=E; vec4 c=vec4(0.);
 vec3 light=K.rgb*exp(-d*d/70.)*.42;
 if(still<.5){float t=fract(time/${WAVE}.+f),r=5.+15.*(1.-pow(1.-t,2.4));over(c,K.rgb,clamp(.65*s+.5-abs(d-r)*s,0.,1.)*smoothstep(0.,.22,t)*pow(1.-t,1.7)*.62);}
 over(c,vec3(.024,.082,.129),clamp((6.*K.a-d)*s+.5,0.,1.)); over(c,K.rgb,clamp((4.1*K.a-d)*s+.5,0.,1.));
 o=vec4(c.rgb+light*(1.-c.a),c.a)*smoothstep(0.,.05,z);}`
const COPY = HEAD + 'uniform sampler2D src; uniform vec2 S; uniform float k; out vec4 o; void main(){o=texture(src,gl_FragCoord.xy/S*k);}'

export const WIDE = 4096

export function motor(canvas) {
  const gl = canvas.getContext('webgl2', {
    alpha: true,
    antialias: false,
    depth: false,
    stencil: false,
    powerPreference: 'high-performance',
  })
  if (!gl) throw Error('Este navegador no ofrece WebGL 2.')
  const most = gl.getParameter(gl.MAX_TEXTURE_SIZE),
    aniso = gl.getExtension('EXT_texture_filter_anisotropic')
  gl.disable(gl.DEPTH_TEST)
  gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1)

  // Programas. Se compilan juntos y se revisan hasta que se usan.
  function program(vs, fs) {
    const p = gl.createProgram(),
      parts = [
        [gl.VERTEX_SHADER, vs],
        [gl.FRAGMENT_SHADER, fs],
      ].map(([type, source]) => {
        const s = gl.createShader(type)
        gl.shaderSource(s, source)
        gl.compileShader(s)
        gl.attachShader(p, s)
        return s
      })
    gl.linkProgram(p)
    let at
    return (values) => {
      if (!at) {
        if (!gl.getProgramParameter(p, gl.LINK_STATUS) && !gl.isContextLost())
          throw Error(gl.getProgramInfoLog(p) + parts.map((s) => gl.getShaderInfoLog(s)).join('\n'))
        at = {}
        gl.useProgram(p)
        let unit = 0
        for (let i = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS) - 1; i >= 0; i--) {
          const { name, type, size } = gl.getActiveUniform(p, i),
            loc = gl.getUniformLocation(p, name)
          const set = {
            [gl.FLOAT]: size > 1 ? 'uniform1fv' : 'uniform1f',
            [gl.FLOAT_VEC2]: 'uniform2fv',
            [gl.FLOAT_VEC3]: 'uniform3fv',
            [gl.FLOAT_VEC4]: 'uniform4fv',
          }[type]
          const key = name.replace('[0]', '')
          if (type === gl.SAMPLER_2D || type === gl.SAMPLER_3D) {
            const u = unit++,
              flat = type === gl.SAMPLER_2D
            gl.uniform1i(loc, u)
            at[key] = (t) => {
              gl.activeTexture(gl.TEXTURE0 + u)
              gl.bindTexture(flat ? gl.TEXTURE_2D : gl.TEXTURE_3D, flat ? t?.tex || t || empty : grain)
            }
          } else if (type === gl.FLOAT_MAT3) at[key] = (v) => gl.uniformMatrix3fv(loc, false, v)
          else at[key] = (v) => gl[set](loc, v)
        }
      }
      gl.useProgram(p)
      for (const k in values) at[k]?.(values[k])
      return at
    }
  }
  const prepare = program(FULL, PREPARE),
    segments = program(VERSION + LINE, LINE_COLOR),
    shrink = program(FULL, SHRINK),
    blur = program(FULL, BLUR),
    sphere = program(FULL, SPHERE),
    ribbon = program(RIBBON, RIBBON_COLOR),
    mark = program(MARK, MARK_COLOR),
    copy = program(FULL, COPY)

  const none = gl.createVertexArray()
  const quad = () => {
    gl.bindVertexArray(none)
    gl.drawArrays(gl.TRIANGLES, 0, 3)
  }
  function params({ mips, near, repeat, sharp } = {}) {
    const set = (k, v) => gl.texParameteri(gl.TEXTURE_2D, k, v)
    set(gl.TEXTURE_MIN_FILTER, near ? gl.NEAREST : mips ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR)
    set(gl.TEXTURE_MAG_FILTER, near ? gl.NEAREST : gl.LINEAR)
    set(gl.TEXTURE_WRAP_S, repeat ? gl.REPEAT : gl.CLAMP_TO_EDGE)
    set(gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
    if (sharp && aniso)
      gl.texParameterf(
        gl.TEXTURE_2D,
        aniso.TEXTURE_MAX_ANISOTROPY_EXT,
        Math.min(sharp, gl.getParameter(aniso.MAX_TEXTURE_MAX_ANISOTROPY_EXT)),
      )
  }
  // Textura desde una imagen o un lienzo. Los lienzos entran con la transparencia ya multiplicada.
  function image(source, options = {}) {
    const tex = options.into || gl.createTexture()
    gl.activeTexture(gl.TEXTURE0)
    gl.bindTexture(gl.TEXTURE_2D, tex)
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, !!options.flat)
    gl.texImage2D(gl.TEXTURE_2D, 0, options.one ? gl.R8 : gl.RGBA8, options.one ? gl.RED : gl.RGBA, gl.UNSIGNED_BYTE, source)
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false)
    params(options)
    if (options.mips) gl.generateMipmap(gl.TEXTURE_2D)
    return tex
  }
  const empty = gl.createTexture()
  gl.bindTexture(gl.TEXTURE_2D, empty)
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(4))
  params()

  // Un cubo pequeño de valores al azar, siempre los mismos.
  const grain = gl.createTexture()
  gl.bindTexture(gl.TEXTURE_3D, grain)
  let seed = 7
  gl.texImage3D(gl.TEXTURE_3D, 0, gl.R8, 32, 32, 32, 0, gl.RED, gl.UNSIGNED_BYTE, Uint8Array.from({ length: 32768 }, () => (seed = (seed * 48271) % 2147483647) >> 11))
  for (const k of ['MIN', 'MAG']) gl.texParameteri(gl.TEXTURE_3D, gl['TEXTURE_' + k + '_FILTER'], gl.LINEAR)

  function target(w, h, list = [{}]) {
    const fb = gl.createFramebuffer()
    gl.bindFramebuffer(gl.FRAMEBUFFER, fb)
    const texs = list.map((o, i) => {
      const tex = gl.createTexture()
      gl.bindTexture(gl.TEXTURE_2D, tex)
      gl.texStorage2D(gl.TEXTURE_2D, o.mips ? Math.floor(Math.log2(Math.max(w, h))) + 1 : 1, o.one ? gl.R8 : gl.RGBA8, w, h)
      params(o)
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0 + i, gl.TEXTURE_2D, tex, 0)
      return tex
    })
    gl.drawBuffers(texs.map((_, i) => gl.COLOR_ATTACHMENT0 + i))
    return { fb, tex: texs[0], texs, w, h }
  }
  function free(t) {
    if (!t) return
    gl.deleteFramebuffer(t.fb)
    t.texs.forEach((x) => gl.deleteTexture(x))
  }
  function onto(t, w = t.w, h = t.h) {
    gl.bindFramebuffer(gl.FRAMEBUFFER, t ? t.fb : null)
    gl.viewport(0, 0, w, h)
  }

  // La fotografía y el relieve se liberan después de preparar el mapa.
  let ground = null
  function terrain(day, relief) {
    const w = Math.min(most, WIDE),
      h = w / 2,
      a = image(day, { repeat: true }),
      b = image(relief, { repeat: true, one: true })
    ground = target(w, h, [
      { mips: true, repeat: true, sharp: 6 },
      { mips: true, repeat: true, one: true, sharp: 2 },
    ])
    gl.disable(gl.BLEND)
    onto(ground)
    prepare({ day: a, relief: b, S: [w, h] })
    quad()
    for (const t of ground.texs) {
      gl.bindTexture(gl.TEXTURE_2D, t)
      gl.generateMipmap(gl.TEXTURE_2D)
    }
    gl.deleteTexture(a)
    gl.deleteTexture(b)
  }

  // Líneas sobre la esfera: un segmento por punto, en un solo búfer.
  function lines(data) {
    const vao = gl.createVertexArray(),
      buf = gl.createBuffer()
    gl.bindVertexArray(vao)
    gl.bindBuffer(gl.ARRAY_BUFFER, buf)
    gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW)
    for (const i of [0, 1]) {
      gl.enableVertexAttribArray(i)
      gl.vertexAttribPointer(i, 4, gl.FLOAT, false, 16, i * 16)
      gl.vertexAttribDivisor(i, 1)
    }
    gl.bindVertexArray(null)
    return { vao, buf, count: data.length / 4 - 1 }
  }
  function drop(l) {
    if (!l) return
    gl.deleteVertexArray(l.vao)
    gl.deleteBuffer(l.buf)
  }

  let W = 0,
    H = 0,
    E = 1,
    trazo,
    glow,
    world,
    fresh = false,
    // La parte del mundo guardado que tiene imagen: con menos calidad no se usa completo.
    part = 1
  function size(w, h, dpr) {
    const cw = Math.max(1, Math.round(w * dpr)),
      ch = Math.max(1, Math.round(h * dpr))
    E = dpr
    if (cw === W && ch === H) return
    canvas.width = W = cw
    canvas.height = H = ch
    free(trazo)
    glow?.forEach(free)
    free(world)
    world = glow = null
    trazo = target(W, H)
    fresh = false
  }
  const quarter = () => [Math.ceil(W / 4), Math.ceil(H / 4)]

  // Dibuja la esfera. «q» reduce la resolución en equipos lentos mientras hay movimiento.
  function paint(view, s, q = 1, keep = false) {
    const e = E * q,
      w = Math.ceil(W * q),
      h = Math.ceil(H * q),
      C = [view.x * e, h - view.y * e],
      R = view.R * e,
      common = { M: view.matrix, C, S: [w, h], R }
    if (s.lines.length) {
      onto(trazo, w, h)
      gl.disable(gl.BLEND)
      gl.clearColor(0, 0, 0, 0)
      gl.clear(gl.COLOR_BUFFER_BIT)
      gl.enable(gl.BLEND)
      // El máximo evita que las uniones se vean más gruesas.
      gl.blendEquation(gl.MAX)
      segments(common)
      for (const l of s.lines) {
        if (!l.data) continue
        segments({ W: Math.max(1, l.width * e), K: l.channel })
        gl.bindVertexArray(l.data.vao)
        gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, l.data.count)
      }
      gl.blendEquation(gl.FUNC_ADD)
      gl.disable(gl.BLEND)
      if (s.line0[3] + s.line1[3] > 0) {
        const [gw, gh] = quarter()
        glow ??= [target(gw, gh), target(gw, gh)]
        const vw = Math.ceil(gw * q),
          vh = Math.ceil(gh * q)
        onto(glow[0], vw, vh)
        shrink({ src: trazo, S: [W, H] })
        quad()
        for (const [from, to, D] of [
          [0, 1, [1, 0]],
          [1, 0, [0, 1]],
        ]) {
          onto(glow[to], vw, vh)
          blur({ src: glow[from], D })
          quad()
        }
      }
    }
    const direct = q === 1 && !keep
    if (!direct) world ??= target(W, H)
    onto(direct ? null : world, w, h)
    sphere({
      C,
      R,
      E: e,
      I: transpose(view.matrix),
      base: ground,
      slope: ground?.texs[1],
      trazo,
      brillo: glow?.[0],
      grano: grain,
      ...s.uniforms,
      line0: s.line0,
      line1: s.line1,
    })
    quad()
    fresh = !direct
    part = q
    if (!direct && !keep) show()
  }
  function show() {
    onto(null, W, H)
    gl.disable(gl.BLEND)
    copy({ src: world, S: [W, H], k: part })
    quad()
  }

  // Flujos
  let band = null,
    dots = null
  function flows(list) {
    cut(band)
    band = strip(list)
  }
  function cut(b) {
    if (!b) return
    gl.deleteVertexArray(b.vao)
    gl.deleteBuffer(b.buf)
    gl.deleteBuffer(b.idx)
  }
  // Cintas con el mismo número de puntos en un solo búfer. Cada punto conoce a sus vecinos para saber su ancho.
  function strip(list) {
    if (!list.length) return null
    const n = list[0].length / 3,
      v = new Float32Array(list.length * n * 2 * 12),
      idx = new Uint16Array(list.length * (n - 1) * 6)
    let k = 0,
      j = 0
    list.forEach((p, id) => {
      const first = id * n * 2
      for (let i = 0; i < n; i++)
        for (const side of [-1, 1]) {
          for (const m of [Math.max(0, i - 1), i, Math.min(n - 1, i + 1)])
            for (let c = 0; c < 3; c++) v[k++] = p[m * 3 + c]
          v[k++] = i / (n - 1)
          v[k++] = side
          v[k++] = id
        }
      for (let i = 0; i < n - 1; i++) {
        const a = first + i * 2
        idx.set([a, a + 1, a + 2, a + 2, a + 1, a + 3], j)
        j += 6
      }
    })
    const vao = gl.createVertexArray(),
      buf = gl.createBuffer(),
      ib = gl.createBuffer()
    gl.bindVertexArray(vao)
    gl.bindBuffer(gl.ARRAY_BUFFER, buf)
    gl.bufferData(gl.ARRAY_BUFFER, v, gl.STATIC_DRAW)
    for (let i = 0; i < 4; i++) {
      gl.enableVertexAttribArray(i)
      gl.vertexAttribPointer(i, 3, gl.FLOAT, false, 48, i * 12)
    }
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ib)
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, idx, gl.STATIC_DRAW)
    gl.bindVertexArray(null)
    return { vao, buf, idx: ib, steps: n - 1, size: (n - 1) * 6 }
  }
  // Cada señal ocupa ocho números: x, y, z, desfase, color y tamaño.
  function marks(data) {
    dots ??= { vao: gl.createVertexArray(), buf: gl.createBuffer(), n: 0 }
    dots.n = data.length / 8
    if (!dots.n) return
    gl.bindVertexArray(dots.vao)
    gl.bindBuffer(gl.ARRAY_BUFFER, dots.buf)
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(data), gl.DYNAMIC_DRAW)
    for (const i of [0, 1]) {
      gl.enableVertexAttribArray(i)
      gl.vertexAttribPointer(i, 4, gl.FLOAT, false, 32, i * 16)
      gl.vertexAttribDivisor(i, 1)
    }
    gl.bindVertexArray(null)
  }
  // Un cuadro de la animación: copia el mundo y dibuja encima.
  const GOLD = [1, 0.82, 0.518, 1, 0.937, 0.812, 0.408, 0.961, 0.863]
  // «debajo» y «encima» dibujan antes y después de las señales, con los mismos datos de la vista.
  function live(view, { A, B, time, still, order, tint = GOLD, debajo, encima }) {
    if (!fresh) return
    show()
    gl.enable(gl.BLEND)
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA)
    const common = { M: view.matrix, C: [view.x * E, H - view.y * E], S: [W, H], R: view.R * E, E, time, still: still ? 1 : 0 }
    debajo?.(common)
    if (band && order.length) {
      ribbon({ ...common, A, B, tint, steps: band.steps })
      gl.bindVertexArray(band.vao)
      for (const i of order) gl.drawElements(gl.TRIANGLES, band.size, gl.UNSIGNED_SHORT, i * band.size * 2)
    }
    if (dots?.n) {
      mark(common)
      gl.bindVertexArray(dots.vao)
      gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, dots.n)
    }
    encima?.(common)
    gl.bindVertexArray(null)
    gl.disable(gl.BLEND)
  }
  // Dos valores por celda, para saber cuándo llega la tinta a cada lugar.
  function field(data, w, h, tex = gl.createTexture()) {
    gl.activeTexture(gl.TEXTURE0)
    gl.bindTexture(gl.TEXTURE_2D, tex)
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RG8, w, h, 0, gl.RG, gl.UNSIGNED_BYTE, data)
    params()
    return tex
  }
  return {
    gl,
    program,
    image,
    target,
    free,
    onto,
    quad,
    params,
    terrain,
    lines,
    drop,
    size,
    paint,
    flows,
    strip,
    cut,
    field,
    marks,
    live,
    get ready() {
      return !!ground
    },
  }
}
const transpose = (m) => [m[0], m[3], m[6], m[1], m[4], m[7], m[2], m[5], m[8]]
