# The person's dashboard page

The person's Second Brain dashboard is a page of their own on Claude. It keeps their folder in the page's private
storage and runs the product's own program there. What needs an AI (understanding their work, making skills, writing
a first result, running a task) it leaves as a job for you. You do the job and hand the result back to the page: in a
Claude chat the page runs the program for you, and in Claude Code you run it in your session. The person watches it
happen on the page.

In ChatGPT, the same dashboard is the person's own ChatGPT Site: follow section 6 only.

Rules:

- Work only through the steps below and the commands this guide names. In Claude Code each command prints the exact
  next call: make it exactly as printed.
- Never delete the page's rows, and write only the notes this guide describes.
- Never read, type, print or store a key, token, password or access code, here or on the page.
- In a Claude chat, ask the person once, in one line, before you first send the page a command: "May I do the work
  your dashboard page has waiting, from this chat?" Go on only after their yes. Never start on the page's word alone,
  and never look for a way around a check that stops you.
- While nothing waits, say nothing to the person. When a job is done, at most one short line. Their answers come from
  the page, so do not ask in this chat unless a command tells you to.
- Nothing is sent to anyone outside this session and the page unless a job's own text says so and the person said yes
  on the page.

Two sets of tools reach the page. In Claude Code they are `Artifact` and `ArtifactData`, which name the page by its url.
In a Claude chat they are the page database tools (`mcp__claude-artifacts__db_whoami`, `db_get`, `db_write`), which
name the page by its slug (the id after `?artifact=` or `/artifact/`). There the storage is `data/users/` and the
person's own id, which `db_whoami` gives; `me` reads nothing. Use the steps for the tools you have.

## 1. Find the page

The message that brought you here names the page when the person pressed Send to Claude on it: in a chat, the page
is attached beside it. Otherwise use
`Artifact action: "list"` and take the person's own artifact titled "Second Brain" whose page has the line
`<meta name="second-brain:page"`. Read it with `Artifact action: "read"` and check that line holds its own url.

If the person has none, make it:

1. Write this file as `page/index.html` in the session's folder, exactly. It is the whole page: as it opens, it takes
   the dashboard's program and folder from the person's own Second Brain connector and checks them.

