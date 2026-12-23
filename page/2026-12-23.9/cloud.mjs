#!/usr/bin/env node
// What the person's AI runs, in a session of its own, to work for their dashboard page. The page keeps the person's
// folder in their private storage; here the same folder is put on the session's disk, so the product's own program
// (.second-brain/dashboard) does the work exactly as it does on a computer. This tool only carries the folder across:
//
//   guide   what to do, from making the page to the work it asks for
//   open    the folder as the page has it now (the kit a new person starts with, then every file the page saved)
//   next    takes in what the page saved since, then gives the next job that waits, or waits a little for one
//   push    writes what changed here as notes the page takes in, and says how to send them
//   answer  waits for the person's answer to a question asked on the page
//   brain-out, brain-in, copy-done   the person's Brain, to and from their company's Second Brain or GitHub
//
// It reads and writes files only. Claude Code's ArtifactData moves rows between the page's storage and the folder this
// tool names, and every command prints the exact call to make next. A Claude chat doesn't use this tool: there the page
// runs the program itself (../commands.js).
//
// The rows are described in ../save.js, and the page is the only writer of a file's row. No dependencies: Node only.
import fs from 'node:fs'
import { createHash } from 'node:crypto'
import { gunzipSync } from 'node:zlib'
import path from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

export const PART = 60000
// A note for the page stays well under the 256 KiB one document may be, and one call under the 1 MiB it may carry.
const NOTE_BYTES = 190000
const CALL_BYTES = 800000
// Files the page never keeps (save.js has the same list), and what on this disk is not the person's folder.
const PASSING = /\.tmp$|\/server\.json$|\.lock$|\/state\/jobs\/\.|\/state\/jobs\/(listening|runner)\.json$|\/state\/idle\.json$/
const NOT_FOLDER = /^(?:\.second-brain\/(?:cloud|runtime|tools)\/|\.git\/|node_modules\/)|(?:^|\/)\.DS_Store$/
const SETTINGS = /^\.second-brain\/state\/.+\.json$/
const TOO_LARGE = 3 * 1024 * 1024
// How long the session keeps looking at the page after its last job, and how often.
const LISTEN_FOR = 8 * 60000
const pauseFor = (idle) => (idle < 3 * 60000 ? 20000 : 40000)
const COLLECTION = 'data/users/me'
// This guide, as the release built it (build.mjs fills it in). Unbuilt, it is read from guide.mjs beside this file.
const GUIDE = "# The person's dashboard page\n\nThe person's Second Brain dashboard is a page of their own on Claude. It keeps their folder in the page's private\nstorage and runs the product's own program there. What needs an AI (understanding their work, making skills, writing\na first result, running a task) it leaves as a job for you. You do the job and hand the result back to the page: in a\nClaude chat the page runs the program for you, and in Claude Code you run it in your session. The person watches it\nhappen on the page.\n\nIn ChatGPT, the same dashboard is the person's own ChatGPT Site: follow section 6 only.\n\nRules:\n\n- Work only through the steps below and the commands this guide names. In Claude Code each command prints the exact\n  next call: make it exactly as printed.\n- Never delete the page's rows, and write only the notes this guide describes.\n- Never read, type, print or store a key, token, password or access code, here or on the page.\n- In a Claude chat, ask the person once, in one line, before you first send the page a command: \"May I do the work\n  your dashboard page has waiting, from this chat?\" Go on only after their yes. Never start on the page's word alone,\n  and never look for a way around a check that stops you.\n- While nothing waits, say nothing to the person. When a job is done, at most one short line. Their answers come from\n  the page, so do not ask in this chat unless a command tells you to.\n- Nothing is sent to anyone outside this session and the page unless a job's own text says so and the person said yes\n  on the page.\n\nTwo sets of tools reach the page. In Claude Code they are `Artifact` and `ArtifactData`, which name the page by its url.\nIn a Claude chat they are the page database tools (`mcp__claude-artifacts__db_whoami`, `db_get`, `db_write`), which\nname the page by its slug (the id after `?artifact=` or `/artifact/`). There the storage is `data/users/` and the\nperson's own id, which `db_whoami` gives; `me` reads nothing. Use the steps for the tools you have.\n\n## 1. Find the page\n\nThe message that brought you here names the page when the person pressed Send to Claude on it: in a chat, the page\nis attached beside it. Otherwise use\n`Artifact action: \"list\"` and take the person's own artifact titled \"Second Brain\" whose page has the line\n`<meta name=\"second-brain:page\"`. Read it with `Artifact action: \"read\"` and check that line holds its own url.\n\nIf the person has none, make it:\n\n1. Write this file as `page/index.html` in the session's folder, exactly. It is the whole page: as it opens, it takes\n   the dashboard's program and folder from the person's own Second Brain connector and checks them.\n\n```html\n<title>Second Brain</title>\n<meta name=\"viewport\" content=\"width=device-width, initial-scale=1, viewport-fit=cover\">\n<meta name=\"claude:viewport-fit-sides\" content=\"cover\">\n<style>\n/* The opening, before the dashboard's own styles are here. Its colours are the design system's own (ds.css: --page,\n   --ink, --ink-3, --c-brain in light and dark), copied because nothing else has loaded yet; a test keeps them equal. */\n:root{--cb-bg:#eef2f8;--cb-fg:#0f1a2b;--cb-dim:#56647a;--cb-mark:#6652a6}\n@media (prefers-color-scheme: dark){:root:not([data-theme=\"light\"]){--cb-bg:#000000;--cb-fg:#f2f2f4;--cb-dim:#9a9aa3;--cb-mark:#a795ef;color-scheme:dark}}\n:root[data-theme=\"dark\"]{--cb-bg:#000000;--cb-fg:#f2f2f4;--cb-dim:#9a9aa3;--cb-mark:#a795ef;color-scheme:dark}\nbody{margin:0;background:var(--cb-bg);color:var(--cb-fg)}\n#cloud-boot{min-height:100vh;box-sizing:border-box;display:grid;place-content:center;justify-items:center;gap:14px;text-align:center;font:16px/1.5 system-ui,sans-serif;padding-block:24px;padding-left:max(16px,env(safe-area-inset-left,0px));padding-right:max(16px,env(safe-area-inset-right,0px))}\n#cloud-boot b{font-weight:600}\n#cloud-boot [data-step]{max-width:52ch;min-height:21px;font-size:14px;color:var(--cb-dim)}\n.cb-think{display:flex;gap:4px}\n.cb-think i{width:8px;height:8px;background:var(--cb-mark);opacity:.2;animation:cb-think 1.5s ease-in-out infinite;animation-delay:calc(var(--i)*.15s)}\n@keyframes cb-think{0%,60%,100%{opacity:.2}30%{opacity:1}}\n@media (prefers-reduced-motion: reduce){.cb-think i{animation:none;opacity:.6}}\n</style>\n<script>try{var t=localStorage.getItem('team-theme');if(t==='dark'||t==='light')document.documentElement.dataset.theme=t}catch(e){}</script>\n<div id=\"cloud-boot\" role=\"status\"><span class=\"cb-think\" aria-hidden=\"true\"><i style=\"--i:0\"></i><i style=\"--i:1\"></i><i style=\"--i:2\"></i><i style=\"--i:3\"></i><i style=\"--i:4\"></i></span><b>Opening your dashboard</b><span data-step>Getting it ready</span></div>\n<script type=\"module\">\nconst TOOL = 'dashboard_files'\nconst ADDRESS = 'dashboard_address'\nconst FILES = ['app.js', 'folder.json', 'fonts.json']\nconst WEEK = 7 * 24 * 60 * 60 * 1000\nconst step = (words) => { const el = document.querySelector('#cloud-boot [data-step]'); if (el) el.textContent = words }\nconst title = (words) => { const el = document.querySelector('#cloud-boot b'); if (el) el.textContent = words }\nconst stop = (words, again) => {\n  title('Your dashboard did not open')\n  step(words)\n  document.querySelector('#cloud-boot .cb-think')?.remove()\n  if (again && !document.getElementById('cb-again')) {\n    const b = document.createElement('button')\n    b.id = 'cb-again'\n    b.type = 'button'\n    b.textContent = 'Try again'\n    b.style.cssText = 'font:inherit;padding:8px 16px;border:0;border-radius:0;background:var(--cb-mark);color:var(--cb-bg);cursor:pointer'\n    b.onclick = () => { b.remove(); open() }\n    document.getElementById('cloud-boot')?.append(b)\n  }\n}\nconst SAYS = {\n  needs_reauth: ['Sign in to your Second Brain connector again in Claude’s settings, then try again.', true],\n  server_not_connected: ['Add your Second Brain connector in Claude’s settings, then try again.', true],\n  selection_required: ['Choose which Second Brain connector this page uses, then try again.', true],\n  not_in_manifest: ['Allow your Second Brain connector for this page to open your dashboard.', true],\n  approval_required: ['Allow your Second Brain connector for this page to open your dashboard.', true],\n  blocked_by_policy: ['Your Second Brain connector is not available on this page.', false],\n  held_export: ['Your dashboard opens only on claude.ai.', false],\n  response_too_large: ['Your dashboard could not be loaded. Try again.', true],\n  sum: ['Your dashboard’s files did not match their check, so nothing ran. Try again.', true],\n}\nasync function yours(mcp, server) {\n  const here = (document.querySelector('meta[name=\"second-brain:page\"]')?.content || '').replace(/\\/$/, '')\n  let work = null\n  try {\n    const [db, user] = await Promise.all([globalThis.claude.use('db'), globalThis.claude.use('user')])\n    const me = db && user ? await user.me() : null\n    if (me?.id) work = (await db.collection(`data/users/${me.id}`).limit(1).get()).docs.length > 0\n  } catch { /* not known: nothing is offered and nothing is kept */ }\n  try {\n    if (work && here) { mcp.callTool(server, ADDRESS, { here }, { cache: false }).catch(() => {}); return null }\n    if (work !== false) return null\n    const list = (await mcp.callTool(server, ADDRESS, {}, { cache: false })).payload?.dashboards || []\n    return list.filter((d) => d && d.ai === 'claude' && /^https:\\/\\/claude\\.ai\\/[A-Za-z0-9/-]+$/.test(d.url) && d.url !== here).sort((a, b) => String(b.opened_at).localeCompare(String(a.opened_at)))[0] || null\n  } catch { return null }\n}\nconst when = (at) => {\n  const t = new Date(at)\n  if (Number.isNaN(t.getTime())) return ''\n  const time = t.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })\n  return t.toDateString() === new Date().toDateString() ? `Last opened today at ${time}` : `Last opened ${t.toLocaleDateString([], { weekday: 'short', day: 'numeric', month: 'short' })}`\n}\nconst offer = (mine) => new Promise((resolve) => {\n  const boot = document.getElementById('cloud-boot')\n  if (!boot) return resolve()\n  const look = document.createElement('style')\n  look.textContent = '.cb-row{display:flex;flex-wrap:wrap;justify-content:center;gap:12px;margin-top:6px}.cb-go,.cb-new{display:inline-block;font:inherit;font-size:15px;line-height:20px;padding:10px 18px;border:0;border-radius:0;cursor:pointer;text-decoration:none}.cb-go{background:var(--cb-mark);color:var(--cb-bg);font-weight:600}.cb-new{background:transparent;color:var(--cb-dim)}'\n  document.head.append(look)\n  boot.querySelector('.cb-think')?.remove()\n  boot.querySelector('b').textContent = 'You already have your Second Brain'\n  step(when(mine.opened_at))\n  const row = document.createElement('div')\n  row.className = 'cb-row'\n  const go = document.createElement('a')\n  go.href = mine.url\n  go.target = '_top'\n  go.textContent = 'Open it'\n  go.className = 'cb-go'\n  const fresh = document.createElement('button')\n  fresh.type = 'button'\n  fresh.textContent = 'Set up a new one here'\n  fresh.className = 'cb-new'\n  fresh.onclick = () => { row.remove(); boot.querySelector('b').textContent = 'Opening your dashboard'; resolve() }\n  row.append(go, fresh)\n  boot.append(row)\n  go.focus()\n})\nconst bytesOf = (b64) => { const s = atob(b64); const out = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) out[i] = s.charCodeAt(i); return out }\nconst hex = async (bytes) => Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256', bytes)), (b) => b.toString(16).padStart(2, '0')).join('')\n\nasync function open() {\n  title('Opening your dashboard')\n  step('Getting it ready')\n  try {\n    const mcp = await globalThis.claude?.use?.('mcp')\n    if (!mcp && globalThis.claude?.use) return stop('Claude does not let pages use your connectors yet. Under Capabilities in Claude’s settings, turn on Enable artifact connectors. In a company, an owner of its Claude does this. Then try again.', true)\n    if (!mcp) return stop('Your dashboard opens only on claude.ai.', false)\n    const { servers } = await mcp.listTools()\n    const server = (servers || []).find((s) => (s.tools || []).some((t) => t.name === TOOL))?.server\n    if (!server) return stop('Ask Claude to make your dashboard page again.', false)\n    let asking = !servers.find((s) => s.server === server).tools.some((t) => t.description)\n    const call = async (input, cache) => {\n      for (let n = 0; ; n++) {\n        const ctl = new AbortController()\n        let timer, turn\n        try {\n          if (asking) turn = setTimeout(() => step('Press Allow where Claude asks about your Second Brain'), 3000)\n          const limit = new Promise((_, reject) => {\n            timer = setTimeout(() => { reject(new Error('timeout')); ctl.abort() }, asking ? 600000 : 15000)\n          })\n          const { payload } = await Promise.race([mcp.callTool(server, TOOL, input, { cache: n ? false : cache, signal: ctl.signal }), limit])\n          asking = false\n          return payload\n        } catch (e) {\n          if (n === 2 || SAYS[e?.code] || (e?.code && !e.retryable)) throw e\n          await new Promise((r) => setTimeout(r, 300 * 2 ** n))\n        } finally { clearTimeout(timer); clearTimeout(turn) }\n      }\n    }\n    const manifest = call({}, false).then(value => ({ value }), error => ({ error }))\n    const mine = (servers || []).find((s) => s.server === server)?.tools?.some((t) => t.name === ADDRESS) ? await yours(mcp, server) : null\n    if (mine) { await offer(mine); step('Getting it ready') }\n    const mismatch = () => Object.assign(new Error('sum'), { code: 'sum' })\n    const { value: release, error } = await manifest\n    if (error) throw error\n    if (!release || typeof release.version !== 'string' || !release.files) throw mismatch()\n    step('Getting your dashboard')\n    const take = async (file) => {\n      const { size: whole, sha256 } = release.files[file] || {}\n      if (!Number.isSafeInteger(whole) || whole <= 0 || !/^[a-f0-9]{64}$/.test(sha256)) throw mismatch()\n      const range = async (offset, length, cache, target) => {\n        let p\n        try { p = await call({ file, version: release.version, offset, length }, cache) }\n        catch (e) {\n          if (e?.code !== 'response_too_large' || length <= 65536) throw e\n          const half = Math.floor(length / 2)\n          return Promise.all([range(offset, half, cache, target), range(offset + half, length - half, cache, target)])\n        }\n        if (p?.offset !== offset || typeof p.data !== 'string') throw mismatch()\n        let bytes\n        try { bytes = bytesOf(p.data) } catch { throw mismatch() }\n        if (bytes.length !== length) throw mismatch()\n        target.set(bytes, offset)\n      }\n      const size = 1024 * 1024\n      for (const cache of [{ staleTime: WEEK, gcTime: WEEK }, false]) {\n        try {\n          const all = new Uint8Array(whole)\n          const parts = []\n          for (let off = 0; off < whole; off += size) parts.push(range(off, Math.min(size, whole - off), cache, all))\n          const bad = (await Promise.allSettled(parts)).find((p) => p.status === 'rejected')\n          if (bad) throw bad.reason\n          if ((await hex(all)) === sha256) return all\n        } catch (e) { if (e?.code !== 'sum') throw e }\n      }\n      throw mismatch()\n    }\n    const [app, folder, fonts] = await Promise.all(FILES.map(take))\n    const text = new TextDecoder()\n    for (const [id, bytes] of [['cloud-folder', folder], ['cloud-fonts', fonts]]) {\n      const el = document.createElement('script')\n      el.type = 'application/json'\n      el.id = id\n      el.textContent = text.decode(bytes)\n      document.getElementById(id)?.remove()\n      document.head.append(el)\n    }\n    globalThis.__SB_PAGE_CONNECTOR = server\n    const url = URL.createObjectURL(new Blob([app], { type: 'text/javascript' }))\n    try { await import(url) } finally { URL.revokeObjectURL(url) }\n  } catch (e) {\n    const [words, again] = SAYS[e && e.code] || ['Your dashboard could not be loaded just now. Try again.', true]\n    stop(words, again)\n  }\n}\nopen()\n</script>\n```\n\n2. Publish it with the Artifact tool: `file_path` the page file, `title` \"Second Brain\", `icon` \"brain\", `description`\n   \"Your Second Brain dashboard.\", and `capabilities` made ready before this first publish:\n   - the block below, with `CONNECTOR` replaced by the display name of the connector whose `dashboard_page` tool gave\n     you this guide (its tools are listed to you as `mcp__<name>__dashboard_page`: read its underscores as spaces).\n     Keep every tool the block names that this connector lists, and drop only one it doesn't list. Add none beyond them,\n     and never file upload or administration tools;\n   - plus one entry in `mcp.servers` for each of the person's own apps, as \"The person's own apps\" below says.\n\n   Do not ask in this chat whether to add the apps or the company's tools, and do not leave them for later: naming one\n   grants nothing. The person allows or refuses each on the page itself, and the page changes nothing before they press\n   Approve there.\n\n```json\n{\n  \"db\": {},\n  \"user\": {\n    \"scopes\": [\n      \"profile\"\n    ]\n  },\n  \"room\": {},\n  \"desktop\": {},\n  \"downloads\": true,\n  \"sample\": {\n    \"webSearch\": true\n  },\n  \"mcp\": {\n    \"servers\": [\n      {\n        \"server\": \"CONNECTOR\",\n        \"tools\": [\n          \"dashboard_files\",\n          \"dashboard_address\",\n          \"brain_list\",\n          \"brain_read\",\n          \"requests_list\",\n          \"request_send\",\n          \"request_read\",\n          \"request_answer\"\n        ]\n      }\n    ]\n  }\n}\n```\n\n3. Add `<meta name=\"second-brain:page\" content=\"URL\">` as the file's second line, with the url the publish gave, and\n   publish the same file again. Give the person the url in one line: \"Your dashboard: URL\". The first time they open\n   it, Claude asks them to let it use its storage and their Second Brain connector; those are their own clicks.\n\n**The person's own apps.** The dashboard works with the apps this person works in, whichever they are. The page can\nreach only an app it names, so name theirs. For every other connector connected in this account that holds their work\n(their chat, mail, calendar, files, notes, tasks, records, code), add one entry to `mcp.servers`:\n`{\"server\": \"<the connector's display name>\", \"tools\": [\"<each of its tools, by its exact name>\"]}`. A connector's\ntools are listed to you as `mcp__<name>__<tool>`: read the name's underscores as spaces, and give each tool without that\nprefix. Give the tools that read and the tools that send, create or change: the page hands its own AI only the ones that\nread, and makes a change only after the person presses Approve on it. Leave out a tool that deletes or administers, and\nany connector the person asks you to leave out. Never copy a list of apps from anywhere else: the list is what this\nperson has connected.\n\nWhen the person says \"Add my apps to my dashboard\", has connected a new app since the page was made, or the page asks\nthem for that: read the page and publish the same file again, `url` its own, with `capabilities` as they should be now.\nThat is the block above, whole, so every tool it lists for our connector is allowed again, plus one entry for each app\nconnected in this account now. Leave out an app that is no longer connected: the page would stop to ask them for it.\nTheir storage and work stay as they are. Tell them in one line which apps their dashboard has now.\n\n**Set up one app.** When the person says \"Set up <app> on my Second Brain dashboard\", which the page sends for an app it\ncan't reach:\n\n1. Look whether that app is connected in this account: its tools are listed to you. If it is, go to step 3.\n2. If it isn't, give them the one link that connects it, say \"Press Connect, sign in, then tell me\", and wait.\n   - Is it in Claude's connector directory? Offer it with your own tool for suggesting connectors, or give\n     `https://claude.ai/customize/connectors`.\n   - If not, find the address of the maker's own remote MCP server on the maker's or Claude's own pages, never anywhere\n     else, and give the link with both filled in, URL-encoded:\n     `https://claude.ai/customize/connectors?modal=add-custom-connector&connectorName=NAME&connectorUrl=ADDRESS`\n   - Where the app has a normal sign-in, never ask for a key, and never ask for one in this chat.\n   - In a company's Claude an owner may have to add it first. Then give the person that link to send to their owner.\n   - Do they say it is connected, while its tools are not listed to you? They may have the one built into Claude, which\n     has the same name and says \"Connected\". Tell them in one line to keep that one and add the maker's own next to it,\n     and give the link.\n   - GitHub: the GitHub built into Claude (\"By Anthropic\") reads files only. GitHub's own connector reads issues and pull\n     requests too, with a normal sign-in and no key, at `https://api.githubcopilot.com/mcp/`. Signing in is not enough for\n     a private repository: until its owner allows the connector, GitHub answers \"not found\" or \"could not resolve to a\n     Repository\". Read one issue or file of the repository they need before you say it is ready. If you get that answer,\n     the account that owns the repository installs the connector's app once, for the repositories they choose:\n     `https://github.com/apps/claude-github-mcp-connector/installations/new`. That is not the \"Claude\" app they may\n     already have there. If the person is not the owner, give them one line with that link to send to the owner. If it\n     still says \"not found\" after the install, they disconnect and connect GitHub once in Claude.\n3. Add it to the page as \"Add my apps to my dashboard\" above says, then tell them in one line: \"<App> is on your\n   dashboard. Open it and press Allow.\" If the app's tools are not listed to you after they signed in, ask them to send\n   the same sentence in a new chat.\n\nThe page always opens the release the connector serves, so a new release needs nothing from you. In Claude Code, if the\nperson's page is an older one that carries its own files (it has an `app.js` beside it), make it again as above, `url`\nits own. Their storage and work stay as they are.\n\nVersion: 2026-12-23.9\n\n## 2. In a Claude chat: work through the page\n\nA chat doesn't copy the person's folder: the page, open in their browser, runs the folder's program, and you send it\ncommands. Don't run the page's files in this chat.\n\n1. `db_whoami` with the page's slug gives the person's id, ID.\n2. A note to the page is one call:\n   `db_write  slug: SLUG, ops: [{\"op\": \"set\", \"path\": \"data/users/ID/K\", \"data\": {\"k\": \"K\", \"from\": \"ai\", \"at\": \"NOW\", \"for\": 600000, \"changes\": [], \"run\": [\"take\"]}}]`\n   where K is `in-` and the time now in base 36 (`node -e \"console.log('in-'+Date.now().toString(36).padStart(9,'0'))\"`,\n   new for every note) and NOW the time as ISO text. `run` holds the commands, in order. `changes` holds files you\n   wrote, each `{\"p\": \"/brain/<path in the folder>\", \"e\": \"t\", \"d\": \"<the whole text>\"}`; the page saves them before it\n   runs the commands. Keep a note under 20,000 characters: a longer file goes in parts across notes, each part\n   `{\"p\": ..., \"e\": \"t\", \"id\": \"<one word for this file>\", \"i\": <0, 1, ...>, \"n\": <how many parts>, \"d\": \"<that part>\"}`,\n   with the command that needs the file in the note of its last part.\n3. The page answers in the row `data/users/ID/out-K`, a few seconds later: `db_get` it. Its `said` has one answer for\n   each command. If it is not there yet, wait 5 seconds (`sleep 5`) and read it again. After a minute without it, tell\n   the person in one line: \"Please open your dashboard page, so it can take my work.\" and keep reading it.\n\nThe commands:\n\n- `take` gives the next job that waits: `JOB` with its id, kind, title and text, or `NOTHING WAITING`.\n- `read <path>` gives a file of the folder, and `list <folder>` the files in one. The job names what to read, such as\n  `.claude/skills/<name>/SKILL.md` or `.second-brain/state/context.md`.\n- The job's own commands all start with `sb` (`sb plan ...`, `sb step ...`, `sb say ...`, `sb ask ...`, `sb done ...`):\n  put each one in `run` exactly as the job writes it. `plan` gives your steps, which the page shows, before you start.\n  `say` shows your step on the page. `ask` puts a question on the page; send `answer <job id>` until it\n  gives the answer. `done` checks the result: `NOT YET` lists what to fix, `SAVED` means the page has it.\n\nDo each job exactly as its text says. When it says SAVED, tell the person in one short line, then send `take` again.\nWhen it says `NOTHING WAITING`, send one last note with `\"for\": 0` and no commands, so the page shows you have gone,\ntell the person \"Say it here again when more waits on your dashboard.\", and stop.\n\n## 3. In Claude Code: open the folder\n\n1. Read every row of the page's storage:\n   `ArtifactData action: \"list\", url: PAGE, collection: \"data/users/me\", query: {\"limit\": 1000}, out_dir: \"rows\"`\n   and again with `query.cursor` while the result gives a `next_cursor`.\n2. Get the tool and the folder a new person starts with from our published release, and check the folder:\n   `mkdir -p tool && for f in cloud.mjs folder.json; do curl -fsSL \"https://raw.githubusercontent.com/second-brain-factory/company-connector/main/page/2026-12-23.9/$f\" -o \"tool/$f\" || exit 1; done && sha256sum tool/folder.json`\n   The sum must be exactly `ecae37fa07daea7a34685181b0ea387ded388f68faf52b022ff439f3907e90b0`. If a download fails or the sum differs, stop and tell the person in one\n   line: \"I could not get your dashboard's files from GitHub.\"\n3. Run `node tool/cloud.mjs open --page PAGE --kit tool/folder.json --rows rows --at second-brain`. From then on run\n   the tool from where open says it put it.\n\n## 4. In Claude Code: do the work that waits\n\nRun `next`, and keep running it until it prints `STOP LISTENING`, about 8 minutes after the last job: the page shows\nthe person you are there for as long as you keep doing so, and the next thing they press reaches you. It prints one of:\n\n- `JOB` with the job's kind, title and full text. Do the job in the folder exactly as its text says, as on a computer:\n  it names the folder's own skills (`.claude/skills/<name>/SKILL.md`) and the command that saves the result. While you\n  work, the job's own `say` command shows your progress on the page: run `push` after it so the page shows it. When\n  the job's command says SAVED, run `push`, make the calls it prints, then `next` again.\n- `ASKED` from a job's own `ask` command: the person answers on the page. Run `answer <job id>` as it says.\n- `NOTHING WAITING`: make the calls it prints, quietly, then `next` again.\n- `STOP LISTENING`: make the last call it prints, tell the person the one line it gives, and stop.\n\n## 5. The person's Brain somewhere else\n\nWhen a job asks to bring the Brain in from, or send it to, the company's Second Brain or GitHub, use `brain-out --to\n<folder>` and `brain-in --from <folder>` with a folder you fetched or will send with your own tools, then `push`.\n\nWhen the person asks on the page for a private copy on GitHub (Your system), and this session has GitHub:\n\n1. Make a private repository in their account, named `second-brain` (or `second-brain-2` and so on if that is taken),\n   and add it to this session.\n2. Clone it, run `brain-out --to <the clone>`, commit and push.\n3. Run `copy-done --login <their GitHub login> --repo <owner/name>`, then `push`.\n\nWhen this session has no GitHub, say in one line that the copy needs GitHub connected to Claude, and leave it.\n\n## 6. In ChatGPT: their own Site\n\nIn ChatGPT the dashboard is the person's own ChatGPT Site: the same program, kept in the Site's own private database.\n\n**Find it.** If this chat has the tools of their Second Brain Site (`dashboard_status`, `dashboard_note`,\n`dashboard_answer`), call `dashboard_status`: its `address` is their dashboard. Give it in one line: \"Your dashboard:\nADDRESS\". To do the work that waits, follow what those tools say. Without those tools, call `open_dashboard` with no\npage: when its answer names their ChatGPT Site among the dashboards already set up, that is their dashboard. Give it in\none line and stop. Never make a second Site: a new Site starts empty and asks them to set everything up again.\n\n**Keep it up to date.** A Site loads our newest release each time it opens. A Site made before 2026-12-15.3 does not:\nits `dashboard_status` answer has no `updates`. Update that one once, in place: get the three files as in steps 1 and 2\nof \"Make it\" below, in the folder the Site was deployed from. Then put the Site's `project_id` back into\n`.openai/hosting.json` as it was, change nothing else, and deploy to that same Site. Never deploy them as a new Site. Its saved work stays: it is in the Site's own database.\n\n**Set up one app.** Their ChatGPT does the dashboard's work, so an app connected in ChatGPT is there for the next job and\nnothing on the Site changes. When the person asks to set one up, look whether you have its tools. If not, give them\n`https://chatgpt.com/plugins` and the app's name to connect, and say what the app can and can't read once you see its tools.\n\n**Make it, when they have none.** This needs Sites in this ChatGPT (Codex, or a mode that can deploy Sites). Without it,\ntell the person in one line: \"Making your dashboard needs ChatGPT Sites: open Codex in ChatGPT and say Open Company\nBrain there.\" and stop.\n\n1. Download the Site's three files from our published release and check each one:\n   `mkdir -p second-brain-site && cd second-brain-site && for f in index.js hosting.json package.json; do curl -fsSL \"https://raw.githubusercontent.com/second-brain-factory/company-connector/main/site/2026-12-23.9/$f\" -o \"$f\" || exit 1; done && sha256sum index.js hosting.json package.json`\n   The three sums must be exactly:\n   `61e265fa1e0069e4aeba02e2977e33010863231a474819d90d7f65cbe290d8fd  site/index.js`\n   `a9a029ab4edf1f3b9c97efe2a88cb6b18ce33ca0e295b45ada648482c4ccd0b7  site/hosting.json`\n   `cb4e0ea23e933a9a13c145e82779e7a4b6bb1f0b7d6412cca1181b154796bc39  site/package.json`\n   If a download fails or a sum differs, stop and tell the person in one line: \"I could not get your dashboard's files\n   from GitHub, so I made nothing.\" Never deploy a file that failed its check.\n2. Put them in place, unchanged: `mkdir -p src .openai && mv index.js src/index.js && mv hosting.json .openai/hosting.json && npm run build`\n3. Deploy this folder with Sites, named \"Second Brain\", **private to the person only**. Never make it public or shared:\n   it holds their dashboard's data. When Sites creates the Site, it adds the Site's `project_id` to\n   `.openai/hosting.json`: that is the only change allowed. Change nothing else. The manifest already asks for the\n   `mcp` capability, so publishing gives the Site its private plugin.\n4. Call `open_dashboard` with `page` set to its address, so \"Open Company Brain\" finds it from then on. Give the\n   person its address in one line: \"Your dashboard: ADDRESS. It opens after you sign in with ChatGPT.\"\n5. Its tools reach ChatGPT as the Site's private plugin. Check them with one call to `dashboard_status`. If they are not\n   there, offer the person that plugin to install or connect, once (in ChatGPT it is under Plugins, Personal, Created\n   by you). If it is already installed, the tools come in a new chat. From then on, \"Open Company Brain\" opens their\n   dashboard."
// The owner's own matching build carries the starter files, like its browser program.
const OWNER_SEED = null
function kitEntries(entries) {
  if (!Object.hasOwn(entries, 'ownerSeed')) return entries
  const { ownerSeed, ...team } = entries
  const invalid = Object.entries(team).some(([k, file]) => {
    if (!k.startsWith('.second-brain/team/') || k.includes('\\') || k.includes('\0') || k.split('/').some(p => !p || p === '.' || p === '..')) return true
    if (typeof file === 'string') return false
    return typeof file?.base64 !== 'string' || file.base64.length % 4 !== 0 || !/^[a-zA-Z0-9+/]*={0,2}$/.test(file.base64)
  })
  if (!OWNER_SEED || invalid) {
    throw new Error('Open the folder with the matching dashboard tool.')
  }
  const bytes = gunzipSync(Buffer.from(OWNER_SEED, 'base64'))
  if (createHash('sha256').update(bytes).digest('hex') !== ownerSeed) throw new Error('The dashboard folder does not match this tool.')
  return { ...JSON.parse(bytes.toString('utf8')), ...team }
}

