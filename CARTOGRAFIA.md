# Cómo leer el globo histórico

[Explorar Historia](https://martincerda17.github.io/meridiano/#historia) · [Ver las fuentes y los objetos](FUENTES.md#historia)

El año de la barra sitúa un **acontecimiento**. La leyenda de color bajo el relato identifica la **época del mapa** o el área que sirve de referencia. Dos paradas pueden compartir un mapa. En una transición se desvanece un contorno y aparece el siguiente. La distancia entre las marcas de la barra corresponde al número de paradas y los años entre ellas pueden variar mucho. La abreviatura «c.» señala una fecha aproximada.

El punto blanco localiza el suceso, a veces en un sitio que quedó fuera del territorio. Viena resistió el asedio otomano de 1683. El Cairo figura en la peregrinación de Mansa Musa. Los puntos de color permiten volver a una parada anterior. La línea punteada enlaza dos lugares por el globo y se desconoce en muchos casos el itinerario preciso.

En **El mundo en el año…** la regla sí es una escala de tiempo, con más espacio para los siglos recientes. Reúne las 14 historias y dibuja, para cada una, el contorno de la etapa en que se encontraba. Cada renglón indica de qué época es. Si no hay un contorno razonable se marca solo una ciudad de referencia. Las fechas de inicio y fin de cada historia están en [siglos.js](src/siglos.js). En cualquier año existían muchos otros pueblos y Estados que el atlas todavía no cuenta.

## Qué indican las áreas de color

- **Mongoles**. En 1279 se distinguen cuatro grandes esferas de gobierno, con diferentes grados de autonomía y tributación. En 1368 el mapa sigue a la corte Yuan que se retira hacia Mongolia. Los demás kanatos tuvieron sus propias trayectorias.
- **Roma y los otomanos**. El mapa de Trajano incluye ocupaciones breves. En 395 se separan Oriente y Occidente. La última escena romana acerca el globo a Constantinopla. En «Otra mirada a 1453» se puede ver la región desde el recorrido otomano.
- **Monarquía española y expansión británica**. Se muestran las principales posesiones y algunas reclamaciones, incluidas zonas donde numerosos pueblos mantenían su autonomía. La presencia en costas, puertos y rutas podía ser muy diferente de la del interior. En torno a 1920 hay colores distintos para los dominios autónomos, las administraciones de posguerra y el conjunto de colonias, protectorados y metrópoli. El último mapa británico solo destaca los dos lugares del relato de Hong Kong.
- **México y los Andes**. El color puede indicar redes de tributo. El control político cambiaba de una comunidad a otra. En los episodios de conquista se puede pasar de un relato al otro sin cambiar el año.
- **Sumeria, las polis griegas y el mundo maya**. Los mapas señalan regiones culturales o conjuntos de ciudades. Hubo múltiples gobiernos y alianzas. La historia de un pueblo puede continuar mucho después de la caída de una capital.

La superficie terrestre usa el relieve actual de Meridiano. De cerca, su grano fino es ilustrativo. Las costas, enclaves, fronteras discutidas y pequeños territorios están simplificados. Se omiten muchas islas y posesiones de corta duración. Cuando falta una extensión defendible, se indica solo el lugar de la parada. Conviene usar estos mapas para ubicar y comparar procesos históricos, y consultar las lecturas de cada recorrido para profundizar. La escala y la incertidumbre de las áreas impiden medir superficies políticas precisas.

## Procedencia y modificaciones

La colección geográfica independiente [tierras.js](docs/epocas/tierras.js) adapta [Historical Basemaps de A. Ourednik y colaboradores, revisión 2bc211e](https://github.com/aourednik/historical-basemaps/tree/2bc211ee968eef5706857a171e68c199ae47c80f). Su [documentación y créditos](https://github.com/aourednik/historical-basemaps/blob/2bc211ee968eef5706857a171e68c199ae47c80f/README.md#credits) explican la diversidad de las fuentes originales, incluidas las aportaciones de ThinkQuest Team C006628.

Meridiano seleccionó regiones por nombre y año, unió polígonos y recortó áreas. Añadió esquemas para explicar etapas intermedias como el avance mongol, la primera expansión otomana y las conquistas en los Andes. También dibujó áreas de referencia como la cuenca de México y el sur de Mesopotamia. Los esquemas son aproximaciones didácticas del proyecto. El [script de preparación](scripts/epocas.py) documenta los recortes, combinaciones y trazos manuales. Se simplificaron los contornos con tolerancia de 0.044 grados, se ajustaron a una cuadrícula de 0.001 grados y se orientaron para proyectarlos con D3. Esta resolución técnica no expresa precisión histórica.

La colección y su script se distribuyen con [GNU GPL versión 3](docs/epocas/GPL.txt), sin garantía. El código de la interfaz está bajo [MIT](LICENSE). Las imágenes de museo tienen [créditos individuales](datos/piezas.json).

## Reproducir la colección

Los datos preparados se incluyen en el repositorio. Para regenerarlos, ejecuta desde la raíz con Python 3 y Shapely 2 en un entorno aparte.

```sh
python3 -m venv .venv-mapas
.venv-mapas/bin/python -m pip install 'shapely>=2,<3'
.venv-mapas/bin/python scripts/epocas.py
```

El programa descarga los GeoJSON de la revisión indicada. Para reutilizar una copia local, asigna a `ATLAS_CACHE` la ruta de la carpeta que contiene los archivos `world_*.geojson` de esa revisión. Cada elemento lleva `id`, `base` (año o años de referencia, o `null` para un dibujo propio) y `nota` (leyenda visible). En [las crónicas](src/cronicas.js), `geo` enlaza cada parada con una o varias áreas. Los años negativos corresponden a fechas antes de Cristo.

Tras modificar la interfaz o las crónicas, ejecuta `npm run build` y `npm test -- imperios siglos`. Las pruebas utilizan Chrome para recorrer los hitos, comprobar la cartografía, leer las imágenes, abrir los modelos y revisar la vista por año.
