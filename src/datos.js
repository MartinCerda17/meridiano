export const C = D.countries,
  all = Object.values(C).sort((a, b) => a.name.localeCompare(b.name, 'es'))
export const titles = {
  pop: 'Población',
  gdp: 'PIB nominal',
  pc: 'PIB per cápita',
  hdi: 'Desarrollo humano',
  growth: 'Crecimiento real del PIB',
  exp: 'Exportaciones',
  imp: 'Importaciones',
  infl: 'Inflación al consumidor',
  job: 'Desempleo',
  agri: 'Agricultura y pesca',
  ind: 'Industria y construcción',
  mfg: 'Manufactura',
  service: 'Servicios',
  life: 'Esperanza de vida',
  urban: 'Población urbana',
  birth: 'Fecundidad',
  lit: 'Alfabetización adulta',
  primary: 'Conclusión de primaria',
  second: 'Matrícula en secundaria',
  college: 'Matrícula en educación superior',
  edu: 'Gasto público en educación',
  teacher: 'Alumnos por docente de primaria',
  tech: 'Alta tecnología',
  research: 'Investigación y desarrollo',
  scientist: 'Investigadores',
  internet: 'Uso de internet',
  pat: 'Solicitudes de patente de residentes',
  defense: 'Gasto militar',
  mil: 'Gasto militar relativo',
  forces: 'Personal militar',
  forest: 'Cobertura forestal',
  crop: 'Tierras cultivables',
  grain: 'Producción de cereales',
  minerals: 'Minerales y metales',
  fuel: 'Combustibles',
  food: 'Alimentos',
  power: 'Acceso a electricidad',
  tour: 'Llegadas de turistas internacionales',
  transfer: 'Remesas recibidas',
  area: 'Superficie',
  density: 'Densidad de población',
  school: 'Escolaridad media',
  elec: 'Generación eléctrica',
  oil: 'Producción de petróleo',
  gas: 'Producción de gas natural',
  coal: 'Producción de carbón',
  hydro: 'Hidroelectricidad',
  solar: 'Electricidad solar',
  wind: 'Electricidad eólica',
  nuclear: 'Electricidad nuclear',
  clean: 'Renovables en la red',
  carb: 'Intensidad de carbono',
  relec: 'Generación renovable',
  fossil: 'Electricidad de origen fósil',
  sun: 'Participación solar',
  windpct: 'Participación eólica',
  hydropct: 'Participación hidráulica',
  atompct: 'Participación nuclear',
  demand: 'Demanda eléctrica por persona',
  mathF: 'PISA · Matemáticas, alumnas',
  mathM: 'PISA · Matemáticas, alumnos',
  readF: 'PISA · Lectura, alumnas',
  readM: 'PISA · Lectura, alumnos',
}
export const sections = {
  Economía: 'gdp pc growth infl job mfg service ind agri exp imp transfer tour',
  Educación: 'school edu lit college primary second teacher mathF mathM readF readM',
  Sociedad: 'hdi pop life density urban birth internet power area',
  Tecnología: 'research scientist tech pat internet',
  Energía:
    'elec clean power demand sun windpct hydropct atompct solar wind hydro nuclear relec fossil carb oil gas coal',
  Recursos: 'forest crop grain minerals food fuel',
  Defensa: 'defense mil forces',
}
export const units = {}
for (let [unit, ids] of [
  ['habitantes', 'pop'],
  ['US$', 'gdp pc defense'],
  ['índice de 0 a 1', 'hdi'],
  ['% anual', 'growth infl'],
  ['% de la fuerza laboral', 'job'],
  ['% del PIB', 'exp imp agri ind mfg service edu research mil transfer'],
  ['años', 'life school'],
  ['% de la población', 'urban internet power'],
  ['hijos por mujer', 'birth'],
  ['% de adultos de 15 años o más', 'lit'],
  ['% de la cohorte en edad de terminar', 'primary'],
  ['% bruto', 'second college'],
  ['alumnos por docente', 'teacher'],
  ['% de exportaciones manufactureras', 'tech'],
  ['por millón de habitantes', 'scientist'],
  ['solicitudes', 'pat'],
  ['personas', 'forces'],
  ['% del territorio terrestre', 'forest crop'],
  ['toneladas', 'grain'],
  ['% de exportaciones de mercancías', 'minerals fuel food'],
  ['llegadas', 'tour'],
  ['km²', 'area'],
  ['hab./km²', 'density'],
  ['TWh', 'elec solar wind hydro nuclear relec fossil'],
  ['TWh equivalentes', 'oil gas coal'],
  ['% de la electricidad', 'sun windpct hydropct atompct clean'],
  ['g CO₂e/kWh', 'carb'],
  ['kWh por persona', 'demand'],
  ['puntos', 'mathF mathM readF readM'],
])
  for (let k of ids.split(' ')) units[k] = unit