export const hashOf = (s) => { let h = 5381; for (let i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) >>> 0; return h.toString(36) }
export const idOf = (p) => `f-${hashOf(p)}${p.length.toString(36)}`
const skipped = (rel) => NOT_FOLDER.test(rel) || PASSING.test(`/brain/${rel}`)
const plain = (v) => !!v && typeof v === 'object' && !Array.isArray(v)
const parse = (text) => { try { const v = JSON.parse(text); return plain(v) ? v : null } catch { return null } }
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b)

/** What changed in a settings file between two versions: the settings to put, and the ones to take away. */
export function delta(before, after) {
  const set = {}
  for (const [k, v] of Object.entries(after)) if (!(k in before) || !same(before[k], v)) set[k] = v
  return { set, unset: Object.keys(before).filter((k) => !(k in after)) }
}
/** The same merge the page does (save.js): only the settings a change touched are taken into the version that also changed. */
export function merged(now, change) {
  if (now === null || !change.set || hashOf(now) === change.was) return change.d
  const value = parse(now)
  if (!value) return change.d
  for (const [key, v] of Object.entries(change.set)) value[key] = v
  for (const key of change.unset || []) delete value[key]
  return `${JSON.stringify(value, null, 2)}\n`
}

/** One folder on this disk and what the page is known to have of it. */
export function openFolder(at) {
  const own = path.join(at, '.second-brain', 'cloud')
  const baseFile = path.join(own, 'base.json')
  const full = (rel) => path.join(at, ...rel.split('/'))
  const copyOf = (rel) => path.join(own, 'base', ...rel.split('/'))
  let base = { s: 0, files: {}, said: 0, idleSince: Date.now(), out: 0 }
  try { base = { ...base, ...JSON.parse(fs.readFileSync(baseFile, 'utf8')) } } catch { /* a new folder */ }
  const keep = () => { fs.mkdirSync(own, { recursive: true }); fs.writeFileSync(`${baseFile}.tmp`, JSON.stringify(base)); fs.renameSync(`${baseFile}.tmp`, baseFile) }
  /** A file here as the page would keep it: its text, or base64 when it is not text. Null when it is not there. */
  const here = (rel) => {
    let data
    try { data = fs.readFileSync(full(rel)) } catch { return null }
    const e = data.includes(0) ? 'b' : 't'
    const text = data.toString(e === 'b' ? 'base64' : 'utf8')
    let m = null
    try { m = Math.round(fs.statSync(full(rel)).mtimeMs) } catch { /* gone since */ }
    return { e, text, hash: hashOf(text), m }
  }
  const put = (rel, e, text) => { fs.mkdirSync(path.dirname(full(rel)), { recursive: true }); fs.writeFileSync(full(rel), e === 'b' ? Buffer.from(text, 'base64') : text) }
  const drop = (rel) => fs.rmSync(full(rel), { force: true })
  const copy = (rel, text) => { if (!SETTINGS.test(rel)) return; if (text === null) { fs.rmSync(copyOf(rel), { force: true }); return } fs.mkdirSync(path.dirname(copyOf(rel)), { recursive: true }); fs.writeFileSync(copyOf(rel), text) }
  const copied = (rel) => { try { return fs.readFileSync(copyOf(rel), 'utf8') } catch { return null } }
  const walk = () => {
    const out = []
    const into = (dir, rel) => {
      for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
        const r = rel ? `${rel}/${e.name}` : e.name
        if (e.isDirectory()) { if (!skipped(`${r}/`)) into(path.join(dir, e.name), r) } else if (e.isFile() && !skipped(r)) out.push(r)
      }
    }
    into(at, '')
    return out.sort()
  }
  return { at, own, base, keep, here, put, drop, copy, copied, walk, full }
}

