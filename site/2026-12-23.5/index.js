// The person's own ChatGPT Site: their full Second Brain dashboard, the same program as the Claude page (#5358). It
// runs as the Site's server (a Cloudflare Worker module) and does three things:
//   1. Serves the page. The program's files come from our public release on GitHub, checked against their SHA-256 sums,
//      and host.js gives the page its storage, as Claude does on a Claude page.
//   2. Keeps the person's rows in the Site's own database (D1, bound as DB): one table, one row per key.
//   3. Answers their ChatGPT at /mcp, so it does the work the page leaves, as a Claude chat does through the page's rows.
// One Site is one person's: the Site is private to its owner, and every request reaching this code comes through Sites'
// own sign-in. build.mjs fills in RELEASE, HOST and PAGE.

const RELEASE = {"version":"2026-12-23.5","files":"https://raw.githubusercontent.com/second-brain-factory/company-connector/main/page/2026-12-23.5/","sha256":{"app.js":"93c2316cfc5468b4f784abc83f1ef58b4c062410a08b974c3fd0574a2b7a71b6","folder.json":"34330001d123e6faa4a6ffeda171fc476d84d286d0cad24ee8f65c50b3440edc","fonts.json":"d646b63fbd436d175f2f6d439b35c980a11e8154a88d24e5ccf457376e435df1"}}
const HOST = "// The person's own ChatGPT Site gives the dashboard page what Claude gives it on a Claude page (#5358): private storage for\n// the person's rows, and who they are. The page's program is the same; only this file is the Site's. Its rows go to the\n// Site's own database through /_site/rows, which only the Site's signed-in owner reaches.\n;(() => {\n  const g = globalThis\n  g.__SITE_AI = 'ChatGPT'\n  const call = async (what, body = {}) => {\n    const r = await fetch(`/_site/${what}`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body), credentials: 'same-origin' })\n    if (!r.ok) throw new Error(`Your Site's storage answered ${r.status}.`)\n    return r.json()\n  }\n  const snap = (rows) => ({ docs: rows.map((v) => ({ id: v.k, data: () => v })) })\n  // A query as the page writes it: where, orderBy and limit, then get or onSnapshot.\n  const query = (q) => ({\n    where: (field, op, value) => query({ ...q, where: [field, op, value] }),\n    orderBy: () => query(q),\n    limit: (n) => query({ ...q, limit: n }),\n    get: async () => snap((await call('rows', q)).rows),\n    // Changes the person's AI leaves arrive as rows; the Site has no push, so the page looks every two seconds. Out of\n    // sight, once nothing has come for ten minutes, it looks every fifteen: a chat waits a minute for its answer.\n    onSnapshot(next, fail = () => {}) {\n      let stop = false\n      let heard = Date.now()\n      const look = async () => {\n        if (stop) return\n        try {\n          const { rows } = await call('rows', q)\n          if (rows.length) heard = Date.now()\n          next(snap(rows))\n        } catch (error) { fail(error) }\n        if (!stop) setTimeout(look, g.document?.hidden && Date.now() - heard > 600000 ? 15000 : 2000)\n      }\n      look()\n      return () => { stop = true }\n    },\n  })\n  const collection = () => ({\n    ...query({}),\n    doc: (k) => ({\n      set: (data) => call('set', { k, data }),\n      delete: () => call('delete', { k }),\n      async get() {\n        const { row } = await call('one', { k })\n        return { exists: !!row, data: () => row }\n      },\n      commitFile: (data, was) => call('file', { k, data, was }),\n    }),\n  })\n  const parts = {\n    db: { collection },\n    user: { me: async () => (await call('me')).person },\n  }\n  g.claude = { use: async (name) => parts[name] || null }\n\n  // While the page still says it is opening, anything that stops it is said on the page, never left to wait.\n  const say = (text, line = `Your dashboard didn’t open: ${text}`) => { const el = document.getElementById('cloud-boot'); if (el) el.textContent = line }\n  addEventListener('error', (event) => {\n    const src = event.target?.tagName === 'SCRIPT' && event.target.src\n    if (!src) return\n    const name = new URL(src).pathname.slice(1)\n    fetch(src, { credentials: 'same-origin' })\n      .then(async (r) => say(r.ok ? `${name} came but did not run.` : `${name} answered ${r.status}. ${(await r.text()).slice(0, 200)}`))\n      .catch(() => say(`${name} did not load.`))\n  }, true)\n  document.addEventListener('securitypolicyviolation', (event) => say(`the Site's security settings blocked ${event.blockedURI || 'a script'} (${event.violatedDirective}).`))\n  setTimeout(() => say(null, 'Your dashboard is still opening after a minute. Reload the page once; if this line comes back, send it to us.'), 60000)\n})()\n"
const PAGE = "<title>Second Brain</title>\n<meta name=\"viewport\" content=\"width=device-width, initial-scale=1, viewport-fit=cover\">\n<meta name=\"claude:viewport-fit-sides\" content=\"cover\">\n<style>\n/* The opening, before the dashboard's own styles are here. Its colours are the design system's own (ds.css: --page,\n   --ink, --ink-3, --c-brain in light and dark), copied because nothing else has loaded yet; a test keeps them equal. */\n:root{--cb-bg:#eef2f8;--cb-fg:#0f1a2b;--cb-dim:#56647a;--cb-mark:#6652a6}\n@media (prefers-color-scheme: dark){:root:not([data-theme=\"light\"]){--cb-bg:#000000;--cb-fg:#f2f2f4;--cb-dim:#9a9aa3;--cb-mark:#a795ef;color-scheme:dark}}\n:root[data-theme=\"dark\"]{--cb-bg:#000000;--cb-fg:#f2f2f4;--cb-dim:#9a9aa3;--cb-mark:#a795ef;color-scheme:dark}\nbody{margin:0;background:var(--cb-bg);color:var(--cb-fg)}\n#cloud-boot{min-height:100vh;box-sizing:border-box;display:grid;place-content:center;justify-items:center;gap:14px;text-align:center;font:16px/1.5 system-ui,sans-serif;padding-block:24px;padding-left:max(16px,env(safe-area-inset-left,0px));padding-right:max(16px,env(safe-area-inset-right,0px))}\n#cloud-boot b{font-weight:600}\n#cloud-boot [data-step]{max-width:52ch;min-height:21px;font-size:14px;color:var(--cb-dim)}\n.cb-think{display:flex;gap:4px}\n.cb-think i{width:8px;height:8px;background:var(--cb-mark);opacity:.2;animation:cb-think 1.5s ease-in-out infinite;animation-delay:calc(var(--i)*.15s)}\n@keyframes cb-think{0%,60%,100%{opacity:.2}30%{opacity:1}}\n@media (prefers-reduced-motion: reduce){.cb-think i{animation:none;opacity:.6}}\n</style>\n<div id=\"cloud-boot\" role=\"status\"><span class=\"cb-think\" aria-hidden=\"true\"><i style=\"--i:0\"></i><i style=\"--i:1\"></i><i style=\"--i:2\"></i><i style=\"--i:3\"></i><i style=\"--i:4\"></i></span><b>Opening your dashboard</b><span data-step>Getting it ready</span></div>\n<script type=\"module\" src=\"app.js\"></script>\n"
const FILES = { 'app.js': 'text/javascript; charset=utf-8', 'folder.json': 'application/json', 'fonts.json': 'application/json' }
// A row of the page is at most 256 KiB on Claude; the same here, and a note from the AI the same.
const MOST = 262144
const KEY = /^[A-Za-z0-9_.-]{1,120}$/