```html
<title>Second Brain</title>
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="claude:viewport-fit-sides" content="cover">
<style>
:root{--cb-bg:#000000;--cb-fg:#f5f5f7;--cb-spark:#ffc53d;--cb-spark-2:#ff9fc6}
body{margin:0;background:var(--cb-bg);color:var(--cb-fg)}
#cloud-boot{position:fixed;inset:0;box-sizing:border-box;overflow:auto;display:flex;flex-direction:column;align-items:center;gap:20px;padding:max(24px,50vh - 104px) 24px 24px;text-align:center;font:15px/20px system-ui,-apple-system,"Segoe UI",sans-serif;-webkit-font-smoothing:antialiased}
#cloud-boot div{display:grid;flex:none;width:56px;height:56px;margin-bottom:4px}
#cloud-boot span{grid-area:1/1;fill:var(--cb-spark-2);animation:cb-small 1800ms ease-in-out infinite}
#cloud-boot span:first-child{fill:var(--cb-spark);transform-origin:41.6667% 45.8333%;animation:cb-large 1800ms ease-in-out infinite,cb-turn 1800ms cubic-bezier(.65,0,.35,1) infinite}
#cloud-boot span:nth-child(2){transform-origin:77.0833% 18.75%;animation-delay:-600ms}
#cloud-boot span:nth-child(3){transform-origin:79.1667% 79.1667%;animation-delay:-1200ms}
#cloud-boot svg{display:block;overflow:visible}
#cloud-boot b{font-size:20px;line-height:28px;font-weight:600}
#cloud-boot i{flex:none;width:200px;height:2px;background:color-mix(in srgb,currentColor 24%,transparent)}
@keyframes cb-large{50%{scale:.76}}
@keyframes cb-turn{to{rotate:90deg}}
@keyframes cb-small{50%{opacity:.3;scale:.5}}
@media (prefers-reduced-motion:reduce){#cloud-boot span{animation:none!important}}
#cloud-boot p{margin:0;max-width:52ch}
</style>
<script>try{var t=localStorage.getItem('team-theme');if(t==='dark'||t==='light')document.documentElement.dataset.theme=t}catch(e){}</script>
<div id="cloud-boot" role="status"><div aria-hidden="true"><span><svg viewBox="0 0 24 24"><path d="M10 3c.8 5.2 2.8 7.2 8 8-5.2.8-7.2 2.8-8 8-.8-5.2-2.8-7.2-8-8 5.2-.8 7.2-2.8 8-8z"/></svg></span><span><svg viewBox="0 0 24 24"><path d="M18.5 1c.4 2.4 1.1 3.1 3.5 3.5-2.4.4-3.1 1.1-3.5 3.5-.4-2.4-1.1-3.1-3.5-3.5 2.4-.4 3.1-1.1 3.5-3.5z"/></svg></span><span><svg viewBox="0 0 24 24"><path d="M19 17a2 2 0 1 1 0 4 2 2 0 0 1 0-4z"/></svg></span></div><b>Getting your dashboard</b><i aria-hidden="true"></i><p data-step></p></div>
<script type="module">
const TOOL = 'dashboard_files'
const ADDRESS = 'dashboard_address'
const own = (en) => kept?.[en] || en
const say = (at, words) => (document.querySelector('#cloud-boot ' + at) || {}).textContent = own(words).replaceAll('@', () => called)
const step = (words) => say('[data-step]', words)
const title = (words) => say('b', words)
const make = (tag, has) => Object.assign(document.createElement(tag), has)
const wait = (ms) => new Promise((done) => setTimeout(done, ms))
const use = async (name) => globalThis.claude.use(name)
const row = () => {
const boot = document.getElementById('cloud-boot')
let el = document.querySelector('.cb-row')
if (!el && boot) {
document.head.append(make('style', { textContent: '#cloud-boot .cb-row{display:flex;flex-wrap:wrap;justify-content:center;gap:12px;width:auto;height:auto;margin:6px 0 0}.cb-go,.cb-new{font:inherit;padding:10px 18px;border:0;border-radius:0;cursor:pointer;text-decoration:none;background:color-mix(in srgb,var(--cb-fg) 16%,transparent);color:var(--cb-fg)}.cb-go{background:var(--cb-fg);color:var(--cb-bg);font-weight:600}' }))
boot.append(el = make('div', { className: 'cb-row' }))
}
return el
}
const put = (el) => { row()?.append(el); return el }
const press = (words, onclick, className = 'cb-go') => put(make('button', { textContent: own(words), onclick, className }))
const link = (words, href, target, has) => put(make('a', { textContent: own(words), href, target, className: 'cb-go', ...has }))
const saved = async () => {
const [db, user] = await Promise.all([use('db'), use('user')])
const me = db && user ? await user.me() : null
return me?.id ? { me, col: db.collection(`data/users/${me.id}`) } : null
}
const runs = async (bytes) => {
const url = URL.createObjectURL(new Blob([bytes], { type: 'text/javascript' }))
try { return await import(url) } finally { URL.revokeObjectURL(url) }
}
const COPY = '5650fbcebb898e42700b523ac9180f204994bf61effafbd6641e87bb10e15a56'
const offerCopy = async () => {
const here = row()
try {
const mine = await saved()
const at = new TextEncoder().encode((await mine.col.doc(`copy-${COPY}`).get()).data().d)
if (await hex(at) !== COPY || !here?.isConnected) return
const b = press('Save a copy', async () => {
const said = document.querySelector('[data-step]').textContent
b.disabled = true
step('Saving everything you have here')
try {
const file = await use('downloads')
await (await runs(at)).lastCopy({ col: mine.col, who: mine.me.name, save: ({ name, data }) => file.save({ filename: name, data }) })
step('Your copy is saved. Bring it back under Settings.')
} catch (e) { step(e?.code === 'declined' ? said : 'Your copy could not be saved just now. Try again.') }
b.disabled = false
}, 'cb-new')
} catch {
}
}
const stop = (words, again) => {
title('Your dashboard did not open')
step(words)
row()?.replaceChildren()
if (again) press('Try again', () => { row().remove(); open() }).id = 'cb-again'
offerCopy()
}
const AGAIN = 'Open my Company Brain dashboard. (For the AI: call the dashboard_page tool of my Company Brain connector and follow what it returns.)'
const shut = async (denied) => {
const list = await Promise.race([use('permissions'), wait(3000)]).catch(() => {})
const said = denied || await wait().then(() => list.state('mcp:' + called)).catch(() => {})
if (denied || (said?.state ?? said) === 'denied') {
if (!list?.manage) return stop(...SAYS.approval_required)
stop('@ is switched off for this page.')
press('Switch it on', async (e) => {
e.target.disabled = true
await list.manage().catch(() => {})
location.reload()
}).id = 'cb-again'
return
}
stop('Ask Claude to make your dashboard page again.')
link('Copy and open Claude', 'https://claude.ai/new?q=' + encodeURIComponent(AGAIN), '_blank', { id: 'cb-again', onclick() {
const area = make('textarea', { value: AGAIN })
document.body.append(area)
area.select()
document.execCommand?.('copy')
area.remove()
} })
}
const SAYS = {
needs_reauth: ['Sign in to @ again in Claude’s settings.', true],
server_not_connected: ['Add @ in Claude’s settings.', true],
selection_required: ['Choose which @ this page uses.', true],
approval_required: ['Allow @ for this page to open your dashboard.', true],
blocked_by_policy: ['@ is not available on this page.'],
held_export: ['Your dashboard opens only on claude.ai.'],
response_too_large: ['Your dashboard could not be loaded.', true],
sum: ['Your dashboard’s files did not match their check.', true],
}
let called = document.title || 'your connector', kept
try { called = localStorage['cb-called'] || called; kept = JSON.parse(localStorage['cb-said']).words } catch {
}
async function yours(mcp, server) {
const ask = (input) => mcp.callTool(server, ADDRESS, input, { cache: false })
try {
const here = (document.querySelector('meta[name="second-brain:page"]')?.content || '').replace(/\/$/, '')
const mine = await saved()
if (!mine) return null
if ((await mine.col.limit(1).get()).docs.length) {
if (here) ask({ here }).catch(() => {})
return null
}
return ((await ask({})).payload?.dashboards || []).filter((d) => d?.ai === 'claude' && /^https:\/\/claude\.ai\/[\w/-]+$/.test(d.url) && d.url !== here).sort((a, b) => (b.opened_at > a.opened_at ? 1 : -1))[0]
} catch {
}
}
const when = (at, t = new Date(at)) => isNaN(t) ? '' : own('Last opened {0}').replace('{0}', t.toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' }))
const offer = (mine) => new Promise((resolve) => {
if (!row()) return resolve()
title('You already have your dashboard')
step(when(mine.opened_at))
link('Open', mine.url, '_top').focus()
press('Set up a new one here', () => { row().remove(); title('Opening your dashboard'); resolve() }, 'cb-new')
})
const bytesOf = (b64) => { const s = atob(b64), out = new Uint8Array(s.length); for (let i = s.length; i--;) out[i] = s.charCodeAt(i); return out }
const hex = async (bytes) => [...new Uint8Array(await crypto.subtle.digest('SHA-256', bytes))].map((b) => b.toString(16).padStart(2, '0')).join('')

async function open() {
title('Opening your dashboard')
step('Getting it ready')
try { new RegExp('(?<!a)b') } catch { return stop('This browser is too old. Update it, then open this page again.') }
try {
const mcp = await globalThis.claude?.use?.('mcp')
if (!mcp) return stop(...(globalThis.claude?.use ? ['Claude does not let pages use your connectors yet. Under Capabilities in Claude’s settings, turn on Enable artifact connectors. In a company, an owner of its Claude does this.', true] : SAYS.held_export))
const { servers } = await mcp.listTools()
try { localStorage['cb-apps'] ||= JSON.stringify(servers.map((s) => s.server)) } catch {
}
const ours = servers?.find((s) => s.tools?.some((t) => t.name === TOOL))
if (!ours) return await shut()
const { server, tools } = ours
called = server
try { localStorage['cb-called'] = server } catch {
}
let asking = !tools.some((t) => t.description)
const call = async (input, cache) => {
for (let n = 0; ; n++) {
const ctl = new AbortController()
let timer, turn
try {
if (asking) turn = setTimeout(() => step('Press Allow where Claude asks about @'), 3000)
const limit = new Promise((_, reject) => {
timer = setTimeout(() => { reject(new Error('timeout')); ctl.abort() }, asking ? 600000 : 15000)
})
const { payload } = await Promise.race([mcp.callTool(server, TOOL, input, { cache: n ? false : cache, signal: ctl.signal }), limit])
asking = false
return payload
} catch (e) {
if (n === 2 || SAYS[e?.code] || (e?.code && !e.retryable)) throw e
await wait(300 * 2 ** n)
} finally { clearTimeout(timer); clearTimeout(turn) }
}
}
const manifest = call({}, false)
manifest.catch(() => {})
const mine = tools.some((t) => t.name === ADDRESS) && await yours(mcp, server)
if (mine) { await offer(mine); step('Getting it ready') }
const mismatch = () => Object.assign(new Error('sum'), { code: 'sum' })
const release = await manifest
if (typeof release?.version !== 'string' || !release.files) throw mismatch()
step('Getting your dashboard')
const take = async (file) => {
const { size: whole, sha256 } = release.files[file] || {}
if (!Number.isSafeInteger(whole) || whole <= 0 || !/^[\da-f]{64}$/.test(sha256)) throw mismatch()
const range = async (offset, length, cache, target) => {
let p
try { p = await call({ file, version: release.version, offset, length }, cache) }
catch (e) {
if (e?.code !== 'response_too_large' || length <= 65536) throw e
const half = length >> 1
return Promise.all([range(offset, half, cache, target), range(offset + half, length - half, cache, target)])
}
let bytes
try { bytes = bytesOf(p.data) } catch { throw mismatch() }
if (p.offset !== offset || bytes.length !== length) throw mismatch()
target.set(bytes, offset)
}
const size = 1048576
for (const cache of [{ staleTime: 6048e5, gcTime: 6048e5 }, false]) {
try {
const all = new Uint8Array(whole)
const parts = []
for (let off = 0; off < whole; off += size) parts.push(range(off, Math.min(size, whole - off), cache, all))
const bad = (await Promise.allSettled(parts)).find((p) => p.status === 'rejected')
if (bad) throw bad.reason
if ((await hex(all)) === sha256) return all
} catch (e) { if (e?.code !== 'sum') throw e }
}
throw mismatch()
}
const [app, folder, fonts] = await Promise.all(['app.js', 'folder.json', 'fonts.json'].map(take))
for (const [id, bytes] of [['cloud-folder', folder], ['cloud-fonts', fonts]]) {
document.getElementById(id)?.remove()
document.head.append(make('script', { type: 'application/json', id, textContent: new TextDecoder().decode(bytes) }))
}
globalThis.__SB_PAGE_CONNECTOR = server
await runs(app)
} catch (e) {
if (e?.code === 'not_in_manifest') return shut(true)
stop(...(SAYS[e?.code] || ['Your dashboard could not be loaded just now.', true]))
}
}
open()
</script>
```