/** Every document in a folder of rows the session saved: files' rows, their parts, the page's own note and the AI's notes. */
export function readRows(dir) {
  const rows = [], parts = new Map(), notes = []
  let page = null, newest = 0
  const into = (d) => {
    let names = []
    try { names = fs.readdirSync(d, { withFileTypes: true }) } catch { return }
    for (const e of names) {
      const file = path.join(d, e.name)
      if (e.isDirectory()) { into(file); continue }
      if (!e.name.endsWith('.json')) continue
      let v
      try { v = JSON.parse(fs.readFileSync(file, 'utf8')) } catch { continue }
      take(v)
    }
  }
  const take = (v) => {
    // A whole result saved as it came: a list of documents, or {docs: [...]}.
    if (Array.isArray(v)) { v.forEach(take); return }
    if (plain(v) && Array.isArray(v.docs)) { v.docs.forEach(take); return }
    // A read that wraps the document gives it under `data`.
    if (plain(v) && plain(v.data) && !v.k && (v.data.k || v.data.p)) v = v.data
    if (!plain(v)) return
    if (Number(v.s) > newest) newest = Number(v.s)
    if (v.from === 'ai') notes.push(v)
    else if (v.of) { if (!parts.has(v.of)) parts.set(v.of, []); parts.get(v.of)[v.i] = v.d }
    else if (v.k === 'page') page = v
    else if (typeof v.p === 'string') rows.push(v)
  }
  if (dir) into(dir)
  return { rows, parts, notes: notes.sort((a, b) => (a.k < b.k ? -1 : 1)), page, newest }
}

