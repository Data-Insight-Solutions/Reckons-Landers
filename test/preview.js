// http://localhost:4600/?site=reckons-us shows a page from the files here.
import './sites.js'
import http from 'node:http'
import { readFileSync, existsSync } from 'node:fs'
const { answer } = await import('../src/worker.js'), T = { html: 'text/html', yml: 'text/yaml', woff2: 'font/woff2' }
const ASSETS = { fetch: (r) => { let p = new URL(r.url).pathname; if (p.endsWith('/')) p += 'index.html'; return existsSync('public' + p) ? new Response(readFileSync('public' + p), { headers: { 'content-type': T[p.split('.').pop()] } }) : new Response('', { status: 404 }) } }
const here = async (u) => new Response(readFileSync('sites/' + u.split('/').pop()))
http.createServer(async (q, s) => { const r = await answer(new Request(`http://localhost:4600${q.url}`), { ASSETS }, here); s.writeHead(r.status, Object.fromEntries(r.headers)); s.end(Buffer.from(await r.arrayBuffer())) }).listen(4600)
