// The person's own ChatGPT Site: their full Company Brain dashboard, the same program as the Claude page (#5358). It
// runs as the Site's server (a Cloudflare Worker module) and does three things:
//   1. Serves the page. The program's files come from our public release on GitHub, checked against their SHA-256 sums,
//      and host.js gives the page its storage, as Claude does on a Claude page.
//   2. Keeps the person's rows in the Site's own database (D1, bound as DB): one table, one row per key.
//   3. Answers their ChatGPT at /mcp, so it does the work the page leaves, as a Claude chat does through the page's rows.
// One Site is one person's: every request reaching this code comes through Sites' own sign-in, and this code opens only
// for the Site's owner (whoIs). build.mjs fills in RELEASE, HOST, PAGE and PICTURES.

const RELEASE = {"version":"2026-12-29.1","files":"https://raw.githubusercontent.com/second-brain-factory/company-connector/main/page/2026-12-29.1/","sha256":{"app.js":"a32b00275a03ccefbf213b6f887627391407138041aa23e59c3f856227ab7207","folder.json":"5f3b0eccbde94181aa0abfe2c9cba0d78c969c239a8182f1432c7aaed6b87332","fonts.json":"d646b63fbd436d175f2f6d439b35c980a11e8154a88d24e5ccf457376e435df1"}}
const HOST = "// The person's own ChatGPT Site gives the dashboard page what Claude gives it on a Claude page (#5358): private storage for\n// the person's rows, and who they are. The page's program is the same; only this file is the Site's. Its rows go to the\n// Site's own database through /_site/rows, which only the Site's signed-in owner reaches.\n;(() => {\n  const g = globalThis\n  g.__SITE_AI = 'ChatGPT'\n  const call = async (what, body = {}) => {\n    const r = await fetch(`/_site/${what}`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body), credentials: 'same-origin' })\n    if (!r.ok) throw new Error(`Your Site's storage answered ${r.status}.`)\n    return r.json()\n  }\n  const snap = (rows) => ({ docs: rows.map((v) => ({ id: v.k, data: () => v })) })\n  // A query as the page writes it: where, orderBy and limit, then get or onSnapshot.\n  const query = (q) => ({\n    where: (field, op, value) => query({ ...q, where: [field, op, value] }),\n    orderBy: () => query(q),\n    limit: (n) => query({ ...q, limit: n }),\n    get: async () => snap((await call('rows', q)).rows),\n    // Changes the person's AI leaves arrive as rows; the Site has no push, so the page looks every two seconds. Out of\n    // sight, once nothing has come for ten minutes, it looks every fifteen: a chat waits a minute for its answer.\n    onSnapshot(next, fail = () => {}) {\n      let stop = false\n      let heard = Date.now()\n      const look = async () => {\n        if (stop) return\n        try {\n          const { rows } = await call('rows', q)\n          if (rows.length) heard = Date.now()\n          next(snap(rows))\n        } catch (error) { fail(error) }\n        if (!stop) setTimeout(look, g.document?.hidden && Date.now() - heard > 600000 ? 15000 : 2000)\n      }\n      look()\n      return () => { stop = true }\n    },\n  })\n  const collection = () => ({\n    ...query({}),\n    doc: (k) => ({\n      set: (data) => call('set', { k, data }),\n      delete: () => call('delete', { k }),\n      async get() {\n        const { row } = await call('one', { k })\n        return { exists: !!row, data: () => row }\n      },\n      commitFile: (data, was) => call('file', { k, data, was }),\n    }),\n  })\n  const parts = {\n    db: { collection },\n    user: { me: async () => (await call('me')).person },\n  }\n  g.claude = { use: async (name) => parts[name] || null }\n  // One picture from the open web ({ address }), or a website's own logo ({ logo }), brought by this Site's own server: a browser may refuse to hand its bytes to a page.\n  g.__SITE_PICTURE = async (what) => {\n    const r = await fetch('/_site/picture', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(what), credentials: 'same-origin' })\n    return r.status === 200 ? new Blob([await r.arrayBuffer()], { type: r.headers.get('content-type') }) : null\n  }\n\n  // While the page still says it is opening, anything that stops it is said on the page, never left to wait.\n  const say = (text, line = `Your dashboard didn’t open: ${text}`) => { const el = document.getElementById('cloud-boot'); if (el) el.textContent = line }\n  addEventListener('error', (event) => {\n    const src = event.target?.tagName === 'SCRIPT' && event.target.src\n    if (!src) return\n    const name = new URL(src).pathname.slice(1)\n    fetch(src, { credentials: 'same-origin' })\n      .then(async (r) => say(r.ok ? `${name} came but did not run.` : `${name} answered ${r.status}. ${(await r.text()).slice(0, 200)}`))\n      .catch(() => say(`${name} did not load.`))\n  }, true)\n  document.addEventListener('securitypolicyviolation', (event) => say(`the Site's security settings blocked ${event.blockedURI || 'a script'} (${event.violatedDirective}).`))\n  setTimeout(() => say(null, 'Your dashboard is still opening after a minute. Reload the page once; if this line comes back, send it to us.'), 60000)\n})()\n"
const PAGE = "<title>Second Brain</title>\n<meta name=\"viewport\" content=\"width=device-width, initial-scale=1, viewport-fit=cover\">\n<meta name=\"claude:viewport-fit-sides\" content=\"cover\">\n<style>\n/* The opening, before the program is here: black, the sparkles at work, its first words and the empty track. The program's\n   own opening (opening-view.js) draws the same in the same place and goes on from there, so nothing flashes, jumps or\n   stops. Its colours are the design system's own (ds.css: dark --page, --ink), copied because nothing else has loaded\n   yet; a test keeps them equal. Only transform and opacity move. */\n:root{--cb-bg:#000000;--cb-fg:#f5f5f7;--cb-spark:#ffc53d;--cb-spark-2:#ff9fc6}\nbody{margin:0;background:var(--cb-bg);color:var(--cb-fg)}\n#cloud-boot{position:fixed;inset:0;box-sizing:border-box;overflow:auto;display:flex;flex-direction:column;align-items:center;gap:20px;padding:max(24px,50vh - 104px) 24px 24px;text-align:center;font:15px/20px system-ui,-apple-system,\"Segoe UI\",sans-serif;-webkit-font-smoothing:antialiased}\n#cloud-boot div{display:grid;flex:none;width:56px;height:56px;margin-bottom:4px}\n#cloud-boot span{grid-area:1/1;fill:var(--cb-spark-2);animation:cb-small 1800ms ease-in-out infinite}\n#cloud-boot span:first-child{fill:var(--cb-spark);transform-origin:41.6667% 45.8333%;animation:cb-large 1800ms ease-in-out infinite,cb-turn 1800ms cubic-bezier(.65,0,.35,1) infinite}\n#cloud-boot span:nth-child(2){transform-origin:77.0833% 18.75%;animation-delay:-600ms}\n#cloud-boot span:nth-child(3){transform-origin:79.1667% 79.1667%;animation-delay:-1200ms}\n#cloud-boot svg{display:block;overflow:visible}\n#cloud-boot b{font-size:20px;line-height:28px;font-weight:600}\n#cloud-boot i{flex:none;width:200px;height:2px;background:color-mix(in srgb,currentColor 24%,transparent)}\n@keyframes cb-large{50%{scale:.76}}\n@keyframes cb-turn{to{rotate:90deg}}\n@keyframes cb-small{50%{opacity:.3;scale:.5}}\n@media (prefers-reduced-motion:reduce){#cloud-boot span{animation:none!important}}\n#cloud-boot p{margin:0;max-width:52ch}\n</style>\n<div id=\"cloud-boot\" role=\"status\"><div aria-hidden=\"true\"><span><svg viewBox=\"0 0 24 24\"><path d=\"M10 3c.8 5.2 2.8 7.2 8 8-5.2.8-7.2 2.8-8 8-.8-5.2-2.8-7.2-8-8 5.2-.8 7.2-2.8 8-8z\"/></svg></span><span><svg viewBox=\"0 0 24 24\"><path d=\"M18.5 1c.4 2.4 1.1 3.1 3.5 3.5-2.4.4-3.1 1.1-3.5 3.5-.4-2.4-1.1-3.1-3.5-3.5 2.4-.4 3.1-1.1 3.5-3.5z\"/></svg></span><span><svg viewBox=\"0 0 24 24\"><path d=\"M19 17a2 2 0 1 1 0 4 2 2 0 0 1 0-4z\"/></svg></span></div><b>Getting your dashboard</b><i aria-hidden=\"true\"></i><p data-step></p></div>\n<script type=\"module\" src=\"app.js\"></script>\n"
// One picture from the open web as its bytes (../../shared/brain/pictures.mjs): a photo or a company's logo, for this Site's page.
const PICTURES = (() => {
// Brings one picture from the open web as its bytes, for a place that can't load it itself (Muhamad, 24 Dec 2026: "always
// try to fetch the profile images of the team from the sources it have already so they dont have to set it manually").
//
// A page inside Claude shows no picture from another address, so the person's own connector brings the bytes; a ChatGPT
// Site's server and the dashboard on a computer do the same for theirs. All of them run this one file. It imports
// nothing, so the connector's function and the Site's server can hold it whole.
//
// What it will not do: it asks only an https address of a public site, never one on the network it runs in; it gives
// back a picture or nothing, by what the bytes are and never by what the other side says they are; and it keeps nothing.

/** The most one picture may weigh, and how long one is waited for. */
const PICTURE_MOST = 2 * 1024 * 1024
const PICTURE_WAIT = 6000
const HOPS = 4

/** A public site's name, lower case, or null. No addresses in numbers, no names that only work on one network. */
function publicName(host) {
  const h = String(host || '').trim().toLowerCase().replace(/\.$/, '')
  if (h.length > 253 || !/^[a-z0-9-]+(\.[a-z0-9-]+)*\.[a-z][a-z0-9-]*$/.test(h)) return null
  return /\.(local|localhost|internal|lan|home|corp|arpa|example|invalid|test)$/.test(h) ? null : h
}

/** True for an address no public site has: this computer, its network, link-local, shared and reserved ranges. */
function privateAddress(ip) {
  const v = String(ip || '').toLowerCase()
  const four = /^(?:::ffff:)?(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/.exec(v)
  if (four) {
    const [a, b] = [Number(four[1]), Number(four[2])]
    return a === 0 || a === 10 || a === 127 || a >= 224 || (a === 100 && b >= 64 && b <= 127) || (a === 169 && b === 254) || (a === 172 && b >= 16 && b <= 31) || (a === 192 && b === 168) || (a === 198 && (b === 18 || b === 19))
  }
  return !v.includes(':') || v === '::' || v === '::1' || /^(?:f[cd]|fe[89ab]|ff|::ffff:|64:ff9b:)/.test(v)
}

/** What a picture's bytes say it is, or null when they are no picture a page shows. A drawing (SVG) can hold a program, so it is none. */
function pictureType(bytes) {
  const b = bytes || []
  const at = (i, ...v) => v.every((x, n) => b[i + n] === x)
  const word = (i, t) => [...t].every((c, n) => b[i + n] === c.charCodeAt(0))
  if (at(0, 0x89, 0x50, 0x4e, 0x47)) return 'image/png'
  if (at(0, 0xff, 0xd8, 0xff)) return 'image/jpeg'
  if (word(0, 'GIF8')) return 'image/gif'
  if (word(0, 'RIFF') && word(8, 'WEBP')) return 'image/webp'
  if (word(4, 'ftypavif') || word(4, 'ftypavis')) return 'image/avif'
  return null
}

/** The https address a picture may be asked at, or null. */
function pictureAddress(address) {
  try {
    const u = new URL(String(address || ''))
    return u.protocol === 'https:' && !u.port && !u.username && !u.password && u.href.length <= 2000 && publicName(u.hostname) ? u : null
  } catch {
    return null
  }
}

/**
 * The same picture at the size a face is drawn at, for an address that says its size in words: smaller to bring. The
 * address as it was given comes last, so a host that answers to no other size still gives its picture.
 */
function sizesOf(address, px = 192) {
  const u = pictureAddress(address)
  if (!u) return []
  const small = new URL(u.href)
  small.pathname = u.pathname.replace(/_original(?=\.\w+$)/, `_${px}`).replace(/=s\d+(?=(?:-[\w-]+)?$)/, `=s${px}`)
  for (const k of ['s', 'size', 'sz']) if (Number(u.searchParams.get(k)) > px) small.searchParams.set(k, String(px))
  return [...new Set([small.href, u.href])]
}

/** An answer's bytes as they come, from fetch or from Node; one that is read no further frees its connection. */
async function* chunksOf(body) {
  if (typeof body.getReader !== 'function') { try { yield* body } finally { body.destroy?.() } return }
  const reader = body.getReader()
  try {
    for (;;) {
      const { done, value } = await reader.read()
      if (done) return
      yield value
    }
  } finally { reader.cancel().catch(() => {}) }
}

/** What an answer holds, or null when it is more than `most`. */
async function bytesOf(res, most) {
  const parts = []
  let size = 0
  for await (const chunk of chunksOf(res.body)) {
    size += chunk.length
    if (size > most) return null
    parts.push(chunk)
  }
  const out = new Uint8Array(size)
  let at = 0
  for (const p of parts) { out.set(p, at); at += p.length }
  return out
}

/** Whether a host is public by its own addresses too, where the place this runs in can look them up (`lookup`). */
async function isPublic(host, lookup) {
  if (!publicName(host)) return false
  if (!lookup) return true
  try {
    const all = await lookup(host, { all: true })
    return all.length > 0 && all.every((a) => !privateAddress(a.address))
  } catch {
    return false
  }
}

/** One https question to a public site and to whatever public site it sends on to: what `read` makes of the answer, or null. */
async function ask(address, { fetchImpl, lookup, wait, accept = 'image/*', hops = HOPS, stays = () => true }, read) {
  let at = address
  for (let hop = 0; hop < hops; hop++) {
    const u = pictureAddress(at)
    if (!u || !stays(u) || !(await isPublic(u.hostname, lookup))) return null
    const res = await fetchImpl(u.href, { redirect: 'manual', signal: AbortSignal.timeout(wait), headers: { accept, 'user-agent': 'Mozilla/5.0 (picture)' } })
    const next = res.status >= 300 && res.status < 400 ? res.headers.get('location') : null
    if (next || !res.ok || !res.body) {
      try { res.body?.cancel ? await res.body.cancel() : res.body?.destroy?.() } catch { /* it is closed already */ }
      if (!next) return null
      at = new URL(next, u.href).href
      continue
    }
    return read(res, u)
  }
  return null
}
const pictureOf = (most, typeOf = pictureType) => async (res) => {
  const bytes = await bytesOf(res, most)
  const type = bytes && typeOf(bytes)
  return type ? { type, bytes } : null
}

/** One picture: { type, bytes }, or null when there is none to give. Never throws, and never says why to who asked. */
async function bringPicture(address, { fetchImpl = (...a) => fetch(...a), lookup = null, most = PICTURE_MOST, wait = PICTURE_WAIT } = {}) {
  for (const at of sizesOf(address)) {
    try {
      const got = await ask(at, { fetchImpl, lookup, wait }, pictureOf(most))
      if (got) return got
    } catch { /* the next size, or none */ }
  }
  return null
}

// ── A company's logo, from its own website ───────────────────────────────────────────────────────────────────────────
// Only the website itself is asked, as a visitor's browser asks it (Muhamad, 24 Dec 2026: "from safe places only"). Never
// a service that knows everybody's logo: it would learn who the person's clients are.

const PAGE_READ = 400 * 1024
const LOGO_MOST = 512 * 1024
/** The smallest side a logo may have, so it is never drawn blurred. */
const LOGO_LEAST = 48
/** How long one website is given in all, and how many of its icons are tried. */
const LOGO_WAIT = 12000
const LOGO_TRIES = 5

/** The part of a site's name its owner chose: "slack-edge" of avatars.slack-edge.com, "acme" of img.acme.co.uk. */
function ownerOf(host) {
  const p = String(host || '').split('.')
  return (p.length > 2 && p.at(-1).length === 2 && p.at(-2).length <= 3 ? p.at(-3) : p.at(-2)) || ''
}

/** The icons a page names for itself, in its own order: [{ url, touch, svg, px }], `px` 0 where it says no size. */
function iconsIn(html, base) {
  const out = []
  for (const tag of String(html).match(/<link\b[^>]*>/gi) || []) {
    const rel = (tag.match(/\brel\s*=\s*["']?([^"'>]+)/i) || [])[1]?.toLowerCase() || ''
    const href = (tag.match(/\bhref\s*=\s*["']([^"']+)["']/i) || tag.match(/\bhref\s*=\s*([^\s>]+)/i) || [])[1]
    if (!href || !/\b(icon|apple-touch-icon)\b/.test(rel) || /mask-icon/.test(rel)) continue
    try {
      const url = new URL(href.replace(/&amp;/g, '&'), base).href
      const sizes = [...((tag.match(/\bsizes\s*=\s*["']?([^"'>]+)/i) || [])[1] || '').matchAll(/(\d+)x\d+/gi)].map((m) => Number(m[1]))
      out.push({ url, touch: /apple-touch-icon/.test(rel), svg: /\.svg(\?|$)/i.test(url) || /image\/svg/i.test(tag), px: Math.max(0, ...sizes) })
    } catch { /* an address that is none */ }
  }
  return out
}

/**
 * What a logo's bytes say it is, or null when they are none or too small. It may also be an icon file or a drawing: a
 * drawing is only ever painted into a small picture, and that one is kept.
 */
function logoType(bytes) {
  if (bytes[0] === 0 && bytes[1] === 0 && bytes[2] === 1 && bytes[3] === 0) {
    const sides = Array.from({ length: Math.min(bytes[4], 20) }, (_, i) => bytes[6 + i * 16] || 256)
    return Math.max(0, ...sides) >= LOGO_LEAST ? 'image/x-icon' : null
  }
  const type = pictureType(bytes)
  if (type === 'image/png' && bytes[18] * 256 + bytes[19] < LOGO_LEAST && !bytes[16] && !bytes[17]) return null
  if (type) return type
  const start = new TextDecoder().decode(bytes.subarray(0, 4096)).replace(/<\?xml[^>]*>|<!--[\s\S]*?-->|<!doctype[^>]*>/gi, '').trim()
  return /^<svg[\s>]/i.test(start) ? 'image/svg+xml' : null
}

/** A page's own head, which names its icons: read no further than that. */
async function headOf(res) {
  const words = new TextDecoder()
  let said = '', size = 0
  for await (const chunk of chunksOf(res.body)) {
    said += words.decode(chunk, { stream: true })
    size += chunk.length
    if (size > PAGE_READ || /<\/head>|<body\b/i.test(said.slice(-chunk.length - 10))) break
  }
  return said
}

/**
 * The logo a website shows for itself: { type, bytes }, or null when it has none good enough to draw. The icon made for a
 * phone's screen first, then a drawing, then the largest other one. A website that has moved to somebody else's name has
 * none: that is another company, or a page that sells the address. Never throws.
 */
async function bringLogo(site, { fetchImpl = (...a) => fetch(...a), lookup = null, most = LOGO_MOST, wait = PICTURE_WAIT, all = LOGO_WAIT, now = Date.now } = {}) {
  const host = publicName(site)
  if (!host) return null
  const end = now() + all
  const go = (address, how, read) => {
    const left = Math.min(wait, end - now())
    return left > 0 ? ask(address, { fetchImpl, lookup, wait: left, ...how }, read).catch(() => null) : null
  }
  const own = (u) => ownerOf(u.hostname) === ownerOf(host)
  let page = null
  for (const h of [host, ...(host.startsWith('www.') ? [] : [`www.${host}`])]) {
    page ||= await go(`https://${h}/`, { accept: 'text/html', stays: own }, async (res, u) => ({ at: u.href, head: await headOf(res) }))
  }
  if (!page) return null
  const best = (i) => { const px = i.touch ? i.px || 180 : i.px; return px >= 128 ? 10000 - px : i.svg ? 5000 : px }
  // An icon the page keeps somewhere else is asked for there, but never at a service that is told whose icon it is.
  const named = iconsIn(page.head, page.at).filter((i) => { const u = pictureAddress(i.url); return u && (own(u) || !u.href.includes(host)) }).sort((a, b) => best(b) - best(a))
  // Where browsers look when a page names none. One that sends on to another address is a website builder's own mark.
  const usual = ['/apple-touch-icon.png', '/favicon.ico'].map((p) => ({ url: new URL(p, page.at).href, hops: 1 }))
  const tried = new Set()
  for (const { url, hops } of [...named.slice(0, LOGO_TRIES - usual.length), ...usual]) {
    if (tried.has(url)) continue
    tried.add(url)
    const got = await go(url, { ...(hops ? { hops } : {}) }, pictureOf(most, logoType))
    if (got) return got
  }
  return null
}

return { PICTURE_MOST, PICTURE_WAIT, publicName, privateAddress, pictureType, pictureAddress, sizesOf, bringPicture, ownerOf, iconsIn, bringLogo } })()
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

const plain = (email) => String(email || '').trim().toLowerCase()
const signedIn = (request) => plain(request.headers.get('oai-authenticated-user-email'))

// The one account this Site opens for. Sites lets a workspace's admins reach a private Site too, and a Site can be shared
// by mistake, so its own sign-in is not enough. OWNER_EMAIL names the owner and always wins: it is the way back in after a
// new email. Without it the first account that signed in is the owner, for good. That is kept in a table of its own,
// because the page lists, changes and deletes what is in `rows`.
const owners = new WeakMap()
async function ownerOf(env, email) {
  if (plain(env.OWNER_EMAIL)) return plain(env.OWNER_EMAIL)
  if (!owners.has(env.DB)) {
    await env.DB.prepare('CREATE TABLE IF NOT EXISTS owner (one INTEGER PRIMARY KEY CHECK (one = 1), email TEXT NOT NULL)').run()
    // Of two accounts at the same moment only one is written, and both then read that one.
    await env.DB.prepare('INSERT INTO owner (one, email) VALUES (1, ?) ON CONFLICT(one) DO NOTHING').bind(email).run()
    owners.set(env.DB, (await env.DB.prepare('SELECT email FROM owner WHERE one = 1').first()).email)
  }
  return owners.get(env.DB)
}

/** Who is asking: the Site's signed-in owner, as Sites forwards them, and nobody else. An AI's call to /mcp may carry the
 *  Site's own key instead. */
async function whoIs(request, env) {
  const email = signedIn(request)
  if (email && email === await ownerOf(env, email)) return { email, name: fullName(request) || email.split('@')[0] }
  const key = String(env.MCP_KEY || '')
  if (key.length >= 32 && request.headers.get('authorization') === `Bearer ${key}`) return { email: plain(env.OWNER_EMAIL) || null, name: null, ai: true }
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

// Claude puts the doctype before the page by itself; a Site serves the page alone, and without it a browser lays it out by its
// oldest rules.
const page = (origin) => `<!doctype html>\n${PAGE}`
  .replace('<script type="module" src="app.js"></script>', `<script src="host.js"></script>\n<script type="module" src="app.js"></script>`)
  .replace('<title>Second Brain</title>', `<title>Second Brain</title>\n<meta name="second-brain:page" content="${origin}/">`)
// What anyone else sees: the opening's own screen, at rest, with the address they are signed in with. An owner who is kept
// out reads there which one to give, and their ChatGPT's guide (guide.md, "Name its owner") does the rest.
const asText = (t) => t.replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`)
const AT_REST = '<style>#cloud-boot span{animation:none!important}#cloud-boot p{overflow-wrap:anywhere}#cloud-boot a{padding:10px 20px;background:var(--cb-fg);color:var(--cb-bg);font-weight:700;text-decoration:none}#cloud-boot a:focus-visible{outline:2px solid var(--cb-fg);outline-offset:2px}</style>'
const notYours = (email) => `<!doctype html>\n${PAGE.slice(0, PAGE.indexOf('<b>', PAGE.indexOf('<div id="cloud-boot"')))}<b>This dashboard is private</b><p>Signed in as ${asText(email)}</p><a href="/signout-with-chatgpt">Use another account</a></div>${AT_REST}`

// ---- The person's ChatGPT, at /mcp: the same notes and answers a Claude chat leaves in a Claude page's rows.
const SAYS = 'This is the person\'s own Company Brain dashboard, their ChatGPT Site. The page, open in their browser, runs their folder\'s program, and you send it commands. When they say "Open Company Brain" or ask for their dashboard, call dashboard_status and give them its address in one line. When the person asks you to do the work that waits on their dashboard, send dashboard_note with run ["take"], then read the answer with dashboard_answer. take gives the next job that waits (JOB with its id, kind, title and text) or NOTHING WAITING. When it names a tool of the person\'s Company Brain to call (FIRST or LAST), do exactly what it says. read <path> gives a file of the folder and list <folder> the files in one. The job\'s own commands all start with sb (sb plan, sb step, sb say, sb ask, sb done): put each in run exactly as the job writes it. plan gives your steps, which the page shows, before you start; say shows your step on the page; ask puts a question there (send answer <job id> until it gives the answer); done checks the result: NOT YET lists what to fix, SAVED means the page has it. Files you write go in changes, each {"p": "/brain/<path>", "e": "t", "d": "<the whole text>"}. Do each job exactly as its text says. When it says SAVED, tell the person in one short line, then send take again. When it says NOTHING WAITING YET, send take again at once and say nothing. When it says NOTHING WAITING, send one last note with for 0 and no commands, and tell the person that when they want you again, they press Copy on their dashboard and paste it here. If no answer comes within a minute, tell them: "Please open your dashboard, so it can take my work."'
const TOOLS = [
  { name: 'dashboard_note', title: 'Send to the dashboard', description: 'Leaves a note for the person\'s dashboard page: the files you wrote (changes) and the commands it runs after them (run), in order. Returns the note\'s key k, for dashboard_answer.', inputSchema: { type: 'object', properties: { run: { type: 'array', items: { type: 'string', maxLength: 4000 }, maxItems: 40 }, changes: { type: 'array', maxItems: 200, items: { type: 'object', properties: { p: { type: 'string' }, e: { type: 'string', enum: ['t', 'b'] }, d: { type: 'string' }, gone: { type: 'boolean' }, id: { type: 'string' }, i: { type: 'integer' }, n: { type: 'integer' } }, required: ['p'] } }, for: { type: 'integer', minimum: 0, maximum: 3600000, description: 'How long, in milliseconds, the page shows you are working for it. 0 when you stop.' } } } },
  { name: 'dashboard_answer', title: 'Read the dashboard\'s answer', description: 'The page\'s answer to a note: one answer for each command, or NOT YET while the page has not answered. It waits a while for the answer itself, so after NOT YET read it again at once.', inputSchema: { type: 'object', properties: { k: { type: 'string' } }, required: ['k'] }, annotations: { readOnlyHint: true } },
  { name: 'dashboard_status', title: 'Open the dashboard', description: 'The person\'s dashboard: its address (call it when they say "Open Company Brain" or ask for their dashboard, and give them the address), what it says waits for you, and when the page last saved.', inputSchema: { type: 'object', properties: {} }, annotations: { readOnlyHint: true } },
]
// The MCP versions this server speaks: the stateless one Sites prefers, and the session ones for older clients.
const STATELESS = '2026-07-28'
const SESSIONS = ['2025-11-25', '2025-06-18', '2025-03-26']
// How often it looks for the page's answer, a second apart: well under a minute, after which a chat gives a tool up.
const LOOKS = 20
let last = 0
// The clock is local to each worker. Keep the time prefix for ordering, add uniqueness across workers.
const noteKey = () => {
  const t = Math.max(Date.now(), last + 1)
  last = t
  return `in-${t.toString(36).padStart(9, '0')}${crypto.randomUUID().replaceAll('-', '')}`
}

async function mcp(request, env, origin) {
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
  // Asked only here, so that listing the tools never makes anyone the owner.
  let who
  try { who = await whoIs(request, env) } catch { return text('The dashboard\'s storage did not answer. Try again in a minute.', true) }
  if (!who) return json({ jsonrpc: '2.0', id: m.id, error: { code: -32001, message: `Sign in with the ChatGPT account this Site belongs to. If it is the person's own, call the dashboard_page tool of their Second Brain connector and follow its part "Name its owner".` } }, 401)
  const a = m.params?.arguments || {}
  try {
    if (m.params?.name === 'dashboard_note') {
      const k = noteKey()
      const note = { k, from: 'ai', at: new Date().toISOString(), for: Number.isInteger(a.for) ? a.for : 600000, changes: Array.isArray(a.changes) ? a.changes : [], run: Array.isArray(a.run) ? a.run.map(String) : [] }
      await put(env, k, note)
      return text({ k, said: 'Left for the page. Read its answer with dashboard_answer.' })
    }
    if (m.params?.name === 'dashboard_answer') {
      if (!/^in-[0-9a-z]{9,}$/.test(String(a.k || ''))) return text('Give the k that dashboard_note returned.', true)
      // The page answers most notes within seconds: waiting for it here spares the chat a call for each look.
      for (let left = LOOKS; ; left--) {
        const out = await one(env, `out-${a.k}`)
        if (out) return text({ said: out.said })
        if (!left) return text('NOT YET: read it again.')
        await new Promise((r) => setTimeout(r, 1000))
      }
    }
    // The Site's own address is the person's dashboard: "Open Company Brain" in this ChatGPT opens it.
    if (m.params?.name === 'dashboard_status') return text({ address: `${origin}/`, version: (await release()).version, updates: true, private: true, ...((await one(env, 'page')) || { said: 'The page has not opened yet.' }) })
  } catch (error) {
    return text(String(error?.message || error), true)
  }
  return text('No such tool.', true)
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url)
    if (url.pathname === '/mcp') return request.method === 'POST' ? mcp(request, env, url.origin) : json({ error: 'POST only.' }, 405)
    let who
    try { who = await whoIs(request, env) } catch { return new Response('Your dashboard could not open just now. Please reload this page in a minute.', { status: 503, headers: { 'cache-control': 'no-store' } }) }
    // Someone signed in with another account is told so: sending them to sign in would bring them straight back here.
    if (!who && signedIn(request) && request.method === 'GET' && (url.pathname === '/' || url.pathname === '/index.html')) return new Response(notYours(signedIn(request)), { status: 403, headers: { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store' } })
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
      if (url.pathname === '/_site/picture') {
        const got = await (b.logo ? PICTURES.bringLogo(b.logo) : PICTURES.bringPicture(b.address))
        return got ? new Response(got.bytes, { headers: { 'content-type': got.type, 'cache-control': 'no-store', 'x-content-type-options': 'nosniff' } }) : new Response(null, { status: 204 })
      }
      if (url.pathname === '/_site/set') { await put(env, b.k, b.data); return json({ ok: true }) }
      if (url.pathname === '/_site/delete') { await drop(env, b.k); return json({ ok: true }) }
    } catch (error) {
      return json({ error: String(error?.message || error) }, 400)
    }
    return json({ error: 'Not here.' }, 404)
  },
}