const json = (value, status = 200) => new Response(JSON.stringify(value), { status, headers: { 'content-type': 'application/json', 'cache-control': 'no-store' } })

// Sites sends the name percent-encoded when it says so (oai-authenticated-user-full-name-encoding).
function fullName(request) {
  const name = (request.headers.get('oai-authenticated-user-full-name') || '').trim()
  if (request.headers.get('oai-authenticated-user-full-name-encoding') !== 'percent-encoded-utf-8') return name
  try { return decodeURIComponent(name) } catch { return '' }
}

/** Who is asking: the Site's signed-in owner, as Sites forwards them. A Site may name its owner (OWNER_EMAIL) so that a
 *  Site shared by mistake still opens for no one else. An AI's call to /mcp may carry the Site's own key instead. */
function whoIs(request, env) {
  const email = (request.headers.get('oai-authenticated-user-email') || '').trim().toLowerCase()
  const owner = String(env.OWNER_EMAIL || '').trim().toLowerCase()
  if (email && (!owner || email === owner)) return { email, name: fullName(request) || email.split('@')[0] }
  const key = String(env.MCP_KEY || '')
  if (key.length >= 32 && request.headers.get('authorization') === `Bearer ${key}`) return { email: owner || null, name: null, ai: true }
  return null
}

// The table is made once for each database this server is given.
const made = new WeakMap()
const table = (env) => {
  if (!made.has(env.DB)) made.set(env.DB, env.DB.prepare('CREATE TABLE IF NOT EXISTS rows (k TEXT PRIMARY KEY, v TEXT NOT NULL, ai INTEGER NOT NULL DEFAULT 0)').run().catch((error) => { made.delete(env.DB); throw error }))
  return made.get(env.DB)
}

