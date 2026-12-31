/**
 * One worker for every lander. The address decides which file in sites/ is shown.
 *
 * Text is read from GitHub, so what is saved in the editor is on the site within about five minutes, without a deploy.
 * If GitHub does not answer, or a file was broken by an edit, the copy that was deployed with the worker is shown.
 */
import { page, link } from './page.js'
import app from '../sites/reckons-app.json'
import solutions from '../sites/reckons-solutions.json'
import space from '../sites/reckons-space.json'
import tech from '../sites/reckons-tech.json'
import us from '../sites/reckons-us.json'
import www from '../sites/reckons-www.json'
import topick from '../sites/topick-stream.json'

export const SITES = { 'reckons-www': www, 'reckons-app': app, 'reckons-solutions': solutions, 'reckons-tech': tech, 'reckons-us': us, 'reckons-space': space, 'topick-stream': topick }
const RAW = 'https://raw.githubusercontent.com/Data-Insight-Solutions/Reckons-Landers/main/sites/'
const CSP = "default-src 'none'; style-src 'unsafe-inline'; font-src 'self'; img-src data:; base-uri 'none'; form-action 'none'; frame-ancestors 'none'"

/** An edit counts only when the page can still be drawn from it. The address of a site is not changed by an edit. */
export const usable = (s, was) => !!s && typeof s === 'object' && s.host === was.host && (s.does === 'forward' ? !!link(s.to) && new URL(s.to).host !== was.host : s.does === 'page' && !!s.headline && !!s.title)
async function read(name, get) {
  const was = SITES[name]
  try { const r = await get(`${RAW}${name}.json`, { cf: { cacheTtl: 300, cacheEverything: true }, signal: AbortSignal.timeout(2500) }); if (!r.ok) return was; const s = await r.json(); return usable(s, was) ? s : was } catch { return was }
}

export async function answer(request, env, get = fetch) {
  const url = new URL(request.url), name = Object.keys(SITES).find((n) => SITES[n].host === url.hostname) ?? (/(^localhost$|\.workers\.dev$)/.test(url.hostname) ? url.searchParams.get('site') : null)
  if (!['GET', 'HEAD'].includes(request.method)) return new Response('Not allowed', { status: 405 })
  if (/^\/(admin|fonts)(\/|$)/.test(url.pathname)) return env.ASSETS.fetch(request)
  if (!name || !Object.hasOwn(SITES, name)) return new Response('Nothing here', { status: 404 })
  const site = await read(name, get)
  if (site.does === 'forward') {
    const to = new URL(link(site.to)); if (site.keepPath) { to.pathname = url.pathname; to.search = url.search }
    // 302, so a domain can get its own page later: browsers remember a 301 for good.
    return new Response(null, { status: 302, headers: { location: to.href, 'cache-control': 'public, max-age=300' } })
  }
  if (url.pathname !== '/') return new Response(null, { status: 302, headers: { location: '/' } })
  return new Response(page(site), { headers: { 'content-type': 'text/html; charset=utf-8', 'content-security-policy': CSP, 'x-content-type-options': 'nosniff', 'referrer-policy': 'strict-origin-when-cross-origin', 'strict-transport-security': 'max-age=31536000', 'cache-control': 'public, max-age=300' } })
}
export default { fetch: (request, env) => answer(request, env) }
