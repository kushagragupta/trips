import { execFileSync } from 'node:child_process'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { afterAll, describe, expect, it } from 'vitest'

const site = fs.mkdtempSync(path.join(os.tmpdir(), 'goa-precache-'))
const out = path.join(site, 'out')
const put = (file: string, text = file) => {
  fs.mkdirSync(path.dirname(path.join(out, file)), { recursive: true })
  fs.writeFileSync(path.join(out, file), text)
}
for (const file of [
  'goa/index.html', 'goa/explore/index.html', 'goa/day/2026-12-26/index.html', 'goa/offline/index.html', '404.html', '_next/static/chunks/a.js',
  'goa/place/sample/index.html', 'goa/place/sample/index.txt', 'goa/event/gig/index.html', 'precache.json',
]) put(file)
put('sw.js', "const CACHE = 'goa-dev'\n")
execFileSync('node', [path.resolve('scripts/precache.mjs')], { cwd: site })
const list = JSON.parse(fs.readFileSync(path.join(out, 'precache.json'), 'utf8'))

afterAll(() => fs.rmSync(site, { recursive: true, force: true }))

describe('the list of files kept for offline use (W26)', () => {
  it('holds place and event pages apart from the core, which is everything else', () => {
    expect(list.rest).toEqual(['/goa/event/gig/', '/goa/place/sample/', '/goa/place/sample/index.txt'])
    expect([...list.core].sort()).toEqual(['/404.html', '/_next/static/chunks/a.js', '/goa/', '/goa/day/2026-12-26/', '/goa/explore/', '/goa/offline/'])
  })
  it('names the cache it stamped into the worker', () => {
    expect(list.cache).toMatch(/^goa-[0-9a-f]{16}$/)
    expect(fs.readFileSync(path.join(out, 'sw.js'), 'utf8')).toContain(`const CACHE = '${list.cache}'`)
  })
})