async function rows(env, q = {}) {
  await table(env)
  const limit = Math.min(Math.max(Number(q.limit) || 1000, 1), 1000)
  const [field, op, value] = Array.isArray(q.where) ? q.where : []
  const st = field === 'k' && op === '>' && typeof value === 'string'
    ? env.DB.prepare('SELECT v FROM rows WHERE k > ? ORDER BY k LIMIT ?').bind(value, limit)
    : field === 'from' && op === '==' && value === 'ai'
      ? env.DB.prepare('SELECT v FROM rows WHERE ai = 1 ORDER BY k LIMIT ?').bind(limit)
      : env.DB.prepare('SELECT v FROM rows ORDER BY k LIMIT ?').bind(limit)
  const { results } = await st.all()
  return results.map((r) => JSON.parse(r.v))
}
// File heads have their own conditional path. The generic set/delete calls
// still carry immutable pieces and transient notes, never the active pointer.
const fileKey = k => /^f-[a-z0-9]+$/.test(k)
function rowText(k, data) {
  if (!KEY.test(String(k)) || !data || typeof data !== 'object' || Array.isArray(data) || data.k !== k) throw new Error('A row needs its own k.')
  const text = JSON.stringify(data)
  if (new TextEncoder().encode(text).length > MOST) throw new Error('A row holds at most 256 KiB.')
  return text
}
async function commitFile(env, { k, data, was }) {
  const text = rowText(k, data)
  if (!fileKey(k) || !data.ps || !data.build || !data.p?.startsWith('/brain/') || data.from || data.of) throw new Error('Invalid file version.')
  if (was && (was.k !== k || was.p !== data.p || (was.build && String(was.build).localeCompare(String(data.build), 'en', { numeric: true }) > 0))) return false
  await table(env)
  // One SQLite statement wins even if the two browser reads were simultaneous.
  const statement = was
    ? env.DB.prepare('UPDATE rows SET v = ? WHERE k = ? AND v = ? RETURNING k').bind(text, k, JSON.stringify(was))
    : env.DB.prepare('INSERT INTO rows (k, v) VALUES (?, ?) ON CONFLICT(k) DO NOTHING RETURNING k').bind(k, text)
  return !!(await statement.first())
}
async function put(env, k, data) {
  if (fileKey(k)) throw new Error('Reload before saving this file.')
  const text = rowText(k, data)
  await table(env)
  await env.DB.prepare('INSERT INTO rows (k, v, ai) VALUES (?, ?, ?) ON CONFLICT(k) DO UPDATE SET v = excluded.v, ai = excluded.ai').bind(k, text, data.from === 'ai' ? 1 : 0).run()
}
async function drop(env, k) {
  if (fileKey(k) || !KEY.test(String(k))) throw new Error('No such row.')
  await table(env)
  await env.DB.prepare('DELETE FROM rows WHERE k = ?').bind(k).run()
}
async function one(env, k) {
  await table(env)
  const r = await env.DB.prepare('SELECT v FROM rows WHERE k = ?').bind(k).first()
  return r ? JSON.parse(r.v) : null
}

