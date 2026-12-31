import './sites.js'
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { readFileSync } from 'node:fs'
const { answer, SITES, usable } = await import('../src/worker.js'), { link } = await import('../src/page.js')
const env = { ASSETS: { fetch: () => new Response('asset') } }, down = async () => { throw new Error('GitHub is away') }
const ask = (url, get = down, init) => answer(new Request(url, init), env, get), saved = (s) => async () => new Response(JSON.stringify(s))

test('each domain shows its page or sends people on, also when GitHub is away', async () => {
  for (const s of Object.values(SITES)) {
    const r = await ask(`https://${s.host}/`)
    if (s.does === 'page') { assert.equal(r.status, 200, s.host); assert.ok((await r.text()).includes('<h1>')) } else { assert.equal(r.status, 302); assert.equal(new URL(r.headers.get('location')).protocol, 'https:') }
  }
  assert.equal((await ask('https://www.reckons.ai/docs/a?b=1')).headers.get('location'), 'https://reckons.ai/docs/a?b=1')
  assert.equal((await ask('https://reckons.solutions/x')).headers.get('location'), 'https://data-insight.solutions/')
  assert.equal((await ask('https://somebody.else/')).status, 404); assert.equal((await ask('https://reckons.us/', down, { method: 'POST' })).status, 405)
  for (const s of Object.values(SITES)) assert.equal(await (await ask(`https://${s.host}/admin/`)).text(), 'asset')
})
test('an edit is shown, a broken one is not, and nothing typed becomes code', async () => {
  const us = SITES['reckons-us']
  const t = await (await ask('https://reckons.us/', saved({ ...us, headline: '<script>x</script>"', color: 'red;}body{', buttons: [{ label: 'Go', url: 'javascript:alert(1)' }, { label: 'Ok', url: 'https://example.org/"x' }] }))).text()
  assert.ok(t.includes('&#60;script&#62;')); assert.ok(!t.includes('<script')); assert.ok(!t.includes('javascript:')); assert.ok(!t.includes('red;}')); assert.ok(t.includes('https://example.org/%22x'))
  for (const bad of [null, 3, {}, { ...us, host: 'reckons.ai' }, { ...us, headline: '' }, { ...us, does: 'forward', to: 'http://a.b' }, { ...us, does: 'forward', to: 'https://reckons.us/x' }]) { assert.equal(usable(bad, us), false); assert.ok((await (await ask('https://reckons.us/', saved(bad))).text()).includes(us.headline)) }
  assert.equal(link('data:text/html,x'), null)
})
test('the editor and the domains cover every site', () => {
  const yml = readFileSync('public/admin/config.yml', 'utf8'), dom = readFileSync('wrangler.jsonc', 'utf8')
  for (const [n, s] of Object.entries(SITES)) { assert.ok(yml.includes(`file: sites/${n}.json`)); assert.ok(dom.includes(`"${s.host}"`)); for (const k of Object.keys(s)) assert.ok(yml.includes(`name: ${k},`) || yml.includes(`name: ${k}\n`), `${n}: ${k} cannot be edited`) }
})