export const explain = {
  gdp: 'Valor de los bienes y servicios finales producidos en un año, en dólares corrientes. El tipo de cambio también mueve la cifra.',
  pc: 'El PIB dividido entre la población aproxima la producción por habitante. El ingreso de una familia puede ser muy distinto.',
  pop: 'Estimación de la población residente a mitad de año.',
  hdi: 'El PNUD combina esperanza de vida, educación e ingreso por persona. Un valor más cercano a 1 indica mayor desarrollo humano.',
  growth: 'Cambio porcentual de la producción después de descontar el efecto de los precios.',
  school: 'Años de educación formal completados, en promedio, por personas de 25 años o más.',
  tech: 'Proporción de los bienes manufacturados exportados que requieren un alto nivel de investigación, como equipos electrónicos o farmacéuticos.',
  edu: 'Gasto gubernamental en educación en relación con el tamaño de la economía.',
  life: 'Años que viviría un recién nacido si las tasas de mortalidad por edad se mantuvieran constantes.',
  mil: 'El tamaño relativo del presupuesto militar permite estudiar prioridades de gasto. Por sí solo no indica capacidad operativa.',
  defense: 'Incluye personal, operaciones y adquisiciones, expresados en dólares corrientes.',
  forest:
    'Superficie forestal relativa a la superficie terrestre. Incluye bosques naturales y plantaciones forestales.',
  exp: 'Bienes y servicios vendidos al exterior durante el año. El porcentaje puede superar 100 en economías que reexportan productos.',
  imp: 'Valor de los bienes y servicios comprados al exterior durante el año.',
  research: 'Gasto corriente y de capital en investigación y desarrollo de todos los sectores.',
  elec: 'Electricidad producida en el país a partir de todas las fuentes. Un TWh equivale a mil millones de kWh.',
  clean: 'Porción de la generación eléctrica procedente de fuentes renovables, incluida la hidráulica.',
  primary:
    'Relación entre nuevos ingresos al último grado de primaria y el grupo de edad que debería cursarlo. Puede superar el 100 %.',
}
for (let k of ['second', 'college'])
  explain[k] =
    'La matrícula bruta incluye a alumnos de cualquier edad, dividida entre la población de la edad oficial del nivel. Puede superar el 100 %.'
for (let k of ['mathF', 'mathM', 'readF', 'readM'])
  explain[k] =
    'Puntuación media de estudiantes de 15 años en la prueba de la OCDE. La prueba se aplica por ciclos.'
