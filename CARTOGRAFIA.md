# Cómo leer el globo histórico

[Explorar Historia](https://martincerda17.github.io/meridiano/#historia) · [Ver las fuentes y los objetos](FUENTES.md#historia)

El año de la barra sitúa un **acontecimiento**. La leyenda de color bajo el relato identifica la **época del mapa** o el área que sirve de referencia. Dos paradas pueden compartir un mapa. En una transición, el color avanza como tinta desde el territorio anterior hasta el nuevo; si se perdieron tierras, se retira. La distancia entre las marcas de la barra corresponde al número de paradas y los años entre ellas pueden variar mucho. La abreviatura «c.» señala una fecha aproximada.

El punto blanco localiza el suceso, a veces en un sitio que quedó fuera del territorio. Viena resistió el asedio otomano de 1683. El Cairo figura en la peregrinación de Mansa Musa. Los puntos de color permiten volver a una parada anterior. La línea punteada enlaza dos lugares por el globo y se desconoce en muchos casos el itinerario preciso.

## Las columnas que marchan

Cuando un territorio crece, unas columnas pequeñas salen hacia las zonas nuevas. Si hubo una campaña o un viaje conocido, pasan por sus lugares reales, con el año en que ocurrió. El letrero dice cuál es y la ficha enlaza su fuente. Si no, el camino se calcula del contorno viejo al centro de cada zona nueva y se lee «Ruta ilustrativa».

El número de figuras, su ropa y sus barcos son ilustrativos y no representan el tamaño de un ejército. El orden en que avanza la tinta tampoco es una cronología: solo indica qué tierras se sumaron entre dos fechas. Algunas rutas juntan varias expediciones, como la de Bursa a Constantinopla, que resume 127 años. Otras, como la peregrinación de Mansa Musa o el sitio de Viena, no sumaron territorio. Las figuras de otro color son de quien avanza sobre el imperio que estás viendo.

En **El mundo en el año…** la regla sí es una escala de tiempo, con más espacio para los siglos recientes. Reúne las 30 historias y dibuja, para cada una, el contorno de la etapa en que se encontraba. Cada renglón indica de qué época es. Si no hay un contorno razonable se marca solo una ciudad de referencia. Las fechas de inicio y fin de cada historia están en [siglos.js](src/siglos.js). En cualquier año existían muchos otros pueblos y Estados que el atlas todavía no cuenta.

## Qué indican las áreas de color

- **Mongoles**. En 1279 se distinguen cuatro grandes esferas de gobierno, con diferentes grados de autonomía y tributación. En 1368 el mapa sigue a la corte Yuan que se retira hacia Mongolia. Los demás kanatos tuvieron sus propias trayectorias.
- **Roma y los otomanos**. El mapa de Trajano incluye ocupaciones breves. En 395 se separan Oriente y Occidente. La última escena romana acerca el globo a Constantinopla. En «Otra mirada a 1453» se puede ver la región desde el recorrido otomano.
- **Monarquía española y expansión británica**. Se muestran las principales posesiones y algunas reclamaciones, incluidas zonas donde numerosos pueblos mantenían su autonomía. La presencia en costas, puertos y rutas podía ser muy diferente de la del interior. En torno a 1920 hay colores distintos para los dominios autónomos, las administraciones de posguerra y el conjunto de colonias, protectorados y metrópoli. El último mapa británico solo destaca los dos lugares del relato de Hong Kong.
- **México y los Andes**. El color puede indicar redes de tributo. El control político cambiaba de una comunidad a otra. En los episodios de conquista se puede pasar de un relato al otro sin cambiar el año.
- **Sumeria, las polis griegas y el mundo maya**. Los mapas señalan regiones culturales o conjuntos de ciudades. Hubo múltiples gobiernos y alianzas. La historia de un pueblo puede continuar mucho después de la caída de una capital.

- **Doce culturas con zona aproximada**. Sus áreas tienen la orilla difuminada porque no son fronteras. Las más tenues señalan contacto o influencia, no gobierno: así se ven los olmecas en Oaxaca, los cretenses en el Egeo o Teotihuacan en la zona maya. El valle del Indo y Polinesia fueron culturas repartidas en muchas comunidades, no imperios. Las fronteras mauryas y las de Aksum hacia 270 son inciertas. No se sabe quién navegó en el contacto entre Polinesia y América.
- **Alejandro y sus herederos**. El contorno de 323 a. C. junta tierras que gobernó con firmeza y otras por donde solo pasó. Las etapas anteriores son zonas dibujadas a mano. La colección muestra en 300 a. C. los dominios de Antígono, que murió en Ipso en 301 a. C. El esquema de Meridiano los reparte entre los vencedores, quita a Seleuco lo que cedió a los mauryas y deja fuera Chipre y las ciudades griegas independientes.
- **Omeyas**. Todas sus áreas son zonas dibujadas a mano. El mapa de 700 de la colección conserva a los sasánidas, vencidos en 651, y omite el Magreb, así que no se usó. La parada de 711 muestra el tamaño máximo, de hacia 720. El sitio de la batalla contra Rodrigo no se conoce.
- **Mogoles de la India**. El contorno de 1605 es un esquema: une los dominios que la colección dibuja en 1530 con los sultanatos y reinos que Akbar conquistó o hizo aliados, como los rajputs. El de 1700 viene de la colección. Las zonas de 1526, 1575, 1739 y 1857 se dibujaron a mano. Entre 1540 y 1555 mandó en Delhi otra familia y el mapa por año no muestra contorno.
- **Imperio jemer**. Los contornos hacia 1000, 1200 y 1400 señalan dominio e influencia, no una frontera vigilada. El de 1296 es un recorte del de 1200, sin Lopburi ni el centro de Tailandia. El núcleo de 802 es supuesto: casi todo lo que se sabe viene de una inscripción hecha 250 años después.

La superficie terrestre usa el relieve actual de Meridiano. De cerca, su grano fino es ilustrativo. Las costas, enclaves, fronteras discutidas y pequeños territorios están simplificados. Se omiten muchas islas y posesiones de corta duración. Cuando falta una extensión defendible, se indica solo el lugar de la parada. Conviene usar estos mapas para ubicar y comparar procesos históricos, y consultar las lecturas de cada recorrido para profundizar. La escala y la incertidumbre de las áreas impiden medir superficies políticas precisas.

## Procedencia y modificaciones

La colección geográfica independiente [tierras.js](docs/epocas/tierras.js) adapta [Historical Basemaps de A. Ourednik y colaboradores, revisión 2bc211e](https://github.com/aourednik/historical-basemaps/tree/2bc211ee968eef5706857a171e68c199ae47c80f). Su [documentación y créditos](https://github.com/aourednik/historical-basemaps/blob/2bc211ee968eef5706857a171e68c199ae47c80f/README.md#credits) explican la diversidad de las fuentes originales, incluidas las aportaciones de ThinkQuest Team C006628.

Meridiano seleccionó regiones por nombre y año, unió polígonos y recortó áreas. Añadió esquemas para explicar etapas intermedias como el avance mongol, la primera expansión otomana y las conquistas en los Andes. El reparto después de Ipso, los dominios de Akbar y el de los jemeres hacia 1296 también son esquemas. Además, dibujó áreas de referencia como la cuenca de México y el sur de Mesopotamia. Los esquemas son aproximaciones didácticas del proyecto. El [script de preparación](scripts/epocas.py) documenta los recortes, combinaciones y trazos manuales. Se simplificaron los contornos con tolerancia de 0.044 grados, se ajustaron a una cuadrícula de 0.001 grados y se orientaron para proyectarlos con D3. Esta resolución técnica no expresa precisión histórica.

La colección y su script se distribuyen con [GNU GPL versión 3](docs/epocas/GPL.txt), sin garantía. El código de la interfaz está bajo [MIT](LICENSE). Las imágenes de museo tienen [créditos individuales](datos/piezas.json).

Las 54 zonas de [zonas.js](src/zonas.js) son dibujos propios, con pocas coordenadas y bajo la misma licencia que la interfaz. `npm test -- culturas` comprueba que las ciudades principales queden dentro.

## Reproducir la colección

Los datos preparados se incluyen en el repositorio. Para regenerarlos, ejecuta desde la raíz con Python 3 y Shapely 2 en un entorno aparte.

```sh
python3 -m venv .venv-mapas
.venv-mapas/bin/python -m pip install 'shapely>=2,<3'
.venv-mapas/bin/python scripts/epocas.py
```

El programa descarga los GeoJSON de la revisión indicada. Para reutilizar una copia local, asigna a `ATLAS_CACHE` la ruta de la carpeta que contiene los archivos `world_*.geojson` de esa revisión. Cada elemento lleva `id`, `base` (año o años de referencia, o `null` para un dibujo propio) y `nota` (leyenda visible). En [las crónicas](src/cronicas.js), `geo` enlaza cada parada con una o varias áreas. Los años negativos corresponden a fechas antes de Cristo.

Tras modificar la interfaz o las crónicas, ejecuta `npm run build` y `npm test -- culturas marcha imperios siglos`. Las pruebas utilizan Chrome para recorrer los hitos, comprobar la cartografía, leer las imágenes, abrir los modelos y revisar la vista por año.