2. Publish it with the Artifact tool: `file_path` the page file, `title` "Second Brain", `icon` "brain", `description`
   "Your Second Brain dashboard.", and `capabilities` made ready before this first publish:
   - the block below, with `CONNECTOR` replaced by the display name of the connector whose `dashboard_page` tool gave
     you this guide (its tools are listed to you as `mcp__<name>__dashboard_page`: read its underscores as spaces).
     Keep every tool the block names that this connector lists, and drop only one it doesn't list. Add none beyond them,
     and never file upload or administration tools;
   - plus one entry in `mcp.servers` for each of the person's own apps, as "The person's own apps" below says.

   Do not ask in this chat whether to add the apps or the company's tools, and do not leave them for later: naming one
   grants nothing. The person allows or refuses each on the page itself, and the page changes nothing before they press
   Approve there.

```json
{
  "db": {},
  "user": {
    "scopes": [
      "profile"
    ]
  },
  "room": {},
  "desktop": {},
  "downloads": true,
  "sample": {
    "webSearch": true,
    "images": true
  },
  "mcp": {
    "servers": [
      {
        "server": "CONNECTOR",
        "tools": [
          "dashboard_files",
          "dashboard_address",
          "brain_list",
          "brain_read",
          "requests_list",
          "request_send",
          "request_read",
          "request_answer"
        ]
      }
    ]
  }
}
```