export function src(c, k) {
  if (c.id === 'VAT' && k === 'pop')
    return [
      'Estado de la Ciudad del Vaticano',
      'https://www.vaticanstate.va/en/state-and-government/general-informations/population.html',
    ]
  if (c.id === 'TWN' && ['gdp', 'pc', 'growth'].includes(k))
    return [
      'FMI · World Economic Outlook',
      'https://www.imf.org/external/datamapper/' +
        { gdp: 'NGDPD', pc: 'NGDPDPC', growth: 'NGDP_RPCH' }[k] +
        '@WEO/TWN',
    ]
  if (c.backup.includes(k))
    return [
      'Our World in Data',
      k === 'pop'
        ? 'https://github.com/owid/energy-data'
        : 'https://ourworldindata.org/grapher/life-expectancy',
    ]
  if (D.defs[k])
    return [
      'Banco Mundial · ' + D.defs[k],
      'https://datos.bancomundial.org/indicador/' + D.defs[k] + '?locations=' + c.iso.toUpperCase(),
    ]
  if (D.energy[k]) return ['Our World in Data · Energía', 'https://github.com/owid/energy-data']
  if (k === 'school' || k === 'hdi')
    return [
      'PNUD · Our World in Data',
      'https://ourworldindata.org/grapher/' +
        (k === 'hdi' ? 'human-development-index' : 'years-of-schooling'),
    ]
  return [
    'OCDE · PISA vía Our World in Data',
    'https://ourworldindata.org/grapher/pisa-mean-performance-on-the-' +
      (k.startsWith('math') ? 'mathematics' : 'reading') +
      '-scale-by-sex',
  ]
}
export const val = (c, k, y) => {
  const a = c?.s[k]
  return a ? ((y ? (y < a[0] ? null : a[y - a[0] + 1]) : a.at(-1)) ?? null) : null
}
export const year = (c, k) => {
  let a = c?.s[k]
  return a ? a[0] + a.length - 2 : null
}
export const fmt = (v, n = 1) =>
  v == null ? '—' : v.toLocaleString('es-MX', { maximumFractionDigits: n })
export function compact(n, decimal = 1) {
  if (n == null) return '—'
  let a = Math.abs(n)
  return a >= 1e12
    ? fmt(n / 1e12, 2) + ' bill.'
    : a >= 1e9
      ? fmt(n / 1e9, decimal) + ' mil M'
      : a >= 1e6
        ? fmt(n / 1e6, decimal) + ' M'
        : fmt(n, a > 1000 ? 0 : decimal)
}
export function format(k, v, full = false) {
  if (v == null) return '—'
  let u = units[k] || '',
    a = full ? fmt(v, k === 'hdi' ? 3 : Math.abs(v) > 1000 ? 0 : 2) : compact(v, k === 'hdi' ? 3 : 2)
  if (!full && k === 'pop') a = compact(v, 2)
  if (!full && k === 'gdp') a = compact(v, 1)
  if (u === 'US$') return '$' + a + (full ? ' USD' : '')
  if (full) return a + (k === 'hdi' ? '' : ' ' + u)
  if (u.startsWith('%')) return a + ' %'
  if (['años', 'TWh', 'km²'].includes(u)) return a + ' ' + u
  return a
}
export const tradeSrc = (c) =>
  'https://wits.worldbank.org/CountryProfile/es/Country/' + c.id + '/Year/LTST/Summarytext'