const hex = async (data) => [...new Uint8Array(await crypto.subtle.digest('SHA-256', data))].map((b) => b.toString(16).padStart(2, '0')).join('')
// The newest release, so a Site keeps up with every release as a Claude page does, with nothing to deploy again (#5410).
// Our release folder names its newest release in latest.json beside the release folders. That release is used only
// when it is newer than the one this Site was built with and it names a sum for each file; any failure keeps the
// release this Site was built with. Asked again every 10 minutes.
const BASE = /^(https:\/\/.+\/)[^/]+\/$/.exec(RELEASE.files)?.[1] || null
const SUMS = (o) => o && typeof o === 'object' && Object.keys(FILES).every((f) => /^[0-9a-f]{64}$/.test(String(o[f] || '')))
const order = (v) => String(v).split(/[.-]/).map((n) => Number(n))
const newer = (a, b) => { const x = order(a), y = order(b); for (let i = 0; i < Math.max(x.length, y.length); i++) if ((x[i] || 0) !== (y[i] || 0)) return (x[i] || 0) > (y[i] || 0); return false }
let now = { release: RELEASE, at: 0 }
async function release(fetchImpl = fetch) {
  if (!BASE || Date.now() - now.at < 600000) return now.release
  now = { release: now.release, at: Date.now() }
  try {
    const r = await fetchImpl(`${BASE}latest.json`)
    const l = r.ok ? await r.json() : null
    if (l && /^\d{4}-\d{2}-\d{2}\.\d{1,3}$/.test(String(l.version)) && SUMS(l.sha256) && newer(l.version, now.release.version)) now.release = { version: l.version, files: `${BASE}${l.version}/`, sha256: l.sha256 }
  } catch { /* the release this Site already uses */ }
  return now.release
}
// The files this server has fetched and checked, kept while it runs. Sites refuses the Cache API (caches.default):
// Iwo's ChatGPT run on 10 Dec found app.js answering 500 because of it, so the page never opened.
const kept = new Map()
/** One of the program's files from our newest release, only when its sum is the one that release names. The browser
 *  asks again each time (its sum is its tag), so a page never mixes two releases. */
async function file(name, request, fetchImpl = fetch) {
  const use = await release(fetchImpl)
  const tag = `"${use.sha256[name]}"`
  if (request?.headers.get('if-none-match') === tag) return new Response(null, { status: 304, headers: { etag: tag, 'cache-control': 'private, no-cache' } })
  const at = `${use.version}/${name}`
  if (!kept.has(at)) {
    const r = await fetchImpl(`${use.files}${name}`)
    if (!r.ok) return new Response(`Your dashboard's file ${name} could not be fetched from GitHub (${r.status}).`, { status: 502 })
    const data = await r.arrayBuffer()
    if ((await hex(data)) !== use.sha256[name]) return new Response(`Your dashboard's file ${name} is not the one its release names, so it was not used.`, { status: 502 })
    for (const k of kept.keys()) if (k.endsWith(`/${name}`)) kept.delete(k)
    kept.set(at, data)
  }
  return new Response(kept.get(at), { headers: { 'content-type': FILES[name], 'cache-control': 'private, no-cache', etag: tag } })
}

const page = (origin) => PAGE
  .replace('<script type="module" src="app.js"></script>', `<script src="host.js"></script>\n<script type="module" src="app.js"></script>`)
  .replace('<title>Second Brain</title>', `<title>Second Brain</title>\n<meta name="second-brain:page" content="${origin}/">`)