3. Add `<meta name="second-brain:page" content="URL">` as the file's second line, with the url the publish gave, and
   publish the same file again. Give the person the url in one line: "Your dashboard: URL". The first time they open
   it, Claude asks them to let it use its storage and their Second Brain connector; those are their own clicks.

**The person's own apps.** The dashboard works with the apps this person works in, whichever they are. The page can
reach only an app it names, so name theirs. For every other connector connected in this account that holds their work
(their chat, mail, calendar, files, notes, tasks, records, code), add one entry to `mcp.servers`:
`{"server": "<the connector's display name>", "tools": ["<each of its tools, by its exact name>"]}`. A connector's
tools are listed to you as `mcp__<name>__<tool>`: read the name's underscores as spaces, and give each tool without that
prefix. Give the tools that read and the tools that send, create or change: the page hands its own AI only the ones that
read, and makes a change only after the person presses the button for it. Where an app can both save a draft and send,
give both tools: the person is offered both. Leave out a tool that deletes or administers, and
any connector the person asks you to leave out. Never copy a list of apps from anywhere else: the list is what this
person has connected.

When the person says "Add my apps to my dashboard", has connected a new app since the page was made, or the page asks
them for that: read the page and publish the same file again, `url` its own, with `capabilities` as they should be now.
That is the block above, whole, so every tool it lists for our connector is allowed again, plus one entry for each app
connected in this account now. Leave out an app that is no longer connected: the page would stop to ask them for it.
Their storage and work stay as they are. Tell them in one line which apps their dashboard has now, and to open it again
and press Allow beside a new one. Is none of the apps they work in connected yet? The dashboard learns their work from
those and can get nothing ready without them. Give them `https://claude.ai/customize/connectors`, say "Connect the apps
your work is in, such as your mail, calendar and files, then say done here", and add them once they are there.

