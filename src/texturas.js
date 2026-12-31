// Vetas, golpes y desgaste calculados en la tarjeta gráfica. No agregan peso a la página.
// Cada receta devuelve color (rgb), relieve (h) y aspereza (r) a partir de la posición en la pieza.
const TOOLS = `
varying vec3 vPiece;
float azar(vec3 p){p=fract(p*vec3(.1031,.103,.0973));p+=dot(p,p.yxz+33.33);return fract((p.x+p.y)*p.z);}
float ruido(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*f*(f*(f*6.-15.)+10.);
 return mix(mix(mix(azar(i),azar(i+vec3(1,0,0)),f.x),mix(azar(i+vec3(0,1,0)),azar(i+vec3(1,1,0)),f.x),f.y),
  mix(mix(azar(i+vec3(0,0,1)),azar(i+vec3(1,0,1)),f.x),mix(azar(i+vec3(0,1,1)),azar(i+vec3(1,1,1)),f.x),f.y),f.z);}
float nubes(vec3 p){float s=0.,a=.5;for(int i=0;i<4;i++){s+=a*ruido(p);p=p*2.07+vec3(7.1,3.3,5.7);a*=.5;}return s/.9375;}
vec4 celdas(vec3 p){vec3 i=floor(p),f=fract(p);float a=9.,b=9.,id=0.;
 for(int z=-1;z<=1;z++)for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec3 g=vec3(x,y,z),c=i+g;
  vec3 o=vec3(azar(c),azar(c+17.),azar(c+43.));float d=length(g+o-f);if(d<a){b=a;a=d;id=azar(c+91.);}else if(d<b)b=d;}
 return vec4(a,b,id,b-a);}
struct Obra{vec3 c;float h;float r;};
vec3 relieve(vec3 n,float h){vec3 sx=dFdx(-vViewPosition),sy=dFdy(-vViewPosition),a=cross(sy,n),b=cross(n,sx);
 float d=dot(sx,a);vec3 g=sign(d)*(dFdx(h)*a+dFdy(h)*b);return normalize(abs(d)*n-g);}
`
const wood = (axis) => `Obra obra(vec3 c,vec3 p){p=p.${axis};
 float torcida=nubes(p*vec3(1.7,.6,1.7))*2.,veta=nubes(vec3(p.x*7.+torcida,p.y*.75,p.z*7.+torcida)),
  anillo=.5+.5*sin((p.x*1.3+p.z+torcida*.45+veta*.35)*26.),poro=ruido(vec3(p.x*95.,p.y*5.,p.z*95.)),
  uso=smoothstep(.45,.8,nubes(p*2.6+4.));
 vec3 k=c*mix(vec3(.36,.31,.28),vec3(1.22,1.12,1.),smoothstep(.22,.78,veta*.62+anillo*.38));
 k*=.8+.28*poro;k=mix(k,k*vec3(.62,.55,.5),uso*.5);
 return Obra(k,(veta*.5+anillo*.22+poro*.32)*.012,.2*(1.-anillo)+.22*uso-.02);}`
