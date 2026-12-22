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
/* The opening, before the dashboard's own styles are here. Its colours are the design system's own (ds.css: --page,
   --ink, --ink-3, --c-brain in light and dark), copied because nothing else has loaded yet; a test keeps them equal. */
:root{--cb-bg:#eef2f8;--cb-fg:#0f1a2b;--cb-dim:#56647a;--cb-mark:#6652a6}
@media (prefers-color-scheme: dark){:root:not([data-theme="light"]){--cb-bg:#000000;--cb-fg:#f2f2f4;--cb-dim:#9a9aa3;--cb-mark:#a795ef;color-scheme:dark}}
:root[data-theme="dark"]{--cb-bg:#000000;--cb-fg:#f2f2f4;--cb-dim:#9a9aa3;--cb-mark:#a795ef;color-scheme:dark}
body{margin:0;background:var(--cb-bg);color:var(--cb-fg)}
#cloud-boot{min-height:100vh;box-sizing:border-box;display:grid;place-content:center;justify-items:center;gap:14px;text-align:center;font:16px/1.5 system-ui,sans-serif;padding-block:24px;padding-left:max(16px,env(safe-area-inset-left,0px));padding-right:max(16px,env(safe-area-inset-right,0px))}
#cloud-boot b{font-weight:600}
#cloud-boot [data-step]{min-height:21px;font-size:14px;color:var(--cb-dim)}
.cb-think{display:flex;gap:4px}
.cb-think i{width:8px;height:8px;background:var(--cb-mark);opacity:.2;animation:cb-think 1.5s ease-in-out infinite;animation-delay:calc(var(--i)*.15s)}
@keyframes cb-think{0%,60%,100%{opacity:.2}30%{opacity:1}}
@media (prefers-reduced-motion: reduce){.cb-think i{animation:none;opacity:.6}}
</style>
<script>try{var t=localStorage.getItem('team-theme');if(t==='dark'||t==='light')document.documentElement.dataset.theme=t}catch(e){}</script>
<div id="cloud-boot" role="status"><span class="cb-think" aria-hidden="true"><i style="--i:0"></i><i style="--i:1"></i><i style="--i:2"></i><i style="--i:3"></i><i style="--i:4"></i></span><b>Opening your dashboard</b><span data-step>Getting it ready</span></div>
<script type="module">
// Single-file Claude bootstrap (#5410). No imports or closing script tags. Check every byte before execution.
const TOOL = 'dashboard_files'
// Where the person's own dashboard is (#5410): Claude keeps each page's saved work apart, so the connector keeps it.
const ADDRESS = 'dashboard_address'
const FILES = ['app.js', 'folder.json', 'fonts.json']
const WEEK = 7 * 24 * 60 * 60 * 1000
const step = (words) => { const el = document.querySelector('#cloud-boot [data-step]'); if (el) el.textContent = words }
// A stop the person can act on: the words say what to do, and Try again runs the whole opening once more.
const stop = (words, again) => {
  step(words)
  document.querySelector('#cloud-boot .cb-think')?.remove()
  if (again && !document.getElementById('cb-again')) {
    const b = document.createElement('button')
    b.id = 'cb-again'
    b.type = 'button'
    b.textContent = 'Try again'
    b.style.cssText = 'font:inherit;padding:8px 16px;border:0;border-radius:0;background:var(--cb-mark);color:var(--cb-bg);cursor:pointer'
    b.onclick = () => { b.remove(); open() }
    document.getElementById('cloud-boot')?.append(b)
  }
}
// What a refused call means, by its code (never by its message).
const SAYS = {
  needs_reauth: ['Sign in to your Second Brain connector again in Claude’s settings, then try again.', true],
  server_not_connected: ['Add your Second Brain connector in Claude’s settings, then try again.', true],
  selection_required: ['Choose which Second Brain connector this page uses, then try again.', true],
  not_in_manifest: ['Allow your Second Brain connector for this page to open your dashboard.', true],
  approval_required: ['Allow your Second Brain connector for this page to open your dashboard.', true],
  blocked_by_policy: ['Your Second Brain connector is not available on this page.', false],
  held_export: ['Your dashboard opens only on claude.ai.', false],
  response_too_large: ['Your dashboard could not be loaded. Try again.', true],
  sum: ['Your dashboard’s files did not match their check, so nothing ran. Try again.', true],
}
// When a page with nothing saved opens for someone who already has a dashboard: theirs is offered, to open with one tap.
// A page with their work in it says it is theirs, so the next new page knows it. Anything not answered opens as before.
async function yours(mcp, server) {
  const here = (document.querySelector('meta[name="second-brain:page"]')?.content || '').replace(/\/$/, '')
  let work = null
  try {
    const [db, user] = await Promise.all([globalThis.claude.use('db'), globalThis.claude.use('user')])
    const me = db && user ? await user.me() : null
    if (me?.id) work = (await db.collection(`data/users/${me.id}`).limit(1).get()).docs.length > 0
  } catch { /* not known: nothing is offered and nothing is kept */ }
  try {
    if (work && here) { mcp.callTool(server, ADDRESS, { here }, { cache: false }).catch(() => {}); return null }
    if (work !== false) return null
    const list = (await mcp.callTool(server, ADDRESS, {}, { cache: false })).payload?.dashboards || []
    return list.filter((d) => d && d.ai === 'claude' && /^https:\/\/claude\.ai\/[A-Za-z0-9/-]+$/.test(d.url) && d.url !== here).sort((a, b) => String(b.opened_at).localeCompare(String(a.opened_at)))[0] || null
  } catch { return null }
}
const when = (at) => {
  const t = new Date(at)
  if (Number.isNaN(t.getTime())) return ''
  const time = t.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })
  return t.toDateString() === new Date().toDateString() ? `Last opened today at ${time}` : `Last opened ${t.toLocaleDateString([], { weekday: 'short', day: 'numeric', month: 'short' })}`
}
// The offer: open the one they have, or set up a new one on this page. Resolves only on "Set up a new one here".
const offer = (mine) => new Promise((resolve) => {
  const boot = document.getElementById('cloud-boot')
  if (!boot) return resolve()
  // Two presses of one height in one row, in the opening's own colours (page.html).
  const look = document.createElement('style')
  look.textContent = '.cb-row{display:flex;flex-wrap:wrap;justify-content:center;gap:12px;margin-top:6px}.cb-go,.cb-new{display:inline-block;font:inherit;font-size:15px;line-height:20px;padding:10px 18px;border:0;border-radius:0;cursor:pointer;text-decoration:none}.cb-go{background:var(--cb-mark);color:var(--cb-bg);font-weight:600}.cb-new{background:transparent;color:var(--cb-dim)}'
  document.head.append(look)
  boot.querySelector('.cb-think')?.remove()
  boot.querySelector('b').textContent = 'You already have your Second Brain'
  step(when(mine.opened_at))
  const row = document.createElement('div')
  row.className = 'cb-row'
  const go = document.createElement('a')
  go.href = mine.url
  // In the same tab, as one opens an app: the viewer lets a page's own tap move the whole tab (checked 15 Dec on claude.ai).
  go.target = '_top'
  go.textContent = 'Open it'
  go.className = 'cb-go'
  const fresh = document.createElement('button')
  fresh.type = 'button'
  fresh.textContent = 'Set up a new one here'
  fresh.className = 'cb-new'
  fresh.onclick = () => { row.remove(); boot.querySelector('b').textContent = 'Opening your dashboard'; resolve() }
  row.append(go, fresh)
  boot.append(row)
  go.focus()
})
const bytesOf = (b64) => { const s = atob(b64); const out = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) out[i] = s.charCodeAt(i); return out }
const hex = async (bytes) => Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256', bytes)), (b) => b.toString(16).padStart(2, '0')).join('')

async function open() {
  step('Getting it ready')
  try {
    const mcp = await globalThis.claude?.use?.('mcp')
    if (!mcp) return stop('Your dashboard opens only on claude.ai.', false)
    const { servers } = await mcp.listTools()
    const server = (servers || []).find((s) => (s.tools || []).some((t) => t.name === TOOL))?.server
    if (!server) return stop('Ask Claude to make your dashboard page again.', false)
    // Retry transport errors only. A refusal always goes back to the person.
    const call = async (input, cache) => {
      for (let n = 0; ; n++) {
        const ctl = new AbortController()
        let timer
        try {
          const limit = new Promise((_, reject) => {
            timer = setTimeout(() => { reject(new Error('timeout')); ctl.abort() }, 15000)
          })
          return (await Promise.race([mcp.callTool(server, TOOL, input, { cache: n ? false : cache, signal: ctl.signal }), limit])).payload
        } catch (e) {
          if (n === 2 || SAYS[e?.code] || (e?.code && !e.retryable)) throw e
          await new Promise((r) => setTimeout(r, 300 * 2 ** n))
        } finally { clearTimeout(timer) }
      }
    }
    // The release manifest contains only file sizes and digests. Overlap its read
    // with the address lookup. Wait for the person's choice before reading a file.
    const manifest = call({}, false).then(value => ({ value }), error => ({ error }))
    const mine = (servers || []).find((s) => s.server === server)?.tools?.some((t) => t.name === ADDRESS) ? await yours(mcp, server) : null
    if (mine) { await offer(mine); step('Getting it ready') }
    const mismatch = () => Object.assign(new Error('sum'), { code: 'sum' })
    const { value: release, error } = await manifest
    if (error) throw error
    if (!release || typeof release.version !== 'string' || !release.files) throw mismatch()
    step('Getting your dashboard')
    const take = async (file) => {
      const { size: whole, sha256 } = release.files[file] || {}
      if (!Number.isSafeInteger(whole) || whole <= 0 || !/^[a-f0-9]{64}$/.test(sha256)) throw mismatch()
      // Split only the oversized range. Do not fetch its successful neighbours again.
      const range = async (offset, length, cache, target) => {
        let p
        try { p = await call({ file, version: release.version, offset, length }, cache) }
        catch (e) {
          if (e?.code !== 'response_too_large' || length <= 65536) throw e
          const half = Math.floor(length / 2)
          return Promise.all([range(offset, half, cache, target), range(offset + half, length - half, cache, target)])
        }
        if (p?.offset !== offset || typeof p.data !== 'string') throw mismatch()
        let bytes
        try { bytes = bytesOf(p.data) } catch { throw mismatch() }
        if (bytes.length !== length) throw mismatch()
        target.set(bytes, offset)
      }
      const size = 1024 * 1024
      for (const cache of [{ staleTime: WEEK, gcTime: WEEK }, false]) {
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
    const [app, folder, fonts] = await Promise.all(FILES.map(take))
    // The program reads its folder and fonts from these two elements when the page has them (page.js part).
    const text = new TextDecoder()
    for (const [id, bytes] of [['cloud-folder', folder], ['cloud-fonts', fonts]]) {
      const el = document.createElement('script')
      el.type = 'application/json'
      el.id = id
      el.textContent = text.decode(bytes)
      document.getElementById(id)?.remove()
      document.head.append(el)
    }
    globalThis.__SB_PAGE_CONNECTOR = server
    const url = URL.createObjectURL(new Blob([app], { type: 'text/javascript' }))
    try { await import(url) } finally { URL.revokeObjectURL(url) }
  } catch (e) {
    const [words, again] = SAYS[e && e.code] || ['Your dashboard could not be loaded just now. Try again.', true]
    stop(words, again)
  }
}
open()
</script>
```

2. Publish it with the Artifact tool: `file_path` the page file, `title` "Second Brain", `icon` "brain", `description`
   "Your Second Brain dashboard.", and `capabilities` as below, with `CONNECTOR` replaced by the display name of
   the connector whose `dashboard_page` tool gave you this guide (its tools are listed to you as
   `mcp__<name>__dashboard_page`: read its underscores as spaces). On our owner page, keep every team tool the block below names for our connector, and add none beyond them.
   For a client company, add only `brain_list` and `brain_read` when offered. For that same connector only, add
   `requests_list`, `request_send`, `request_read` and `request_answer` if present. Never grant file upload or administration tools.
   Then add the person's own apps to `mcp.servers`, as "The person's own apps" below says.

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
    "webSearch": true
  },
  "mcp": {
    "servers": [
      {
        "server": "CONNECTOR",
        "tools": [
          "dashboard_files",
          "dashboard_address"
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
read, and makes a change only after the person presses Approve on it. Leave out a tool that deletes or administers, and
any connector the person asks you to leave out. Never copy a list of apps from anywhere else: the list is what this
person has connected.

When the person says "Add my apps to my dashboard", has connected a new app since the page was made, or the page asks
them for that: read the page and publish the same file again, `url` its own, with `capabilities` as they should be now.
That is the block above, whole, so every tool it lists for our connector is allowed again, plus one entry for each app
connected in this account now. Leave out an app that is no longer connected: the page would stop to ask them for it.
Their storage and work stay as they are. Tell them in one line which apps their dashboard has now.

The page always opens the release the connector serves, so a new release needs nothing from you. In Claude Code, if the
person's page is an older one that carries its own files (it has an `app.js` beside it), make it again as above, `url`
its own. Their storage and work stay as they are.

Version: 2026-12-22.5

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

## 3. In Claude Code: open the folder

1. Read every row of the page's storage:
   `ArtifactData action: "list", url: PAGE, collection: "data/users/me", query: {"limit": 1000}, out_dir: "rows"`
   and again with `query.cursor` while the result gives a `next_cursor`.
2. Get the tool and the folder a new person starts with from our published release, and check the folder:
   `mkdir -p tool && for f in cloud.mjs folder.json; do curl -fsSL "https://raw.githubusercontent.com/second-brain-factory/company-connector/main/page/2026-12-22.5/$f" -o "tool/$f" || exit 1; done && sha256sum tool/folder.json`
   The sum must be exactly `c3778e0bbe3040e404d41c99ecf1159db69741f8a5b83afcb57923114d1d1951`. If a download fails or the sum differs, stop and tell the person in one
   line: "I could not get your dashboard's files from GitHub."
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

When a job asks to bring the Brain in from, or send it to, the company's Second Brain or GitHub, use `brain-out --to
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

**Keep it up to date.** A Site loads our newest release each time it opens. A Site made before 2026-12-15.3 does not:
its `dashboard_status` answer has no `updates`. Update that one once, in place: get the three files as in steps 1 and 2
of "Make it" below, in the folder the Site was deployed from. Then put the Site's `project_id` back into
`.openai/hosting.json` as it was, change nothing else, and deploy to that same Site. Never deploy them as a new Site. Its saved work stays: it is in the Site's own database.

**Make it, when they have none.** This needs Sites in this ChatGPT (Codex, or a mode that can deploy Sites). Without it,
tell the person in one line: "Making your dashboard needs ChatGPT Sites: open Codex in ChatGPT and say Open Company
Brain there." and stop.

1. Download the Site's three files from our published release and check each one:
   `mkdir -p second-brain-site && cd second-brain-site && for f in index.js hosting.json package.json; do curl -fsSL "https://raw.githubusercontent.com/second-brain-factory/company-connector/main/site/2026-12-22.5/$f" -o "$f" || exit 1; done && sha256sum index.js hosting.json package.json`
   The three sums must be exactly:
   `97750fb8ff311783b6a7b1681321f60c030847da230435ec39f9ea3de11dd94e  site/index.js`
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
5. Its tools reach ChatGPT as the Site's private plugin. Check them with one call to `dashboard_status`. If they are not
   there, offer the person that plugin to install or connect, once (in ChatGPT it is under Plugins, Personal, Created
   by you). If it is already installed, the tools come in a new chat. From then on, "Open Company Brain" opens their
   dashboard.