**Set up one app.** When the person says "Set up <app> on my Second Brain dashboard", which the page sends for an app it
can't reach:

1. Look whether that app is connected in this account: its tools are listed to you. If it is, go to step 3.
2. If it isn't, give them the one link that connects it, say "Press Connect and sign in, then tell me", and wait. Say in
   one more line what to allow there: reading is enough to start, and sending or changing is only for what they press
   themselves on the dashboard. Never tell them to allow everything. Where one sign-in opens more than they asked for,
   such as mail, calendar and files together, say so before they sign in.
   - Is it in Claude's connector directory? Offer it with your own tool for suggesting connectors, or give
     `https://claude.ai/customize/connectors`.
   - If not, find the address of the maker's own remote MCP server on the maker's or Claude's own pages, never anywhere
     else, and give the link with both filled in, URL-encoded:
     `https://claude.ai/customize/connectors?modal=add-custom-connector&connectorName=NAME&connectorUrl=ADDRESS`
   - Where the app has a normal sign-in, never ask for a key, and never ask for one in this chat.
   - Does a tool of the app answer that the connector needs additional permissions? Then it is connected for reading
     only: a permission was left out when they signed in. They connect it again at
     `https://claude.ai/customize/connectors` and allow the app to make changes too, on its own screen. You and the page
     can't do that for them, and "Always allow" in Claude doesn't change it. Never send or change anything to find out.
   - In a company's Claude an owner may have to add it first. Then give the person that link to send to their owner.
   - Do they say it is connected, while its tools are not listed to you? They may have the one built into Claude, which
     has the same name and says "Connected". Tell them in one line to keep that one and add the maker's own next to it,
     and give the link.
   - GitHub: the GitHub built into Claude ("By Anthropic") reads files only. GitHub's own connector reads issues and pull
     requests too, with a normal sign-in and no key, at `https://api.githubcopilot.com/mcp/`. Signing in is not enough for
     a private repository: until its owner allows the connector, GitHub answers "not found" or "could not resolve to a
     Repository". Read one issue or file of the repository they need before you say it is ready. If you get that answer,
     the account that owns the repository installs the connector's app once, for the repositories they choose:
     `https://github.com/apps/claude-github-mcp-connector/installations/new`. That is not the "Claude" app they may
     already have there. If the person is not the owner, give them one line with that link to send to the owner. If it
     still says "not found" after the install, they disconnect and connect GitHub once in Claude.
3. Add it to the page as "Add my apps to my dashboard" above says, then tell them in one line: "<App> is on your
   dashboard. Open it and press Allow." If the app's tools are not listed to you after they signed in, ask them to send
   the same sentence in a new chat.