// ---- The person's ChatGPT, at /mcp: the same notes and answers a Claude chat leaves in a Claude page's rows.
const SAYS = 'This is the person\'s own Second Brain dashboard, their ChatGPT Site. The page, open in their browser, runs their folder\'s program, and you send it commands. When they say "Open Company Brain" or ask for their dashboard, call dashboard_status and give them its address in one line. When the person asks you to do the work that waits on their dashboard, send dashboard_note with run ["take"], then read the answer with dashboard_answer. take gives the next job that waits (JOB with its id, kind, title and text) or NOTHING WAITING. read <path> gives a file of the folder and list <folder> the files in one. The job\'s own commands all start with sb (sb plan, sb step, sb say, sb ask, sb done): put each in run exactly as the job writes it. plan gives your steps, which the page shows, before you start; say shows your step on the page; ask puts a question there (send answer <job id> until it gives the answer); done checks the result: NOT YET lists what to fix, SAVED means the page has it. Files you write go in changes, each {"p": "/brain/<path>", "e": "t", "d": "<the whole text>"}. Do each job exactly as its text says. When it says SAVED, tell the person in one short line, then send take again. When it says NOTHING WAITING, send one last note with for 0 and no commands, and tell the person that when they want you again, they press Copy for ChatGPT on their dashboard and paste it here. If no answer comes within a minute, tell them: "Please open your dashboard, so it can take my work."'
const TOOLS = [
  { name: 'dashboard_note', title: 'Send to the dashboard', description: 'Leaves a note for the person\'s dashboard page: the files you wrote (changes) and the commands it runs after them (run), in order. Returns the note\'s key k, for dashboard_answer.', inputSchema: { type: 'object', properties: { run: { type: 'array', items: { type: 'string', maxLength: 4000 }, maxItems: 40 }, changes: { type: 'array', maxItems: 200, items: { type: 'object', properties: { p: { type: 'string' }, e: { type: 'string', enum: ['t', 'b'] }, d: { type: 'string' }, gone: { type: 'boolean' }, id: { type: 'string' }, i: { type: 'integer' }, n: { type: 'integer' } }, required: ['p'] } }, for: { type: 'integer', minimum: 0, maximum: 3600000, description: 'How long, in milliseconds, the page shows you are working for it. 0 when you stop.' } } } },
  { name: 'dashboard_answer', title: 'Read the dashboard\'s answer', description: 'The page\'s answer to a note: one answer for each command, or NOT YET while the page has not answered. Wait 5 seconds between reads.', inputSchema: { type: 'object', properties: { k: { type: 'string' } }, required: ['k'] }, annotations: { readOnlyHint: true } },
  { name: 'dashboard_status', title: 'Open the dashboard', description: 'The person\'s dashboard: its address (call it when they say "Open Company Brain" or ask for their dashboard, and give them the address), what it says waits for you, and when the page last saved.', inputSchema: { type: 'object', properties: {} }, annotations: { readOnlyHint: true } },
]
// The MCP versions this server speaks: the stateless one Sites prefers, and the session ones for older clients.
const STATELESS = '2026-07-28'
const SESSIONS = ['2025-11-25', '2025-06-18', '2025-03-26']
let last = 0
// The clock is local to each worker. Keep the time prefix for ordering, add uniqueness across workers.
const noteKey = () => {
  const t = Math.max(Date.now(), last + 1)
  last = t
  return `in-${t.toString(36).padStart(9, '0')}${crypto.randomUUID().replaceAll('-', '')}`
}