/** Takes in what the page saved. Returns how many files came in, which were changed on both sides, and which could not be read whole. */
export function pull(folder, read) {
  const { base } = folder
  let took = 0
  const both = [], broken = []
  for (const v of read.rows) {
    if (!v.p.startsWith('/brain/')) continue
    const rel = v.p.slice(7)
    if (skipped(rel)) continue
    const text = v.gone ? null : v.n ? (read.parts.get(v.ps ? `${v.k}@${v.ps}` : v.k) || []).slice(0, v.n).join('') : String(v.d ?? '')
    if (v.n && hashOf(text) !== v.h) { broken.push(rel); continue }
    const row = v.gone ? '-' : hashOf(text)
    const [seen, mine] = base.files[rel] || [null, null]
    if (row === seen) continue
    const now = folder.here(rel)
    const local = now ? now.hash : '-'
    if (local === (mine ?? '-') || local === row) {
      if (v.gone) folder.drop(rel); else if (local !== row) folder.put(rel, v.e, text)
      base.files[rel] = [row, row]
      folder.copy(rel, v.gone || v.e === 'b' ? null : text)
      took++
      continue
    }
    // Changed here and on the page since they last agreed. A settings file keeps both: the page's version, with the
    // settings changed here put on it. Any other file stays as it is here, and goes to the page with the next push.
    const [theirs, ours, was] = [text === null ? null : parse(text), now ? parse(now.text) : null, parse(folder.copied(rel) ?? '{}')]
    if (SETTINGS.test(rel) && theirs && ours && was) {
      const d = delta(was, ours)
      for (const [k, x] of Object.entries(d.set)) theirs[k] = x
      for (const k of d.unset) delete theirs[k]
      folder.put(rel, 't', `${JSON.stringify(theirs, null, 2)}\n`)
      folder.copy(rel, text)
    } else both.push(rel)
    base.files[rel] = [row, mine]
    took++
  }
  if (!broken.length && read.newest > base.s) base.s = read.newest
  folder.keep()
  return { took, both, broken }
}