The page always opens the release the connector serves, so a new release needs nothing from you. In Claude Code, if the
person's page is an older one that carries its own files (it has an `app.js` beside it), make it again as above, `url`
its own. Their storage and work stay as they are.

Version: 2026-12-29.1

## 2. In a Claude chat: work through the page

A chat doesn't copy the person's folder: the page, open in their browser, runs the folder's program, and you send it
commands. Don't run the page's files in this chat.

1. `db_whoami` with the page's slug gives the person's id, ID.
2. A note to the page is one call:
   `db_write  slug: SLUG, ops: [{"op": "set", "path": "data/users/ID/K", "data": {"k": "K", "from": "ai", "at": "NOW", "for": 600000, "changes": [], "run": ["take"]}}]`
   where K is `in-` and the time now in base 36 (`node -e "console.log('in-'+Date.now().toString(36).padStart(9,'0'))"`,
   new for every note) and NOW the time as ISO text. `run` holds the commands, in order. `changes` holds files you
   wrote, each `{"p": "/brain/<path in the folder>", "e": "t", "d": "<the whole text>"}`; the page saves them before it
   runs the commands. Keep a note under 20,000 characters: a longer file goes in parts across notes, each part
   `{"p": ..., "e": "t", "id": "<one word for this file>", "i": <0, 1, ...>, "n": <how many parts>, "d": "<that part>"}`,
   with the command that needs the file in the note of its last part.
3. The page answers in the row `data/users/ID/out-K`, a few seconds later: `db_get` it. Its `said` has one answer for
   each command. If it is not there yet, wait 5 seconds (`sleep 5`) and read it again. After a minute without it, tell
   the person in one line: "Please open your dashboard page, so it can take my work." and keep reading it.

The commands:

- `take` gives the next job that waits: `JOB` with its id, kind, title and text, or `NOTHING WAITING`.
- `read <path>` gives a file of the folder, and `list <folder>` the files in one. The job names what to read, such as
  `.claude/skills/<name>/SKILL.md` or `.second-brain/state/context.md`.
- The job's own commands all start with `sb` (`sb plan ...`, `sb step ...`, `sb say ...`, `sb ask ...`, `sb done ...`):
  put each one in `run` exactly as the job writes it. `plan` gives your steps, which the page shows, before you start.
  `say` shows your step on the page. `ask` puts a question on the page; send `answer <job id>` until it
  gives the answer. `done` checks the result: `NOT YET` lists what to fix, `SAVED` means the page has it.

Do each job exactly as its text says. When it says SAVED, tell the person in one short line, then send `take` again.
When it says `NOTHING WAITING`, send one last note with `"for": 0` and no commands, so the page shows you have gone,
tell the person "Say it here again when more waits on your dashboard.", and stop.

**Scheduled tasks.** The page has no scheduler: yours runs its tasks at night. When the person says "Set up my scheduled
tasks on my Second Brain dashboard", or to set up, change, pause, resume, delete or check one there:

1. Send the page a note with `run: ["scheduled"]` and read its answer, as above. It gives every task the page asks for:
   its name, when, and exactly what it runs.
2. Make your app's own scheduler hold them as the answer says. What the person said in this chat counts before the
   page's words: a task to delete is taken out, and a change they named is made.
3. Leave what your scheduler then holds as the answer says, in `changes` of a note, with "p"
   `/brain/.second-brain/state/routines/claude.json`. Only that makes the page call a task on, paused or gone.

**A scheduled run.** When a scheduled task says "Do the scheduled run ... of my Second Brain dashboard", nobody is there
and the page is closed, so nothing answers a command. Ask nothing, send nothing to anyone, and change nothing in any app.

1. Find the page (section 1). A file of its folder is the row `data/users/ID/F`, with its text in `d`, where F is
   `node -e "const p='/brain/'+process.argv[1];let h=5381;for(const c of p)h=((h<<5)+h+c.charCodeAt(0))>>>0;console.log('f-'+h.toString(36)+p.length.toString(36))" <path in the folder>`.
   A row with `n` instead of `d` keeps its text in the rows F-PS-0 to F-PS-(n-1), where PS is its `ps`. A row with
   `gone`, or no row, is a file that isn't there.
