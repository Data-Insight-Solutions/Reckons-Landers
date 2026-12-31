// wrangler reads JSON imports as they are; plain Node wants to be told.
import { registerHooks } from 'node:module'
registerHooks({ resolve: (s, c, next) => { const r = next(s, c); return s.endsWith('.json') ? { ...r, importAttributes: { type: 'json' } } : r } })