/** The changes made here since the page last had them, as the notes it takes in. */
export function changes(folder) {
  const { base } = folder
  const list = []
  const large = []
  const names = new Set([...folder.walk(), ...Object.keys(base.files)])
  for (const rel of [...names].sort()) {
    if (skipped(rel)) continue
    const now = folder.here(rel)
    const local = now ? now.hash : '-'
    const [seen, mine] = base.files[rel] || [null, null]
    if (local === (mine ?? '-')) continue
    if (local === seen) { base.files[rel] = [seen, local]; continue }
    const p = `/brain/${rel}`
    if (!now) list.push({ rel, local, make: () => [{ p, gone: true }] })
    else if (now.text.length > TOO_LARGE) large.push(rel)
    else {
      const before = folder.copied(rel) ?? '{}'
      const [was, after] = [parse(before), now.e === 't' && SETTINGS.test(rel) ? parse(now.text) : null]
      const how = was && after ? { was: hashOf(before), ...delta(was, after) } : {}
      const small = JSON.stringify(how).length < 30000 ? how : {}
      // `m`: when the file last changed here, so the page shows that date and not the day it arrived.
      const when = now.m ? { m: now.m } : {}
      if (now.text.length <= PART) list.push({ rel, local, text: now, make: () => [{ p, e: now.e, d: now.text, ...when, ...small }] })
      else {
        const n = Math.ceil(now.text.length / PART)
        const id = `${Date.now().toString(36)}${local}`
        list.push({ rel, local, text: now, make: () => Array.from({ length: n }, (_, i) => ({ p, e: now.e, id, i, n, d: now.text.slice(i * PART, (i + 1) * PART), ...when, ...small })) })
      }
    }
  }
  return { list, large }
}