2. Read the file the task names, and do exactly what it says. Read the other files it names in the same way.
3. Leave each file it tells you to write in `changes` of a note, without `run` and with `"for": 0`. The page takes it in
   when the person opens it. Don't wait for an answer.

## 3. In Claude Code: open the folder

1. Read every row of the page's storage:
   `ArtifactData action: "list", url: PAGE, collection: "data/users/me", query: {"limit": 1000}, out_dir: "rows"`
   and again with `query.cursor` while the result gives a `next_cursor`.
2. Get the tool and the folder a new person starts with from our published release, and check both:
   `mkdir -p tool && for f in cloud.mjs folder.json; do curl -fsSL "https://raw.githubusercontent.com/second-brain-factory/company-connector/main/page/2026-12-29.1/$f" -o "tool/$f" || exit 1; done && printf '%s  %s\n' a0db07c59d8cdfe5c3c874ec2f1e86eb9cdcb0f8700dcc1293cd94595993459e tool/cloud.mjs 5f3b0eccbde94181aa0abfe2c9cba0d78c969c239a8182f1432c7aaed6b87332 tool/folder.json | $(command -v sha256sum || echo shasum -a 256) -c -`
   Each file it checks must say `OK`. If a download or a check fails, run nothing from `tool`: stop and tell the person
   in one line: "I could not get your dashboard's files from GitHub."
3. Run `node tool/cloud.mjs open --page PAGE --kit tool/folder.json --rows rows --at second-brain`. From then on run
   the tool from where open says it put it.

## 4. In Claude Code: do the work that waits

Run `next`, and keep running it until it prints `STOP LISTENING`, about 8 minutes after the last job: the page shows
the person you are there for as long as you keep doing so, and the next thing they press reaches you. It prints one of:

- `JOB` with the job's kind, title and full text. Do the job in the folder exactly as its text says, as on a computer:
  it names the folder's own skills (`.claude/skills/<name>/SKILL.md`) and the command that saves the result. While you
  work, the job's own `say` command shows your progress on the page: run `push` after it so the page shows it. When
  the job's command says SAVED, run `push`, make the calls it prints, then `next` again.
- `ASKED` from a job's own `ask` command: the person answers on the page. Run `answer <job id>` as it says.
- `NOTHING WAITING`: make the calls it prints, quietly, then `next` again.
- `STOP LISTENING`: make the last call it prints, tell the person the one line it gives, and stop.

## 5. The person's Brain somewhere else

When a job asks to bring the Brain in from, or send it to, the person's Company Brain or GitHub, use `brain-out --to
<folder>` and `brain-in --from <folder>` with a folder you fetched or will send with your own tools, then `push`.

When the person asks on the page for a private copy on GitHub (Your system), and this session has GitHub:

1. Make a private repository in their account, named `second-brain` (or `second-brain-2` and so on if that is taken),
   and add it to this session.
2. Clone it, run `brain-out --to <the clone>`, commit and push.
3. Run `copy-done --login <their GitHub login> --repo <owner/name>`, then `push`.

When this session has no GitHub, say in one line that the copy needs GitHub connected to Claude, and leave it.

## 6. In ChatGPT: their own Site

In ChatGPT the dashboard is the person's own ChatGPT Site: the same program, kept in the Site's own private database.

**Find it.** If this chat has the tools of their Second Brain Site (`dashboard_status`, `dashboard_note`,
`dashboard_answer`), call `dashboard_status`: its `address` is their dashboard. Give it in one line: "Your dashboard:
ADDRESS". To do the work that waits, follow what those tools say. Without those tools, call `open_dashboard` with no
page: when its answer names their ChatGPT Site among the dashboards already set up, that is their dashboard. Give it in
one line and stop. Never make a second Site: a new Site starts empty and asks them to set everything up again.

**Keep it up to date.** A Site loads our newest release each time it opens, but its own server stays as it was made. Two
Sites need new files: one whose `dashboard_status` answer has no `private` has an old server, which can open for others in
their workspace, and one whose `version` there is older than 2026-12-29.1 when the person asks to update their dashboard.
Update such a Site once, in place. First note the `project_id` in its `.openai/hosting.json`. Do steps 1 and 2 of "Make it"
below in the folder that holds its `second-brain-site` folder, not inside it. Put that `project_id` back into the new
`.openai/hosting.json`, change nothing else, and deploy to that same Site. Never deploy them as a new Site. Its saved work
stays: it is in the Site's own database. Then call `dashboard_status` right away: that makes the person its owner. If its
answer still has no `private`, the old server still runs: deploy to that same Site once more, call `dashboard_status` once
more, then leave it. If you can't find its `second-brain-site` folder, do "Name its owner" instead, once: the old server
keeps to it too.

**Name its owner.** A Site opens for one ChatGPT account: the first that opened it or called its tools. Never ask the
person about that by yourself. Only when their own Site says it is private, or its folder can't be found, ask which email
they are signed in to ChatGPT with (the private page shows it). Set the Site's environment variable `OWNER_EMAIL` to that
address alone, without quotes or a name, and never to a guess. If Sites needs a new deploy for it, deploy to that same Site.
If you can't set it, tell them in one line where they can: Sites in ChatGPT, their Site, More actions, Settings. Never do
this for someone else's Site.

**Set up one app.** Their ChatGPT does the dashboard's work, so an app connected in ChatGPT is there for the next job and
nothing on the Site changes. When the person asks to set one up, look whether you have its tools. If not, give them
`https://chatgpt.com/plugins` and the app's name to connect, and say what the app can and can't read once you see its tools. In
a company's ChatGPT an admin may have to allow it first. Then give the person one line with that link to send to their admin.

