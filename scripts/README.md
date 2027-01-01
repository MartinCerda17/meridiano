# Preparar los datos comerciales

La versión del repositorio ya incluye los índices y los bloques. No hace falta descargar la fuente para compilar el atlas.

Para reproducir esta edición, guarda el [ZIP de BACI HS22, versión 202601](https://www.cepii.fr/DATA_DOWNLOAD/baci/data/BACI_HS22_V202601.zip) y la [tabla NCM_SH.csv de MDIC/SECEX](https://balanca.mdic.gov.br/balanca/bd/tabelas/NCM_SH.csv) fuera del repositorio, por ejemplo en `../insumos`. Guarda también el [ZIP HS17](https://www.cepii.fr/DATA_DOWNLOAD/baci/data/BACI_HS17_V202601.zip) y la [tabla I de la OMA](https://www.wcoomd.org/-/media/wco/public/global/pdf/topics/nomenclature/instruments-and-tools/hs-nomenclature-2022/table-i_en.pdf?la=en) como `hs22.pdf`. Extrae los CSV de 2017–2021 del ZIP HS17 y los de 2022–2024 y la tabla de países del ZIP HS22 en esa misma carpeta. Se usaron las siguientes sumas SHA-256.

| Archivo | SHA-256 |
| --- | --- |
| BACI HS17 | `16aaa22d3b000cc87744c2c28ac97ce44394c3adf315ec259451d5bb4fcae609` |
| Tabla I | `e6aa91163b993bee6d7bf77c2a5e01914c6a9794829f9164491442ec2b1c1361` |
| BACI HS22 | `376f9b4cda53710a580f347b9bae69c5fb16911d0ae19b50896c109bd5dfb1f7` |
| NCM_SH.csv | `cd1758b2917ff24fde5fd892208765ae150098cfe1c7868fd82ab8354549e116` |

La tabla del MDIC se publica en una URL que puede cambiar de contenido. Revisa cualquier diferencia de nomenclatura antes de generar una nueva edición.

Desde la raíz y con Python 3.11 o posterior ejecuta en un entorno virtual

```sh
python3 -m pip install duckdb==2.0.1 pymupdf
python3 scripts/comercio.py ../insumos 2024
for year in 2017 2018 2019 2020 2021 2022 2023
do
  python3 scripts/comercio.py ../insumos "$year"
done
python3 scripts/cobertura.py ../insumos/hs22.pdf
node scripts/empacar.mjs ../insumos/bloques ../insumos/exactos
node scripts/aligerar.mjs ../insumos/exactos docs/flujos/2 justo
npm run build
npm test -- datos flujos
```

`comercio.py` deja sus bloques anuales en `../insumos/bloques`, fuera del repositorio. `empacar.mjs` los une sin perder un dólar en `../insumos/exactos`, también fuera del repositorio. `aligerar.mjs` escribe de ahí `docs/flujos/`, que es lo único que se publica: pesa 121 MB en lugar de 441. Cada edición va en su propia carpeta, con el número de `EDICION` en [flujos.js](../src/flujos.js), para que nadie reciba bloques de dos ediciones a la vez: al publicar una nueva, sube el número y borra la carpeta anterior. Para rehacer la misma, borra primero `docs/flujos/2`: `aligerar.mjs` no escribe sobre una carpeta que ya existe. Los bloques exactos de la edición 202601 también están en el historial de este repositorio: `git archive bff928f docs/flujos`.

## Tablas

El año 2024 fija el orden de las economías. Cada año adicional genera `datos/serieAAAA.json`, que usa nombres nulos cuando puede reutilizar la descripción de 2024. Las posiciones de los productos son propias de cada año. Para cruzar ediciones, `datos/cambios.json` identifica los códigos que requieren separar la serie. El script de cobertura usa la disposición de las columnas del PDF de noviembre de 2020. Si cambia el documento, revisa la extracción.

## Formato publicado

Los ocho años de un mismo intercambio viajan juntos. Así se guardan una sola vez los países y el producto, y la línea del tiempo se consulta con una descarga. Qué trae cada archivo está al inicio de [flujos.js](../src/flujos.js), y cómo se codifica, en [codec.js](../src/codec.js).

| Archivo | Contenido |
| --- | --- |
| `indice.bin` | Productos, economías, totales mundiales, lo que cada economía vende y compra de todo, y en qué archivo está cada cosa. Un uint32 con el tamaño, gzip (JSON y tablas) y los totales mundiales codificados |
| `pN.bin` | Quién le vende a quién, para un grupo de productos. De cada economía, su total, cuántos socios no se enlistan y cuánto suman |
| `cN.bin` | Lo que exporta e importa la economía N por producto |
| `bN-M.bin` | Los productos principales que N le vende a cada socio, y cuántos y cuánto suman los demás |
| `total.bin` | Todas las mercancías juntas, entre cada par |

### Qué se redondea y qué se deja fuera

- **Montos**: cuatro cifras desde 100 millones de dólares, tres desde un millón, dos desde mil y una abajo de eso. La pantalla pone ≈ en cada monto, quita el decimal de un porcentaje cuando el redondeo no lo permite y no escribe una variación que cabe en el redondeo.
- **Intercambios muy pequeños**: de un producto entre dos países se deja fuera lo que en ningún año llegó a 100 mil dólares ni al 5 % de lo que alguno de los dos comercia de ese producto, salvo que esté entre los diez productos principales de la pareja. Son 39 % de los registros y 0.16 % del valor.
- **Entre dos países**: la lista trae los productos que algún año llegaron a un millón de dólares y los principales: los que juntan 95 % del valor o los 30 mayores, sin los intercambios muy pequeños que no estén entre los diez primeros de la pareja. Entre países que comercian poco puede juntar menos de 95 %. Los demás se buscan ahí mismo y se abren desde `pN.bin`, que solo trae el monto de los que se enlistan en su producto.
- **Los totales no cambian**: se calculan antes de quitar nada. Lo que no se enlista aparece contado y sumado como «otros». Esa suma se guarda aparte: restar montos ya redondeados daría cifras falsas.

La prueba `flujos` recorre todos los archivos. Comprueba los registros y los montos de cada año, que los totales por economía, pareja y producto coincidan y que las tres formas de consultar cuenten lo mismo. Una nueva edición requiere revisar los controles, la clasificación y las atribuciones de [FUENTES.md](../FUENTES.md).

Los valores proceden de CEPII, BACI 202601, actualización del 30 de enero de 2026, [Etalab 2.0](https://github.com/etalab/licence-ouverte/blob/master/open-licence.md). La licencia MIT cubre el código original.

## Otros programas

- `epocas.py` prepara los [mapas históricos](../CARTOGRAFIA.md).
- `imagenes.py` reduce las texturas y las fotografías.
- `arcos.mjs`, `placas.mjs` y `series.mjs` compactan fronteras, placas y series durante `npm run build`.
- `servidor.mjs` y `abrir.mjs` encienden el sitio en esta computadora.
