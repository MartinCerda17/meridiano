# Cómo contribuir a Meridiano

Para sugerir un cambio basta con [abrir un issue](https://github.com/MartinCerda17/meridiano/issues/new/choose). Si encuentras un dato dudoso, incluye el país, indicador, unidad, año y enlace a la publicación original. Si el problema es visual, indica cómo reproducirlo y el navegador. Oculta la información personal en tus capturas.

## Cambios de código

1. Crea un fork y trabaja en una rama dedicada a tu cambio.
2. Usa Node.js 22 o superior e instala las dependencias con `npm ci`.
3. Edita el código de `src/` o la base de `datos/`. Evita editar a mano el HTML generado.
4. Ejecuta `npm run build` y `npm test`. Si solo puedes validar los datos, ejecuta `npm test -- datos flujos mapa` e indica qué pruebas faltan.
5. Revisa el resultado en una ventana amplia y en una pantalla angosta. Si cambias un modelo 3D, ejecuta `npm run miniaturas` después de compilar.
6. Abre un pull request hacia `main` con el motivo y las pruebas. Incluye las capturas relevantes en el mensaje. Comprueba que el cambio no incluya credenciales, registros, rutas privadas ni archivos ajenos al proyecto.

Al proponer código propio aceptas que se distribuya con la licencia MIT del proyecto. Para material de terceros indica de dónde procede, quién es el autor y en qué condiciones se puede compartir.

## Criterios para los datos

- Distingue un dato sin observación de un cero. En las series, el primer número es el año inicial, seguido por los valores anuales. Para huecos intermedios utiliza `null`.
- Documenta las unidades y el año. Para un porcentaje, comprueba el denominador. Una cantidad extraída en un año y una estimación de reservas responden preguntas distintas.
- Para añadir una fuente, incluye el enlace, autor, fecha, licencia y transformación en [FUENTES.md](FUENTES.md).
- Usa textos breves en español. Los modelos son ilustraciones didácticas. Avisa cuando el proceso ilustrado sea distinto al del país seleccionado.

## Que siga ligero

GitHub Pages admite sitios de hasta 1 GB y este pesa cerca de 180 MB. La prueba `peso` falla si el sitio pasa de 250 MB, si la primera visita baja más de 2.6 MB, si una acción congela la pantalla más de una décima de segundo o si el globo sigue dibujando cuando nada se mueve.

- Guarda las imágenes en WebP y al tamaño en que se muestran.
- Descarga lo pesado cuando haga falta, con `piece()` de [carga.js](src/carga.js), y no en la portada.
- Evita subir varias veces archivos binarios grandes. Cada versión se queda en el historial de git, aunque después se borre.

## Publicación

El sitio de GitHub Pages se sirve desde `/docs` de la rama `main`. La persona que mantiene el repositorio debe revisar el código, reconstruir el sitio con las dependencias fijadas en el archivo de bloqueo y verificar que el HTML corresponda al cambio antes de integrarlo. Al entrar el cambio en `main`, Pages publica la carpeta `docs/` completa.