const RECIPES = {
  madera: wood('xyz'),
  tabla: wood('yxz'),
  cuero: `Obra obra(vec3 c,vec3 p){vec4 g=celdas(p*27.);float mancha=nubes(p*2.4),raya=nubes(vec3(p.x*4.,p.y*31.,p.z*9.));
 vec3 k=c*mix(vec3(.5,.42,.36),vec3(1.32,1.16,1.),smoothstep(.2,.8,mancha));k*=.72+.42*smoothstep(0.,.34,g.w);k*=.88+.24*raya;
 return Obra(k,smoothstep(0.,.42,g.w)*.0062+raya*.004,.16-.34*smoothstep(.5,.85,mancha));}`,
  // Metal batido: golpes de martillo, rayones finos y pátina oscura en lo hondo.
  metal: `Obra obra(vec3 c,vec3 p){vec4 g=celdas(p*5.4+nubes(p*3.)*.5);float golpe=smoothstep(.0,.75,g.x),mancha=nubes(p*2.1+9.),
  hondo=smoothstep(.42,.74,mancha*.7+golpe*.35),raya=nubes(vec3(p.x*46.,p.y*7.,p.z*46.)),poro=ruido(p*70.);
 vec3 k=c*mix(vec3(1.1,1.05,.96),vec3(.3,.25,.19),hondo*.78);k*=.86+.2*raya;
 return Obra(k,golpe*golpe*.016+raya*.0022+poro*.0009,-.05+.36*hondo+.12*(raya-.5));}`,
  hierro: `Obra obra(vec3 c,vec3 p){float m=nubes(p*3.1),poro=ruido(p*54.),fino=nubes(p*17.),oxido=smoothstep(.52,.76,m*.72+fino*.3);
 vec3 k=mix(c*(.7+.5*fino),vec3(.23,.095,.045)*(.6+.8*poro),oxido*.85);
 return Obra(k,fino*.0085+poro*.0022*(1.+oxido*2.),.02+.42*oxido);}`,
  acero: `Obra obra(vec3 c,vec3 p){float raya=nubes(vec3(p.x*88.,p.y*2.2,p.z*88.)),m=nubes(p*2.7),mella=smoothstep(.62,.8,nubes(p*11.));
 vec3 k=c*(.72+.42*raya)*mix(vec3(1.),vec3(.52,.47,.43),smoothstep(.5,.8,m)*.6);
 return Obra(k,raya*.0024+mella*.004,.18*(raya-.5)+.3*mella);}`,
  pintura: `Obra obra(vec3 c,vec3 p){float m=nubes(p*2.3),fino=nubes(vec3(p.x*23.,p.y*4.,p.z*23.)),salto=smoothstep(.655,.7,nubes(p*6.5)+.16*fino-.04);
 vec3 k=c*(.68+.5*m)*(.86+.26*fino);k=mix(k,vec3(.21,.125,.072)*(.6+.8*fino),salto*.88);
 return Obra(k,fino*.004-salto*.007,.1*(fino-.5)+.22*salto);}`,
  // Teselas de turquesa con junta oscura.
  mosaico: `Obra obra(vec3 c,vec3 p){vec4 g=celdas(vec3(p.x,p.y*.35,p.z)*8.6);float junta=smoothstep(.035,.1,g.w),veta=nubes(p*13.+g.z*31.);
 vec3 k=mix(c*.72,c*vec3(1.55,1.24,1.08),g.z);k=mix(k,vec3(.05,.2,.17),smoothstep(.56,.8,veta)*.6)*(.82+.3*veta);k=mix(vec3(.05,.035,.022),k,junta);
 return Obra(k,junta*.019+(g.z-.5)*.004+veta*.002,(1.-junta)*.4-.16*g.z);}`,
  piedra: `Obra obra(vec3 c,vec3 p){float m=nubes(p*1.9+3.),fino=nubes(p*13.),poro=ruido(p*58.),hoyo=smoothstep(.6,.78,nubes(p*7.+11.));
 vec3 k=c*(.62+.5*m)*(.8+.4*fino)*(.9+.2*poro);k=mix(k,c*vec3(.42,.4,.36),hoyo*.55);
 return Obra(k,fino*.013+poro*.0028-hoyo*.011+m*.008,.08*(fino-.5));}`,
  barro: `Obra obra(vec3 c,vec3 p){float m=nubes(p*2.6),torno=nubes(vec3(p.x*2.,p.y*34.,p.z*2.)),poro=ruido(p*64.);
 vec3 k=c*(.72+.44*m)*(.92+.16*torno)*(.94+.12*poro);return Obra(k,torno*.0028+poro*.0014+m*.004,.12*(m-.5));}`,
  // Hiladas de ladrillo con junta clara.
  ladrillo: `Obra obra(vec3 c,vec3 p){float y=p.y*19.,fila=floor(y),x=atan(p.z,p.x)*length(p.xz)*9.+mod(fila,2.)*.5;
 float junta=min(smoothstep(0.,.14,fract(y))*smoothstep(1.,.86,fract(y)),smoothstep(0.,.07,fract(x))*smoothstep(1.,.93,fract(x))),m=nubes(p*3.),t=azar(vec3(floor(x),fila,3.));
 vec3 k=c*(.66+.4*m)*(.82+.32*t);k=mix(c*.62,k,junta);return Obra(k,junta*.007+m*.004,.1*(1.-junta));}`,
  obsidiana: `Obra obra(vec3 c,vec3 p){vec4 g=celdas(p*9.);float onda=.5+.5*sin(g.x*44.);return Obra(c*(.7+.5*g.z),g.x*.026+onda*.0011,-.03);}`,
}
export function worn(material, recipe, strength = 1) {
  const code = RECIPES[recipe]
  material.onBeforeCompile = (s) => {
    s.vertexShader = s.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vPiece;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvPiece=position;')
    s.fragmentShader = s.fragmentShader
      .replace('#include <common>', '#include <common>\n' + TOOLS + code)
      .replace('#include <color_fragment>', '#include <color_fragment>\nObra pieza=obra(diffuseColor.rgb,vPiece);diffuseColor.rgb=pieza.c;')
      .replace(
        '#include <roughnessmap_fragment>',
        '#include <roughnessmap_fragment>\nroughnessFactor=clamp(roughnessFactor+pieza.r,.09,1.);',
      )
      .replace(
        '#include <normal_fragment_maps>',
        `#include <normal_fragment_maps>\nnormal=relieve(normal,pieza.h*${strength.toFixed(3)});`,
      )
  }
  material.customProgramCacheKey = () => recipe + strength
  return material
}
