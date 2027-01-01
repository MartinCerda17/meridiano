// El recorrido de Meridiano: diez pasos que se hacen tocando el atlas de verdad. La tarjeta, la hoja y el pasaporte
// son de src/comun/guia.js, que se cambia en Botánica.
import { guia } from './comun/guia.js'

const calm = matchMedia('(prefers-reduced-motion: reduce)').matches,
  finger = matchMedia('(pointer: coarse)').matches
// Lo que la tarjeta no debe tapar depende de la pantalla. Al llegar, los controles; y cuando ya se hizo lo que pedía,
// el lugar donde pasa: el mapa en un celular y «#escena», su parte de la derecha, en una computadora. «low» es para
// los celulares donde la ficha casi no se alcanza a ver, y «wide», para lo que cruza el mapa completo.
const spare = (after = '#top, nav, #view', low = after, wide = '') => () => {
  const { en, gesto } = guide.pasos[guide.paso] ?? {},
    free = guide.hecho || !en
  if (innerHeight < 541 && innerWidth > innerHeight) return '#top, #view, #eras, #viaje'
  if (innerWidth <= 820)
    return guide.hecho ? (innerHeight < 700 ? low : after) : en ? '#top, nav, #tools, #zoom, #salir, #eras, #viaje, #hxRuta' : '#top, nav, #view'
  if (wide && guide.hecho) return wide
  // Los botones de arriba cuentan doble: ahí está el regreso al atlas.
  return (
    '#top, #tools, #tools > *, #panel, #eras, #viaje, #hxRuta, #hxMap, #legend' +
    (free ? ', #escena' : '') +
    (free && gesto !== 'acerca' ? '' : ', #zoom, #salir')
  )
}
// Lo que señala el aro. Si a medio paso alguien abre una ventana, señala cómo cerrarla; y si se va a otra sección,
// por dónde se regresa en el menú.
const shows = (sel) => [...document.querySelectorAll(sel)].find((e) => e.getClientRects().length)
const at = (sel, section) => () => shows('#shade [data-do=close]') || shows(sel) || shows(`nav [data-do=${section}]:not(.active)`)
let guide

