// Cada escena: dónde, cuándo, qué se toca y de dónde sale. Los ángulos van en grados sobre la imagen: [longitud, latitud],
// con 0, 0 en el centro; la longitud crece a la derecha y la latitud hacia arriba.
//   mira     hacia dónde se llega viendo        norte    en qué longitud queda el norte
//   sol      [lon, lat, fuerza del destello]    fuego    [lon, lat, alcance de la luz que tiembla]
//   luna     [lon, lat, radio, avance del eclipse]
//   sueltos  polvo, brasas, nieve o aves: [tipo, cuántos, x, y, z]
//   mueve    lo usa scripts/escenas.mjs: cielo (latitud hasta donde llega), humo, agua, telas, firme (montes que no se
//            mueven), borra (lo que se dibuja por código) y une (ancho del arreglo de la unión)
// Los datos y las citas que los sostienen están en fuentes/escenas/LEEME.md.
const SECRETA = 'https://origin-rh.web.fordham.edu/halsall/basis/The%20Secret%20History%20of%20the%20Mongols_%20A%20Mongolian%20Epic%20Chronicle%20of.pdf#page='
const RUBRUCK = 'https://depts.washington.edu/silkroad/texts/rubruck.html'
const PEARS = 'https://www.gutenberg.org/files/58119/58119-h/58119-h.htm'
const BARBARO = 'https://archive.org/stream/giornale-dell-assedio-di-costantinopoli-1453-1856/Barbaro%2C%20Nicol%C3%B3%20_%201856%20_%20Giornale%20dell%27%20assedio%20di%20Costantinopoli%201453_djvu.txt'
const BERNAL = 'https://www.gutenberg.org/cache/epub/64946/pg64946-images.html#Ch_151'
const CHICAGO = 'https://penelope.uchicago.edu/Thayer/E/Roman/Texts/'

