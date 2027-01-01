# Cómo leer los datos de Meridiano

La [licencia MIT](LICENSE) cubre el código original del atlas. Las bases de datos de terceros, las imágenes, los iconos, las tipografías y las bibliotecas se rigen por sus propios términos. Consulta también [los avisos de software](LICENCIAS.txt).

## Historia

Los 30 recorridos reúnen 189 acontecimientos. Catorce están en [cronicas.js](src/cronicas.js) y dieciséis en [culturas.js](src/culturas.js). La opción **Fuentes y mapas** en cada recorrido abre sus fuentes específicas. Entre ellas se encuentran los [recursos de Columbia sobre los mongoles](https://afe.easia.columbia.edu/mongols/history/history4_a.htm), [el Parlamento británico sobre la Compañía de las Indias Orientales](https://www.parliament.uk/about/living-heritage/evolutionofparliament/legislativescrutiny/parliament-and-empire/parliament-and-the-american-colonies-before-1765/parliament-and-the-east-india-company/) y [la Biblioteca del Congreso sobre Manila](https://blogs.loc.gov/international-collections/2021/10/negotiating-empire-part-i-from-magellan-to-the-founding-of-manila-16th-18th-centuries/).

En los dieciséis relatos de culturas.js, cada parada y cada apartado de **Vida** lleva su fuente debajo. Las curiosidades de «Para contar en la cena» también, y las de los catorce primeros recorridos están en [curiosidades.js](src/curiosidades.js). Cerca de la mitad de esos enlaces va a Wikipedia, porque varias páginas de museos, enciclopedias y la UNESCO no se dejaron leer al preparar los textos. Los relatos de Alejandro, los omeyas, los mogoles y los jemeres se apoyan sobre todo en Wikipedia y [Livius](https://www.livius.org/), junto con fuentes de su época como [el viaje de Nearco](https://sourcebooks.web.fordham.edu/ancient/arrian-bookVIII-India.asp), [la tablilla que anota la muerte de Alejandro](https://www.livius.org/sources/content/oriental-varia/a-contemporary-account-of-the-death-of-alexander/) y [la descripción de la corte de Akbar](https://franpritchett.com/00litlinks/abulfazl/ain_1_1_22.html). Donde las crónicas no coinciden, el texto dice «cuentan que» o «se discute». Si encuentras una fuente mejor, [propónla](https://github.com/MartinCerda17/meridiano/issues/new/choose).

Las 139 rutas que recorren las columnas están en [campanas.js](src/campanas.js), cada una con su fuente. Los lugares con nombre son reales; el trazo entre ellos es aproximado. En 45 se supone también el camino, y la pantalla lo dice: «Ruta ilustrativa».

Los 30 relatos de **La caída** están en [caidas.js](src/caidas.js), cada uno con sus fuentes, que también se ven en la misma pestaña. La voz que cuenta los catorce primeros es sintética.

Las 59 fotografías y reproducciones están en [la carpeta de Historia](docs/epocas). La [lista de piezas](datos/piezas.json) da el pie en español, la ficha del museo y la URL de la imagen de cada una. Los números de archivo empiezan en cero dentro de cada recorrido. Las 13 imágenes de [The Metropolitan Museum of Art](https://www.metmuseum.org/hubs/open-access) y las 46 del [Cleveland Museum of Art](https://www.clevelandart.org/open-access) se seleccionaron de sus colecciones de acceso abierto bajo [CC0](https://creativecommons.org/publicdomain/zero/1.0/). Algunas obras fueron creadas siglos después del suceso que evocan. Las fechas corresponden a las piezas y los pies aclaran la relación con cada relato.

Los 30 objetos en 3D, [catorce](src/vitrina.js) y [dieciséis](src/vitrina-culturas.js), son interpretaciones propias de formas históricas. Sus adornos, materiales y proporciones son ilustrativos. La Cúpula de la Roca se muestra como se ve hoy, con azulejos del siglo XVI y el dorado del XX. El Taj Mahal sigue las medidas de su [sitio oficial](https://tajmahal.gov.in/the-taj-exteriors.aspx). El casco macedonio reúne rasgos de varios: no se conserva ninguno que se sepa de Alejandro. Para contrastarlos con piezas conservadas, consulta la sección **Museo**.

La colección de 79 áreas y cortes temporales adapta *Historical Basemaps*, de A. Ourednik y colaboradores. Se distribuyen la [colección](docs/epocas/tierras.js) y su [script](scripts/epocas.py) bajo [GPL v3](docs/epocas/GPL.txt). Las 70 zonas de los relatos de culturas.js no vienen de esa colección: se dibujaron a mano en [zonas.js](src/zonas.js). Todas las áreas de esos relatos se comprobaron contra la ubicación de 116 ciudades y sitios. Consulta [fuentes, método, modificaciones y limitaciones de los mapas](CARTOGRAFIA.md).

## Escenas de 360 grados

- Cuatro momentos se pueden ver por dentro: el río Onon en 1206, el Foro romano en el 27 a. C., las murallas de Constantinopla en 1453 y la calzada de Tlacopan en 1521. **Son reconstrucciones hechas con inteligencia artificial**, no fotos ni modelos medidos, y la pantalla lo dice siempre.
- Cada escena se describió a partir de crónicas, excavaciones y estudios. Los seis puntos de cada una llevan su fuente, y el botón de información separa lo que se sabe de lo que imaginamos.
- Las citas, lo que se corrigió y lo que todavía se discute están en [fuentes/escenas/LEEME.md](fuentes/escenas/LEEME.md).
- El humo, el agua, las telas, las aves y el eclipse los anima el navegador. La luna de Constantinopla se ve más grande y más alta de lo que estaba, y su sombra pasa en segundos en vez de más de una hora.

## Indicadores

El portal usa una copia procesada de las series entre 2000 y 2025. La ficha muestra el último dato de cada serie. Las líneas unen observaciones disponibles, con huecos en la tabla cuando falta un año. El comparador busca el último año común para cada par de países. Las capas estadísticas generales usan 2024. Las fuentes pueden revisar cifras históricas y las observaciones recientes pueden ser estimaciones.

Los dólares son estadounidenses corrientes. La coma separa millares y el punto indica decimales. M equivale a un millón, mil M a mil millones y bill. a un millón de millones.

- [Banco Mundial, World Development Indicators](https://datatopics.worldbank.org/world-development-indicators/). Se conservaron los códigos en `defs` de [mundo.json](datos/mundo.json). Cada indicador enlaza a su serie. Se seleccionaron países, años y variables, y se tradujeron las etiquetas. Consulta las [condiciones de uso del Banco Mundial](https://www.worldbank.org/en/about/legal/terms-of-use-for-datasets) y los metadatos de cada proveedor.
- En la ficha económica, los porcentajes respecto al PIB y la composición de las exportaciones proceden de WDI. Puedes consultar otra fuente en [WITS](https://wits.worldbank.org/). La edición pública excluye las tablas descargadas de WITS. Consulta las [condiciones del proveedor](https://wits.worldbank.org/WITS/wits/registration/TermsAndCondtions.aspx).
- [PNUD, Human Development Report](https://hdr.undp.org/data-center), con procesamiento de Our World in Data. Se usan el [índice de desarrollo humano](https://ourworldindata.org/grapher/human-development-index) y los [años de escolaridad](https://ourworldindata.org/grapher/years-of-schooling).
- OCDE, PISA, vía Our World in Data. Resultados de [matemáticas](https://ourworldindata.org/grapher/pisa-mean-performance-on-the-mathematics-scale-by-sex) y [lectura](https://ourworldindata.org/grapher/pisa-mean-performance-on-the-reading-scale-by-sex) por sexo para estudiantes de 15 años. Se muestran los ciclos disponibles.
- [Our World in Data, Energy](https://github.com/owid/energy-data) y su [diccionario por variable](https://github.com/owid/energy-data/blob/master/owid-energy-codebook.csv). Las fuentes incluyen [Ember, Yearly Electricity Data 2026](https://ember-energy.org/data/yearly-electricity-data/), [Energy Institute, Statistical Review of World Energy 2025](https://www.energyinst.org/statistical-review/) y The Shift Data Portal, Energy production from fossil fuels 2019. La generación eléctrica y la energía contenida en combustibles se reportan por separado. Las series auxiliares de [población](https://ourworldindata.org/population-sources) y [esperanza de vida](https://ourworldindata.org/grapher/life-expectancy) se identifican en la ficha correspondiente.
- [FMI, World Economic Outlook](https://www.imf.org/external/datamapper/NGDPD@WEO/TWN) para el PIB, el PIB por habitante y el crecimiento de Taiwán. Se convirtió la unidad de miles de millones de dólares a dólares en el PIB total. [Estado de la Ciudad del Vaticano](https://www.vaticanstate.va/en/state-and-government/general-informations/population.html) para el número de residentes en 2024.

## Comercio en el globo

**Fuente de los flujos**. [CEPII, BACI](https://www.cepii.fr/CEPII/en/bdd_modele/bdd_modele_item.asp?id=37), SA 2017 y SA 2022, versión 202601. El archivo se publicó el 22 de enero de 2026 y el portal indica la actualización del 30 de enero de 2026. Se conserva la atribución bajo la [Licencia Abierta Etalab 2.0](https://github.com/etalab/licence-ouverte/blob/master/open-licence.md). Consulta la [documentación técnica](https://www.cepii.fr/DATA_DOWNLOAD/baci/doc/baci_webpage.html).

> Gaulier, G. y Zignago, S. (2010). [BACI: International Trade Database at the Product-Level. The 1994–2007 Version](https://www.cepii.fr/CEPII/fr/publications/wp/abstract.asp?NoDoc=2726). CEPII Working Paper 2010-23.

Meridiano incorpora 88,445,514 registros positivos de 226 economías o zonas comerciales para 2017–2024. El último año es provisional. La edición SA 2017 se usa de 2017 a 2021 con 5,381 categorías. La edición SA 2022 se usa de 2022 a 2024 con 5,606 categorías. La cifra de cada año procede de una sola edición. Las estimaciones de BACI pueden diferir entre ediciones, incluso si se mantiene el código.

Para comparar subpartidas se exige el mismo código de seis dígitos en ambas ediciones y se excluyen los cambios de alcance identificados en la [tabla I de correlación de la Organización Mundial de Aduanas](https://www.wcoomd.org/en/topics/nomenclature/instrument-and-tools/hs-nomenclature-2022-edition/correlation-tables-hs-2017-2022.aspx). Hay 5,069 series completas. Para categorías nuevas, retiradas o con cambios se reproduce el tramo de la edición seleccionada. La opción de todas las mercancías incluye el catálogo completo de cada año. Si se elige un socio sin registro en algún año, se conserva el par y se deja el importe sin dato. No se interpolan ni se sustituyen cifras ausentes.

Cada registro concilia lo declarado por el exportador y el importador. El atlas convierte miles de USD corrientes a dólares enteros multiplicando por mil. La valoración FOB excluye el flete y el seguro internacionales. Los totales suman mercancías, sin servicios. Un flujo ausente puede deberse a falta de datos.

Las flechas van del exportador al importador. Los arcos unen puntos geográficos de referencia. Los envíos pueden pasar por otros territorios y las reexportaciones pueden tener un origen productivo diferente. La vista de conjunto traza los 7, 15 o 30 flujos principales por valor. Los cambios de grosor se suavizan durante la animación y se usa una escala de raíz cuadrada relativa al máximo de la selección a lo largo del periodo. La variación interanual compara valores nominales. Los precios, el tipo de cambio y las cantidades pueden influir en ella. El listado permite aislar los demás. La cuota de cada socio usa como denominador el valor de la selección. En la vista mundial se suma una sola vez cada registro.

La categoría BACI 490, otras economías de Asia sin especificar, se representa como **Taiwán\*** siguiendo la aproximación del CEPII. Puede incluir otras economías. Algunos territorios y países del atlas carecen de desglose aduanero propio. Las dos referencias adicionales para IOT y ATF son aproximaciones geográficas.

**Nombres de productos**. [MDIC/SECEX de Brasil, datos abiertos de Comex Stat](https://www.gov.br/mdic/pt-br/assuntos/comercio-exterior/estatisticas/base-de-dados-bruta), [tabla NCM_SH](https://balanca.mdic.gov.br/balanca/bd/tabelas/NCM_SH.csv), campo `NO_SH6_ESP`. Las descripciones ausentes se resumieron en español a partir de BACI. El buscador incluye títulos breves y sinónimos propios. Usa el código SA para distinguir subpartidas cercanas. Consulta el [proceso de preparación](scripts/README.md).

## Mundo de dinosaurios

**Fósiles**. [Paleobiology Database](https://paleobiodb.org/), consultada el 28 y el 30 de diciembre de 2026 por género. Su servicio de datos indica la licencia [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/). [dinosaurios.json](datos/dinosaurios.json) guarda las coordenadas, la formación y el número de colección de una selección de sitios separados entre sí. No es la lista completa de hallazgos. La marca **por confirmar** señala registros sin especie segura, con una identificación discutida o basados en restos aislados. Se omitieron registros con fechas o coordenadas incompatibles con la especie. En Sonora la base registra dientes atribuidos a Tyrannosaurus rex, de la formación Lomas Coloradas.

**Continentes**. Rotaciones totales del modelo MERDITH2021, obtenidas de [GPlates Web Service](https://gws.gplates.org/) para nueve edades entre 67 y 228 millones de años. Se interpola entre ellas.

> Merdith, A. S. y colaboradores (2021). [Extending full-plate tectonic models into deep time: Linking the Neoproterozoic and the Phanerozoic](https://doi.org/10.1016/j.earscirev.2020.103477). Earth-Science Reviews, 214, 103477. [Datos del modelo](https://doi.org/10.5281/zenodo.10346399), CC BY 4.0.

El mapa usa la silueta de los países de hoy para que se reconozcan. Cada país viaja con una sola placa, con cortes sencillos en Rusia, China, Indonesia, Argentina y Chile. Las costas antiguas eran distintas y varios mares interiores cubrían parte de los continentes. Las islas volcánicas recientes no se dibujan. Los bosques y desiertos son una ilustración según la latitud.

**Asteroide**. Ubicación, edad y tamaño de [Chicxulub](https://en.wikipedia.org/wiki/Chicxulub_crater). El recorrido y la onda son una representación visual.

**Animales**. Las tiras de marcha de [fuentes/dinos](fuentes/dinos) se generan con los modelos de [Mesozoico](https://github.com/MartinCerda17/mesozoico). El color de la piel es ilustrativo y no están a escala con el globo.

## Sectores y recursos

- [U.S. Geological Survey, Mineral Commodity Summaries 2026](https://pubs.usgs.gov/periodicals/mcs2026/mcs2026.pdf). El atlas convierte las estimaciones de producción de 2025 a toneladas métricas y calcula proporciones con los totales mundiales redondeados. La tabla de cada tema incluye los países desglosados en su fuente. Las economías sin cifra individual pueden producir el material. Los tres mapas de [litio](https://pubs.usgs.gov/periodicals/mcs2026/mcs2026-lithium.pdf) separan producción anual, reservas y recursos geológicos. Las [operaciones del salar de Atacama](https://ir.sqm.com/es/static-files/749f6f2c-9a95-4c28-9918-7408e3e02a29#page=8) emplean salmuera. El objeto 3D ilustra la espodumena.
- Semiconductores. [SIA y BCG](https://www.semiconductors.org/wp-content/uploads/2024/05/Report_Emerging-Resilience-in-the-Semiconductor-Supply-Chain.pdf), [TSMC, informe de 2024](https://investor.tsmc.com/sites/ir/annual-report/2024/2024%20Annual%20Report%20E.pdf) y [ASML](https://www.asml.com/en/technology/all-about-microchips/how-microchips-are-made). El mapa destaca ejemplos de funciones industriales.
- Las fortalezas son una selección editorial basada en presencia industrial, desgloses del USGS y posición relativa en indicadores. La selección se puede revisar en [datos.js](src/datos.js). No se asigna una puntuación general de poder. Las ilustraciones 3D son didácticas y no están a escala.

## Estados, provincias y regiones

- Contornos de [Natural Earth, Admin 1 – States, Provinces, 1:10m](https://www.naturalearthdata.com/downloads/10m-cultural-vectors/10m-admin-1-states-provinces/), versión 5.1.1 de 2022, de [dominio público](https://www.naturalearthdata.com/about/terms-of-use/). El archivo se leyó una vez y no está en el repositorio: mide 14.2 MB.
- [estados.mjs](scripts/estados.mjs) lo une y lo simplifica. En algunos países junta el nivel más fino en la división que la gente conoce: Francia, Italia y Filipinas en regiones, España en comunidades autónomas, Reino Unido en sus cuatro naciones, Irlanda en condados. Las fronteras interiores se simplifican a 0.0035 grados y la costa a 0.011.
- Los países de menos de 1,000 km² no llevan divisiones, porque no se distinguen ni con el mayor acercamiento.
- Los nombres en español y el tipo de cada división están en [datos/estados.json](datos/estados.json). Parten de Natural Earth y se revisaron país por país. Cuando un país cambió sus divisiones después de ese mapa, su ficha lo dice y enlaza la fuente.
- La superficie se calcula con los contornos sin simplificar, sobre una esfera de 6,371 km de radio. Es aproximada: no descuenta lagos y puede diferir de la cifra oficial.
- Natural Earth dibuja quién administra cada territorio, no quién tiene la razón. Los lugares en disputa llevan una aclaración con su fuente.

## Geografía e imágenes

- 197 fichas principales, incluidos los 193 miembros de Naciones Unidas, la Santa Sede, Palestina, Taiwán y Kosovo. Se suman 47 territorios y zonas. Los límites son de referencia y la inclusión de una ficha no implica una posición diplomática.
- Geometrías de [Natural Earth](https://www.naturalearthdata.com/about/terms-of-use/) vía [World Atlas](https://github.com/topojson/world-atlas). Nombres, monedas, capitales, superficie de referencia y códigos adaptados de [mledoze/countries](https://github.com/mledoze/countries), con traducciones, coordenadas de etiqueta y ajustes de presentación. La base geográfica adaptada de countries en los metadatos de [mundo.json](datos/mundo.json) se ofrece bajo [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/). Los campos estadísticos proceden de las fuentes anteriores.
- Banderas de [flag-icons](https://github.com/lipis/flag-icons). Textura NASA Blue Marble y mapa de relieve del [ejemplo de three-globe](https://github.com/vasturiano/three-globe/tree/master/example/img) de Vasco Asturiano. [Licencia de three-globe](fuentes/three-globe-LICENSE).
- De cerca, el globo recorta el mar con las costas vectoriales de Natural Earth y le suma un grano fino al relieve. Ese grano es una textura ilustrativa que calcula el navegador. No representa montes ni valles medidos.
- [Cuernos del Paine in Torres del Paine National Park](https://commons.wikimedia.org/wiki/File:Cuernos_del_Paine_in_Torres_del_Paine_National_Park.jpg), Pedro Szekely, vía Wikimedia Commons, [CC BY-SA 2.0](https://creativecommons.org/licenses/by-sa/2.0/). Se utilizó una versión de menor resolución con recorte y sombreado en la interfaz. La adaptación fotográfica, incluida en la portada, conserva esa licencia.