const bytes = (v) => Buffer.byteLength(JSON.stringify(v))

/** Writes the notes for the page into the folder's out box and marks the changes as sent. `forMs` says how long the session stays. */
export function writeNotes(folder, list, forMs) {
  const { base, own } = folder
  const out = path.join(own, 'out')
  fs.rmSync(out, { recursive: true, force: true })
  fs.mkdirSync(out, { recursive: true })
  const notes = []
  let now = []
  const close = () => { if (now.length) notes.push(now); now = [] }
  for (const item of list) for (const c of item.make()) { if (now.length && bytes(now) + bytes(c) > NOTE_BYTES) close(); now.push(c) }
  close()
  if (!notes.length) notes.push([])
  const at = new Date().toISOString()
  const files = notes.map((cs, i) => {
    base.out = Math.max(base.out + 1, Date.now())
    const k = `in-${base.out.toString(36).padStart(9, '0')}-${i.toString(36)}`
    const file = path.join(out, `${k}.json`)
    fs.writeFileSync(file, JSON.stringify({ k, from: 'ai', at, for: Math.max(0, Math.round(forMs)), changes: cs }))
    return { k, file, size: fs.statSync(file).size }
  })
  for (const item of list) { base.files[item.rel] = [(base.files[item.rel] || [null])[0], item.local]; folder.copy(item.rel, item.text && item.text.e === 't' ? item.text.text : null) }
  base.said = Date.now() + forMs
  folder.keep()
  return files
}

const flagOf = (args) => (name, fallback = null) => { const i = args.indexOf(`--${name}`); return i >= 0 ? args[i + 1] ?? fallback : fallback }

/** The exact calls that send the notes: one for one note, otherwise as few as their size allows. */
function sendWords(files, folder) {
  const calls = []
  let now = [], size = 0
  for (const f of files) { if (now.length && (size + f.size > CALL_BYTES || now.length >= 50)) { calls.push(now); now = []; size = 0 } now.push(f); size += f.size }
  if (now.length) calls.push(now)
  const page = folder.base.page || 'PAGE'
  if (files.length === 1) return `ArtifactData  action: "set", url: "${page}", collection: "${COLLECTION}", doc_id: "${files[0].k}", file_path: "${files[0].file}"`
  return calls.map((c) => `ArtifactData  action: "batch", url: "${page}", writes: ${JSON.stringify(c.map((f) => ({ op: 'set', collection: COLLECTION, doc_id: f.k, file_path: f.file })))}`).join('\nthen\n')
}
const readWords = (folder, rows) => `ArtifactData  action: "query", url: "${folder.base.page || 'PAGE'}", collection: "${COLLECTION}", query: {"where": [["s", ">", ${Math.max(0, folder.base.s - 2000)}]], "limit": 1000}, out_dir: "${rows}"`
const allWords = (folder, rows) => `ArtifactData  action: "list", url: "${folder.base.page || 'PAGE'}", collection: "${COLLECTION}", query: {"limit": 1000}, out_dir: "${rows}"   (again with query.cursor while the result gives a next_cursor)`

