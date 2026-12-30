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
node scripts/empacar.mjs ../insumos/bloques
npm run build
npm test -- datos flujos
```

`comercio.py` deja sus bloques anuales en `../insumos/bloques`, fuera del repositorio. `empacar.mjs` los une en `docs/flujos/`, que es lo único que se publica. Usa ocho procesos y tarda menos de un minuto.

## Tablas

El año 2024 fija el orden de las economías. Cada año adicional genera `datos/serieAAAA.json`, que usa nombres nulos cuando puede reutilizar la descripción de 2024. Las posiciones de los productos son propias de cada año. Para cruzar ediciones, `datos/cambios.json` identifica los códigos que requieren separar la serie. El script de cobertura usa la disposición de las columnas del PDF de noviembre de 2020. Si cambia el documento, revisa la extracción.

## Formato publicado

Los ocho años de un mismo intercambio viajan juntos. Así se guardan una sola vez los países y el producto, y la línea del tiempo se consulta con una descarga. La descripción byte por byte está al inicio de [flujos.js](../src/flujos.js).

| Archivo | Contenido | Montos |
| --- | --- | --- |
| `indice.bin` | Productos, economías, totales mundiales y en qué archivo está cada cosa. JSON con gzip | Exactos |
| `pN.bin` | Quién le vende a quién, para un grupo de productos | Exactos |
| `cN.bin` | Lo que exporta e importa la economía N por producto | Exactos |
| `bN-M.bin` | Los productos que N le vende a cada socio | Tres cifras, con error menor a 0.05 % |
| `total.bin` | Todas las mercancías juntas, entre cada par | Exactos |

El índice entre países solo ordena la lista de productos. Al abrir un intercambio, el valor exacto se lee del archivo del producto.

La prueba `flujos` recorre todos los archivos. Comprueba los registros y los montos de cada año, que los totales por economía, pareja y producto coincidan y que las tres formas de consultar cuenten lo mismo. Una nueva edición requiere revisar los controles, la clasificación y las atribuciones de [FUENTES.md](../FUENTES.md).

Los valores proceden de CEPII, BACI 202601, actualización del 30 de enero de 2026, [Etalab 2.0](https://github.com/etalab/licence-ouverte/blob/master/open-licence.md). La licencia MIT cubre el código original.

## Otros programas

- `epocas.py` prepara los [mapas históricos](../CARTOGRAFIA.md).
- `imagenes.py` reduce las texturas y las fotografías.
- `arcos.mjs`, `placas.mjs` y `series.mjs` compactan fronteras, placas y series durante `npm run build`.
- `servidor.mjs` y `abrir.mjs` encienden el sitio en esta computadora.