export const R = {}
const put = (id, name, group, obj, desc, steps, other = {}) => {
  R[id] = { id, name, group, obj, desc, steps: steps.split('|'), ...other }
}
function mine(id, name, model, total, raw, desc, steps, ratio = 1, group = 'Minerales') {
  const prod = Object.fromEntries(raw.split(' ').map((m) => [m.slice(0, 3), +m.slice(3) * ratio]))
  put(id, name, group, model, desc, steps, {
    prod,
    total: total * ratio,
    source: [
      'USGS · Mineral Commodity Summaries 2026',
      'https://pubs.usgs.gov/periodicals/mcs2026/mcs2026-' + id + '.pdf',
    ],
  })
}
mine(
  'lithium',
  'Litio',
  'crystal',
  290000,
  'ARG23000 AUS92000 BRA12000 CAN5600 CHL56000 CHN62000 MLI9400 PRT380 ZWE28000',
  'Un ion de litio se mueve entre dos electrodos cada vez que cargas o usas tu teléfono. Las baterías aprovechan ese movimiento para almacenar energía en poco peso.',
  'Salmuera o roca|Carbonato o hidróxido|Batería recargable',
)
R.lithium.res = {
  USA: 4400000,
  ARG: 4400000,
  AUS: 8400000,
  BRA: 540000,
  CAN: 1600000,
  CHL: 9200000,
  CHN: 4600000,
  MLI: 370000,
  PRT: 60000,
  ZWE: 500000,
}
R.lithium.geo = {
  USA: 30,
  ARG: 28,
  BOL: 23,
  CHL: 13,
  AUS: 10,
  CHN: 10,
  DEU: 8.9,
  CAN: 8.1,
  COD: 3,
  MEX: 1.7,
  BRA: 1.4,
  CZE: 1.3,
  MLI: 1.2,
  SRB: 1.2,
  FRA: 1,
  PER: 1,
  RUS: 1,
  ZWE: 0.86,
  ESP: 0.32,
  PRT: 0.26,
  NAM: 0.23,
  GHA: 0.2,
  GBR: 0.061,
  AUT: 0.06,
  FIN: 0.055,
  KAZ: 0.045,
}
mine(
  'copper',
  'Cobre',
  'copper',
  23000,
  'USA1000 AUS730 CAN500 CHL5300 CHN1800 COD3200 IND23 IDN710 KAZ710 MEX690 PER2700 POL410 RUS1300 ZMB940',
  'El cobre conduce la electricidad y puede estirarse en hilos. Por eso conecta generadores, subestaciones y motores. Una mina produce mineral y una refinería lo convierte en metal de alta pureza.',
  'Mineral|Cátodos de cobre|Cableado',
  1000,
)
mine(
  'silver',
  'Plata',
  'silver',
  26000,
  'USA1100 ARG800 AUS1000 BOL1500 CAN400 CHL1400 CHN3400 IND800 KAZ630 MEX6300 PER3600 POL1300 RUS1200 SWE400',
  'La plata conduce muy bien la electricidad. Las líneas metálicas que recogen corriente en muchas celdas solares llevan pasta de plata.',
  'Mineral|Pasta conductora|Celda solar',
)
mine(
  'gold',
  'Oro',
  'gold',
  3300,
  'USA160 AUS280 BRA80 CAN200 CHN380 GHA150 IDN90 KAZ130 MEX140 PER110 RUS310 ZAF90 UZB130',
  'Su resistencia a la corrosión permite mantener conexiones eléctricas fiables con una capa diminuta. También se usa en joyería y como activo de reserva.',
  'Mineral aurífero|Refinación|Contactos eléctricos',
)
mine(
  'cobalt',
  'Cobalto',
  'cobalt',
  310000,
  'USA300 AUS3700 CAN3500 CHN2000 COD230000 CUB2000 IDN44000 MDG3900 PNG2800 PHL3700 RUS7700 TUR1900',
  'Parte del cobalto sale de las mismas minas que el cobre o el níquel. Algunos cátodos de baterías lo incorporan para estabilizar su estructura.',
  'Mineral mixto|Sulfato de cobalto|Cátodo',
)
mine(
  'nickel',
  'Níquel',
  'nickel',
  3900,
  'USA10 AUS45 BRA70 CAN140 CHN120 IDN2600 NCL140 PHL270 RUS200',
  'Una parte importante del níquel se incorpora al acero inoxidable. También se usa para almacenar más energía por unidad de masa en ciertos tipos de batería.',
  'Mina|Metal refinado|Aleación',
  1000,
)
mine(
  'iron-ore',
  'Mineral de hierro',
  'iron',
  2600,
  'USA38 AUS980 BRA420 CAN69 CHL19 CHN290 IND310 IRN93 KAZ35 MRT15 MEX7.7 PER21 RUS86 ZAF66 SWE26 TUR18 UKR52',
  'El hierro se encuentra unido al oxígeno en minerales como la hematita. Quitar ese oxígeno permite obtener hierro para fabricar acero. Las cifras corresponden al mineral utilizable.',
  'Extracción|Reducción|Acero',
  1e6,
)
mine(
  'iron-steel',
  'Acero',
  'steel',
  1900,
  'USA82 BRA35 CHN980 DEU38 IND160 IRN32 JPN81 KOR60 RUS65 TUR37 VNM23',
  'Una pequeña proporción de carbono cambia las propiedades del hierro. Con laminación y tratamientos térmicos se obtienen desde láminas de auto hasta vigas de edificios. Aquí se mide acero crudo.',
  'Hierro o chatarra|Acería|Vigas',
  1e6,
  'Industria',
)
mine(
  'rare-earths',
  'Tierras raras',
  'rare',
  390000,
  'USA51000 AUS29000 BRA2000 MMR22000 CHN270000 IND2900 MDG2700 MYS110 NGA1500 RUS2600 THA4800 VNM150',
  'Separar elementos de química parecida es uno de los grandes retos de esta industria. El neodimio permite fabricar imanes potentes para motores compactos. La masa se expresa como óxidos equivalentes.',
  'Minerales|Separación química|Imanes',
)
mine(
  'bauxite-alumina',
  'Bauxita',
  'bauxite',
  440,
  'AUS97 BRA33 CHN87 GRC0.96 GIN150 IND25 IDN10 JAM6.2 KAZ4.8 RUS5.7 SAU5.7 TUR3.8 VNM3.8',
  'Para hacer aluminio primero se extrae alúmina de la bauxita. Después se usa electricidad para separar el aluminio. El costo de la energía influye en dónde se instala la fundición.',
  'Bauxita|Alúmina|Aluminio',
  1e6,
)
mine(
  'tin',
  'Estaño',
  'tin',
  290000,
  'AUS12000 BOL15000 BRA28000 MMR12000 CHN71000 COD27000 IDN61000 LAO1800 MYS5000 NGA3500 PER33000 RUS4500 RWA4600 VNM11000',
  'Las soldaduras a base de estaño se funden a temperaturas relativamente bajas, lo que permite unir componentes a una placa de circuitos.',
  'Casiterita|Estaño refinado|Soldadura',
)
mine(
  'graphite',
  'Grafito',
  'graphite',
  1800,
  'AUT0.2 BRA65 CAN8 CHN1400 DEU0.14 IND17 PRK8 KOR0.5 MDG80 MEX0.74 MOZ60 NOR6.6 RUS25 LKA3.2 TZA75 TUR2.2 UKR0.8 VNM0.5',
  'Entre las capas de carbono del grafito caben iones de litio. Esa estructura lo convierte en un material común para el ánodo de baterías recargables. Aquí se mide grafito natural.',
  'Extracción|Purificación|Ánodo',
  1000,
)
mine(
  'potash',
  'Potasa',
  'potash',
  49,
  'USA0.5 BLR6 BRA0.3 CAN15 CHL0.6 CHN6.3 DEU3 ISR2 JOR1.8 LAO2.4 RUS10 ESP0.45',
  'Las plantas usan potasio para regular el agua. Las sales extraídas de yacimientos y salmueras permiten reponerlo en los cultivos. Medido en equivalente de óxido de potasio.',
  'Sales|Fertilizante|Cultivos',
  1e6,
)
const chiproles = {
  TWN: 'Fabricación por encargo y empaquetado avanzado. TSMC fabrica chips diseñados por otras empresas.',
  USA: 'Diseño de procesadores y herramientas de diseño electrónico.',
  NLD: 'Litografía. ASML construye sistemas para imprimir patrones diminutos sobre las obleas.',
  KOR: 'Memorias. Sus fabricantes integran diseño y producción de chips de memoria.',
  JPN: 'Materiales, equipos y fabricación de semiconductores.',
  CHN: 'Fabricación de obleas, ensamble y pruebas.',
  MYS: 'Ensamble y pruebas de circuitos integrados.',
  SGP: 'Fabricación y ensamble de semiconductores.',
}
put(
  'chips',
  'Semiconductores',
  'Industria',
  'chip',
  'Un chip comienza como un diseño. Se dibuja por capas sobre una oblea de silicio, se corta y se encapsula para conectarlo con otros componentes. Cada etapa requiere equipos y conocimientos distintos.',
  'Diseño|Oblea y litografía|Encapsulado',
  {
    roles: chiproles,
    source: [
      'SIA y BCG · Cadena mundial de semiconductores',
      'https://www.semiconductors.org/wp-content/uploads/2024/05/Report_Emerging-Resilience-in-the-Semiconductor-Supply-Chain.pdf',
    ],
  },
)
function topic(id, name, group, obj, desc, steps, key = id) {
  put(id, name, group, obj, desc, steps, { key })
}
topic(
  'solar',
  'Energía solar',
  'Energía',
  'solar',
  'La luz libera portadores de carga dentro de una celda semiconductora. Al conectar muchas celdas se obtiene corriente suficiente para alimentar una casa. El inversor la convierte en corriente alterna.',
  'Silicio|Panel fotovoltaico|Red eléctrica',
)
topic(
  'wind',
  'Energía eólica',
  'Energía',
  'wind',
  'Las palas capturan parte de la energía cinética del viento. El generador convierte el giro en electricidad. La velocidad del viento y la ubicación importan tanto como el número de turbinas.',
  'Viento|Rotor|Generador',
)
topic(
  'hydro',
  'Hidroelectricidad',
  'Energía',
  'hydro',
  'El caudal y el desnivel determinan cuánta potencia puede entregar una turbina hidráulica. Los embalses permiten elegir cuándo generar, aunque la sequía reduce el margen.',
  'Agua en altura|Turbina|Electricidad',
)
topic(
  'nuclear',
  'Energía nuclear',
  'Energía',
  'nuclear',
  'La fisión libera calor. En muchas centrales el calor produce vapor que mueve una turbina y un generador. La generación puede mantenerse de día y de noche.',
  'Combustible|Calor y vapor|Electricidad',
)
topic(
  'oil',
  'Petróleo',
  'Energía',
  'oil',
  'Una refinería separa y transforma el crudo en combustibles y materias primas químicas. La producción se expresa aquí por su contenido energético.',
  'Extracción|Refinería|Combustible',
)
topic(
  'gas',
  'Gas natural',
  'Energía',
  'gas',
  'Los gasoductos conectan productores y consumidores por tierra. Para cruzar océanos, el gas puede enfriarse hasta que se vuelve líquido y cabe en mucho menos espacio.',
  'Extracción|Transporte|Calor o electricidad',
)
topic(
  'coal',
  'Carbón',
  'Energía',
  'coal',
  'Las centrales térmicas lo queman para producir vapor. En la siderurgia, el coque obtenido de ciertos carbones ayuda a separar el hierro del oxígeno.',
  'Mina|Coquería|Alto horno',
)
topic(
  'grain',
  'Cereales',
  'Alimentos',
  'grain',
  'Trigo, maíz, arroz y otros granos aportan calorías a las personas y alimento al ganado. La cosecha depende del rendimiento por hectárea y de cuánto terreno se siembra.',
  'Cultivo|Cosecha|Alimento',
)
topic(
  'forest',
  'Bosques',
  'Territorio',
  'tree',
  'Un bosque almacena carbono y regula el ciclo del agua. El porcentaje de superficie forestal permite comparar países de tamaños distintos, aunque no mide por sí solo la biodiversidad.',
  'Árboles|Captura de carbono|Biomasa',
)
topic(
  'mfg',
  'Manufactura',
  'Industria',
  'factory',
  'Las fábricas transforman insumos en productos. El valor agregado descuenta el costo de los insumos intermedios para evitar contarlos dos veces.',
  'Insumos|Transformación|Producto',
)
topic(
  'trade',
  'Comercio',
  'Industria',
  'cargo',
  'Contenedores de dimensiones estándar pasan de un barco a un tren o a un camión sin descargar su contenido. El indicador incluye todos los bienes y servicios exportados, incluso los digitales.',
  'Producción|Transporte|Mercado exterior',
  'exp',
)
topic(
  'research',
  'Investigación',
  'Industria',
  'lab',
  'Laboratorios, universidades y empresas usan recursos para desarrollar conocimiento y probar aplicaciones. El gasto indica el esfuerzo relativo, aunque el resultado puede tardar años.',
  'Hipótesis|Prueba|Aplicación',
)
topic(
  'tour',
  'Turismo',
  'Industria',
  'plane',
  'Las llegadas internacionales cuentan viajes, así que una persona puede aparecer varias veces al año. La serie histórica incluye el impacto de la pandemia.',
  'Viaje|Alojamiento|Servicios',
)
topic(
  'food',
  'Alimentos',
  'Alimentos',
  'food',
  'Los alimentos perecederos necesitan refrigeración durante el transporte. El indicador mide la participación de los alimentos en el valor de las exportaciones de mercancías.',
  'Cosecha|Conservación|Distribución',
)
topic(
  'service',
  'Servicios',
  'Industria',
  'city',
  'Transporte, salud, educación y finanzas generan valor sin fabricar objetos. Las ciudades concentran muchas de estas actividades.',
  'Personas|Conocimiento|Servicios',
)
export function ranking(r, mode = 'prod') {
  if (r.roles) return Object.keys(r.roles).map((k) => [k, null])
  let arr = r.key
    ? all.map((c) => [c.id, val(c, r.key, 2024)])
    : Object.entries(r[mode] || {}).map(([k, v]) => [k, v * (mode === 'geo' ? 1e6 : 1)])
  return arr.filter((x) => C[x[0]] && x[1] != null && x[1] > 0).sort((a, b) => b[1] - a[1])
}
for (let r of Object.values(R)) r.ranks = ranking(r)
const preferred = {
  CHL: ['lithium', 'copper', 'solar'],
  TWN: ['chips', 'solar', 'nuclear'],
  MEX: ['silver', 'mfg', 'oil'],
  ARG: ['lithium', 'grain', 'gas'],
  BOL: ['lithium', 'silver', 'tin'],
  PER: ['copper', 'silver', 'gold'],
  USA: ['chips', 'oil', 'research'],
  NLD: ['chips', 'trade', 'wind'],
  JPN: ['chips', 'iron-steel', 'research'],
  CHN: ['rare-earths', 'chips', 'solar'],
  KOR: ['chips', 'research', 'iron-steel'],
  BRA: ['iron-ore', 'hydro', 'grain'],
  AUS: ['lithium', 'iron-ore', 'coal'],
  DEU: ['mfg', 'wind', 'research'],
  RUS: ['gas', 'oil', 'nuclear'],
  FRA: ['nuclear', 'research', 'grain'],
  COD: ['cobalt', 'copper', 'tin'],
  CAN: ['potash', 'oil', 'hydro'],
  IND: ['iron-steel', 'grain', 'solar'],
  ESP: ['wind', 'solar', 'mfg'],
  SAU: ['oil', 'gas', 'mfg'],
}
export function links(c) {
  let pts = []
  for (let r of Object.values(R)) {
    let idx = r.ranks.findIndex((x) => x[0] === c.id),
      score = 0
    if (r.roles?.[c.id]) score = 98
    if (r.prod?.[c.id]) score = 100 - idx * 3
    if (r.geo?.[c.id] && r.id === 'lithium' && !score) score = 35
    if (r.key && val(c, r.key) > 0) {
      let pk = { solar: 'sun', hydro: 'hydropct', wind: 'windpct', nuclear: 'atompct' }[r.id]
      score =
        (idx === -1 ? 0 : 65 * (1 - idx / r.ranks.length)) + (pk ? Math.min(val(c, pk) || 0, 25) : 0)
      if (year(c, r.key) < 2020) score -= 30
      if (r.key === 'tour') score -= 20
    }
    if (score > 0 || (r.key && val(c, r.key) > 0)) pts.push([r.id, score])
  }
  return [...new Set([...(preferred[c.id] || []), ...pts.sort((a, b) => b[1] - a[1]).map((x) => x[0])])]
    .map((k) => R[k])
    .filter((r) => (r.key ? val(c, r.key) > 0 : true))
}