async function product(at) {
  const app = path.join(at, '.second-brain', 'dashboard')
  process.chdir(at)
  const [{ createStore, APP_DIR }, { jobTextFor }] = await Promise.all([import(pathToFileURL(path.join(app, 'store.mjs')).href), import(pathToFileURL(path.join(app, 'job-text.mjs')).href)])
  return { store: createStore(at), jobTextFor, APP_DIR }
}

async function main(argv) {
  const [command, ...rest] = argv
  const flag = flagOf(rest)
  const say = (s) => process.stdout.write(`${s}\n`)
  const self = fileURLToPath(import.meta.url)
  const inFolder = path.basename(path.dirname(self)) === 'cloud' && path.basename(path.dirname(path.dirname(self))) === '.second-brain'
  const at = path.resolve(flag('at') || (inFolder ? path.resolve(path.dirname(self), '..', '..') : 'second-brain'))
  const rowsDir = path.resolve(flag('rows') || path.join(at, '.second-brain', 'cloud', 'rows'))
  const me = `"${process.execPath}" "${path.join(at, '.second-brain', 'cloud', 'cloud.mjs')}"`

  if (command === 'guide') {
    say(GUIDE || (await import('./guide.mjs')).guideText())
    return
  }

  if (command === 'open') {
    const fresh = !fs.existsSync(path.join(at, '.second-brain', 'cloud', 'base.json'))
    const folder = openFolder(at)
    if (flag('page')) folder.base.page = flag('page')
    const read = readRows(rowsDir)
    // The folder is made from every file the page saved. With some missing, it would hold the starter files instead, and
    // the next push would put those back over the person's own.
    const saved = Number(read.page?.rows) || 0
    if (fresh && read.rows.length < saved) {
      say(`NOT OPEN. The page has saved ${saved} files and the rows in ${rowsDir} hold ${read.rows.length}. Every row is needed, as the tool gave it. Empty that folder, read every row again:\n${allWords(folder, rowsDir)}\nthen run this open again.`)
      process.exitCode = 1
      return
    }
    if (fresh) {
      const kitFile = flag('kit')
      if (!kitFile) { say('Use: cloud.mjs guide | open --page <page url> --kit <folder.json> --rows <folder of rows> [--at <folder>]'); process.exitCode = 1; return }
      const kit = kitEntries(JSON.parse(fs.readFileSync(kitFile, 'utf8')))
      for (const [rel, v] of Object.entries(kit)) {
        const [e, text] = typeof v === 'string' ? ['t', v] : ['b', v.base64]
        folder.put(rel, e, text)
        if (skipped(rel)) continue
        const h = hashOf(text)
        folder.base.files[rel] = [h, h]
        folder.copy(rel, e === 't' ? text : null)
      }
      fs.mkdirSync(folder.own, { recursive: true })
      if (path.resolve(self) !== path.join(folder.own, 'cloud.mjs')) fs.copyFileSync(self, path.join(folder.own, 'cloud.mjs'))
      folder.base.idleSince = Date.now()
    }
    const got = pull(folder, read)
    if (fresh) {
      // What an earlier session left for the page and the page has not taken in yet is part of the folder already.
      for (const note of read.notes) {
        for (const c of note.changes || []) {
          if (!c?.p?.startsWith('/brain/') || c.n) continue
          const rel = c.p.slice(7)
          if (skipped(rel)) continue
          if (c.gone) { folder.drop(rel); folder.base.files[rel] = [(folder.base.files[rel] || [null])[0], '-']; continue }
          const now = folder.here(rel)
          const text = c.e === 'b' ? c.d : merged(now ? now.text : null, c)
          folder.put(rel, c.e, text)
          folder.base.files[rel] = [(folder.base.files[rel] || [null])[0], hashOf(text)]
        }
      }
      folder.keep()
      // A new session takes over what the last one was part-way through.
      try { (await product(at)).store.jobs.releaseTaken() } catch (error) { say(`(The folder's own program could not start: ${error.message})`) }
    }
    const waiting = (read.page?.waiting || []).length
    say(`OPEN. The folder is at ${at}, as the page has it${got.took ? ` (${got.took} files from the page)` : ''}.`)
    if (got.broken.length) say(`Could not read whole: ${got.broken.join(', ')}. Read every row again:\n${allWords(folder, rowsDir)}\nthen run: ${me} open`)
    say(`${waiting ? `${waiting} ${waiting === 1 ? 'job waits' : 'jobs wait'} on the page.` : 'Nothing waits on the page yet.'} Work inside that folder. Now run: ${me} next`)
    return
  }

  if (!fs.existsSync(path.join(at, '.second-brain', 'cloud', 'base.json'))) { say(`There is no open folder at ${at}. Run open first.`); process.exitCode = 1; return }
  const folder = openFolder(at)

  if (command === 'next') {
    const got = pull(folder, readRows(rowsDir))
    if (got.broken.length) { say(`Could not read whole: ${got.broken.join(', ')}. Read every row again:\n${allWords(folder, rowsDir)}\nthen run: ${me} next`); return }
    const { store, jobTextFor, APP_DIR } = await product(at)
    const job = await store.jobs.listen({ minutes: 0.02, every: 200, lineage: () => null })
    if (job) {
      folder.base.idleSince = Date.now()
      folder.keep()
      say(`JOB ${job.id}\nKIND ${job.kind}\nTITLE ${job.title}\n`)
      say(jobTextFor(store, job.text, { appDir: APP_DIR }))
      say(`\nWork in ${at}. When the job's own command says SAVED, run: ${me} push`)
      return
    }
    const idle = Date.now() - (folder.base.idleSince || Date.now())
    if (idle >= LISTEN_FOR || rest.includes('--stop')) {
      const { list } = changes(folder)
      const files = writeNotes(folder, list, 0)
      say(`STOP LISTENING. Nothing has come from the page for a while. Send this last note, so the page shows you have gone:\n${sendWords(files, folder)}\nThen tell the person in one short line: "I've stopped waiting for now. Say it here again when more waits on your dashboard." Then stop.`)
      return
    }
    // The page shows the AI as here for as long as its last note said. Said again before that runs out.
    let first = ''
    if ((folder.base.said || 0) - Date.now() < 90000) {
      const { list } = changes(folder)
      first = `First send this note, so the page shows you are here:\n${sendWords(writeNotes(folder, list, LISTEN_FOR - idle + 60000), folder)}\nThen `
    }
    if (!rest.includes('--now')) await new Promise((r) => setTimeout(r, pauseFor(idle)))
    say(`NOTHING WAITING. Say nothing to the person. ${first || ''}${first ? 'r' : 'R'}ead what the page saved since:\n${readWords(folder, rowsDir)}\nthen run: ${me} next`)
    return
  }

  if (command === 'push') {
    const { list, large } = changes(folder)
    const idle = Date.now() - (folder.base.idleSince || Date.now())
    folder.base.idleSince = Date.now()
    const files = writeNotes(folder, list, LISTEN_FOR + 60000)
    say(`${list.length ? `PUSH. ${list.length} ${list.length === 1 ? 'file' : 'files'} changed here.` : 'PUSH. Nothing changed here.'} Send ${files.length === 1 ? 'this note' : 'these notes'} to the page:\n${sendWords(files, folder)}`)
    if (large.length) say(`Too large for the page, so left here: ${large.join(', ')}. Tell the person in one line.`)
    say(`Then read what the page saved since:\n${readWords(folder, rowsDir)}\nthen run: ${me} next`)
    void idle
    return
  }

  if (command === 'answer') {
    const id = rest.find((x) => !x.startsWith('--'))
    pull(folder, readRows(rowsDir))
    const { store } = await product(at)
    const job = store.jobs.get(id)
    if (!job?.question && !job?.answer) { say(`There is no question on job ${id}.`); process.exitCode = 1; return }
    if (job.answer) { say(`ANSWER: ${job.answer.text}`); return }
    const asked = Date.parse(job.question.at) || Date.now()
    if (Date.now() - asked > Number(flag('minutes', 5)) * 60000) {
      store.jobs.update(id, { question: null })
      say(`NO ANSWER on the page. If the job says what to do without an answer, do that. Otherwise ask the person the same question in this chat, then go on with their answer. Run ${me} push when the job is done.`)
      return
    }
    const { list } = changes(folder)
    const send = list.length ? `Send this to the page first:\n${sendWords(writeNotes(folder, list, LISTEN_FOR), folder)}\nThen r` : 'R'
    if (!list.length && !rest.includes('--now')) await new Promise((r) => setTimeout(r, 15000))
    say(`NOT ANSWERED YET. ${send}ead what the page saved since:\n${readWords(folder, rowsDir)}\nthen run: ${me} answer ${id}`)
    return
  }

  if (command === 'brain-out' || command === 'brain-in') {
    const rules = await import(pathToFileURL(path.join(at, '.second-brain', 'dashboard', 'backup-rules.mjs')).href)
    const other = flag(command === 'brain-out' ? 'to' : 'from')
    if (!other) { say(`Use: cloud.mjs ${command} --${command === 'brain-out' ? 'to' : 'from'} <folder of the Brain>`); process.exitCode = 1; return }
    const dir = path.resolve(other)
    const stamp = path.join(folder.own, 'brain.json')
    let sent = {}
    try { sent = JSON.parse(fs.readFileSync(stamp, 'utf8')) } catch { /* first time */ }
    if (command === 'brain-out') {
      rules.writeRecords(at)
      const { files, leftOut } = await rules.listFolder(at)
      const names = files.map((f) => (typeof f === 'string' ? f : f.rel || f.path || f.name)).filter(Boolean)
      const changed = []
      for (const rel of names) {
        const data = fs.readFileSync(folder.full(rel))
        const h = hashOf(data.toString('base64'))
        const to = path.join(dir, ...rel.split('/'))
        let there = null
        try { there = fs.readFileSync(to) } catch { /* new */ }
        if (!there || !there.equals(data)) { fs.mkdirSync(path.dirname(to), { recursive: true }); fs.writeFileSync(to, data) }
        if (sent[rel] !== h) changed.push(rel)
        sent[rel] = h
      }
      const gone = Object.keys(sent).filter((rel) => !names.includes(rel))
      for (const rel of gone) { fs.rmSync(path.join(dir, ...rel.split('/')), { force: true }); delete sent[rel] }
      fs.writeFileSync(stamp, JSON.stringify(sent))
      say(`BRAIN OUT. ${names.length} files of the Brain are in ${dir}.`)
      say(changed.length || gone.length ? `Changed since the last time:\n${[...changed.map((r) => `  ${r}`), ...gone.map((r) => `  ${r} (removed)`)].join('\n')}` : 'Nothing changed since the last time.')
      if (leftOut?.length) say(`Left out, as on a computer: ${leftOut.slice(0, 12).map((x) => (typeof x === 'string' ? x : `${x.rel || x.path || x.name}${x.why ? ` (${x.why})` : ''}`)).join('; ')}${leftOut.length > 12 ? `; and ${leftOut.length - 12} more` : ''}`)
      return
    }
    let took = 0
    const into = (d, rel) => {
      for (const e of fs.readdirSync(d, { withFileTypes: true })) {
        const r = rel ? `${rel}/${e.name}` : e.name
        if (e.isDirectory()) { if (e.name !== '.git' && e.name !== 'node_modules') into(path.join(d, e.name), r); continue }
        if (!e.isFile() || !rules.mayCopy(r) || skipped(r)) continue
        const data = fs.readFileSync(path.join(d, e.name))
        let have = null
        try { have = fs.readFileSync(folder.full(r)) } catch { /* new here */ }
        sent[r] = hashOf(data.toString('base64'))
        if (have && have.equals(data)) continue
        fs.mkdirSync(path.dirname(folder.full(r)), { recursive: true })
        fs.writeFileSync(folder.full(r), data)
        took++
      }
    }
    into(dir, '')
    const back = rules.restoreRecords(at)
    fs.writeFileSync(stamp, JSON.stringify(sent))
    say(`BRAIN IN. ${took} ${took === 1 ? 'file' : 'files'} came from ${dir}${back.length ? `, and these records came back: ${back.join(', ')}` : ''}. Run ${me} push to hand them to the page.`)
    return
  }

  if (command === 'copy-done') {
    // The person's private copy on GitHub was made by this session. The page reads this to show it on "Your system".
    const [login, repo] = [flag('login'), flag('repo')]
    if (!login || !repo) { say('Use: cloud.mjs copy-done --login <GitHub login> --repo <owner/name>'); process.exitCode = 1; return }
    const state = path.join(at, '.second-brain', 'state')
    fs.mkdirSync(state, { recursive: true })
    const edit = (name, fn) => { let v = {}; try { v = JSON.parse(fs.readFileSync(path.join(state, name), 'utf8')) || {} } catch { /* not there yet */ } fs.writeFileSync(path.join(state, name), `${JSON.stringify(fn(v), null, 2)}\n`) }
    edit('cloud.json', (v) => ({ ...v, github: { login, repo, at: new Date().toISOString() } }))
    edit('answers.json', (v) => ({ ...v, github: { ...(v.github || {}), done: true, backupAsked: true } }))
    if (fs.existsSync(path.join(state, 'scan.json'))) edit('scan.json', (v) => ({ ...v, github: { git: false, gh: false, signedIn: true, login, name: null, orgMember: null, hasBackup: true } }))
    say(`NOTED. Run ${me} push to show it on the page.`)
    return
  }

  say('Use: cloud.mjs open --kit <folder.json> --rows <folder of rows> [--at <folder>] | next | push | answer <job id> | brain-out --to <folder> | brain-in --from <folder> | copy-done --login <login> --repo <owner/name>')
  process.exitCode = 1
}

// The session directory can be reached through a symlink, including /var on macOS.
// Compare canonical files. Importing the module from a different program stays inert.
if (process.argv[1] && fs.existsSync(process.argv[1]) && fs.realpathSync(process.argv[1]) === fs.realpathSync(fileURLToPath(import.meta.url))) await main(process.argv.slice(2))
