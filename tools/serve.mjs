import { createServer } from 'node:http'
import { readFile } from 'node:fs/promises'
import { extname } from 'node:path'

// Only expose the web build and its hashed assets.
const dist = new URL('../dist/', import.meta.url)
const types = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.woff2': 'font/woff2',
  '.bin': 'application/octet-stream',
}
const requestedPort = Number(process.env.PORT ?? 4173)
const server = createServer(async (request, response) => {
  const path = request.url.split('?')[0]
  if (path === '/favicon.ico') return response.writeHead(204).end()
  const home = path === '/' || path === '/index.html'
  if (!['GET', 'HEAD'].includes(request.method) ||
      (!home && !/^\/assets\/[a-z]+\.[a-f0-9]{16}\.(?:bin|js|css|woff2)$/.test(path))) {
    return response.writeHead(404).end()
  }
  const file = home ? 'index.html' : path.slice(1)
  try {
    const data = await readFile(new URL(file, dist))
    response.writeHead(200, {
      'Content-Type': types[extname(file)],
      'Content-Length': data.byteLength,
      'Cache-Control': home ? 'no-cache' : 'public, max-age=31536000, immutable',
    })
    response.end(request.method === 'HEAD' ? undefined : data)
  } catch (error) {
    response.writeHead(error.code === 'ENOENT' ? 404 : 500, { 'Content-Type': 'text/plain; charset=utf-8' })
    response.end('请先在项目目录运行 npm run split')
  }
})
server.on('error', (error) => {
  if (error.code === 'EADDRINUSE' && !process.env.PORT) server.listen(0, '127.0.0.1')
  else throw error
})
server.on('listening', () => {
  console.log('圆明园 · 三园漫游  http://127.0.0.1:' + server.address().port + '/')
})
server.listen(requestedPort, '127.0.0.1')