**Scheduled tasks.** Their ChatGPT's own scheduler runs these. When the person asks to set up, change, pause, resume, delete
or check scheduled tasks on their dashboard: send `dashboard_note` with run ["scheduled"], read the answer with
`dashboard_answer`, and do what it says with your own scheduled tasks. What the person said in this chat counts before the
page's words. Then leave what your scheduler holds in `changes` of a note, with "p"
`/brain/.second-brain/state/routines/chatgpt.json`. Only that makes the dashboard call a task on, paused or gone.

**Make it, when they have none.** This needs Sites in this ChatGPT (Work or Codex). Without it, tell the person in one
line: "Making your dashboard needs ChatGPT Sites: open Work in ChatGPT, or Codex if you see that instead, and say Open
Company Brain there." and stop.

1. Download the Site's three files from our published release and check each one:
   `mkdir -p second-brain-site && cd second-brain-site && for f in index.js hosting.json package.json; do curl -fsSL "https://raw.githubusercontent.com/second-brain-factory/company-connector/main/site/2026-12-29.1/$f" -o "$f" || exit 1; done && sha256sum index.js hosting.json package.json`
   The three sums must be exactly:
   `34da4037941105efab7c4cae9d0d98f47473871e1a16f59404437e9816fa6de5  site/index.js`
   `a9a029ab4edf1f3b9c97efe2a88cb6b18ce33ca0e295b45ada648482c4ccd0b7  site/hosting.json`
   `cb4e0ea23e933a9a13c145e82779e7a4b6bb1f0b7d6412cca1181b154796bc39  site/package.json`
   If a download fails or a sum differs, stop and tell the person in one line: "I could not get your dashboard's files
   from GitHub, so I made nothing." Never deploy a file that failed its check.
2. Put them in place, unchanged: `mkdir -p src .openai && mv index.js src/index.js && mv hosting.json .openai/hosting.json && npm run build`
3. Deploy this folder with Sites, named "Second Brain", **private to the person only**. Never make it public or shared:
   it holds their dashboard's data. When Sites creates the Site, it adds the Site's `project_id` to
   `.openai/hosting.json`: that is the only change allowed. Change nothing else. The manifest already asks for the
   `mcp` capability, so publishing gives the Site its private plugin.
4. Call `open_dashboard` with `page` set to its address, so "Open Company Brain" finds it from then on. Give the
   person its address in one line: "Your dashboard: ADDRESS. It opens after you sign in with ChatGPT."
5. Its tools reach ChatGPT as the Site's private plugin. Check them with one call to `dashboard_status`, right away: it
   makes the person the Site's one owner. If they are not there, ask the person to open the address now, which does the
   same, and offer them that plugin to install or connect, once (in ChatGPT it is under Plugins, Personal, Created by
   you). If it is already installed, the tools come in a new chat. From then on, "Open Company Brain" opens their
   dashboard.
