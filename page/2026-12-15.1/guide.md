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

1. Write this file as `page/index.html` in the session's folder, exactly:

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
<div id="cloud-boot" role="status"><span class="cb-think" aria-hidden="true"><i style="--i:0"></i><i style="--i:1"></i><i style="--i:2"></i><i style="--i:3"></i><i style="--i:4"></i></span><b>Opening your dashboard</b><span data-step>Getting it ready</span></div>
<script type="module" src="app.js"></script>
```

2. Download the page's files from our published release into the same `page/` folder, and check each one:
   `for f in app.js folder.json fonts.json cloud.mjs guide.md; do curl -fsSL "https://raw.githubusercontent.com/second-brain-factory/company-connector/main/page/2026-12-15.1/$f" -o "page/$f" || exit 1; done && sha256sum page/app.js page/folder.json page/fonts.json`
   The three sums must be exactly:
   `66c626fefdf682e86a9a2e59e74a7ca83c1cb9c7db7a4cac28ff808e93aafd79  page/app.js`
   `57e1305c02500598a213b72e6e1cb5d6b6c36b52d23769b15c2fb5a2ad3b0484  page/folder.json`
   `d646b63fbd436d175f2f6d439b35c980a11e8154a88d24e5ccf457376e435df1  page/fonts.json`
   If a download fails or a sum differs, stop and tell the person in one line: "I could not get your dashboard's files
   from GitHub, so I made nothing." Never publish a file that failed its check.
3. Publish it with the Artifact tool: `file_path` the page file, `title` "Second Brain", `icon` "brain", `description`
   "Your Second Brain dashboard.", `capabilities` `{"db": {}, "user": {"scopes": ["profile"]}, "room": {}, "desktop": {}, "downloads": true}`,
   and the five files beside it in `page/`, each served at its own name: `app.js`, `folder.json`, `fonts.json`,
   `cloud.mjs` and `guide.md`.
4. Add `<meta name="second-brain:page" content="URL">` as the file's second line, with the url the publish gave, and
   publish the same file again. Give the person the url in one line: "Your dashboard: URL". The first time they open
   it, Claude asks them to let it use its storage; that is their own click.

In Claude Code, if the page exists but the version below is newer than the `v` in its `page` row (step 2), publish it again the same
way, `url` its own, so it gets this version. Their storage and work stay as they are.

Version: 2026-12-15.1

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
- The job's own commands are written `sb say ...`, `sb ask ...` and `sb done ...`: put each one in `run` exactly as the
  job writes it. `say` shows your step on the page. `ask` puts a question on the page; send `answer <job id>` until it
  gives the answer. `done` checks the result: `NOT YET` lists what to fix, `SAVED` means the page has it.

Do each job exactly as its text says. When it says SAVED, tell the person in one short line, then send `take` again.
When it says `NOTHING WAITING`, send one last note with `"for": 0` and no commands, so the page shows you have gone,
tell the person "Press Send to Claude on your dashboard when you want me again.", and stop.

## 3. In Claude Code: open the folder

1. Read every row of the page's storage:
   `ArtifactData action: "list", url: PAGE, collection: "data/users/me", query: {"limit": 1000}, out_dir: "rows"`
   and again with `query.cursor` while the result gives a `next_cursor`.
2. Get the tool the page carries: `Artifact action: "read", url: PAGE, path: "cloud.mjs", out_dir: "tool"`, and the
   folder a new person starts with: the same with `path: "folder.json"`.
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
ADDRESS". To do the work that waits, follow what those tools say.

**Make it, when they have none.** This needs Sites in this ChatGPT (Codex, or a mode that can deploy Sites). Without it,
tell the person in one line: "Making your dashboard needs ChatGPT Sites: open Codex in ChatGPT and say Open Company
Brain there." and stop.

1. Download the Site's three files from our published release and check each one:
   `mkdir -p second-brain-site && cd second-brain-site && for f in index.js hosting.json package.json; do curl -fsSL "https://raw.githubusercontent.com/second-brain-factory/company-connector/main/site/2026-12-15.1/$f" -o "$f" || exit 1; done && sha256sum index.js hosting.json package.json`
   The three sums must be exactly:
   `fb44d2c911a0815d36f4da28ff80a32be4641b69cb7a533b8aab8d15a753b74a  site/index.js`
   `a9a029ab4edf1f3b9c97efe2a88cb6b18ce33ca0e295b45ada648482c4ccd0b7  site/hosting.json`
   `cb4e0ea23e933a9a13c145e82779e7a4b6bb1f0b7d6412cca1181b154796bc39  site/package.json`
   If a download fails or a sum differs, stop and tell the person in one line: "I could not get your dashboard's files
   from GitHub, so I made nothing." Never deploy a file that failed its check.
2. Put them in place, unchanged: `mkdir -p src .openai && mv index.js src/index.js && mv hosting.json .openai/hosting.json && npm run build`
3. Deploy this folder with Sites, named "Second Brain", **private to the person only**. Never make it public or shared:
   it holds their dashboard's data. When Sites creates the Site, it adds the Site's `project_id` to
   `.openai/hosting.json`: that is the only change allowed. Change nothing else. The manifest already asks for the
   `mcp` capability, so publishing gives the Site its private plugin.
4. Give the person its address in one line: "Your dashboard: ADDRESS. It opens after you sign in with ChatGPT."
5. Its tools reach ChatGPT as the Site's private plugin. Check them with one call to `dashboard_status`. If they are not
   there, offer the person that plugin to install or connect, once (in ChatGPT it is under Plugins, Personal, Created
   by you). If it is already installed, the tools come in a new chat. From then on, "Open Company Brain" opens their
   dashboard.