export default {
  onon: {
    titulo: 'La asamblea del Onon',
    lugar: 'Río Onon, Mongolia',
    cuando: 'primavera de 1206, por la mañana',
    alt: 'Escena de 360 grados: la gran tienda blanca y el estandarte de nueve colas donde reconocieron a Gengis Kan, junto al río Onon.',
    tono: '#ffc46b',
    suena: { brisa: 0.8, agua: 0.2 },
    mira: [-22, 13],
    norte: 0,
    sol: [110, 19, 0.75],
    viento: 0.22,
    fuego: [[-133, -10, 15]],
    sueltos: [['polvo', 130], ['aves', 4, 60, 38]],
    mueve: { cielo: 0, humo: [[-8, 43, 15, 22], [-91, 11, 6, 9], [-130, 8, 6, 7]], telas: [[-46, 45, 30, 44], [-177, 14, 14, 22, 0.4], [176, 12, 16, 22, 0.4]] },
    puntos: [
      { en: [-51, 46], fov: 78, titulo: 'El estandarte de nueve colas', texto: 'Lo izaron en 1206, en el nacimiento del río Onon. Era blanco y tenía nueve colas. Ahí reconocieron a Temuyín como kan de toda la gente que vivía en tiendas de fieltro: desde entonces es Gengis Kan.', duda: 'La crónica no dice cómo era. Otras fuentes hablan de una bandera blanca con nueve tiras. En nuestra imagen se alcanzan a contar ocho.', fuente: 'La historia secreta de los mongoles, §202', url: SECRETA + '150' },
      { en: [0, 12], fov: 84, titulo: 'Una casa blanqueada con hueso', texto: 'Es una casa redonda: un armazón de varas cubierto de fieltro, que es lana apretada. Para que se viera más blanca le untaban gis, barro blanco o hueso molido. Lo contó un fraile que viajó entre los mongoles desde 1253, casi 50 años después.', fuente: 'Fray Guillermo de Rubruck, siglo XIII', url: RUBRUCK },
      { en: [28.5, 1], fov: 50, titulo: 'La guardia de los diez mil', texto: 'Antes, a Temuyín lo cuidaban 80 hombres de noche y 70 de día. Ahora mandó juntar diez mil. Los de la noche dormían alrededor de su tienda y cuidaban la puerta, los tambores y los estandartes. Nadie podía preguntar cuántos eran los de la noche.', fuente: 'La historia secreta de los mongoles, §224 a §232', url: SECRETA + '171' },
      { en: [-104, -3], fov: 62, titulo: 'Los 95 grupos de mil', texto: 'Gengis Kan premió a quienes lo habían ayudado: formó 95 grupos de mil y les puso jefe. Entre ellos están Badai y Kishilik, que cuidaban caballos. Una noche cabalgaron para avisarle que lo iban a atacar.', fuente: 'La historia secreta de los mongoles, §202 y §169', url: SECRETA + '151' },
      { en: [162, -1], fov: 64, titulo: 'El río de su infancia', texto: 'Cuando Temuyín era niño, su gente abandonó a su familia. Él y sus hermanos venían a la orilla del Onon a pescar para su mamá. Doblaban agujas para hacer anzuelos. Años después, donde nace este mismo río, lo hicieron kan de todos.', fuente: 'La historia secreta de los mongoles, §74 y §75', url: SECRETA + '43' },
      { en: [71.5, 4], fov: 42, titulo: 'El sombrero alto', texto: 'Las señoras ricas usaban un tocado de corteza, hueco y cubierto de seda. Medía más de un codo de alto y llevaba plumas en la punta. Un fraile contó que, si cabalgaban juntas, de lejos parecían soldados con casco y lanza.', fuente: 'Fray Guillermo de Rubruck, siglo XIII', url: RUBRUCK },
    ],
    sabe: 'El año, el río, el estandarte blanco de nueve colas, los 95 grupos de mil y la guardia vienen de La historia secreta de los mongoles. Las tiendas, la ropa y el sombrero alto los describió Rubruck casi 50 años después.',
    imagina: 'Nadie sabe el punto exacto ni la época del año; elegimos el principio de la primavera porque así lo cuentan algunos historiadores. También son nuestros la hora, el lugar de cada tienda y cuánta gente fue.',
  },
  murallas: {
    titulo: 'La noche del eclipse',
    lugar: 'Murallas de Constantinopla',
    cuando: '22 de mayo de 1453, al anochecer',
    alt: 'Escena de 360 grados: el campamento otomano y su gran cañón de bronce frente a las murallas rotas de Constantinopla, con la luna en eclipse.',
    tono: '#ffb36b',
    suena: { brisa: 0.5, grillos: 0.7, agua: 0.25 },
    mira: [4, 8],
    norte: -138,
    viento: 0.16,
    luna: [-11, 28, 1.8, 0.36],
    fuego: [[-146, -14, 15], [-9, 21, 7], [14, -24, 26]],
    sueltos: [['polvo', 90]],
    mueve: { cielo: 0, borra: [[-15.4, 36.4, 10, 9]], humo: [[-111, 4, 11, 16]], agua: [[-168, -23, 86, 24]], telas: [[-146, 14, 26, 14, 0.5]], une: 140 },
    puntos: [
      { en: [18, -16], fov: 70, titulo: 'La gran bombarda', texto: 'El cañón grande medía unos 8 metros, como dos coches formados. Tiraba bolas de piedra traídas del mar Negro. No tenía ruedas: lo acomodaban entre vigas y piedras. Era tan lento que solo disparaba siete veces al día y una en la noche.', fuente: 'Edwin Pears, 1903, Proyecto Gutenberg', url: PEARS },
      { en: [70, 24], fov: 66, titulo: 'Una muralla de mil años', texto: 'Los romanos de Oriente la levantaron mil años antes. Tiene un foso ancho, un muro exterior y otro más alto, con torres como de seis pisos. Aguantó más de veinte sitios. Los cañones gigantes lo cambiaron todo.', duda: 'El foso no se ve en la imagen.', fuente: 'Edwin Pears, 1903, Proyecto Gutenberg', url: PEARS },
      { en: [-14, 15], fov: 44, titulo: 'La barda de barriles', texto: 'Aquí los cañones ya tumbaron el muro. Los de adentro lo tapan con estacas, piedras, ramas y tierra, y arriba ponen barriles llenos de tierra para cubrirse. La bola de piedra se hunde en lo blandito y hace menos daño.', duda: 'En la imagen no se alcanzan a distinguir los barriles.', fuente: 'Kritovoulos, siglo XV, en De Re Militari', url: 'https://deremilitari.org/2016/08/the-siege-of-constantinople-in-1453-according-to-kritovoulos/' },
      { en: [-146, 13], fov: 50, titulo: 'La tienda del sultán', texto: 'La tienda alta, roja y dorada, es la de Mehmed II. Se calcula que estaba a unos 400 metros de la muralla, sobre una loma. Alrededor acampaban los jenízaros, que lo cuidaban. El cañón más grande acabó frente a ella.', fuente: 'Edwin Pears, 1903, Proyecto Gutenberg', url: PEARS },
      { en: [-62, -3], fov: 58, titulo: 'Gorros blancos y gorros rojos', texto: 'Un veneciano que estaba en la ciudad escribió un diario del sitio. Contó que a los jenízaros y a otros servidores del sultán se les reconocía por sus gorros blancos. Otros soldados, llamados azaps, los llevaban rojos.', fuente: 'Diario de Nicolò Barbaro, 21 de abril de 1453', url: BARBARO },
      { en: [-7.5, 24], fov: 30, eclipse: 1, titulo: 'La luna que salió mordida', texto: 'Tocaba luna llena, pero salió como una uñita: era un eclipse. Los griegos se asustaron, pues una profecía decía que la ciudad caería tras una señal en la luna. Los otomanos festejaron. La ciudad cayó siete días después.', duda: 'Barbaro dice que duró unas cuatro horas; los cálculos de hoy dan menos. Aquí la sombra pasa en segundos, y la luna se ve más grande y más alta de lo que estaba.', fuente: 'Diario de Nicolò Barbaro, 22 de mayo de 1453', url: BARBARO, otra: ['Catálogo de eclipses de la NASA', 'https://eclipse.gsfc.nasa.gov/LEcat5/LE1401-1500.html'] },
    ],
    sabe: 'La fecha, el eclipse, el cañón de bronce sin ruedas, las bolas de piedra, la barda de barriles, los gorros y la tienda roja y dorada salen de testigos del sitio y de historiadores que los estudiaron.',
    imagina: 'Las distancias están acortadas: la muralla y la tienda quedaban más lejos. La forma de las tiendas comunes, los colores de la ropa y el ancho de la brecha son aproximados. Nadie en la imagen es una persona real.',
  },
  lago: {
    titulo: 'La calzada de Tlacopan',
    lugar: 'México-Tenochtitlan',
    cuando: 'junio de 1521, a las cinco de la tarde',
    alt: 'Escena de 360 grados: la calzada que cruza el lago hacia Tenochtitlan, con el Templo Mayor y los volcanes al fondo, canoas y bergantines.',
    tono: '#8fdccf',
    suena: { brisa: 0.5, aves: 0.5, agua: 0.8 },
    mira: [20, 9],
    norte: -90,
    sol: [179, 33, 0.7],
    viento: 0.26,
    sueltos: [['aves', 11, -60, 17]],
    mueve: {
      cielo: 0,
      firme: [[80, 16, 84, 12]],
      borra: [[-67.1, 14.2, 2.7, 3.1]],
      humo: [[-15, 12, 7, 10], [61, 10, 6, 7], [111, 26, 8, 8, 0.7]],
      agua: [[-42, -14, 100, 25], [98, -10, 106, 18], [66, -40, 40, 14, 0.35]],
      seco: [[108.5, -4.6, 35, 15.5], [143, -1.5, 16, 8], [-75, -7.5, 37, 15], [-45.7, -9.3, 18, 4], [-8.8, -6.4, 14, 5], [65.5, -15, 34, 10], [-20, -27, 12, 11], [-7, -21, 14, 9], [6, -15, 13, 8]],
      telas: [[-103, 2, 19, 18, 0.5], [-125, -10, 26, 22, 0.3], [-34, -2, 26, 10, 0.6], [-134, 9, 28, 16, 0.3]],
    },
    puntos: [
      { en: [25, 11], fov: 44, titulo: 'El Templo Mayor, de frente', texto: 'Se calcula que medía unos 42 metros, como un edificio de 14 pisos. Arriba tenía dos templos, uno para Huitzilopochtli y otro para Tláloc. Su frente mira al oeste, justo hacia ti. De esa última etapa solo quedan restos del piso.', duda: 'Desde aquí, a dos kilómetros, se vería mucho más chico. Lo agrandamos para que se aprecie.', fuente: 'INAH Morelos, El Tlacuache 951', url: 'https://www.inah.gob.mx/images/suplementos/20200918_tlacuache_951.pdf' },
      { en: [28, -9], fov: 56, titulo: 'La calzada que se abría de noche', texto: 'Esta calzada cruza el lago hasta la ciudad. De día, los atacantes tapaban los cortes para pasar. De noche, los mexicas los volvían a abrir y los hacían más fuertes. A la mañana siguiente, todos empezaban otra vez.', fuente: 'Bernal Díaz del Castillo, cap. CLI', url: BERNAL },
      { en: [107, -5], fov: 50, titulo: 'Los bergantines de Cortés', texto: 'Cortés mandó hacer 13 bergantines como este para pelear en el lago. Al más chico le decían «Busca-ruido». Lo sacaron del agua porque las canoas mexicas podían voltearlo, y su gente se repartió en los otros doce.', fuente: 'Bernal Díaz del Castillo, cap. CLI', url: BERNAL },
      { en: [-75, -9], fov: 48, titulo: 'La trampa de las canoas', texto: 'En otra parte del lago, los mexicas clavaron troncos en el agua y escondieron 30 canoas grandes entre los carrizos. Otras canoas fingieron huir. Dos bergantines las siguieron y cayeron en la trampa. Los mexicas se quedaron con uno.', fuente: 'Bernal Díaz del Castillo, cap. CLI', url: BERNAL },
      { en: [-126, -10], fov: 62, titulo: 'Los que llevaban la carga', texto: 'La mayoría de quienes atacaban eran aliados indígenas, sobre todo de Tlaxcala. También cargaron los barcos: ocho mil personas trajeron las piezas por tierra. La fila tardó seis horas en entrar a Texcoco, entre fiesta y tambores.', fuente: 'Hernán Cortés, Tercera carta (en inglés, 1908)', url: 'https://archive.org/stream/lettersofcorts02cortuoft/lettersofcorts02cortuoft_djvu.txt' },
      { en: [110, 19], fov: 46, titulo: 'El volcán que echaba humo', texto: 'El volcán de la derecha es el Popocatépetl. En 1520, Cortés le contó al rey que echaba humo de día y de noche, en una columna tan gruesa como una casa. Le dio tanta curiosidad que mandó a diez compañeros a subirlo para averiguar por qué.', duda: 'En realidad queda al sureste, más cerca del templo. Aquí se ve más a la derecha y más grande.', fuente: 'Hernán Cortés, Segunda carta (en inglés)', url: 'https://en.wikisource.org/wiki/Letters_of_Cortes_to_Emperor_Charles_V_-_Vol_1/Second_Letter,_October_30,_1520' },
    ],
    sabe: 'Los cortes de la calzada, las canoas con tablas, los bergantines, la placita con torres y los aliados tlaxcaltecas los contó Bernal Díaz, que peleó aquí. El INAH excavó esta calzada y estudió el Templo Mayor.',
    imagina: 'Tenochtitlan era una isla rodeada de agua: las casas que suben por los cerros no son fieles. El templo y los volcanes se ven más grandes de lo real. También son suposiciones el mástil único, el hilo de vapor del volcán y el número y la forma de las torrecillas. Escogimos un rato de calma: en esos meses hubo guerra y hambre, y la viruela ya había matado a muchísima gente. Bernal y Cortés escribieron desde el lado que ganó.',
  },
  foro: {
    titulo: 'El día que fue Augusto',
    lugar: 'Foro romano, Roma',
    cuando: '16 de enero del 27 a. C., antes de mediodía',
    alt: 'Escena de 360 grados: la plaza del Foro romano con la casa del Senado al frente, el día en que Octavio recibió el nombre de Augusto.',
    tono: '#ffd59a',
    suena: { brisa: 0.4, aves: 0.5 },
    mira: [2, 9],
    norte: 0,
    viento: 0.2,
    sueltos: [['aves', 12, 150, 32], ['polvo', 50]],
    mueve: { cielo: 0, humo: [[130, 29, 20, 24]], agua: [[-12, -36, 46, 15, 0.5], [152, -25, 30, 12, 0.4]], telas: [[-78, 12, 26, 26, 0.35], [22, -11, 34, 26, 0.25]] },
    puntos: [
      { en: [-19, 14], fov: 62, titulo: 'La casa del Senado', texto: 'Ese edificio alto es la Curia Julia, donde se reúne el Senado. Ahí colgarán un escudo de oro en honor de Augusto. Dirá por qué se lo dan: por su valor, su clemencia, su justicia y su piedad. Lo cuenta él mismo.', fuente: 'Augusto, Res Gestae 34', url: 'https://penelope.uchicago.edu/Thayer/e/roman/texts/augustus/res_gestae/6*.html' },
      { en: [22, -10], fov: 46, titulo: 'Casi se llama Rómulo', texto: 'El Senado le busca un nombre nuevo a Octavio. Unos querían llamarlo Rómulo, como el fundador de Roma. Ganó la propuesta de Munacio Planco: Augusto. Así se les decía también a los lugares sagrados.', fuente: 'Suetonio, Vida de Augusto 7', url: CHICAGO + 'Suetonius/12Caesars/Augustus*.html' },
      { en: [97.5, 4], fov: 50, titulo: 'Puntas de barcos vencidos', texto: 'Esas puntas son espolones. Iban al frente de los barcos de guerra, para embestir. Son de la flota que Octavio les ganó a Marco Antonio y Cleopatra. En Roma votaron ponerlas aquí, en la base del templo de Julio César.', fuente: 'Dion Casio, Historia romana 51.19', url: CHICAGO + 'Cassius_Dio/51*.html' },
      { en: [-100, -7], fov: 68, titulo: 'Sombra en medio del Foro', texto: 'En medio del Foro crecía una higuera. Junto a ella había una vid y un olivo que la gente cuidaba por su sombra. En ese mismo lugar, según la leyenda, Curcio dio la vida para salvar a Roma.', duda: 'Lo cuenta Plinio, un siglo después. No se sabe si los árboles ya estaban aquí este día.', fuente: 'Plinio el Viejo, Historia natural 15.20', url: 'https://www.gutenberg.org/files/59131/59131-h/59131-h.htm' },
      { en: [-41, -6], fov: 38, titulo: 'La toga, ropa para el Foro', texto: 'La toga era la ropa de los ciudadanos romanos. Un día Augusto vio a una multitud con capas oscuras y se enojó. Ordenó que en el Foro y sus alrededores todos anduvieran con toga y sin capa.', duda: 'No se sabe en qué año fue; por eso aquí todavía ves capas.', fuente: 'Suetonio, Vida de Augusto 40', url: CHICAGO + 'Suetonius/12Caesars/Augustus*.html' },
      { en: [-15, -35], fov: 62, titulo: 'Esa noche se desbordó el río', texto: 'Cuenta Dion Casio que, la misma noche en que Octavio recibió el nombre de Augusto, el río Tíber se desbordó. Cubrió las partes bajas de Roma y se podía andar en barca. Los adivinos dijeron que él llegaría muy alto.', fuente: 'Dion Casio, Historia romana 53.20', url: CHICAGO + 'Cassius_Dio/53*.html' },
    ],
    sabe: 'El día está en calendarios romanos grabados en piedra. La Curia, la tribuna y los templos de César y de Saturno ya existían. Las togas, las capas y los espolones de barco los cuentan autores romanos.',
    imagina: 'Nadie anotó la hora ni en qué edificio se reunieron. No se conoce el acabado de la Curia ni qué tan avanzada iba la basílica de atrás. Las distancias están simplificadas y la gente es inventada.',
  },
}
