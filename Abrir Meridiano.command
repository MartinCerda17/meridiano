#!/bin/zsh -l
# Doble clic: enciende Meridiano en esta computadora y lo abre en el navegador.
cd "${0:A:h}" || exit 1
if ! command -v node >/dev/null; then
  echo "Para abrir el comercio hace falta Node.js 22 o posterior: https://nodejs.org"
  read -k1 "?Presiona una tecla para cerrar."
  exit 1
fi
node scripts/abrir.mjs
