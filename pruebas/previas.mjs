// Vuelve a dibujar las miniaturas de los modelos 3D y las guarda en docs/objetos.
// npm run miniaturas            todas
// npm run miniaturas -- epoca   solo las que contienen «epoca» en su nombre
import fs from 'node:fs'
import { launch } from './base.mjs'
const only = process.argv[2] || ''
const { p, close } = await launch()
try {
  const pictures = await p.evaluate((only) => window.qa.prep(only), only)
  fs.mkdirSync('docs/objetos', { recursive: true })
  let bytes = 0
  for (const [name, data] of Object.entries(pictures)) {
    const file = Buffer.from(data.split(',')[1], 'base64')
    if (file.length < 1000) throw Error('La miniatura de ' + name + ' salió vacía.')
    fs.writeFileSync('docs/objetos/' + name + '.webp', file)
    bytes += file.length
  }
  await p.evaluate((pictures) => {
    document.body.innerHTML =
      '<div style="display:grid;grid-template-columns:repeat(8,1fr);background:#0e1a29;color:#fff">' +
      Object.entries(pictures)
        .map(([name, data]) => '<div><img style="width:165px" src="' + data + '">' + name + '</div>')
        .join('') +
      '</div>'
  }, pictures)
  await p.screenshot({ path: 'pruebas/modelos.png', fullPage: true })
  console.log(Object.keys(pictures).length + ' miniaturas, ' + Math.round(bytes / 1024) + ' KB')
} finally {
  close()
}
process.exit()
