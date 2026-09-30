import { createServer } from 'node:http'
import { readFile, stat } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { handleLead } from './api/lead-handler.mjs'

const root = path.dirname(fileURLToPath(import.meta.url))
const dist = path.join(root, 'dist')
const port = Number(process.env.PORT || 3000)
const host = process.env.HOST || '0.0.0.0'
const contentTypes = {
  '.css': 'text/css; charset=utf-8', '.html': 'text/html; charset=utf-8', '.ico': 'image/x-icon',
  '.jpeg': 'image/jpeg', '.jpg': 'image/jpeg', '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8', '.png': 'image/png', '.svg': 'image/svg+xml',
  '.txt': 'text/plain; charset=utf-8', '.webp': 'image/webp', '.pdf': 'application/pdf', '.xml': 'application/xml; charset=utf-8',
}
const commonHeaders = {
  'X-Content-Type-Options': 'nosniff',
  'Referrer-Policy': 'strict-origin-when-cross-origin',
  'Permissions-Policy': 'camera=(), microphone=(), geolocation=()',
  'Strict-Transport-Security': 'max-age=31536000',
  'Content-Security-Policy': "default-src 'self'; base-uri 'self'; object-src 'none'; frame-ancestors 'none'; form-action 'self'; script-src 'self'; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; img-src 'self' data: blob:; font-src 'self' data: https://fonts.gstatic.com; connect-src 'self'; upgrade-insecure-requests",
}
const knownRoutes = new Set(['/', '/sizes', '/questions', '/gallery', '/packages', '/privacy', '/terms'])

function send(res, status, headers, body = '') {
  res.writeHead(status, { ...commonHeaders, ...headers })
  res.end(body)
}

async function readRequestBody(req, limit = 12_000) {
  const chunks = []
  let size = 0
  for await (const chunk of req) {
    size += chunk.length
    if (size > limit) return null
    chunks.push(chunk)
  }
  return Buffer.concat(chunks)
}

async function serveStatic(req, res, pathname) {
  const normalized = pathname.replace(/\/+$/, '') || '/'
  let decodedPath
  try { decodedPath = decodeURIComponent(normalized) } catch {
    send(res, 400, { 'Content-Type': 'text/plain; charset=utf-8' }, 'Bad path')
    return
  }
  const relative = decodedPath === '/' ? 'index.html' : decodedPath.replace(/^\/+/, '')
  let filePath = path.resolve(dist, relative)
  if (!filePath.startsWith(`${dist}${path.sep}`) && filePath !== path.join(dist, 'index.html')) {
    send(res, 400, { 'Content-Type': 'text/plain; charset=utf-8' }, 'Bad path')
    return
  }

  try {
    const fileStat = await stat(filePath)
    if (fileStat.isDirectory()) filePath = path.join(filePath, 'index.html')
    await stat(filePath)
  } catch {
    if (!knownRoutes.has(normalized)) {
      send(res, 404, { 'Content-Type': 'text/plain; charset=utf-8' }, 'Not found')
      return
    }
    filePath = path.join(dist, 'index.html')
  }

  try {
    const body = await readFile(filePath)
    const ext = path.extname(filePath).toLowerCase()
    const cacheControl = path.basename(filePath) === 'index.html'
      ? 'no-cache'
      : filePath.includes(`${path.sep}assets${path.sep}`) ? 'public, max-age=31536000, immutable' : 'public, max-age=3600'
    send(res, 200, { 'Content-Type': contentTypes[ext] || 'application/octet-stream', 'Content-Length': String(body.length), 'Cache-Control': cacheControl }, req.method === 'HEAD' ? '' : body)
  } catch {
    send(res, 500, { 'Content-Type': 'text/plain; charset=utf-8' }, 'Unable to read site files')
  }
}

const server = createServer(async (req, res) => {
  const url = new URL(req.url || '/', 'http://localhost')
  if (url.pathname === '/api/lead') {
    let body
    if (req.method === 'POST') {
      body = await readRequestBody(req)
      if (body === null) {
        send(res, 413, { 'Content-Type': 'text/plain; charset=utf-8' }, 'Request too large')
        return
      }
    }
    try {
      const headers = new Headers()
      for (const [name, value] of Object.entries(req.headers)) {
        if (typeof value === 'string') headers.set(name, value)
        else if (Array.isArray(value)) headers.set(name, value.join(', '))
      }
      const request = new Request(`http://localhost${url.pathname}${url.search}`, { method: req.method, headers, ...(body ? { body } : {}) })
      const response = await handleLead(request)
      send(res, response.status, Object.fromEntries(response.headers.entries()), await response.text())
    } catch (error) {
      console.error('Callback request failed', error)
      send(res, 500, { 'Content-Type': 'application/json; charset=utf-8' }, JSON.stringify({ error: 'callback_unavailable' }))
    }
    return
  }
  if (req.method !== 'GET' && req.method !== 'HEAD') {
    send(res, 405, { 'Content-Type': 'text/plain; charset=utf-8', Allow: 'GET, HEAD' }, 'Method not allowed')
    return
  }
  await serveStatic(req, res, url.pathname)
})

server.listen(port, host, () => console.log(`Silver Lining listening on ${host}:${port}`))