async function mcp(request, env, origin, who) {
  let m
  try { m = await request.json() } catch { return json({ jsonrpc: '2.0', id: null, error: { code: -32700, message: 'Not JSON.' } }) }
  if (!m || m.jsonrpc !== '2.0' || typeof m.method !== 'string') return json({ jsonrpc: '2.0', id: m?.id ?? null, error: { code: -32600, message: 'Not a request.' } })
  if (m.id === undefined) return new Response(null, { status: 202 })
  const ok = (result) => json({ jsonrpc: '2.0', id: m.id, result })
  const text = (t, isError = false) => ok({ content: [{ type: 'text', text: typeof t === 'string' ? t : JSON.stringify(t) }], ...(isError ? { isError: true } : {}) })
  const serverInfo = { name: 'second-brain-site', version: (await release()).version }
  // Sites asks with server/discover (MCP 2026-07-28) when it makes and refreshes the Site's plugin; older clients start
  // with initialize. Saying what the server is and listing its tools needs no sign-in: Sites lets only those who can
  // view the Site reach /mcp at all, and the tools themselves run only for the Site's owner.
  if (m.method === 'server/discover') return ok({ supportedVersions: [STATELESS], capabilities: { tools: {} }, serverInfo, instructions: SAYS })
  if (m.method === 'initialize') return ok({ protocolVersion: SESSIONS.includes(m.params?.protocolVersion) ? m.params.protocolVersion : SESSIONS[0], capabilities: { tools: {} }, serverInfo, instructions: SAYS })
  if (m.method === 'ping') return ok({})
  if (m.method === 'tools/list') return ok({ tools: TOOLS })
  if (m.method !== 'tools/call') return json({ jsonrpc: '2.0', id: m.id, error: { code: -32601, message: `No method ${m.method}.` } })
  if (!who) return json({ jsonrpc: '2.0', id: m.id, error: { code: -32001, message: 'Sign in with the ChatGPT account this Site belongs to.' } }, 401)
  const a = m.params?.arguments || {}
  try {
    if (m.params?.name === 'dashboard_note') {
      const k = noteKey()
      const note = { k, from: 'ai', at: new Date().toISOString(), for: Number.isInteger(a.for) ? a.for : 600000, changes: Array.isArray(a.changes) ? a.changes : [], run: Array.isArray(a.run) ? a.run.map(String) : [] }
      await put(env, k, note)
      return text({ k, said: 'Left for the page. Read its answer with dashboard_answer in about 5 seconds.' })
    }
    if (m.params?.name === 'dashboard_answer') {
      if (!/^in-[0-9a-z]{9,}$/.test(String(a.k || ''))) return text('Give the k that dashboard_note returned.', true)
      const out = await one(env, `out-${a.k}`)
      return text(out ? { said: out.said } : 'NOT YET: wait 5 seconds and read it again.')
    }
    // The Site's own address is the person's dashboard: "Open Company Brain" in this ChatGPT opens it.
    if (m.params?.name === 'dashboard_status') return text({ address: `${origin}/`, version: (await release()).version, updates: true, ...((await one(env, 'page')) || { said: 'The page has not opened yet.' }) })
  } catch (error) {
    return text(String(error?.message || error), true)
  }
  return text('No such tool.', true)
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url)
    const who = whoIs(request, env)
    if (url.pathname === '/mcp') return request.method === 'POST' ? mcp(request, env, url.origin, who) : json({ error: 'POST only.' }, 405)
    if (!who) return url.pathname === '/' && request.method === 'GET' ? Response.redirect(`${url.origin}/signin-with-chatgpt`, 302) : json({ error: 'Sign in with the ChatGPT account this Site belongs to.' }, 401)
    if (who.ai) return json({ error: 'Not for the AI.' }, 403)
    if (request.method === 'GET') {
      if (url.pathname === '/' || url.pathname === '/index.html') return new Response(page(url.origin), { headers: { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store' } })
      if (url.pathname === '/host.js') return new Response(HOST, { headers: { 'content-type': 'text/javascript; charset=utf-8', 'cache-control': 'no-store' } })
      const name = url.pathname.slice(1)
      if (Object.hasOwn(FILES, name)) return file(name, request)
      return new Response('Not here.', { status: 404 })
    }
    if (request.method !== 'POST' || !url.pathname.startsWith('/_site/')) return json({ error: 'Not here.' }, 404)
    // The page's own calls come from its own address only.
    const from = request.headers.get('origin')
    if (from && from !== url.origin) return json({ error: 'Not from this Site.' }, 403)
    let b = {}
    try { b = await request.json() } catch { /* an empty body */ }
    try {
      if (url.pathname === '/_site/me') return json({ person: { id: 'owner', name: who.name } })
      if (url.pathname === '/_site/rows') return json({ rows: await rows(env, b) })
      if (url.pathname === '/_site/one' && KEY.test(String(b.k))) return json({ row: await one(env, b.k) })
      if (url.pathname === '/_site/file') return json({ ok: await commitFile(env, b) })
      if (url.pathname === '/_site/set') { await put(env, b.k, b.data); return json({ ok: true }) }
      if (url.pathname === '/_site/delete') { await drop(env, b.k); return json({ ok: true }) }
    } catch (error) {
      return json({ error: String(error?.message || error) }, 400)
    }
    return json({ error: 'Not here.' }, 404)
  },
}
