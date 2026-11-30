import fs from 'node:fs'
import path from 'node:path'

const out = path.resolve('out')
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

const urls = files
  .map(f => `/${path.relative(out, f).split(path.sep).join('/')}`)
  .filter(u => u !== '/sw.js' && u !== '/precache.json')
  .map(u => base + (u.endsWith('/index.html') ? u.slice(0, -'index.html'.length) : u))

fs.writeFileSync(path.join(out, 'precache.json'), JSON.stringify(urls))
const mb = files.reduce((n, f) => n + fs.statSync(f).size, 0) / 1e6
console.log(`precache: ${urls.length} files, ${mb.toFixed(1)} MB`)
