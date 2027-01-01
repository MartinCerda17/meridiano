import { createServer } from 'node:http'
import { readFile } from 'node:fs/promises'
import { extname, normalize, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = fileURLToPath(new URL('../docs', import.meta.url))
const types = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.webp': 'image/webp',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.woff2': 'font/woff2',
  '.txt': 'text/plain; charset=utf-8',
  '.bin': 'application/octet-stream',
  '.m4a': 'audio/mp4',
  '.mp4': 'video/mp4',
}
// Sirve docs/ igual que Pages y solo a esta computadora. Con puerto 0 el sistema elige uno libre.
export async function serve(port = 0) {
  const server = createServer(async (req, res) => {
    try {
      const path = normalize(decodeURIComponent(new URL(req.url, 'http://x').pathname)),
        file = path === '/' ? '/index.html' : path,
        type = types[extname(file)]
      if (!type || file.includes('..')) throw 0
      const data = await readFile(join(root, file)),
        headers = { 'Content-Type': type, 'Cache-Control': file === '/index.html' ? 'no-cache' : 'max-age=600', 'Accept-Ranges': 'bytes' },
        // Safari pide el audio por partes y no lo toca si recibe otra cosa.
        part = /^bytes=(\d+)-(\d*)$/.exec(req.headers.range || '')
      if (part && +part[1] < data.length) {
        const from = +part[1],
          to = Math.min(part[2] ? +part[2] : Infinity, data.length - 1)
        res.writeHead(206, { ...headers, 'Content-Range': `bytes ${from}-${to}/${data.length}` })
        return res.end(data.subarray(from, to + 1))
      }
      res.writeHead(200, headers)
      res.end(data)
    } catch {
      res.writeHead(404).end()
    }
  })
  await new Promise((ok, fail) => server.once('error', fail).listen(port, '127.0.0.1', ok))
  return { server, url: 'http://127.0.0.1:' + server.address().port + '/' }
}
