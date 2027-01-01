# Meridiano: guía para agentes

Atlas 3D en español: países, recursos, comercio, imperios y dinosaurios sobre el mapa. Lee primero el [estándar de desarrollo](https://github.com/MartinCerda17/MartinCerda17.github.io/blob/main/ESTANDAR.md). Si las salas están juntas en tu computadora, es `../MuseoDeMundos/ESTANDAR.md`.

## Reglas que no cambian

- Trabaja en esta carpeta. No hagas copias, versiones paralelas ni respaldos.
- No hagas commit, no publiques y no gastes créditos sin permiso de quien mantiene el museo, cada vez.
- Edita `src`, nunca `docs/index.html`. Después: `npm run build`, `npm test` y mirar capturas en computadora y celular.
- Si cambió algo que se ve, se cuenta o se maneja, pon al día la Guía y el Cuaderno: `npm run guias`, en `../MuseoDeMundos`. Ahí mismo, `GUIAS.md` dice qué corregir a mano.
- Ocupa poco y gasta poco: genera con código antes que agregar archivos, carga lo pesado cuando se pida y no dibujes si nada cambia.
- Cada dato lleva una fuente que se pueda abrir. Lo imaginado se aclara en pantalla.
- Textos en español de México, de tú y con frases cortas.

## Lo propio de esta sala

- `npm test` corre veintiuna pruebas en unos tres minutos. Para algunas: `npm test -- imperios sonido`.
- El globo es un motor propio en WebGL 2, en `src/motor.js`. three.js solo se carga al abrir un objeto en 3D.
- `src/epocas.js` es la interfaz de Historia y `src/caidas.js` cuenta cómo terminó cada imperio, con sus fuentes. `src/arcos.js` dibuja rutas y destinos: sus círculos respiran despacio, sin destellos.
- `src/marcha.js` cuenta cómo crece un territorio: `rutas.js` calcula caminos y tinta, `figuras.js` dibuja la gente y los barcos, y `campanas.js` guarda las campañas reales con su fuente (`'imperio añoAnterior añoSiguiente'`). Lo supuesto lleva `ilustra`.
- `src/culturas.js` son dieciséis relatos con zonas dibujadas a mano en `src/zonas.js`. No son fronteras y la pantalla lo dice. Cuatro usan además contornos de `docs/epocas/tierras.js`; un nombre no puede estar en los dos lados. Sus ciudades deben quedar dentro: `npm test -- culturas`.
- **Las escenas de 360°** («Entra a 1206») viven en `src/escenas`: `datos.js` guarda textos, fuentes y qué se mueve (arriba explica cada campo); `vista.js` dibuja la imagen y su movimiento; `visor.js` es la ventana, y `indice.js` dice qué hito abre cuál. Se cargan al entrar (`docs/atlas/escena.js`): una imagen de unos 0.7 MB y después, si hay, un video de hasta 2.5 MB. Mientras hay una abierta, el globo duerme.
- **Cómo se mueven**: la gente y los animales salen de un video corto hecho con IA a partir de la imagen. `scripts/vida.mjs` lo acomoda encima, lo vuelve un ciclo y deja ver solo lo que se mueve. El polvo, el humo, el agua, las telas, las flechas y el vaivén los hace `vista.js`. Con movimiento reducido o ahorro de datos, el video no se baja.
- **Para agregar una escena**: primero el expediente con fuentes en `fuentes/escenas/LEEME.md` (qué se sabía, qué se discute, qué no debe salir); después la imagen de 360° (2:1) en `fuentes/escenas`, sus textos en `datos.js`, su hito en `indice.js`, `node scripts/escenas.mjs <id>`, `npm run build` y `npm test -- escenas`. Busca errores históricos en la imagen antes de escribir los puntos: compárala con «Lo que no debe salir». Siempre dice en pantalla que es una reconstrucción hecha con IA. Las caras se ven: no se tapan. El botón de un personaje va en su pecho (`en`) y la cámara busca su cara (`ve`).
- **Para darle vida**: `node scripts/vida.mjs --recorta <id>` saca la foto para pedir el video (cámara fija, sin gente nueva, sin voces ni música). El video va en `fuentes/escenas/<id>-vida.mp4`; luego `node scripts/vida.mjs <id>`, quita `espera` de su ficha y compila.
- `src/salto.js` es el paso a Espacio y a Mesozoico. `datos/valles.json` debe coincidir con `../Mesozoico/src/valles.js`: lo revisa `npm test -- salto`.
- Los estados y provincias son un archivo por país en `docs/estados`, que se baja al entrar a verlos. `fuentes/estados.json` guarda los contornos y `datos/estados.json`, los nombres, avisos y fuentes: para corregir un nombre basta ese archivo y `npm run build`. `src/estados.js` los lee, `src/globo.js` los pinta (`divide`, `choose`, `fit`) y `src/main.js` arma su ficha. `npm test -- estados`.
- `src/comun` (música, voz y botón «atrás») es una copia de Botánica. Se cambia allá y se reparte con `npm run motor`.
- **La guía**: los pasos del recorrido están en `src/guia.js`, y lo que cada uno prepara y mide, al final de `src/main.js`. Si cambias un botón que señala, corre `npm test -- guia` y mira las capturas. `src/dedo.css` guarda los tamaños para tocar en celular y tableta.
- El nombre de la sala lleva al museo, como en las otras tres; «Explorar» es el inicio del atlas. Las flechas, + y − mueven el globo desde que se llega, sin darle clic.
- Una sección cambia su dirección con `write`, de `src/main.js`, nunca con `history` directamente. Lo que se abre encima se cuenta en `depth` y se cierra en `escape`; de ahí sale lo que hace «atrás».
- Lo que hay en `docs` se genera, incluidos los datos de comercio. `datos` y `scripts` son el origen.
- Topes: 2.6 MB la primera visita, 600 MB el sitio y nada de dibujo en reposo.
- Comercio necesita servidor: `npm run abrir`. Lo demás abre con doble clic.
- Con `#pruebas` en la dirección aparece `window.qa`, que usan las pruebas.
- Los criterios de los datos están en [CONTRIBUTING.md](CONTRIBUTING.md) y las fuentes en [FUENTES.md](FUENTES.md).
