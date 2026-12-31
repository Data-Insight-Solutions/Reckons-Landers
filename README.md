# Landers

One small worker shows a page, or sends people on, for each spare domain of Data Insight Solutions. Each site is one file in `sites/`.

**Edit:** open `https://<domain>/admin/` and sign in with GitHub. What you save is on the site within about five minutes; nothing has to be deployed. An edit that cannot be drawn is not shown, and the last deployed copy stays.

**Deploy** (after changing code, adding a domain, or the editor): `npm test && npm run deploy`. A custom domain in `wrangler.jsonc` makes its own DNS record. A new domain also has to be on the list of the login worker (`ALLOWED_DOMAINS` of `reckons-sveltia-cms-auth`).

**Look at it here:** `npm run preview`, then http://localhost:4600/?site=reckons-us

The letter shapes in `public/fonts` are Bespoke Stencil and Supreme by Indian Type Foundry, under the ITF Free Font License. The code is under the MIT license.
