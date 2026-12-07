import crypto from 'node:crypto'
import fs from 'node:fs'
import path from 'node:path'

const out = path.resolve(process.env.GOA_OUT || 'out') // GOA_OUT: the folder next.config.ts exported to
const base = process.env.NEXT_PUBLIC_BASE_PATH || ''
const files = []
const walk = dir => {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, entry.name)
    if (entry.isDirectory()) walk(p)
    else files.push(p)
  }
}
walk(out)

const listed = files
  .map(f => ({ f, u: `/${path.relative(out, f).split(path.sep).join('/')}` }))
  .filter(({ u }) => u !== '/sw.js' && u !== '/precache.json')
  .sort((a, b) => a.u.localeCompare(b.u))
const urls = listed.map(({ u }) => base + (u.endsWith('/index.html') ? u.slice(0, -'index.html'.length) : u))

// The worker's cache is named for what was built, so a phone that has the app sees a new build as a new worker.
const hash = crypto.createHash('sha256')
for (const { f, u } of listed) hash.update(`${u}\0`).update(fs.readFileSync(f))
const sw = path.join(out, 'sw.js')
const stamp = `const CACHE = 'goa-${hash.digest('hex').slice(0, 16)}'`
const worker = fs.readFileSync(sw, 'utf8')
if (!/^const CACHE = '[^']*'$/m.test(worker)) throw new Error('precache: no CACHE line to stamp in out/sw.js')
fs.writeFileSync(sw, worker.replace(/^const CACHE = '[^']*'$/m, stamp))

// The offline copy comes in two stages. `core` is fetched whole before the worker takes over: the shell and every screen
// but the place and event pages. Those are `rest`: most of the files, fetched afterwards in batches by the open app
// (src/lib/offline.ts) into the cache named here.
const later = new RegExp(`^${base}/goa/(place|event)/`)
const list = { cache: stamp.slice(15, -1), core: urls.filter(u => !later.test(u)), rest: urls.filter(u => later.test(u)) }
fs.writeFileSync(path.join(out, 'precache.json'), JSON.stringify(list))

const mb = files.reduce((n, f) => n + fs.statSync(f).size, 0) / 1e6
console.log(`precache: ${list.core.length} core files, ${list.rest.length} fetched later, ${mb.toFixed(1)} MB, ${list.cache}`)
