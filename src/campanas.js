// Campañas y viajes conocidos que explican por qué cambió el mapa entre dos hitos: 'historia desde hasta'.
// Cada lugar es [nombre, lat, lon, año, 1 si de ahí sale en barco]. Los que no tienen nombre solo guían la
// línea por la costa, un río o un paso; año 0 significa que la fuente no lo dice.
// «ajena» marca a quien avanza sobre el imperio que se está contando.
export const campañas = {
  'mongol 1206 1215': [
    {
      nombre: 'Gengis Kan contra los Jin, 1211–1215',
      tropa: 'caballo',
      fuente: ['Wikipedia · Conquista de los Jin', 'https://en.wikipedia.org/wiki/Mongol_conquest_of_the_Jin_dynasty'],
      lugares: [
        ['', 48.9, 111.4], ['', 46.6, 110.6], ['', 43.4, 113.2],
        ['Yehuling', 41.1, 114.72, 1211], ['Paso de Juyong', 40.29, 116.07, 1211], ['Zhongdu, sin tomarla', 39.88, 116.35, 1211],
        ['Datong', 40.08, 113.3, 1212], ['Paso de Zijing', 39.43, 115.17, 1213], ['Zhongdu', 39.88, 116.35, 1215],
      ],
    },
  ],
  'mongol 1215 1220': [
    {
      nombre: 'Gengis Kan en Corasmia, 1219–1220',
      tropa: 'caballo',
      fuente: ['Wikipedia · Invasión de Corasmia', 'https://en.wikipedia.org/wiki/Mongol_invasion_of_the_Khwarazmian_Empire'],
      lugares: [
        ['', 47.2, 102.8], ['', 47.7, 92], ['', 46.4, 83], ['', 43.6, 76],
        ['Otrar', 42.85, 68.3, 1219], ['Desierto de Kyzylkum', 41.2, 65.6], ['Bujará', 39.77, 64.42, 1220],
        ['Samarcanda', 39.65, 66.96, 1220],
      ],
    },
  ],
  'mongol 1220 1227': [
    {
      nombre: 'Jebe y Subutai rodean el Caspio, 1220–1223',
      tropa: 'caballo',
      fuente: ['Wikipedia · Batalla del Kalka', 'https://en.wikipedia.org/wiki/Battle_of_the_Kalka_River'],
      lugares: [
        ['', 39.65, 66.96], ['', 36.2, 58.8],
        ['Rey', 35.59, 51.44], ['Hamadán', 34.8, 48.51], ['Tabriz', 38.08, 46.29], ['Georgia, río Kurá', 41.4, 45.1, 1221],
        ['Maragha', 37.39, 46.24, 1221], ['Derbent', 42.06, 48.29], ['', 43.9, 46.3], ['', 45.5, 41.5], ['', 47.35, 39.3],
        ['', 47.45, 38], ['', 46.8, 35.5], ['', 46.15, 33.7], ['', 45.25, 34.3], ['Sudak, Crimea', 44.85, 34.97], ['', 45.7, 34.6],
        ['', 46.6, 35.4], ['Río Kalka', 47.25, 37.5, 1223], ['Río Volga', 48.7, 44.5, 1223],
      ],
    },
    {
      nombre: 'Última campaña de Gengis Kan: Xi Xia, 1226–1227',
      tropa: 'caballo',
      fuente: ['Wikipedia · Conquista de Xi Xia', 'https://en.wikipedia.org/wiki/Mongol_conquest_of_Western_Xia'],
      lugares: [
        ['', 47.2, 102.8], ['', 43.2, 101.2],
        ['Suzhou, hoy Jiuquan', 39.74, 98.51, 1226], ['Ganzhou, hoy Zhangye', 38.93, 100.45, 1226],
        ['Liangzhou, hoy Wuwei', 37.93, 102.64, 1226], ['Lingwu', 38.1, 106.34, 1226], ['Yinchuan', 38.47, 106.27, 1227],
      ],
    },
  ],
  'mongol 1227 1234': [
    {
      nombre: 'Ögödei y Tolui acaban con los Jin, 1231–1234',
      tropa: 'caballo',
      fuente: ['Wikipedia · Conquista de los Jin', 'https://en.wikipedia.org/wiki/Mongol_conquest_of_the_Jin_dynasty'],
      lugares: [
        ['', 46.8, 104.5], ['', 41, 108.4], ['', 37.4, 108.2],
        ['Fengxiang', 34.52, 107.4, 1231], ['Dengzhou', 32.69, 112.09], ['Sanfengshan, Junzhou', 34.15, 113.47, 1232],
        ['Kaifeng', 34.8, 114.31, 1232], ['Caizhou', 33, 114.36, 1234],
      ],
    },
  ],
  'mongol 1234 1240': [
    {
      nombre: 'Batu y Subutai en la Rus, 1236–1240',
      tropa: 'caballo',
      fuente: ['Wikipedia · Invasión de la Rus', 'https://en.wikipedia.org/wiki/Mongol_invasion_of_Kievan_Rus%27'],
      lugares: [
        ['Bolgar, en el Volga', 54.98, 49.06, 1236], ['Riazán', 54.4, 40.44, 1237], ['Kolomna', 55.1, 38.77, 1238],
        ['Moscú', 55.75, 37.62, 1238], ['Vladímir', 56.13, 40.41, 1238], ['Torzhok', 57.04, 34.96, 1238],
        ['Kozelsk', 54.04, 35.78, 1238], ['Chernígov', 51.49, 31.29, 1239], ['Kyiv', 50.45, 30.52, 1240],
      ],
    },
  ],
  'mongol 1240 1258': [
    {
      nombre: 'Hülegü: de Samarcanda a Bagdad, 1255–1258',
      tropa: 'caballo',
      fuente: ['Wikipedia · Asedio de Bagdad', 'https://en.wikipedia.org/wiki/Siege_of_Baghdad'],
      lugares: [
        ['Samarcanda', 39.65, 66.96, 1255], ['Kish', 39.05, 66.83, 1255], ['Tus', 36.48, 59.52, 1256], ['Bistam', 36.49, 55],
        ['Rey', 35.59, 51.44, 1256], ['Alamut', 36.44, 50.59, 1256], ['Hamadán', 34.8, 48.51, 1257], ['Kermanshah', 34.31, 47.07, 1257],
        ['Bagdad', 33.32, 44.37, 1258],
      ],
    },
  ],
  'mongol 1260 1279': [
    {
      nombre: 'Kubilai contra los Song: hasta Lin’an, 1273–1276',
      tropa: 'pie',
      fuente: ['Wikipedia · Conquista de los Song', 'https://en.wikipedia.org/wiki/Mongol_conquest_of_the_Song_dynasty'],
      lugares: [
        ['Xiangyang', 32.01, 112.12, 1273, 1], ['', 30.55, 114.3, 0, 1], ['', 29.75, 116.05, 0, 1],
        ['Jiankang, hoy Nankín', 32.05, 118.77], ['Changzhou', 31.78, 119.97, 1275], ['Lin’an, hoy Hangzhou', 30.25, 120.17, 1276],
      ],
    },
    {
      nombre: 'La última corte Song huye por mar, 1277–1279',
      ajena: '#a9cfe6',
      traje: 'han',
      tropa: 'pie',
      fuente: ['Wikipedia · Batalla de Yamen', 'https://en.wikipedia.org/wiki/Battle_of_Yamen'],
      lugares: [
        ['Fuzhou', 26.07, 119.3, 1277, 1], ['', 25.95, 119.75, 0, 1], ['', 25.05, 119.55, 0, 1], ['', 24.6, 118.95, 0, 1],
        ['Quanzhou', 24.87, 118.68, 1277, 1], ['', 24.35, 118.75, 0, 1], ['', 22.6, 115.9, 0, 1], ['', 22.1, 114.4, 0, 1],
        ['Isla de Lantau', 22.27, 114, 0, 1], ['', 22.05, 113.75, 0, 1], ['', 21.9, 113.25, 0, 1], ['Yamen', 22.27, 113.08, 1279],
      ],
    },
  ],
  'romano -400 -146': [
    {
      nombre: 'Escipión en Hispania, 209–206 a. C.',
      tropa: 'pie',
      fuente: ['Wikipedia · Escipión Africano', 'https://en.wikipedia.org/wiki/Scipio_Africanus'],
      lugares: [
        ['Cartago Nova', 37.6, -0.98, -209], ['Baecula', 38.03, -3.1, -208], ['Ilipa', 37.52, -5.98, -206],
      ],
    },
    {
      nombre: 'Escipión cruza a África, 204–202 a. C.',
      tropa: 'pie',
      fuente: ['Wikipedia · Batalla de Zama', 'https://en.wikipedia.org/wiki/Battle_of_Zama'],
      lugares: [
        ['Sicilia', 37.8, 12.43, -204, 1], ['', 37.55, 11.6, 0, 1], ['', 37.3, 10.7, 0, 1], ['Cabo Farina', 37.18, 10.25, -204],
        ['Útica', 37.06, 10.06, -204], ['Grandes Llanuras', 36.6, 8.95, -203], ['Zama', 36.3, 9.45, -202],
      ],
    },
  ],
  'romano -146 -30': [
    {
      nombre: 'Julio César en la Galia, 58–52 a. C.',
      tropa: 'pie',
      fuente: ['Wikipedia · Guerra de las Galias', 'https://en.wikipedia.org/wiki/Gallic_Wars'],
      lugares: [
        ['Ginebra', 46.2, 6.15, -58], ['Bibracte', 46.92, 4.04, -58], ['Vesontio, hoy Besanzón', 47.24, 6.02, -58],
        ['Agedincum, hoy Sens', 48.2, 3.28, -52], ['Avárico, hoy Bourges', 47.08, 2.4, -52], ['Gergovia', 45.71, 3.12, -52],
        ['Alesia', 47.54, 4.5, -52],
      ],
    },
    {
      nombre: 'Octavio rodea por Asia hasta Alejandría, 30 a. C.',
      tropa: 'pie',
      fuente: ['Dion Casio, libro 51', 'https://lexundria.com/dio/51.1-51.10/cy'],
      lugares: [
        ['Brindisi', 40.63, 17.94, -30, 1], ['', 40.55, 18.4, 0, 1], ['', 39.6, 19.2, 0, 1], ['', 38.35, 20.3, 0, 1],
        ['', 38.25, 21.2, 0, 1], ['', 38.34, 21.75, 0, 1], ['', 38.2, 22.5, 0, 1], ['Istmo de Corinto', 37.93, 22.98, 0, 1],
        ['', 37.8, 23.25, 0, 1], ['', 37.45, 23.8, 0, 1], ['', 37.55, 25.15, 0, 1], ['', 38.1, 26.1, 0, 1], ['', 38.3, 26.2, 0, 1],
        ['', 38.62, 26.4, 0, 1], ['', 38.6, 26.75, 0, 1], ['', 38.45, 26.85, 0, 1], ['Asia, costa egea', 38.42, 27.15], ['', 38.4, 30.5],
        ['', 37.8, 32.6], ['', 37.15, 34.8], ['', 36.85, 36.25], ['Siria', 35.9, 36.4], ['', 34.8, 36.1], ['', 33.3, 35.35],
        ['', 32.4, 35], ['', 31.5, 34.5], ['', 31.17, 34.05], ['', 31.05, 33.3], ['Pelusio', 31.04, 32.55, -30],
        ['Alejandría', 31.2, 29.92, -30],
      ],
    },
  ],
  'romano -27 43': [
    {
      nombre: 'El emperador Claudio viaja a Britania, 43 d. C.',
      tropa: 'pie',
      fuente: ['Dion Casio, libro 60', 'https://lexundria.com/dio/60.19-60.22/cy'],
      lugares: [
        ['Ostia', 41.75, 12.25, 43, 1], ['', 41.9, 11.5, 0, 1], ['', 42.55, 10.7, 0, 1], ['', 42.95, 10.45, 0, 1], ['', 43.5, 9.6, 0, 1],
        ['', 43.3, 8, 0, 1], ['', 42.9, 6.5, 0, 1], ['', 43.1, 5.4, 0, 1], ['Massilia, hoy Marsella', 43.3, 5.37, 43],
        ['Gesoriaco, hoy Boulogne', 50.73, 1.61, 43, 1], ['', 50.95, 1.45, 0, 1], ['', 51.25, 1.55, 0, 1], ['', 51.47, 1.5, 0, 1],
        ['', 51.52, 0.9, 0, 1], ['Río Támesis', 51.46, 0.4, 43], ['Camulodunum', 51.89, 0.9, 43],
      ],
    },
    {
      nombre: 'Las legiones de Aulo Plaucio, 43 d. C.',
      tropa: 'pie',
      fuente: ['Wikipedia · Conquista de Britania', 'https://en.wikipedia.org/wiki/Roman_conquest_of_Britain'],
      lugares: [
        ['Boulogne', 50.73, 1.61, 43, 1], ['', 50.95, 1.45, 0, 1], ['', 51.2, 1.5, 0, 1], ['Richborough', 51.29, 1.33, 43],
        ['Río Medway', 51.39, 0.5, 43], ['Río Támesis', 51.46, 0.4, 43], ['Camulodunum', 51.89, 0.9, 43],
      ],
    },
  ],
  'romano 43 117': [
    {
      nombre: 'Trajano en Dacia, 101–102',
      tropa: 'pie',
      fuente: ['Wikipedia · Primera guerra dácica', 'https://en.wikipedia.org/wiki/Trajan%27s_First_Dacian_War'],
      lugares: [
        ['Viminacium', 44.74, 21.22, 101], ['Lederata', 44.81, 21.33, 101], ['Berzobis', 45.42, 21.62, 101],
        ['Aizis', 45.49, 21.85, 101], ['Tibiscum', 45.47, 22.19, 101], ['Tapae', 45.51, 22.68, 101],
        ['Sarmizegetusa', 45.62, 23.31, 102],
      ],
    },
    {
      nombre: 'Trajano en Oriente, 114–116',
      tropa: 'pie',
      fuente: ['Wikipedia · Campaña parta de Trajano', 'https://en.wikipedia.org/wiki/Trajan%27s_Parthian_campaign'],
      lugares: [
        ['Antioquía', 36.2, 36.16, 114], ['Nísibis', 37.07, 41.21, 115], ['Dura Europos', 34.75, 40.73, 116, 1],
        ['Ctesifonte', 33.09, 44.58, 116, 1], ['Cárax, golfo Pérsico', 30.89, 47.58, 116, 1], ['Babilonia', 32.54, 44.42, 116],
      ],
    },
  ],
  'otomano 1326 1453': [
    {
      nombre: 'De Bursa a Constantinopla, 1326–1453',
      tropa: 'pie',
      fuente: ['Wikipedia · Auge del Imperio otomano', 'https://en.wikipedia.org/wiki/Rise_of_the_Ottoman_Empire'],
      lugares: [
        ['Bursa', 40.18, 29.06, 1326], ['Nicea, hoy İznik', 40.43, 29.72, 1331], ['', 40.2, 28.8], ['', 40.1, 27.5],
        ['', 40.33, 26.72, 0, 1], ['Galípoli', 40.41, 26.67, 1354], ['Edirne', 41.68, 26.56, 1362], ['Kosovo', 42.7, 21.1, 1389],
        ['Nicópolis', 43.7, 24.9, 1396], ['Varna', 43.22, 27.92, 1444], ['', 42.45, 27.3], ['', 41.7, 27.5], ['', 41.15, 28.4],
        ['Constantinopla', 41.01, 28.98, 1453],
      ],
    },
  ],
  'otomano 1453 1517': [
    {
      nombre: 'Selim I contra los safávidas, 1514',
      tropa: 'caballo',
      fuente: ['Wikipedia en turco · Çaldıran', 'https://tr.wikipedia.org/wiki/%C3%87ald%C4%B1ran_Muharebesi'],
      lugares: [
        ['Estambul', 41.01, 28.98, 1514], ['Çaldıran', 39.09, 44.33, 1514], ['Tabriz', 38.08, 46.29, 1514],
      ],
    },
    {
      nombre: 'Selim I contra los mamelucos, 1516–1517',
      tropa: 'caballo',
      fuente: ['Wikipedia · Selim I', 'https://en.wikipedia.org/wiki/Selim_I'],
      lugares: [
        ['Marj Dabiq', 36.55, 37.28, 1516], ['Alepo', 36.2, 37.16, 1516], ['Damasco', 33.51, 36.31, 1516], ['Gaza', 31.5, 34.47, 1516],
        ['', 31.15, 34], ['', 31, 33.2], ['', 30.8, 32.3], ['Ridaniya', 30.12, 31.33, 1517], ['El Cairo', 30.04, 31.24, 1517],
      ],
    },
  ],
  'otomano 1526 1683': [
    {
      nombre: 'Ibrahim Pachá y Solimán toman Bagdad, 1534',
      tropa: 'caballo',
      fuente: ['Wikipedia · Guerra otomano-safávida', 'https://en.wikipedia.org/wiki/Ottoman%E2%80%93Safavid_War_(1532%E2%80%931555)'],
      lugares: [
        ['Bitlis', 38.4, 42.11], ['Tabriz', 38.08, 46.29, 1534], ['Bagdad', 33.32, 44.37, 1534],
      ],
    },
    {
      nombre: 'Kara Mustafá marcha a Viena, 1683',
      tropa: 'caballo',
      fuente: ['Wikipedia · Batalla de Viena', 'https://en.wikipedia.org/wiki/Battle_of_Vienna'],
      lugares: [
        ['Edirne', 41.68, 26.56, 1683], ['Belgrado', 44.82, 20.45, 1683], ['Győr', 47.69, 17.63, 1683],
        ['Viena, sin tomarla', 48.21, 16.37, 1683],
      ],
    },
  ],
  'espanol 1492 1521': [
    {
      nombre: 'Primer viaje de Colón, 1492',
      tropa: 'pie',
      fuente: ['Wikipedia · Viajes de Colón', 'https://en.wikipedia.org/wiki/Voyages_of_Christopher_Columbus'],
      lugares: [
        ['Palos', 37.23, -6.89, 1492, 1], ['', 36.95, -6.95, 0, 1], ['', 33, -11, 0, 1], ['', 28.2, -14.8, 0, 1],
        ['', 27.55, -15.3, 0, 1], ['', 27.6, -16.9, 0, 1], ['La Gomera', 28.09, -17.11, 1492, 1], ['', 28.1, -17.6, 0, 1],
        ['', 28.1, -30, 0, 1], ['', 27, -50, 0, 1], ['', 25.2, -67, 0, 1], ['Guanahaní', 24.05, -74.5, 1492, 1],
        ['', 23.9, -74.75, 0, 1], ['', 22.95, -75.35, 0, 1], ['', 21.4, -75.95, 0, 1], ['Cuba', 21.08, -76.02, 1492, 1],
        ['', 21.35, -75.7, 0, 1], ['', 20.9, -74.6, 0, 1], ['', 20.15, -73.9, 0, 1], ['', 19.95, -73.2, 0, 1], ['', 19.95, -72.4, 0, 1],
        ['La Española', 19.73, -72.2, 1492],
      ],
    },
    {
      nombre: 'Hernán Cortés rumbo a Tenochtitlan, 1518–1519',
      tropa: 'pie',
      fuente: ['Larousse · Hernán Cortés', 'https://www.larousse.fr/encyclopedie/personnage/Hern%C3%A1n_Cort%C3%A9s/114777'],
      lugares: [
        ['Santiago de Cuba', 20.02, -75.83, 1518, 1], ['', 19.9, -75.9, 0, 1], ['', 19.65, -77, 0, 1], ['', 19.7, -77.9, 0, 1],
        ['', 20.7, -79.3, 0, 1], ['', 21.5, -80, 0, 1], ['Trinidad', 21.8, -79.98, 0, 1], ['', 21.5, -80.1, 0, 1],
        ['', 21.2, -81.5, 0, 1], ['', 21.15, -83.2, 0, 1], ['', 20.9, -86.5, 0, 1], ['Cozumel', 20.5, -86.9, 1519, 1],
        ['', 20.75, -86.7, 0, 1], ['', 21.7, -86.45, 0, 1], ['', 21.95, -87.4, 0, 1], ['', 21.3, -90.6, 0, 1], ['', 19.8, -91.4, 0, 1],
        ['', 18.9, -92.3, 0, 1], ['Tabasco', 18.53, -92.65, 1519, 1], ['', 18.75, -92.8, 0, 1], ['', 18.75, -94.6, 0, 1],
        ['', 19.05, -95.8, 0, 1], ['Veracruz', 19.21, -96.13, 1519], ['Tlaxcala', 19.32, -98.24, 1519], ['Cholula', 19.06, -98.31, 1519],
        ['Tenochtitlan', 19.43, -99.13, 1519],
      ],
    },
  ],
  'espanol 1521 1533': [
    {
      nombre: 'Francisco Pizarro, de Panamá al Cusco, 1531–1533',
      tropa: 'pie',
      fuente: ['Encyclopædia Universalis · Pizarro', 'https://www.universalis.fr/encyclopedie/francisco-pizarro/3-la-conquete-de-l-empire-incaique-1531-1535/'],
      lugares: [
        ['Panamá', 8.95, -79.55, 1531, 1], ['', 8.4, -79.4, 0, 1], ['', 7, -79.4, 0, 1], ['', 4, -78.8, 0, 1], ['', 1.5, -80, 0, 1],
        ['', 0, -80.9, 0, 1], ['', -1.2, -81.3, 0, 1], ['', -2.5, -81.3, 0, 1], ['', -3.3, -80.8, 0, 1], ['Tumbes', -3.57, -80.46, 1531],
        ['San Miguel de Piura', -4.88, -80.8, 1532], ['Cajamarca', -7.16, -78.51, 1532], ['Jauja', -11.78, -75.5, 1533],
        ['Cusco', -13.52, -71.97, 1533],
      ],
    },
  ],
  'espanol 1533 1545': [
    {
      nombre: 'Los Pizarro hacia Charcas y Potosí, 1538–1545',
      tropa: 'pie',
      fuente: ['CEMCA · OpenEdition', 'https://books.openedition.org/cemca/6330?lang=en'],
      lugares: [
        ['Cusco', -13.52, -71.97, 1538], ['El Collao', -15.84, -70.02, 1538], ['La Plata, hoy Sucre', -19.05, -65.26],
        ['Potosí', -19.59, -65.75, 1545],
      ],
    },
    {
      nombre: 'Belalcázar marcha a Quito, 1534',
      tropa: 'caballo',
      fuente: ['Historia del Nuevo Mundo · Quito', 'https://www.historiadelnuevomundo.com/la-conquista-del-peru-vi-quito/'],
      lugares: [
        ['San Miguel de Piura', -4.88, -80.8, 1534], ['Tiocajas', -2.05, -78.72, 1534], ['Riobamba', -1.7, -78.77, 1534],
        ['Quito', -0.22, -78.51, 1534],
      ],
    },
  ],
  'espanol 1545 1571': [
    {
      nombre: 'Legazpi cruza el Pacífico, 1564–1571',
      tropa: 'pie',
      fuente: ['Guampedia · Legazpi', 'https://www.guampedia.com/miguel-lopez-de-legazpi/'],
      lugares: [
        ['Barra de Navidad', 19.2, -104.68, 1564, 1], ['', 18.9, -105.2, 0, 1], ['', 14, -118, 0, 1], ['', 10, -140, 0, 1],
        ['', 9.8, -165, 0, 1], ['', 10.2, -179.9, 0, 1], ['', 10.5, 179.9, 0, 1], ['', 12.8, 155, 0, 1], ['Guam', 13.3, 144.65, 1565, 1],
        ['', 12.5, 135, 0, 1], ['', 10.8, 126.6, 0, 1], ['', 10.35, 125.75, 0, 1], ['', 10.1, 125.33, 0, 1], ['', 9.75, 125.35, 0, 1],
        ['', 9.75, 124.8, 0, 1], ['', 10.25, 124.6, 0, 1], ['', 10.35, 124.1, 0, 1], ['Cebú', 10.29, 123.91, 1565, 1],
        ['', 10.75, 124.2, 0, 1], ['', 11.4, 124.2, 0, 1], ['', 11.5, 123.6, 0, 1], ['', 12, 122.85, 0, 1], ['', 12.9, 121.75, 0, 1],
        ['', 13.55, 121.1, 0, 1], ['', 13.75, 120.45, 0, 1], ['', 14.3, 120.5, 0, 1], ['Manila', 14.59, 120.97, 1571],
      ],
    },
    {
      nombre: 'El tornaviaje de Urdaneta a Acapulco, 1565',
      tropa: 'pie',
      fuente: ['ANU Press · El regreso logrado', 'https://press-files.anu.edu.au/downloads/press/p66561/mobile/ch04s07.html'],
      lugares: [
        ['Cebú', 10.29, 123.91, 1565, 1], ['', 10.6, 124.1, 0, 1], ['', 11.4, 124.05, 0, 1], ['', 12.1, 124.1, 0, 1],
        ['', 12.55, 124.1, 0, 1], ['', 12.8, 124.6, 0, 1], ['', 16, 128, 0, 1], ['', 27, 138, 0, 1], ['', 35, 150, 0, 1],
        ['', 39.5, 165, 0, 1], ['', 39.5, 179.9, 0, 1], ['', 39.5, -179.9, 0, 1], ['', 39.5, -150, 0, 1], ['', 37.5, -130, 0, 1],
        ['Isla de San Miguel', 34.08, -120.45, 1565, 1], ['', 32.5, -119.8, 0, 1], ['', 28.5, -116.5, 0, 1], ['', 24, -113, 0, 1],
        ['', 20, -107.5, 0, 1], ['', 17.5, -103, 0, 1], ['', 16.6, -100.2, 0, 1], ['Acapulco', 16.84, -99.91, 1565],
      ],
    },
  ],
  'espanol 1571 1800': [
    {
      nombre: 'Portolá y Serra en California, 1769–1770',
      tropa: 'caballo',
      fuente: ['Wikipedia · Expedición de Portolá', 'https://en.wikipedia.org/wiki/Portol%C3%A1_expedition'],
      lugares: [
        ['Loreto', 26.01, -111.34, 1769], ['Velicatá', 29.97, -115.24, 1769], ['San Diego', 32.76, -117.15, 1769], ['', 33.3, -117.3],
        ['', 34.05, -118.2], ['', 34.35, -119.1], ['', 34.52, -120.2], ['', 35.28, -120.65], ['', 36.1, -121.1],
        ['Monterrey', 36.6, -121.89, 1770],
      ],
    },
  ],
  'britanico 1607 1757': [
    {
      nombre: 'Robert Clive, de Madrás a Plassey, 1756–1757',
      tropa: 'pie',
      fuente: ['Wikipedia · Batalla de Plassey', 'https://en.wikipedia.org/wiki/Battle_of_Plassey'],
      lugares: [
        ['Madrás', 13.08, 80.29, 1756, 1], ['', 13.5, 81.5, 0, 1], ['', 17, 85, 0, 1], ['', 20.5, 88, 0, 1], ['', 21.55, 88.05, 0, 1],
        ['Falta', 22.29, 88.1, 1756], ['Budge Budge', 22.48, 88.17, 1756], ['Calcuta', 22.57, 88.35, 1757],
        ['Chandernagor', 22.87, 88.37, 1757], ['Katwa', 23.65, 88.13, 1757], ['Plassey', 23.8, 88.25, 1757],
      ],
    },
  ],
  'britanico 1783 1858': [
    {
      nombre: 'La Primera Flota llega a Australia, 1787–1788',
      tropa: 'pie',
      fuente: ['Wikipedia · First Fleet', 'https://en.wikipedia.org/wiki/First_Fleet'],
      lugares: [
        ['Portsmouth', 50.8, -1.11, 1787, 1], ['', 50.72, -1, 0, 1], ['', 50.45, -1.1, 0, 1], ['', 49.3, -5.5, 0, 1],
        ['', 44, -10.5, 0, 1], ['', 33, -15, 0, 1], ['', 28.7, -15.95, 0, 1], ['Santa Cruz de Tenerife', 28.47, -16.24, 1787, 1],
        ['', 27.6, -16, 0, 1], ['', 26.8, -18.2, 0, 1], ['', 14, -27, 0, 1], ['', 0, -28.5, 0, 1], ['', -10, -32, 0, 1],
        ['', -20, -37, 0, 1], ['', -23.4, -41.8, 0, 1], ['Río de Janeiro', -22.92, -43.16, 1787, 1], ['', -23.6, -43, 0, 1],
        ['', -33, -20, 0, 1], ['', -35, 8, 0, 1], ['Ciudad del Cabo', -33.91, 18.43, 1787, 1], ['', -34, 18, 0, 1],
        ['', -36.5, 19.5, 0, 1], ['', -40, 50, 0, 1], ['', -41.5, 90, 0, 1], ['', -43.5, 130, 0, 1], ['', -44.6, 147, 0, 1],
        ['', -42.5, 150, 0, 1], ['', -36, 151.3, 0, 1], ['Bahía Botany', -34, 151.22, 1788, 1], ['', -34.05, 151.35, 0, 1],
        ['', -33.83, 151.33, 0, 1], ['Sídney', -33.86, 151.21, 1788],
      ],
    },
  ],
  'persa -550 -539': [
    {
      nombre: 'Ciro contra Lidia, 550–546 a. C.',
      tropa: 'caballo',
      fuente: ['Wikipedia · Ciro el Grande', 'https://en.wikipedia.org/wiki/Cyrus_the_Great'],
      lugares: [
        ['Ecbatana', 34.8, 48.51, -550], ['Pteria', 39.75, 35.06], ['Río Halis', 39.75, 33.45], ['Sardes', 38.49, 28.04, -546],
      ],
    },
    {
      nombre: 'Ciro toma Babilonia, 539 a. C.',
      tropa: 'pie',
      fuente: ['Wikipedia · Batalla de Opis', 'https://en.wikipedia.org/wiki/Battle_of_Opis'],
      lugares: [
        ['', 34.8, 48.51], ['', 34.5, 46.6],
        ['Opis', 33.18, 44.7, -539], ['Sippar', 33.06, 44.25, -539], ['Babilonia', 32.54, 44.42, -539],
      ],
    },
  ],
  'persa -539 -525': [
    {
      nombre: 'Cambises entra en Egipto, 525 a. C.',
      tropa: 'pie',
      fuente: ['Livius · Cambises II', 'https://www.livius.org/articles/person/cambyses-ii/'],
      lugares: [
        ['Gaza', 31.5, 34.47, -525], ['', 31.15, 34], ['', 31.02, 33.2], ['Pelusio', 31.04, 32.55, -525], ['Menfis', 29.85, 31.25, -525],
      ],
    },
  ],
  'persa -480 -331': [
    {
      nombre: 'Alejandro Magno entra en Persia, 334–330 a. C.',
      ajena: '#84d6fd',
      traje: 'grecia',
      tropa: 'caballo',
      fuente: ['Livius · Cronología de Alejandro', 'https://www.livius.org/articles/person/alexander-the-great/alexander-the-great-5/'],
      lugares: [
        ['Gránico', 40.3, 27.3, -334], ['Gordio', 39.65, 31.98, -333], ['Issos', 36.85, 36.2, -333], ['', 36.3, 36.25],
        ['', 35.2, 36.05], ['', 34.4, 36], ['Tiro', 33.27, 35.22, -332], ['', 32.45, 35], ['', 31.5, 34.5], ['', 31.17, 34.05],
        ['', 31.05, 33.3], ['', 30.95, 32.6], ['Menfis', 29.85, 31.25, -331], ['', 30.95, 32.6], ['', 31.05, 33.3], ['', 31.17, 34.05],
        ['', 31.5, 34.5], ['', 32.45, 35.05], ['', 33.4, 35.7], ['', 35.9, 38.3], ['', 36.9, 40.5], ['Gaugamela', 36.36, 43.3, -331],
        ['Babilonia', 32.54, 44.42, -331], ['Susa', 32.19, 48.26, -331], ['Persépolis', 29.94, 52.89, -330],
      ],
    },
  ],
  'mexica 1428 1500': [
    {
      nombre: 'Ahuízotl hacia el istmo y el Soconusco, 1497',
      tropa: 'pie',
      fuente: ['Wikipedia · Cosijoeza', 'https://es.wikipedia.org/wiki/Cosijoeza'],
      lugares: [
        ['', 19.43, -99.13], ['', 18.4, -97.4],
        ['Huaxyácac', 17.07, -96.72, 1497], ['Mitla', 16.93, -96.36], ['Istmo de Tehuantepec', 16.32, -95.24], ['', 16.45, -94.35],
        ['', 15.95, -93.5], ['Xoconochco', 15.34, -92.67],
      ],
    },
    {
      nombre: 'Moctezuma Ilhuicamina hacia el Golfo',
      tropa: 'pie',
      fuente: ['Wikipedia · Moctezuma I', 'https://en.wikipedia.org/wiki/Moctezuma_I'],
      lugares: [
        ['', 19.43, -99.13], ['', 19.05, -98.2],
        ['Ahuilizapan, hoy Orizaba', 18.85, -97.1], ['Cuetlaxtlan, hoy Cotaxtla', 18.83, -96.4], ['Cosamaloapan', 18.37, -95.8],
      ],
    },
  ],
  'inca 1438 1470': [
    {
      nombre: 'Túpac Yupanqui, del Cusco a Chan Chan',
      tropa: 'pie',
      fuente: ['Wikipedia · Túpac Yupanqui', 'https://es.wikipedia.org/wiki/T%C3%BApac_Yupanqui'],
      lugares: [
        ['Cusco', -13.52, -71.97], ['Jauja', -11.78, -75.5], ['Cajamarca', -7.16, -78.51], ['Chan Chan', -8.11, -79.07],
      ],
    },
  ],
  'inca 1470 1500': [
    {
      nombre: 'Túpac Yupanqui, hacia Tomebamba y Quito',
      tropa: 'pie',
      fuente: ['Wikipedia · Túpac Yupanqui', 'https://es.wikipedia.org/wiki/T%C3%BApac_Yupanqui'],
      lugares: [
        ['Cusco', -13.52, -71.97], ['Huancabamba', -5.24, -79.45], ['Tomebamba', -2.9, -79], ['Quito', -0.22, -78.51],
      ],
    },
    {
      nombre: 'Los incas hacia Chile, hasta el río Maule',
      tropa: 'pie',
      fuente: ['Wikipedia · Batalla del Maule', 'https://en.wikipedia.org/wiki/Battle_of_the_Maule'],
      lugares: [
        ['', -13.52, -71.97], ['', -19, -69], ['', -23.4, -68.3],
        ['Copiapó', -27.37, -70.33], ['Coquimbo', -29.95, -71.3], ['Valle del Aconcagua', -32.88, -71.25],
        ['Valle del Maipo', -33.6, -70.7], ['Río Maule', -35.57, -71.7],
      ],
    },
  ],
  'mali 1235 1324': [
    {
      nombre: 'Peregrinación de Mansa Musa a La Meca, 1324',
      tropa: 'camello',
      fuente: ['About Islam, con datos de N. Levtzion', 'https://aboutislam.net/family-life/culture/historic-hajj-mansa-musa-king-mali/'],
      lugares: [
        ['Méma', 15.3, -5.3], ['Walata', 17.3, -7.03], ['Taghaza', 23.6, -5], ['Tuat', 27.87, -0.29], ['El Cairo', 30.04, 31.24, 1324],
        ['', 29.95, 32.6], ['', 29.55, 35.05], ['Medina', 24.47, 39.61], ['La Meca', 21.42, 39.83, 1324],
      ],
    },
  ],
  'egipto -2550 -1457': [
    {
      nombre: 'Tutmosis III marcha a Megido, 1457 a. C.',
      tropa: 'carro',
      fuente: ['Wikipedia · Batalla de Megido', 'https://en.wikipedia.org/wiki/Battle_of_Megiddo_(15th_century_BC)'],
      lugares: [
        ['Tjaru', 30.86, 32.35], ['', 31.02, 33.2], ['', 31.15, 34], ['Gaza', 31.5, 34.47], ['Yehem', 32.4, 35.04],
        ['Aruna', 32.5, 35.08], ['Megido', 32.59, 35.18, -1457],
      ],
    },
    {
      nombre: 'Tutmosis I sube por el Nilo hasta Kurgus',
      tropa: 'pie',
      fuente: ['Wikipedia · Tutmosis I', 'https://en.wikipedia.org/wiki/Thutmose_I'],
      lugares: [
        ['Primera catarata', 24.07, 32.88, 0, 1], ['', 22.85, 32.4, 0, 1], ['Buhen', 21.92, 31.28, 0, 1], ['', 20.8, 30.33, 0, 1],
        ['Tombos', 19.71, 30.39, 0, 1], ['', 18.2, 30.75, 0, 1], ['', 18.05, 31.2, 0, 1], ['', 18.53, 31.83, 0, 1],
        ['', 19.1, 32.45, 0, 1], ['', 19.53, 33.32, 0, 1], ['Kurgus', 19.23, 33.48],
      ],
    },
  ],
  'han -138 -111': [
    {
      nombre: 'Yang Pu contra Nanyue, 112–111 a. C.',
      tropa: 'pie',
      fuente: ['Shiji (Memorias históricas), cap. 113', 'https://zh.wikisource.org/wiki/%E5%8F%B2%E8%A8%98/%E5%8D%B7113'],
      lugares: [
        ['Yuzhang, hoy Nanchang', 28.68, 115.89, -112, 1], ['Hengpu', 25.3, 114.3, 0, 1], ['Xunxia', 24.05, 113.25, -111, 1],
        ['Shimen', 23.19, 113.19, -111, 1], ['Panyu, hoy Cantón', 23.13, 113.27, -111],
      ],
    },
    {
      nombre: 'Huo Qubing y el corredor de Hexi, 121–111 a. C.',
      tropa: 'caballo',
      fuente: ['Wikipedia · Guerras Han-Xiongnu', 'https://en.wikipedia.org/wiki/Han%E2%80%93Xiongnu_Wars'],
      lugares: [
        ['Longxi', 35.38, 103.86, -121], ['Wuwei', 37.93, 102.64], ['Montes Yanzhi', 38.45, 101.3, -121], ['Zhangye', 38.93, 100.45],
        ['Jiuquan', 39.74, 98.51], ['Dunhuang', 40.14, 94.66, -111],
      ],
    },
  ],
  'mexica 1500 1519': [
    {
      nombre: 'Hernán Cortés, de Veracruz a Tenochtitlan, 1519',
      ajena: '#ffd9a6',
      traje: 'espanol',
      tropa: 'pie',
      fuente: ['Larousse · Hernán Cortés', 'https://www.larousse.fr/encyclopedie/personnage/Hern%C3%A1n_Cort%C3%A9s/114777'],
      lugares: [['Veracruz', 19.21, -96.13, 1519], ['Tlaxcala', 19.32, -98.24, 1519], ['Cholula', 19.06, -98.31, 1519], ['Tenochtitlan', 19.43, -99.13, 1519]],
    },
  ],
  'inca 1500 1532': [
    {
      nombre: 'Francisco Pizarro, de Tumbes a Cajamarca, 1531–1532',
      ajena: '#ffd9a6',
      traje: 'espanol',
      tropa: 'caballo',
      fuente: ['Encyclopædia Universalis · Pizarro', 'https://www.universalis.fr/encyclopedie/francisco-pizarro/3-la-conquete-de-l-empire-incaique-1531-1535/'],
      lugares: [['Tumbes', -3.57, -80.46, 1531], ['San Miguel de Piura', -4.88, -80.8, 1532], ['Cajamarca', -7.16, -78.51, 1532]],
    },
  ],
  'inca 1532 1533': [
    {
      nombre: 'Francisco Pizarro, de Cajamarca al Cusco, 1533',
      ajena: '#ffd9a6',
      traje: 'espanol',
      tropa: 'caballo',
      fuente: ['Encyclopædia Universalis · Pizarro', 'https://www.universalis.fr/encyclopedie/francisco-pizarro/3-la-conquete-de-l-empire-incaique-1531-1535/'],
      lugares: [['Cajamarca', -7.16, -78.51, 1532], ['Jauja', -11.78, -75.5, 1533], ['Cusco', -13.52, -71.97, 1533]],
    },
  ],
  // Las otras culturas. «ilustra» avisa que hubo ese viaje o ese trato, pero el camino es supuesto.
  'caral -3000 -2600': [
    {
      nombre: 'Pescado de la costa por algodón del valle',
      tropa: 'gente', ilustra: true,
      fuente: ['Wikipedia · Caral-Supe', 'https://en.wikipedia.org/wiki/Caral%E2%80%93Supe_civilization'],
      lugares: [['Áspero', -10.8156, -77.741], ['', -10.83, -77.66], ['Caral', -10.8936, -77.5203], ['', -10.7, -77.58], ['Huaricanga', -10.4833, -77.7667]],
    },
  ],
  'caral -2200 -1800': [
    {
      nombre: 'Familias que dejan Caral por Vichama',
      tropa: 'gente', ilustra: true,
      fuente: ['Anadolu · Caral y la sequía', 'https://www.aa.com.tr/en/americas/archaeologists-explore-how-oldest-american-civilization-survived-severe-drought/3736658'],
      lugares: [['Caral', -10.8936, -77.5203], ['Áspero', -10.8156, -77.72], ['Vichama', -11.0225, -77.6439]],
    },
    {
      nombre: 'Valle arriba, hacia Peñico',
      tropa: 'gente', ilustra: true,
      fuente: ['Archaeology · Peñico y Vichama', 'https://archaeology.org/news/2025/11/06/ancient-murals-in-peru-reminded-residents-of-climate-crisis/'],
      lugares: [['Caral', -10.8936, -77.5203], ['Peñico', -10.9318, -77.4307]],
    },
  ],
  'indo -2550 -2300': [
    {
      nombre: 'Barcos de Meluhha rumbo a Mesopotamia',
      tropa: 'gente', ilustra: true,
      fuente: ['Wikipedia · El Indo y Mesopotamia', 'https://en.wikipedia.org/wiki/Indus%E2%80%93Mesopotamia_relations'],
      lugares: [
        ['Lothal', 22.3, 72.3, 0, 1], ['', 21, 72.2, 0, 1], ['', 20.3, 70.4, 0, 1], ['', 22, 68.2, 0, 1], ['', 24.4, 66.2, 0, 1], ['Sutkagan Dor', 25, 61.8, 0, 1],
        ['Ras al-Jinz, Omán', 22.5, 60, 0, 1], ['', 24.6, 58.4, 0, 1], ['', 26.5, 56.6, 0, 1], ['', 26, 55, 0, 1], ['Dilmun, hoy Baréin', 26.4, 50.7, 0, 1], ['', 28.8, 49.4, 0, 1],
        ['', 30, 48.4, 0, 1], ['Ur', 30.96, 46.11],
      ],
    },
  ],
  'indo -2300 -2000': [
    {
      nombre: 'El camino del lapislázuli, por Shortugai',
      tropa: 'gente', ilustra: true,
      fuente: ['Encyclopædia Universalis · Shortugai', 'https://www.universalis.fr/encyclopedie/shortugai/'],
      lugares: [['Minas de Sar-i Sang', 36.21, 70.79], ['Shortugai', 37.33, 69.53], ['', 35.5, 69], ['', 33.9, 71.6], ['Harappa', 30.63, 72.86], ['Mohenjo-daro', 27.33, 68.14]],
    },
  ],
  'indo -2000 -1900': [
    {
      nombre: 'Familias que se mudan a aldeas del este',
      tropa: 'gente', ilustra: true,
      fuente: ['PNAS · Los ríos del Indo', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC3387054'],
      lugares: [['Harappa', 30.63, 72.86], ['Kalibangan', 29.47, 74.13], ['Rakhigarhi', 29.29, 76.11], ['Alamgirpur', 29, 77.48]],
    },
  ],
  'minoica -1900 -1770': [
    {
      nombre: 'De Creta a Mari en busca de estaño',
      tropa: 'gente', ilustra: true,
      fuente: ['Wikipedia · Caftor', 'https://en.wikipedia.org/wiki/Caphtor'],
      lugares: [
        ['Cnosos', 35.36, 25.16, 0, 1], ['', 35.6, 25.9, 0, 1], ['Zakros', 35.1, 26.34, 0, 1], ['', 35.6, 30, 0, 1], ['', 35.9, 33, 0, 1], ['Ugarit', 35.6, 35.76], ['Mari', 34.55, 40.89],
      ],
    },
  ],
  'minoica -1770 -1700': [
    {
      nombre: 'Cretenses en la isla de Citera',
      tropa: 'gente', ilustra: true,
      fuente: ['Dartmouth · Los minoicos y el Egeo', 'https://sites.dartmouth.edu/aegean-prehistory/lessons/lesson-18-narrative/'],
      lugares: [['Cnosos', 35.36, 25.16, 0, 1], ['', 35.62, 24.7, 0, 1], ['Cidonia', 35.54, 24.02, 0, 1], ['', 35.72, 23.6, 0, 1], ['Citera', 36.26, 23.05]],
    },
  ],
  'minoica -1700 -1600': [
    {
      nombre: 'Barcos cretenses hacia las Cícladas',
      tropa: 'gente', ilustra: true,
      fuente: ['Dartmouth · Los minoicos y el Egeo', 'https://sites.dartmouth.edu/aegean-prehistory/lessons/lesson-18-narrative/'],
      lugares: [['Cnosos', 35.36, 25.16, 0, 1], ['Thera', 36.35, 25.36, 0, 1], ['Milos', 36.7, 24.52, 0, 1], ['Kea', 37.6, 24.35]],
    },
    {
      nombre: 'Barcos cretenses hacia Rodas y Mileto',
      tropa: 'gente', ilustra: true,
      fuente: ['Dartmouth · Los minoicos y el Egeo', 'https://sites.dartmouth.edu/aegean-prehistory/lessons/lesson-18-narrative/'],
      lugares: [['Zakros', 35.1, 26.3, 0, 1], ['', 35.9, 27.5, 0, 1], ['Rodas', 36.46, 28.15, 0, 1], ['', 36.8, 27.2, 0, 1], ['Mileto', 37.5, 27.2]],
    },
  ],
  'minoica -1600 -1450': [
    {
      nombre: 'Los keftiu, quizá cretenses, llegan a Egipto',
      tropa: 'gente', ilustra: true,
      fuente: ['Egypt Museum · Los keftiu', 'https://egypt-museum.com/keftiu/'],
      lugares: [
        ['Zakros', 35.1, 26.34, 0, 1], ['', 33.4, 29.4, 0, 1], ['', 31.7, 31.9, 0, 1], ['Avaris', 30.79, 31.82, 0, 1], ['', 29.6, 31.25, 0, 1], ['', 27.9, 30.85, 0, 1], ['', 26.2, 32.2, 0, 1], ['Tebas', 25.73, 32.62],
      ],
    },
  ],
  'minoica -1450 -1350': [
    {
      nombre: 'Micénicos rumbo a Cnosos',
      tropa: 'pie', ajena: '#84d6fd', traje: 'grecia', ilustra: true,
      fuente: ['Wikipedia · Micenas', 'https://en.wikipedia.org/wiki/Mycenae'],
      lugares: [['Micenas', 37.73, 22.76], ['', 37.5, 22.85, 0, 1], ['', 36.8, 23.3, 0, 1], ['Citera', 36.2, 23.12, 0, 1], ['Cidonia', 35.56, 24.02, 0, 1], ['', 35.6, 24.7, 0, 1], ['Cnosos', 35.31, 25.16]],
    },
  ],
  'olmeca -1600 -1200': [
    {
      nombre: 'Basalto de Los Tuxtlas a San Lorenzo',
      tropa: 'gente', ilustra: true,
      fuente: ['Wikipedia · Sierra de los Tuxtlas', 'https://en.wikipedia.org/wiki/Sierra_de_los_Tuxtlas'],
      lugares: [['Los Tuxtlas', 18.45, -94.95], ['Laguna de los Cerros', 18.1, -95.1167], ['', 17.95, -95, 0, 1], ['San Lorenzo', 17.7536, -94.76]],
    },
  ],
  'olmeca -800 -700': [
    {
      nombre: 'Comerciantes hacia Oaxaca y Morelos',
      tropa: 'gente', ilustra: true,
      fuente: ['Wikipedia · Influencia olmeca', 'https://en.wikipedia.org/wiki/Olmec_influences_on_Mesoamerican_cultures'],
      lugares: [
        ['La Venta', 18.1033, -94.0402], ['San Lorenzo', 17.7536, -94.76], ['San José Mogote', 17.1673, -96.8033], ['Teopantecuanitlan', 17.9017, -99.1106], ['Chalcatzingo', 18.6767, -98.7708], ['Tlatilco', 19.5, -99.25],
      ],
    },
  ],
  'cartago -814 -480': [
    {
      nombre: 'Amílcar desembarca en Sicilia, 480 a. C.',
      tropa: 'pie',
      fuente: ['Wikipedia · Batalla de Hímera', 'https://en.wikipedia.org/wiki/Battle_of_Himera_(480_BC)'],
      lugares: [['Cartago', 36.87, 10.38, 0, 1], ['', 37.6, 11.2, 0, 1], ['', 38.35, 12.6, 0, 1], ['Panormo', 38.12, 13.38, -480], ['Hímera', 37.974, 13.824, -480]],
    },
  ],
  'cartago -480 -227': [
    {
      nombre: 'Hannón el Navegante baja por África',
      tropa: 'gente', ilustra: true,
      fuente: ['Wikipedia · Hannón el Navegante', 'https://en.wikipedia.org/wiki/Hanno_the_Navigator'],
      lugares: [
        ['Cartago', 36.87, 10.38, 0, 1], ['', 37.6, 9.8, 0, 1], ['', 37.2, 5, 0, 1], ['', 36.4, 0, 0, 1], ['', 35.95, -5.4, 0, 1], ['Gadir', 36.4, -6.4, 0, 1], ['Lixus', 35.2, -6.3, 0, 1],
        ['', 33.4, -8.6, 0, 1], ['Mogador', 31.5, -9.85, 0, 1],
      ],
    },
    {
      nombre: 'Amílcar Barca en Iberia, 237–229 a. C.',
      tropa: 'pie',
      fuente: ['Wikipedia · Amílcar Barca', 'https://en.wikipedia.org/wiki/Hamilcar_Barca'],
      lugares: [
        ['Cartago', 36.85, 10.32], ['', 36.4, 7.6], ['Iol', 36.55, 2.19], ['', 35.3, -1], ['Tingi', 35.76, -5.75, -237], ['', 35.95, -5.9, 0, 1], ['Gadir', 36.535, -6.25, -237],
        ['Valle del Guadalquivir', 37.39, -5.995], ['', 38, -3.6], ['Akra Leuke', 38.36, -0.55, -235],
      ],
    },
  ],
  'cartago -227 -218': [
    {
      nombre: 'Aníbal en Iberia, 221–219 a. C.',
      tropa: 'pie',
      fuente: ['Polibio · Historias, libro III', 'https://en.wikisource.org/wiki/The_Histories_(Paton_translation)/Book_III'],
      lugares: [['Qart Hadasht', 37.62, -1, -221], ['', 39.4, -3.6], ['Helmántica', 40.965, -5.66, -220], ['', 39.7, -3], ['Sagunto', 39.68, -0.3, -219]],
    },
    {
      nombre: 'Aníbal cruza los Alpes con 37 elefantes, 218 a. C.',
      tropa: 'elefante',
      fuente: ['Polibio · Historias, libro III', 'https://en.wikisource.org/wiki/The_Histories_(Paton_translation)/Book_III'],
      lugares: [
        ['Qart Hadasht', 37.62, -1, -218], ['', 38.6, -0.5], ['Río Ebro', 40.81, 0.5, -218], ['', 41.6, 2], ['Emporion', 42.13, 3.05, -218], ['', 43.3, 3.2], ['Río Ródano', 44.14, 4.81, -218],
        ['', 44.8, 5.6], ['Los Alpes, paso discutido', 44.93, 6.72, -218], ['Turín', 45.08, 7.68, -218], ['Trebia', 44.99, 9.57, -218],
      ],
    },
  ],
  'cartago -218 -202': [
    {
      nombre: 'Aníbal en Italia, 218–216 a. C.',
      tropa: 'pie',
      fuente: ['Livius · Aníbal', 'https://www.livius.org/articles/person/hannibal-3-barca'],
      lugares: [['Trebia', 44.99, 9.57, -218], ['', 44, 11.3], ['Lago Trasimeno', 43.2, 12.09, -217], ['', 42.2, 14], ['Cannas', 41.31, 16.13, -216]],
    },
  ],
  'maurya -321 -303': [
    {
      nombre: 'Chandragupta, del Ganges al Indo',
      tropa: 'elefante', ilustra: true,
      fuente: ['Livius · Los mauryas', 'https://www.livius.org/articles/dynasty/maurya/'],
      lugares: [['Pataliputra', 25.6125, 85.1283, -321], ['', 26.8, 80.5], ['', 28.9, 77.3], ['', 31.4, 75.2], ['Taxila', 33.7458, 72.7875], ['', 32.9, 70], ['Kandahar', 31.6156, 65.664, -303]],
    },
  ],
  'maurya -303 -261': [
    {
      nombre: 'Ashoka contra Kalinga, hacia 261 a. C.',
      tropa: 'elefante',
      fuente: ['Wikipedia · Guerra de Kalinga', 'https://en.wikipedia.org/wiki/Kalinga_War'],
      lugares: [['Pataliputra', 25.6125, 85.1283], ['Sarguja, camino probable', 23.12, 83.2], ['', 21.5, 84], ['Dhauli', 20.1924, 85.8395, -261], ['Samapa', 19.5226, 84.8309]],
    },
  ],
  'maurya -261 -260': [
    {
      nombre: 'Los mensajes de Ashoka viajan a Kandahar',
      tropa: 'gente', ilustra: true,
      fuente: ['Wikipedia · Inscripción de Kandahar', 'https://en.wikipedia.org/wiki/Kandahar_Bilingual_Rock_Inscription'],
      lugares: [['Pataliputra', 25.6125, 85.1283], ['', 26.8, 80.5], ['', 28.9, 77.3], ['', 31.4, 75.2], ['Taxila', 33.7458, 72.7875], ['', 32.9, 70], ['Kandahar', 31.6156, 65.664, -260]],
    },
  ],
  'maurya -260 -250': [
    {
      nombre: 'Los mensajes de Ashoka viajan al sur',
      tropa: 'gente', ilustra: true,
      fuente: ['Wikipedia · Brahmagiri', 'https://en.wikipedia.org/wiki/Brahmagiri_archaeological_site'],
      lugares: [['Pataliputra', 25.6125, 85.1283], ['Ujjain', 23.1667, 75.7833], ['Sannati', 16.83, 76.91], ['Maski', 15.96, 76.65], ['Brahmagiri', 14.81, 76.81]],
    },
    {
      nombre: 'Los mensajes de Ashoka viajan a Girnar',
      tropa: 'gente', ilustra: true,
      fuente: ['Wikipedia · Girnar', 'https://en.wikipedia.org/wiki/Girnar'],
      lugares: [['Pataliputra', 25.6125, 85.1283], ['Ujjain', 23.1667, 75.7833], ['Girnar', 21.4947, 70.5056, -250]],
    },
  ],
  'teotihuacan 150 210': [
    {
      nombre: 'Familias zapotecas se mudan a la ciudad',
      tropa: 'gente', ilustra: true,
      fuente: ['Wikipedia · Teotihuacan', 'https://es.wikipedia.org/wiki/Teotihuacan'],
      lugares: [['Monte Albán', 17.0439, -96.7678], ['', 18.2, -97.4], ['Cholula', 19.0575, -98.3019], ['Teotihuacan', 19.6925, -98.8439]],
    },
  ],
  'teotihuacan 275 378': [
    {
      nombre: 'Obsidiana de Pachuca hacia Guatemala',
      tropa: 'gente', ilustra: true,
      fuente: ['Latin American Antiquity · Obsidiana', 'https://www.cambridge.org/core/journals/latin-american-antiquity/article/commodity-or-gift-teotihuacan-obsidian-in-the-maya-region/A0A7AC3842870229033ED63E6D6277E1'],
      lugares: [['Pachuca', 20.1, -98.75], ['Teotihuacan', 19.6925, -98.8439], ['', 19, -97], ['Matacapan', 18.4, -95.3], ['', 17, -94.8], ['', 15.9, -93], ['Kaminaljuyú', 14.6328, -90.5491]],
    },
    {
      nombre: 'Sihyaj K’ahk’ llega a Tikal, enero de 378',
      tropa: 'pie', ilustra: true,
      fuente: ['Wikipedia · El Perú-Waka’', 'https://en.wikipedia.org/wiki/El_Per%C3%BA_(Maya_site)'],
      lugares: [['Teotihuacan', 19.6925, -98.8439], ['', 18.7, -96.6], ['', 17.75, -94.5], ['', 17.6, -92.2], ['El Perú-Waka’', 17.2783, -90.3806, 378], ['Tikal', 17.2219, -89.6236, 378], ['Uaxactún', 17.3936, -89.6345, 378]],
    },
  ],
  'aksum 50 270': [
    {
      nombre: 'Un rey de Aksum, hasta la frontera de Egipto',
      tropa: 'pie', ilustra: true,
      fuente: ['Cosmas · La inscripción de Adulis', 'https://www.tertullian.org/fathers/cosmas_02_book2.htm'],
      lugares: [['Aksum', 14.1208, 38.7278], ['Montes Simien', 13.2667, 38.0833], ['', 15.4, 36.7], ['', 19, 36.2], ['Frontera de Egipto', 24.02, 33]],
    },
    {
      nombre: 'Su flota, en la costa de Arabia',
      tropa: 'pie', ilustra: true,
      fuente: ['Cosmas · La inscripción de Adulis', 'https://www.tertullian.org/fathers/cosmas_02_book2.htm'],
      lugares: [['Adulis', 15.28, 39.75, 0, 1], ['', 17.5, 39.9, 0, 1], ['', 21, 38.2, 0, 1], ['Leuke Kome', 26.1, 36.4, 0, 1], ['', 21, 38.6, 0, 1], ['', 17.2, 41.4, 0, 1], ['', 15.4, 42.7], ['País de los sabeos', 15.3964, 45.2436]],
    },
  ],
  'aksum 330 360': [
    {
      nombre: 'Ezana persigue a los noba, 360',
      tropa: 'pie',
      fuente: ['NYU · Aksum y Nubia', 'https://dlib.nyu.edu/awdl/isaw/hatke2013-aksum-and-nubia/'],
      lugares: [['Aksum', 14.1208, 38.7278, 360], ['Vado de Kemalke', 14.9254, 35.9079, 360], ['', 16.4, 35], ['Unión del Atbara y el Nilo', 17.6972, 33.9783, 360]],
    },
  ],
  'aksum 360 525': [
    {
      nombre: 'Kaleb cruza el mar Rojo, 525',
      tropa: 'pie',
      fuente: ['DACB · Kaleb', 'http://dacb.org/stories/ethiopia/kaleb/'],
      lugares: [['Aksum', 14.1208, 38.7278, 525], ['', 14.8, 39.3], ['Gabaza', 15.25, 39.68, 525, 1], ['', 15, 41.2, 0, 1], ['', 13.9, 42.6, 0, 1], ['Moca', 13.32, 43.25, 525], ['Zafar', 14.2114, 44.4033, 525]],
    },
  ],
  'aksum 525 615': [
    {
      nombre: 'Los refugiados de La Meca, hacia 615',
      tropa: 'gente', ajena: '#74dcc6', traje: 'abasi', ilustra: true,
      fuente: ['Wikipedia · Migración a Abisinia', 'https://en.wikipedia.org/wiki/Migration_to_Abyssinia'],
      lugares: [['La Meca', 21.4225, 39.8233, 615], ['Costa de Yeda', 21.4, 39.1, 615, 1], ['', 18.5, 39.6, 0, 1], ['', 16, 40, 0, 1], ['', 15.25, 39.7], ['Aksum', 14.1208, 38.7278, 615]],
    },
  ],
  'abasi 747 750': [
    {
      nombre: 'Las banderas negras, de Merv al río Zab, 747–750',
      tropa: 'caballo',
      fuente: ['Wikipedia · Revolución abasí', 'https://en.wikipedia.org/wiki/Abbasid_Revolution'],
      lugares: [
        ['Merv', 37.6628, 62.1925, 747], ['Nishapur', 36.2061, 58.7933, 748], ['Gorgan', 36.8369, 54.4372, 748], ['Rayy', 35.5975, 51.4344, 748], ['Nahavand', 34.1928, 48.3731, 749], ['Kufa', 32.03, 44.4, 749],
        ['Río Zab', 35.9911, 43.3436, 750], ['', 35.6, 39.5], ['Damasco', 33.5131, 36.3094, 750],
      ],
    },
  ],
  'abasi 836 945': [
    {
      nombre: 'Mercaderes del golfo Pérsico rumbo a China, hacia 850',
      tropa: 'gente',
      fuente: ['Wikipedia · Siraf', 'https://en.wikipedia.org/wiki/Siraf'],
      lugares: [
        ['Basora', 30.3, 48.2, 850, 1], ['', 29, 49.6, 0, 1], ['Siraf', 27.55, 52.3, 0, 1], ['', 26.4, 56.5, 0, 1], ['Mascate', 23.8, 58.7, 0, 1], ['', 16, 68, 0, 1], ['Kollam', 8.7, 76.4, 0, 1], ['', 5.3, 80.5, 0, 1],
        ['', 6.2, 94.5, 0, 1], ['', 2.6, 101.2, 0, 1], ['', 1.1, 104.3, 0, 1], ['', 10, 109.9, 0, 1], ['', 17, 111, 0, 1], ['Cantón', 22.3, 113.7, 0, 1],
      ],
    },
    {
      nombre: 'Ibn Fadlan viaja al Volga, 921–922',
      tropa: 'camello',
      fuente: ['Dickinson College · Ibn Fadlan', 'https://blogs.dickinson.edu/mapping-middle-ages-2025/author/butcheav/'],
      lugares: [['Bagdad', 33.3153, 44.3661, 921], ['', 35.6, 51.4], ['', 36.2, 58.8], ['Amul', 39.0833, 63.5667, 921], ['Bujará', 39.7667, 64.4231, 921], ['Gurganch', 42.3257, 59.152, 921], ['', 47.6, 55], ['Bolgar', 54.9789, 49.0564, 922]],
    },
  ],
  'abasi 945 1258': [
    {
      nombre: 'Hulagu marcha contra Bagdad, 1256–1258',
      tropa: 'caballo', ajena: '#ffb45b', traje: 'mongol',
      fuente: ['Wikipedia · Hulagu', 'https://en.wikipedia.org/wiki/Hulegu_Khan'],
      lugares: [['Alamut', 36.4447, 50.5861, 1256], ['Tabriz', 38.0667, 46.3, 1257], ['', 35.6, 45.6], ['Bagdad', 33.3153, 44.3661, 1258]],
    },
  ],
  'vikingos 793 845': [
    {
      nombre: 'Una flota sube por el Sena hasta París, 845',
      tropa: 'pie',
      fuente: ['Wikipedia · Sitio de París de 845', 'https://en.wikipedia.org/wiki/Siege_of_Paris_(845)'],
      lugares: [['', 55.4, 8.2, 0, 1], ['', 53.8, 5, 0, 1], ['', 51.1, 1.7, 0, 1], ['', 50.2, 0.6, 0, 1], ['Boca del Sena', 49.49, 0.1, 845, 1], ['Ruan', 49.44, 1.09, 845, 1], ['París', 48.8567, 2.3522, 845, 1]],
    },
  ],
  'vikingos 845 865': [
    {
      nombre: 'Los rus, del Báltico a Constantinopla, 860',
      tropa: 'gente', ilustra: true,
      fuente: ['Wikipedia · De los varegos a los griegos', 'https://en.wikipedia.org/wiki/Trade_route_from_the_Varangians_to_the_Greeks'],
      lugares: [
        ['Birka', 59.33, 17.6, 0, 1], ['', 59.5, 20.5, 0, 1], ['', 59.8, 25.5, 0, 1], ['', 59.95, 29.6, 0, 1], ['Staraya Ladoga', 60, 32.3, 0, 1], ['Nóvgorod', 58.55, 31.27, 0, 1], ['Gnezdovo', 54.78, 31.88, 0, 1],
        ['Kyiv', 50.45, 30.55, 0, 1], ['', 47.82, 35.1, 0, 1], ['', 46.4, 31.6, 0, 1], ['', 43.4, 29.4, 0, 1], ['Constantinopla', 41.06, 29.02, 860, 1],
      ],
    },
    {
      nombre: 'El gran ejército desembarca en Inglaterra, 865',
      tropa: 'caballo',
      fuente: ['Wikipedia · El gran ejército', 'https://en.wikipedia.org/wiki/Great_Heathen_Army'],
      lugares: [['', 55.4, 8.2, 0, 1], ['', 53.6, 4.6, 0, 1], ['', 52.5, 1.85, 0], ['Thetford', 52.41, 0.74, 865]],
    },
  ],
  'vikingos 865 874': [
    {
      nombre: 'El gran ejército recorre Inglaterra, 866–873',
      tropa: 'caballo',
      fuente: ['Wikipedia · El gran ejército', 'https://en.wikipedia.org/wiki/Great_Heathen_Army'],
      lugares: [['Thetford', 52.41, 0.74, 865], ['', 53, -0.4], ['York', 53.96, -1.08, 866], ['Nottingham', 52.96, -1.15, 867], ['Londres', 51.55, -0.13, 871], ['', 52.4, -0.4], ['Torksey', 53.3, -0.75, 872], ['Repton', 52.84, -1.55, 873]],
    },
    {
      nombre: 'Familias rumbo a Islandia, hacia 874',
      tropa: 'gente', ilustra: true,
      fuente: ['Wikipedia · La población de Islandia', 'https://en.wikipedia.org/wiki/Settlement_of_Iceland'],
      lugares: [['Sognefjord', 61.1, 4.9, 0, 1], ['Islas Feroe', 62.2, -6.3, 0, 1], ['', 63, -18.5, 0, 1], ['', 63.5, -22.9, 0, 1], ['Reikiavik', 64.16, -22.1, 874, 1]],
    },
  ],
  'vikingos 874 1021': [
    {
      nombre: 'Erik el Rojo lleva colonos a Groenlandia, 985',
      tropa: 'gente', ilustra: true,
      fuente: ['Wikipedia · Erik el Rojo', 'https://en.wikipedia.org/wiki/Erik_the_Red'],
      lugares: [['Breiðafjörður', 65.2, -23.4, 985, 1], ['', 64.6, -30, 0, 1], ['', 61.8, -41, 0, 1], ['', 59.6, -43.6, 0, 1], ['Brattahlíð', 60.9, -45.9, 985, 1], ['', 61.4, -49.4, 0, 1], ['Asentamiento Occidental', 64.1, -52, 0, 1]],
    },
    {
      nombre: 'De Groenlandia a Terranova, hacia 1021',
      tropa: 'gente', ilustra: true,
      fuente: ['Wikipedia · Los nórdicos en América', 'https://en.wikipedia.org/wiki/Norse_exploration_of_North_America'],
      lugares: [['Brattahlíð', 60.9, -45.9, 0, 1], ['', 61.6, -49.6, 0, 1], ['', 66.6, -55.8, 0, 1], ['Helluland', 66.6, -60.6, 0, 1], ['', 60.5, -63.6, 0, 1], ['Markland', 54.6, -56.6, 0, 1], ['L’Anse aux Meadows', 51.65, -55.6, 1021, 1]],
    },
  ],
  'vikingos 1021 1066': [
    {
      nombre: 'Harald Hardrada navega contra Inglaterra, 1066',
      tropa: 'pie',
      fuente: ['Wikipedia · Harald Hardrada', 'https://en.wikipedia.org/wiki/Harald_Hardrada'],
      lugares: [
        ['Solund', 61.1, 4.6, 1066, 1], ['Shetland', 60.2, -0.9, 0, 1], ['Orcadas', 58.9, -2.4, 0, 1], ['', 57.4, -1.3, 0, 1], ['Tynemouth', 55.02, -1.3, 1066, 1], ['Scarborough', 54.29, -0.3, 1066, 1], ['', 53.6, 0.3, 0, 1],
        ['Riccall', 53.83, -1.06, 1066], ['Stamford Bridge', 53.99, -0.91, 1066],
      ],
    },
  ],
  'polinesia -850 1050': [
    {
      nombre: 'De Samoa a las islas Cook y Raiatea',
      tropa: 'gente', ilustra: true,
      fuente: ['Universidad de Southampton', 'https://www.southampton.ac.uk/news/2020/04/east-pacific.page'],
      lugares: [['Tonga', -21.05, -175, 0, 1], ['Samoa', -14, -172.1, 0, 1], ['Atiu', -19.98, -158.12, 900, 1], ['Raiatea', -16.82, -151.4, 1050, 1], ['Tahití', -17.6, -149.5, 0, 1]],
    },
  ],
  'polinesia 1050 1100': [
    {
      nombre: 'De Tahití a las Marquesas y Hawái',
      tropa: 'gente', ilustra: true,
      fuente: ['American Antiquity · La llegada a Hawái', 'https://www.cambridge.org/core/journals/american-antiquity/article/abs/paleoenvironmental-and-archaeological-modelbased-age-estimate-for-the-colonization-of-hawail/A831E7C6BED967D22E33C905FE1CD3FA'],
      lugares: [['Tahití', -17.6, -149.5, 0, 1], ['Islas Marquesas', -9, -139.8, 0, 1], ['Hawái', 19.5, -155.2, 0, 1]],
    },
  ],
  'polinesia 1100 1200': [
    {
      nombre: 'América y las Marquesas; no se sabe quién navegó',
      tropa: 'gente', ilustra: true,
      fuente: ['Stanford · Polinesios y americanos', 'https://med.stanford.edu/news/all-news/2020/07/polynesians-and-native-americans-made-early-contact.html'],
      lugares: [['Costa de Colombia', 1.8, -79, 0, 1], ['', -3.5, -108, 0, 1], ['Islas Marquesas', -9, -139.4, 1200, 1]],
    },
  ],
  'polinesia 1200 1220': [
    {
      nombre: 'Por las Tuamotu hasta Rapa Nui',
      tropa: 'gente', ilustra: true,
      fuente: ['Stanford · Las pistas del ADN', 'https://engineering.stanford.edu/news/researchers-use-genetic-clues-track-and-date-polynesian-exploration'],
      lugares: [['Samoa', -14, -171.8, 0, 1], ['', -17.4, -156, 0, 1], ['Tuamotu', -18.75, -141.76, 0, 1], ['', -23.4, -128, 0, 1], ['Rapa Nui', -27.05, -109.4, 1220, 1]],
    },
  ],
  'polinesia 1220 1270': [
    {
      nombre: 'Rumbo a Aotearoa, hacia 1250–1270',
      tropa: 'gente', ilustra: true,
      fuente: ['Universidad de Waikato', 'https://www.waikato.ac.nz/news-events/news/new-research-shows-ancestral-maori-adapted-quickly-in-the-face-of-rapid-climate-change/'],
      lugares: [['Rarotonga', -21.25, -159.85, 0, 1], ['', -30.4, -176, 0, 1], ['Bahía de Plenty', -37.5, 177, 1270, 1], ['', -37.4, 179.1, 0, 1], ['', -40.6, 177.6, 0, 1], ['Wairau Bar', -41.5, 174.2, 1300, 1]],
    },
  ],
  'purepecha 1450 1460': [
    {
      nombre: 'Los purépechas avanzan hasta el Pacífico',
      tropa: 'pie', ilustra: true,
      fuente: ['Wikipedia · El Estado purépecha', 'https://en.wikipedia.org/wiki/Pur%C3%A9pecha_Empire'],
      lugares: [['Tzintzuntzan', 19.6236, -101.5742], ['Santa Clara del Cobre', 19.405, -101.638], ['', 18.6, -101.9], ['Zacatula', 17.9561, -102.1922, 1460]],
    },
  ],
  'purepecha 1460 1479': [
    {
      nombre: 'Los mexicas atacan Taximaroa, hacia 1479',
      tropa: 'pie', ajena: '#ff9868', traje: 'mexica',
      fuente: ['Wikipedia · Ciudad Hidalgo, Michoacán', 'https://en.wikipedia.org/wiki/Ciudad_Hidalgo,_Michoac%C3%A1n'],
      lugares: [['Tenochtitlan', 19.433, -99.133], ['Calixtlahuaca', 19.333, -99.683], ['Taximaroa', 19.6917, -100.5536, 1479]],
    },
  ],
  'purepecha 1479 1522': [
    {
      nombre: 'Cristóbal de Olid va a Tzintzuntzan, 1522',
      tropa: 'caballo', ajena: '#ffd9a6', traje: 'espanol',
      fuente: ['Bancroft · Historia de México', 'https://en.wikisource.org/wiki/History_of_Mexico_(Bancroft)/Volume_2/Chapter_3'],
      lugares: [['Coyoacán', 19.35, -99.1622, 1522], ['Taximaroa', 19.6917, -100.5536, 1522], ['Tzintzuntzan', 19.6236, -101.5742, 1522]],
    },
  ],
  'purepecha 1522 1530': [
    {
      nombre: 'Nuño de Guzmán, camino de Jalisco, 1530',
      tropa: 'caballo', ajena: '#ffd9a6', traje: 'espanol',
      fuente: ['Somos Primos · Michoacán', 'https://www.somosprimos.com/schmal/michoac%E1n.htm'],
      lugares: [['Ciudad de México', 19.433, -99.133], ['', 19.65, -100.4], ['Tzintzuntzan', 19.6236, -101.5742, 1530], ['Río Lerma', 20.15, -101.717, 1530]],
    },
  ],
  'omeya 661 680': [
    {
      nombre: 'Uqba avanza hacia Kairuán, 670',
      tropa: 'caballo',
      fuente: ['Wikipedia · Uqba ibn Nafi', 'https://en.wikipedia.org/wiki/Uqba_ibn_Nafi'],
      lugares: [
        ['Damasco', 33.5131, 36.3094, 0], ['', 32, 35.95], ['', 31.2, 34.6], ['', 30.9, 32.6], ['', 30, 31.25], ['', 30.75, 29.3],
        ['', 31.05, 27.2], ['', 31.4, 25.2], ['', 32.2, 23.2], ['Barqa', 32.49, 20.83, 0], ['', 31.6, 20.4], ['', 30.5, 20.4], ['', 29.95, 19.4],
        ['', 30.2, 18.2], ['', 30.8, 16.8], ['', 31.6, 14.9], ['', 32.2, 13.7], ['', 32.3, 12.3], ['', 32.6, 10.9], ['', 33.5, 9.5],
        ['', 34.8, 9.4], ['Kairuán', 35.6772, 10.1008, 670],
      ],
    },
    {
      nombre: 'La caravana de Husayn, de La Meca a Karbala, 680',
      tropa: 'caravana',
      ilustra: true,
      fuente: ['Wikipedia · Batalla de Karbala', 'https://en.wikipedia.org/wiki/Battle_of_Karbala'],
      lugares: [
        ['La Meca', 21.4225, 39.8233, 680], ['', 23.2, 41], ['', 25.2, 41.7], ['', 27.1, 42.5], ['', 29.3, 43.5], ['', 31.2, 43.9],
        ['Karbala', 32.6153, 44.0314, 680],
      ],
    },
  ],
  'omeya 680 692': [
    {
      nombre: 'Al-Hayyach sitia La Meca, 692',
      tropa: 'caballo',
      ilustra: true,
      fuente: ['Wikipedia · Sitio de La Meca de 692', 'https://en.wikipedia.org/wiki/Siege_of_Mecca_(692)'],
      lugares: [
        ['', 32.03, 44.4], ['', 29.3, 43.6], ['', 27.1, 42.6], ['', 24.6, 42], ['', 22.6, 41.2], ['Taif', 21.27, 40.42, 692],
        ['La Meca', 21.4225, 39.8233, 692],
      ],
    },
  ],
  'omeya 692 711': [
    {
      nombre: 'Hassan ibn al-Numan toma Cartago, 698',
      tropa: 'caballo',
      fuente: ['Wikipedia · Conquista omeya del norte de África', 'https://en.wikipedia.org/wiki/Umayyad_conquest_of_North_Africa'],
      lugares: [
        ['', 30, 31.25], ['', 30.75, 29.3], ['', 31.05, 27.2], ['', 31.4, 25.2], ['', 32.2, 23.2], ['Barqa', 32.49, 20.83, 0], ['', 31.6, 20.4],
        ['', 30.5, 20.4], ['', 29.95, 19.4], ['', 30.2, 18.2], ['', 30.8, 16.8], ['', 31.6, 14.9], ['', 32.2, 13.7], ['', 32.3, 12.3],
        ['', 32.6, 10.9], ['', 33.5, 9.5], ['', 34.8, 9.4], ['Kairuán', 35.6772, 10.1008, 0], ['Cartago', 36.853, 10.323, 698],
      ],
    },
    {
      nombre: 'Qutayba toma Bujará y Samarcanda, 709–712',
      tropa: 'caballo',
      fuente: ['Wikipedia · Qutayba ibn Muslim', 'https://en.wikipedia.org/wiki/Qutayba_ibn_Muslim'],
      lugares: [['Merv', 37.6628, 62.1925, 705], ['', 39, 63.5], ['Bujará', 39.7667, 64.4231, 709], ['Samarcanda', 39.6547, 66.9758, 712]],
    },
    {
      nombre: 'Táriq cruza el estrecho y llega a Toledo, hacia 711',
      tropa: 'pie',
      fuente: ['Wikipedia · Batalla de Guadalete', 'https://en.wikipedia.org/wiki/Battle_of_Guadalete'],
      lugares: [
        ['Ceuta', 35.889, -5.33, 711, 1], ['Gibraltar', 36.14, -5.35, 711], ['', 36.25, -5.55], ['Batalla, lugar discutido', 36.6, -5.9, 711],
        ['', 37.55, -5.1], ['', 38.7, -4.2], ['Toledo', 39.8567, -4.0244, 0],
      ],
    },
  ],
  'omeya 711 756': [
    {
      nombre: 'De Al-Ándalus a Poitiers, donde los francos los frenan, 732',
      tropa: 'caballo',
      fuente: ['Wikipedia · Batalla de Poitiers', 'https://en.wikipedia.org/wiki/Battle_of_Tours'],
      lugares: [
        ['Córdoba', 37.8792, -4.7797, 0], ['', 39.9, -3.2], ['', 41.649, -0.889], ['', 42.75, -1.6], ['', 43.6, -1],
        ['Burdeos', 44.84, -0.58, 732], ['Cerca de Poitiers', 46.7, 0.45, 732],
      ],
    },
    {
      nombre: 'La huida de Abd al-Rahman, 750–756',
      tropa: 'gente',
      fuente: ['Wikipedia · Abd al-Rahman I', 'https://en.wikipedia.org/wiki/Abd_al-Rahman_I'],
      lugares: [
        ['Damasco', 33.5131, 36.3094, 750], ['Río Éufrates', 34.9, 40.4, 750], ['', 32.6, 37.4], ['Palestina', 31.9, 35.1, 0],
        ['Sinaí', 30.6, 33.4, 0], ['Egipto', 30, 31.25, 0], ['', 30.75, 29.3], ['', 31.05, 27.2], ['', 31.4, 25.2], ['', 32.2, 23.2],
        ['', 32.4, 20.9], ['', 31.6, 20.4], ['', 30.5, 20.4], ['', 29.95, 19.4], ['', 30.2, 18.2], ['', 30.8, 16.8], ['', 31.6, 14.9],
        ['', 32.2, 13.7], ['', 32.3, 12.3], ['', 32.6, 10.9], ['', 33.5, 9.5], ['', 34.8, 9.4], ['Kairuán', 35.6772, 10.1008, 0], ['', 36.1, 7.5],
        ['Cabilia', 36.55, 4.6, 755], ['', 35.7, 1], ['', 34.9, -1.6], ['', 34.7, -3.6], ['', 35.1, -5.4], ['', 35.7, -5.55],
        ['Ceuta', 35.889, -5.33, 755, 1], ['', 36.1, -4.6, 0, 1], ['Almuñécar', 36.734, -3.691, 755], ['', 37.05, -4.6],
        ['Sevilla', 37.389, -5.984, 756], ['Córdoba', 37.8792, -4.7797, 756],
      ],
    },
  ],
  'omeya 756 929': [
    {
      nombre: 'Ziryab lleva su música a Córdoba, hacia 813–822',
      tropa: 'gente',
      ilustra: true,
      fuente: ['Wikipedia · Ziryab', 'https://en.wikipedia.org/wiki/Ziryab'],
      lugares: [
        ['Bagdad', 33.3153, 44.3661, 813], ['', 34.4, 41.2], ['Siria', 33.5131, 36.3094, 0], ['', 32, 35.95], ['', 31.2, 34.6], ['', 30.9, 32.6],
        ['', 30, 31.25], ['', 30.75, 29.3], ['', 31.05, 27.2], ['', 31.4, 25.2], ['', 32.2, 23.2], ['', 32.4, 20.9], ['', 31.6, 20.4],
        ['', 30.5, 20.4], ['', 29.95, 19.4], ['', 30.2, 18.2], ['', 30.8, 16.8], ['', 31.6, 14.9], ['', 32.2, 13.7], ['', 32.3, 12.3],
        ['', 32.6, 10.9], ['', 33.5, 9.5], ['', 34.8, 9.4], ['Kairuán', 35.6772, 10.1008, 0], ['', 36.1, 7.5], ['', 36.1, 4.6], ['', 35.7, 1],
        ['', 34.9, -1.6], ['', 34.7, -3.6], ['', 35.1, -5.4], ['', 35.7, -5.55], ['', 35.889, -5.33, 0, 1], ['', 36.17, -5.45], ['', 37.1, -5],
        ['Córdoba', 37.8792, -4.7797, 822],
      ],
    },
  ],
  'jemer 889 1113': [
    {
      nombre: 'La corte se muda a Koh Ker y regresa, 928–944',
      tropa: 'elefante',
      fuente: ['Wikipedia · Koh Ker', 'https://en.wikipedia.org/wiki/Koh_Ker'],
      lugares: [
        ['Angkor', 13.4125, 103.8667, 928], ['', 13.47, 104.23], ['Koh Ker', 13.775, 104.5472, 928], ['', 13.47, 104.23],
        ['Angkor', 13.4125, 103.8667, 944],
      ],
    },
  ],
  'jemer 1113 1181': [
    {
      nombre: 'Suryavarman II ataca Vijaya, en Champa, 1145',
      tropa: 'elefante',
      ilustra: true,
      fuente: ['Wikipedia · Guerras entre jemeres y chams', 'https://en.wikipedia.org/wiki/Khmer%E2%80%93Cham_wars'],
      lugares: [
        ['Angkor', 13.4125, 103.8667, 1145], ['', 13.2, 104.9], ['', 13.5, 105.95], ['', 13.7, 107.2], ['', 13.98, 108.2],
        ['Vijaya', 13.9287, 109.0751, 1145],
      ],
    },
    {
      nombre: 'Una flota de Champa sube a Angkor, 1177 (se discute)',
      tropa: 'gente',
      ajena: '#84d6fd',
      ilustra: true,
      fuente: ['Wikipedia · Guerras entre jemeres y chams', 'https://en.wikipedia.org/wiki/Khmer%E2%80%93Cham_wars'],
      lugares: [
        ['Vijaya', 13.75, 109.3, 1177, 1], ['', 12.6, 109.6, 0, 1], ['', 11.4, 109.3, 0, 1], ['', 10.3, 107.6, 0, 1], ['', 9.9, 106.75, 0, 1],
        ['Río Mekong', 10.35, 106.1, 0, 1], ['', 10.95, 105.15, 0, 1], ['', 11.55, 104.95, 0, 1], ['', 12.25, 104.67, 0, 1],
        ['Lago Tonle Sap', 12.85, 104.1, 0, 1], ['Angkor', 13.4125, 103.8667, 1177],
      ],
    },
  ],
  'jemer 1181 1296': [
    {
      nombre: 'Jayavarman VII manda conquistar Champa, 1190–1203',
      tropa: 'elefante',
      ilustra: true,
      fuente: ['Wikipedia · Guerras entre jemeres y chams', 'https://en.wikipedia.org/wiki/Khmer%E2%80%93Cham_wars'],
      lugares: [
        ['Angkor', 13.4125, 103.8667, 1190], ['', 13.2, 104.9], ['', 13.5, 105.95], ['', 13.7, 107.2], ['', 13.98, 108.2],
        ['Vijaya', 13.9287, 109.0751, 1190],
      ],
    },
    {
      nombre: 'Zhou Daguan viaja de China a Angkor, 1296',
      tropa: 'gente',
      fuente: ['Wikipedia · Zhou Daguan', 'https://en.wikipedia.org/wiki/Zhou_Daguan'],
      lugares: [
        ['Ningbo', 29.95, 121.8, 1296, 1], ['', 29, 122.2, 0, 1], ['', 27.4, 121, 0, 1], ['Fuzhou', 26, 119.8, 0, 1],
        ['Quanzhou', 24.75, 118.85, 0, 1], ['', 23, 117.2, 0, 1], ['Cantón', 22, 113.8, 0, 1], ['', 21, 112.2, 0, 1],
        ['Isla de Hainan', 19.6, 111.3, 0, 1], ['', 17.5, 110, 0, 1], ['', 15.4, 109.4, 0, 1], ['Champa', 13.75, 109.35, 0, 1],
        ['', 12.6, 109.6, 0, 1], ['', 11.4, 109.3, 0, 1], ['', 10.3, 107.6, 0, 1], ['', 9.9, 106.75, 0, 1], ['Río Mekong', 10.35, 106.1, 0, 1],
        ['', 10.95, 105.15, 0, 1], ['', 11.55, 104.95, 0, 1], ['Kampong Chhnang', 12.25, 104.67, 0, 1], ['Lago Tonle Sap', 12.85, 104.1, 0, 1],
        ['Angkor', 13.4125, 103.8667, 1296],
      ],
    },
  ],
  'jemer 1296 1431': [
    {
      nombre: 'Ayutthaya cerca Angkor, 1430–1431',
      tropa: 'elefante',
      ajena: '#ffd9a6',
      ilustra: true,
      fuente: ['Wikipedia · Caída de Angkor', 'https://en.wikipedia.org/wiki/Fall_of_Angkor'],
      lugares: [['Ayutthaya', 14.353, 100.568, 1430], ['', 14.05, 101.4], ['', 13.75, 102.4], ['', 13.6, 103.1], ['Angkor', 13.4125, 103.8667, 1431]],
    },
    {
      nombre: 'Ponhea Yat lleva la corte al sur, después de 1431',
      tropa: 'gente',
      ilustra: true,
      fuente: ['Wikipedia · Ponhea Yat', 'https://en.wikipedia.org/wiki/Ponhea_Yat'],
      lugares: [['Angkor', 13.4125, 103.8667, 1431], ['', 13.1, 104.35], ['', 12.6, 104.95], ['', 12, 105.15], ['Phnom Penh', 11.5625, 104.916, 0]],
    },
  ],
  'alejandro -359 -336': [
    {
      nombre: 'Filipo toma las minas de oro, 357–356 a. C.',
      tropa: 'pie',
      fuente: ['Livius · Filipo II', 'https://www.livius.org/articles/person/philip-ii-of-macedonia/'],
      lugares: [['Pella', 40.76, 22.52, -359], ['', 40.8, 23.15], ['Anfípolis', 40.82, 23.84, -357], ['Crénides, luego Filipos', 41.01, 24.28, -356]],
    },
    {
      nombre: 'Filipo baja hasta Queronea, 354–338 a. C.',
      tropa: 'pie',
      fuente: ['Wikipedia · Reino de Macedonia', 'https://en.wikipedia.org/wiki/Macedonia_(ancient_kingdom)'],
      lugares: [
        ['Pella', 40.76, 22.52], ['Metone', 40.47, 22.55, -354], ['', 40.05, 22.3], ['Tesalia', 39.64, 22.42, -352], ['', 38.95, 22.35],
        ['Elatea', 38.63, 22.77, 0], ['Queronea', 38.49, 22.84, -338],
      ],
    },
  ],
  'alejandro -336 -332': [
    {
      nombre: 'Del Danubio a Tebas, 335 a. C.',
      tropa: 'caballo',
      fuente: ['Wikipedia · Guerras de Alejandro', 'https://en.wikipedia.org/wiki/Wars_of_Alexander_the_Great'],
      lugares: [
        ['Anfípolis', 40.82, 23.84, -335], ['', 42.2, 24.9], ['Río Danubio, lugar aproximado', 43.7, 25.6, -335], ['', 42.7, 23.3],
        ['Iliria', 40.8, 21, -335], ['', 39.75, 21.9], ['Tebas', 38.32, 23.32, -335],
      ],
    },
    {
      nombre: 'Alejandro cruza a Asia y llega a Tiro, 334–332 a. C.',
      tropa: 'caballo',
      fuente: ['Livius · Cronología de Alejandro', 'https://www.livius.org/articles/person/alexander-the-great/alexander-the-great-5/'],
      lugares: [
        ['Pella', 40.76, 22.52, -334], ['', 40.8, 23.15], ['', 41.05, 24.6], ['', 41, 25.8], ['', 40.75, 26.75],
        ['Helesponto', 40.25, 26.45, -334, 1], ['Troya', 39.957, 26.3, -334], ['Gránico', 40.3, 27.3, -334], ['Sardes', 38.49, 28.04, -334],
        ['Mileto', 37.53, 27.4, -334], ['Halicarnaso', 37.06, 27.55, -334], ['', 36.95, 29.2], ['Perge', 36.98, 30.85, 0],
        ['Gordio', 39.65, 31.98, -333], ['', 38.4, 34], ['Tarso', 36.95, 34.9, -333], ['Issos', 36.85, 36.2, -333], ['', 36.3, 36.25],
        ['', 35.2, 36.05], ['', 34.4, 36.05], ['Tiro', 33.27, 35.22, -332],
      ],
    },
  ],
  'alejandro -332 -326': [
    {
      nombre: 'De Tiro a Egipto y a Persépolis, 332–330 a. C.',
      tropa: 'caballo',
      fuente: ['Livius · Cronología de Alejandro', 'https://www.livius.org/articles/person/alexander-the-great/alexander-the-great-5/'],
      lugares: [
        ['Tiro', 33.27, 35.22, -332], ['', 32.45, 35.05], ['Gaza', 31.5, 34.5, -332], ['', 31.12, 34.05], ['', 30.95, 33.2],
        ['Menfis', 29.85, 31.25, -332], ['Alejandría', 31.15, 29.95, -331], ['', 30.6, 31.3], ['', 30.95, 33.2], ['', 31.12, 34.05],
        ['', 32.45, 35.1], ['', 33.4, 35.75], ['', 35.9, 38.3], ['', 36.9, 40.5], ['Gaugamela', 36.36, 43.3, -331],
        ['Babilonia', 32.54, 44.42, -331], ['Susa', 32.19, 48.26, -331], ['Persépolis', 29.94, 52.89, -330],
      ],
    },
    {
      nombre: 'De Persépolis al río Hífasis, 330–326 a. C.',
      tropa: 'caballo',
      fuente: ['Livius · Cronología de Alejandro', 'https://www.livius.org/articles/person/alexander-the-great/alexander-the-great-5/'],
      lugares: [
        ['Persépolis', 29.94, 52.89, -330], ['Ecbatana', 34.8, 48.52, -330], ['Ragas', 35.59, 51.43, -330], ['Hecatómpilos', 35.95, 54.11, -330],
        ['', 36.4, 58.5], ['Herat', 34.34, 62.2, -330], ['', 31.8, 62], ['Kandahar', 31.6156, 65.664, -330], ['Begram', 34.94, 69.25, -329],
        ['Bactra', 36.76, 66.9, -329], ['Maracanda', 39.65, 66.97, -329], ['', 36.9, 68.6], ['', 34.9, 70], ['Valle de Swat', 34.75, 72.3, -326],
        ['Taxila', 33.7458, 72.7875, -326], ['Río Hidaspes', 32.83, 73.6, -326], ['Río Hífasis', 31.5, 75.2, -326],
      ],
    },
  ],
  'alejandro -326 -323': [
    {
      nombre: 'Alejandro vuelve por el desierto, 326–323 a. C.',
      tropa: 'pie',
      fuente: ['Livius · La vuelta por Gedrosia', 'https://www.livius.org/articles/person/alexander-the-great/alexander-2.14/'],
      lugares: [
        ['Río Hífasis', 31.5, 75.2, -326], ['Río Hidaspes', 32.83, 73.6, -326], ['', 31.3, 72.2], ['País de los malios', 30.2, 71.4, -325],
        ['', 28, 69.2], ['Pátala, lugar aproximado', 25.4, 68.35, -325], ['Bela', 26.23, 66.31, -325], ['Desierto de Gedrosia', 26, 63.5, -325],
        ['Pura', 27.2, 60.7, -325], ['Carmania', 28.4, 57.5, -325], ['Pasargada', 30.2, 53.18, -324], ['Susa', 32.19, 48.26, -324],
        ['Ecbatana', 34.8, 48.52, -324], ['Babilonia', 32.54, 44.42, -323],
      ],
    },
    {
      nombre: 'Nearco vuelve por mar, 325–324 a. C.',
      tropa: 'gente',
      fuente: ['Arriano · Índica', 'https://sourcebooks.web.fordham.edu/ancient/arrian-bookVIII-India.asp'],
      lugares: [
        ['Pátala, lugar aproximado', 25.4, 68.35, -325], ['', 24.2, 67.6, 0, 1], ['', 24.6, 66.3, 0, 1],
        ['Costa de los comedores de pescado', 24.85, 63.5, 0, 1], ['', 24.9, 61, 0, 1], ['', 25.4, 58, 0, 1], ['Harmocea', 27, 56.8, -325, 1],
        ['', 26.35, 55.4, 0, 1], ['', 26.6, 53.5, 0, 1], ['', 27.4, 51.6, 0, 1], ['', 29, 50, 0, 1], ['', 30, 49.2], ['Susa', 32.19, 48.26, -324],
      ],
    },
  ],
  'alejandro -323 -301': [
    {
      nombre: 'Ptolomeo desvía el cuerpo de Alejandro, hacia 321 a. C.',
      tropa: 'caravana',
      ilustra: true,
      fuente: ['Wikipedia · La tumba de Alejandro', 'https://en.wikipedia.org/wiki/Tomb_of_Alexander_the_Great'],
      lugares: [
        ['Babilonia', 32.54, 44.42, 0], ['', 34.4, 41], ['', 35.6, 38.6], ['Siria', 33.6, 36.5, 0], ['', 32.45, 35.1], ['', 31.12, 34.05],
        ['', 30.95, 33.2], ['Menfis', 29.85, 31.25, -321],
      ],
    },
    {
      nombre: 'Los elefantes de Seleuco van a Ipso, 303–301 a. C.',
      tropa: 'elefante',
      ilustra: true,
      fuente: ['Wikipedia · Batalla de Ipso', 'https://en.wikipedia.org/wiki/Battle_of_Ipsus'],
      lugares: [
        ['Cerca del Indo', 33.6, 71.9, -303], ['Kandahar', 31.6156, 65.664], ['', 34.2, 62], ['', 36.1, 57], ['', 35.6, 51.6],
        ['Ecbatana', 34.8, 48.52], ['', 36.3, 43.4], ['', 37.1, 39], ['Capadocia', 38.7, 35.4, -302],
        ['Ipso, lugar aproximado', 38.95, 30.99, -301],
      ],
    },
  ],
  'mogoles 1526 1575': [
    {
      nombre: 'Humayun pierde el trono y lo recupera, 1540–1555',
      tropa: 'caballo',
      fuente: ['Wikipedia · Humayun', 'https://en.wikipedia.org/wiki/Humayun'],
      lugares: [
        ['Kannauj', 27.05, 79.92, 1540], ['Agra', 27.18, 78.02, 1540], ['Delhi', 28.6, 77.24, 1540], ['Lahore', 31.59, 74.31, 1540],
        ['', 29.3, 71.3], ['Amarkot, donde nace Akbar', 25.36, 69.74, 1542], ['', 28.5, 67.6], ['', 31, 64.6], ['Herat', 34.34, 62.2, 0],
        ['', 32.3, 63.2], ['Kandahar', 31.62, 65.7, 1545], ['Kabul', 34.53, 69.17, 1545], ['', 33.6, 72.2], ['Sirhind', 30.63, 76.38, 1555],
        ['Delhi', 28.6, 77.24, 1555],
      ],
    },
    {
      nombre: 'Akbar toma Chitor, 1567–1568',
      tropa: 'elefante',
      fuente: ['Wikipedia · Sitio de Chitor', 'https://en.wikipedia.org/wiki/Siege_of_Chittorgarh_(1567%E2%80%931568)'],
      lugares: [['Agra', 27.18, 78.02, 1567], ['', 26.3, 76.4], ['Chitor', 24.88, 74.63, 1568]],
    },
    {
      nombre: 'Akbar llega a Guyarat en once días, 1573',
      tropa: 'caballo',
      fuente: ['Wikipedia · Akbar', 'https://en.wikipedia.org/wiki/Akbar'],
      lugares: [['Fatehpur Sikri', 27.094, 77.668, 1573], ['', 26.8, 75.8], ['', 26, 73.9], ['', 24.6, 72.9], ['Ahmedabad', 23.023, 72.571, 1573]],
    },
  ],
  'mogoles 1575 1632': [
    {
      nombre: 'El ejército de Akbar entra en Cachemira, 1585–1586',
      tropa: 'pie',
      fuente: ['Wikipedia · Conquista de Cachemira', 'https://en.wikipedia.org/wiki/Mughal_conquest_of_Kashmir'],
      lugares: [
        ['Hasan Abdal', 33.82, 72.69, 1585], ['Pakhli', 34.4, 73.2, 1586], ['', 34.3, 73.7], ['Baramula', 34.2, 74.36, 1586],
        ['Srinagar', 34.09, 74.79, 1586],
      ],
    },
    {
      nombre: 'Llevan el cuerpo de Mumtaz Mahal a Agra, 1631',
      tropa: 'caravana',
      fuente: ['Wikipedia · Mumtaz Mahal', 'https://en.wikipedia.org/wiki/Mumtaz_Mahal'],
      lugares: [['Burhanpur', 21.31, 76.23, 1631], ['', 23.2, 77.1], ['', 25.4, 77.7], ['Agra', 27.175, 78.042, 1632]],
    },
  ],
  'mogoles 1632 1687': [
    {
      nombre: 'Aurangzeb en el sur, 1681–1687',
      tropa: 'elefante',
      fuente: ['Wikipedia · Guerras entre mogoles y marathas', 'https://en.wikipedia.org/wiki/Mughal%E2%80%93Maratha_Wars'],
      lugares: [
        ['Ajmer', 26.45, 74.64, 1681], ['', 24, 75.4], ['Burhanpur', 21.31, 76.23, 0], ['Aurangabad', 19.88, 75.34, 0],
        ['Ahmednagar', 19.08, 74.73, 1683], ['Bijapur', 16.83, 75.71, 1686], ['Golconda', 17.383, 78.401, 1687],
      ],
    },
  ],
  'mogoles 1687 1739': [
    {
      nombre: 'Nader Shah llega a Delhi, 1738–1739',
      ajena: '#dcc084',
      traje: 'persa',
      tropa: 'caballo',
      fuente: ['Wikipedia · Invasión de Nader Shah', 'https://en.wikipedia.org/wiki/Nader_Shah\'s_invasion_of_India'],
      lugares: [
        ['Kandahar', 31.62, 65.7, 1738], ['Ghazni', 33.55, 68.42, 1738], ['Kabul', 34.53, 69.17, 1738], ['Jalalabad', 34.43, 70.45, 1738],
        ['Paso de Jáiber', 34.1, 71.1, 1738], ['Peshawar', 34.01, 71.57, 1738], ['Attock', 33.77, 72.37, 0], ['Wazirabad', 32.44, 74.11, 1739],
        ['Lahore', 31.59, 74.31, 1739], ['Karnal', 29.725, 77.07, 1739], ['Delhi', 28.656, 77.241, 1739],
      ],
    },
  ],
  'mogoles 1739 1857': [
    {
      nombre: 'La Compañía inglesa toma Delhi, 1803',
      ajena: '#90caff',
      traje: 'britanico',
      tropa: 'pie',
      fuente: ['Wikipedia · Batalla de Delhi, 1803', 'https://en.wikipedia.org/wiki/Battle_of_Delhi_(1803)'],
      lugares: [['Kanpur', 26.45, 80.33, 1803], ['', 27.2, 79], ['Aligarh', 27.9, 78.08, 1803], ['Delhi', 28.6125, 77.2917, 1803]],
    },
    {
      nombre: 'Los soldados rebeldes van de Meerut a Delhi, 1857',
      tropa: 'caballo',
      fuente: ['Wikipedia · Sitio de Delhi', 'https://en.wikipedia.org/wiki/Siege_of_Delhi'],
      lugares: [['Meerut', 28.98, 77.71, 1857], ['', 28.8, 77.45], ['Delhi', 28.656, 77.241, 1857]],
    },
  ],
}
// La misma campaña, vista desde el otro lado.
campañas['cartago -218 -202'].push({ ...campañas['romano -400 -146'][1], ajena: '#ff9378', traje: 'romano' })
