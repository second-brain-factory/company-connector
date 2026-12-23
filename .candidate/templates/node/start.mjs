// The Node package starts here: the release named in DATA_DIR/versions/current when it is newer than the one built into
// the image (a new image wins over an older download), otherwise the built-in one. A release that fails to start sends
// the server back to the one that ran before it, and says so; the owner sees the update as failed and nothing is lost.
// An update, or going back, starts the version chosen in this same process, so nothing else has to start it again.
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

const HERE = path.dirname(fileURLToPath(import.meta.url))
// With nothing named (no address, no secret, no place for the records), this is someone's own computer: its records
// are kept beside the program, in one folder the person can see, move and back up, and server.mjs is told so.
// A server names where its records go (the image names DATA_DIR). One that was given neither its address nor its
// secret is stopped here with words, and never started as a computer that answers only itself.
const named = (k) => !!process.env[k]
const own = !named('CONNECTOR_BASE') && !named('CONNECTOR_SECRET') && !named('DATA_DIR') && !named('DATABASE_URL')
// Said to server.mjs inside this process, never as a setting: nothing set from outside can make a server one.
globalThis[Symbol.for('second-brain:own-computer')] = own
if (own) process.env.DATA_DIR = path.join(HERE, 'data')
if (!own && !named('CONNECTOR_BASE') && !named('CONNECTOR_SECRET')) {
  console.error('This connector was given a place for its records, and neither its address nor its secret. On a server, set CONNECTOR_BASE (the https address it answers on) and CONNECTOR_SECRET (64 letters and numbers), then start it again. On your own computer, start it with nothing set: node start.mjs')
  process.exit(1)
}
if (!named('DATA_DIR')) process.env.DATA_DIR = '/data'
const versions = path.join(process.env.DATA_DIR, 'versions')
const current = path.join(versions, 'current')
const builtIn = JSON.parse(fs.readFileSync(path.join(HERE, 'version.json'), 'utf8')).version
const num = (v) => v.split('.').map(Number)
const newer = (a, b) => { const x = num(a), y = num(b); for (let i = 0; i < 3; i += 1) if (x[i] !== y[i]) return x[i] > y[i]; return false }

const run = async (file) => (await import(pathToFileURL(file).href)).start()
async function boot() {
  const chosen = fs.existsSync(current) ? fs.readFileSync(current, 'utf8').trim() : ''
  const release = (v) => /^\d{1,4}\.\d{1,4}\.\d{1,4}$/.test(v) && newer(v, builtIn)
  if (release(chosen)) {
    // The chosen one, then the ones kept from before it, the newest first.
    const kept = fs.readdirSync(versions).filter((v) => release(v) && newer(chosen, v)).sort((a, b) => (newer(a, b) ? -1 : 1))
    for (const v of [chosen, ...kept]) {
      try {
        const server = await run(path.join(versions, v, 'server.mjs'))
        if (v !== chosen) fs.writeFileSync(current, v)
        return server
      } catch (e) {
        // A port in use says nothing about the release: it stays chosen.
        if (e && e.code === 'EADDRINUSE') throw e
        console.log(JSON.stringify({ event: 'update did not start', version: v }))
      }
    }
    fs.writeFileSync(current, '')
  }
  return run(path.join(HERE, 'server.mjs'))
}
const stop = (e) => { console.error((e && e.plain) || (e && e.message) || String(e)); process.exit(1) }

let running = await boot().catch(stop)
process.on('second-brain:restart', async () => {
  try {
    if (running && running.close) await running.close()
    running = await boot()
  } catch (e) { stop(e) }
})