// M es lo que sabe hacer main.js: dejar listo cada lugar y decir qué ha hecho la persona.
export const recorrido = (M) =>
  (guide = guia({
    sala: 'meridiano',
    nombre: 'Meridiano',
    dura: 'dos minutos',
    evita: spare(),
    limpia: M.home,
    puede: M.puede,
    cambia: M.cambia,
    calla: M.calla,
    ruta: M.ruta,
    pdf: M.pdf,
    capitulos: [
      {
        id: 'globo',
        titulo: 'El globo',
        pasos: [
          {
            t: 'Gira el mundo',
            d: 'Este planeta es todo tuyo. ¿Qué hay del otro lado?',
            haz: 'Arrastra el globo',
            gesto: 'arrastra',
            antes: M.home,
            mira: () => M.hands.turn,
            listo: (a, b) => b - a > 12,
            ya: '¡Eso! Así llegas a cualquier lugar.',
          },
          {
            t: 'Acércate',
            d: 'Mientras más cerca, más nombres aparecen. Con − te alejas.',
            haz: finger ? 'Pellizca el globo o toca +' : 'Usa la rueda o toca +',
            gesto: 'acerca',
            en: at('#zoom .zoomGroup', 'explore'),
            antes: M.wide,
            mira: () => M.hands.near,
            listo: (a, b) => b - a > 0.22,
            ya: 'Ya estás más cerca.',
          },
          {
            t: 'Toca un país',
            d: 'Cada uno tiene su ficha: cuánta gente vive ahí, qué produce y cómo ha cambiado.',
            haz: 'Toca el país que quieras',
            gesto: 'toca',
            antes: M.america,
            mira: M.picks,
            listo: (a, b) => b > a,
            ya: '¡Listo! Mira lo que te cuenta.',
            evita: spare('#top, #panel', '#top, nav, #view'),
          },
          {
            t: 'Míralo por dentro',
            d: 'Casi todos se dividen en estados o provincias. Cada uno te dice qué país mide casi lo mismo.',
            haz: 'Toca el botón dorado',
            gesto: 'toca',
            en: at('#parts', 'explore'),
            antes: M.divided,
            mira: M.parts,
            listo: (a, b) => !a && b,
            ya: '¡Se abrió! Ahora toca el que quieras.',
          },
        ],
      },
      {
        id: 'tiempo',
        titulo: 'Viaja en el tiempo',
        pasos: [
          {
            t: 'Vuelven los dinosaurios',
            d: 'Son 32, cada uno en el lugar donde aparecieron sus fósiles.',
            haz: 'Toca Dinosaurios en el menú',
            gesto: 'toca',
            en: at('nav [data-do=dinos]'),
            antes: M.explore,
            mira: M.dinos,
            listo: (a, b) => !a && b,
            ya: '¡Ahí están! Toca uno cuando quieras.',
            evita: spare('#top, #view, #eras'),
          },
          {
            t: 'Mueve los continentes',
            d: 'Hace 228 millones de años casi toda la tierra estaba junta. Se llama Pangea.',
            haz: 'Toca ▶ o arrastra la barra',
            gesto: 'desliza',
            en: at('#eras', 'dinos'),
            antes: () => M.age(true),
            mira: M.years,
            listo: (a, b) => Math.abs(b - a) > 15,
            ya: 'Mira cómo viajan los continentes.',
            evita: spare('#top, #view, #eras'),
          },
          {
            t: 'Cae el asteroide',
            d: 'Hace 66 millones de años cayó en Yucatán una roca de unos 10 km. De los dinosaurios solo quedaron las aves.',
            haz: 'Toca la flama',
            gesto: 'toca',
            en: at('#eraImpact', 'dinos'),
            antes: () => M.age(),
            mira: M.blast,
            listo: (a, b) => !a && b,
            ya: calm ? 'Aquí cayó, en Yucatán.' : '¡Cuidado, ahí viene!',
            evita: spare('#top, #view, #eras'),
          },
          {
            si: () => !calm,
            t: 'Marcha con Aníbal',
            d: 'Este general llevó 37 elefantes a los Alpes para pelear contra Roma. En Historia hay 30 imperios y culturas.',
            haz: 'Toca el botón morado',
            gesto: 'toca',
            en: at('#hxRuta [data-do=hxRepite]', 'history'),
            antes: M.hannibal,
            mira: M.marching,
            listo: (a, b) => !a && b,
            ya: '¡Ahí van! Busca a los elefantes.',
            evita: spare('#top, #view, #viaje', undefined, '#top, nav, #view, #viaje'),
          },
          // Con «reducir movimiento» no hay marcha: la historia se recorre hito por hito.
          {
            si: () => calm,
            t: 'Sigue a Aníbal',
            d: 'Este general llevó 37 elefantes a los Alpes para pelear contra Roma. En Historia hay 30 imperios y culturas.',
            haz: 'Toca la flecha para ver qué siguió',
            gesto: 'toca',
            en: at('#viaje [data-do=hxNext]', 'history'),
            antes: M.hannibal,
            mira: M.stop,
            listo: (a, b) => b !== null && a !== b,
            ya: 'Así se recorre toda la historia.',
            evita: spare('#top, nav, #view', undefined, '#top, nav, #view, #viaje'),
          },
        ],
      },
      {
        id: 'todo',
        titulo: 'Todo lo demás',
        pasos: [
          {
            t: 'Busca lo que quieras',
            d: 'Países, estados y recursos, todo junto. ¿Está el lugar donde vives?',
            haz: 'Toca la lupa',
            gesto: 'toca',
            en: at('.actions .search'),
            antes: M.explore,
            mira: M.search,
            listo: (a, b) => !a && b,
            ya: 'Escribe un lugar y viaja hasta ahí.',
            evita: '#top, .dialog.find',
          },
          {
            t: 'El mundo es tuyo',
            d: 'En el menú hay más: recursos en 3D, comercio, países para comparar y un reto de preguntas.',
            en: 'nav',
            antes: M.explore,
          },
        ],
      },
    ],
    manejo: [
      ['Girar el globo', 'Arrastra', 'Arrastra con un dedo', 'Flechas'],
      ['Acercar y alejar', 'Rueda, o los botones + y −', 'Pellizca, o los botones + y −', '+ y −'],
      ['Abrir un país', 'Clic', 'Toca', '/ y escribe su nombre'],
      ['Ver sus estados', 'Otro clic en el país', 'Tócalo otra vez', 'Tab hasta el botón dorado y Enter'],
      ['Buscar', 'La lupa', 'La lupa', '/ o Ctrl K'],
      ['Viajar en Historia', '▶ y las flechas de la barra', '▶ y las flechas de la barra', 'Espacio, [ y ]'],
      ['Cerrar o regresar', 'La X o «atrás» del navegador', 'La X o el gesto «atrás»', 'Esc'],
    ],
    ideas: [
      ['¿Qué país mide casi como Jalisco?', '#estados/MEX/jalisco'],
      ['Todo lo que pasaba en 1500', '#historia/mundo/1500'],
      ['Conoce al T. rex', '#dinos/tyrannosaurus'],
    ],
  }))
