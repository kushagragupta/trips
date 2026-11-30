import { spawnSync } from 'node:child_process'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { afterAll, describe, expect, it } from 'vitest'

// validate-data.ts is the build gate itself, so these run it for real against folders on disk.
const tsx = path.resolve('node_modules/.bin/tsx')
const script = path.resolve('scripts/validate-data.ts')
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'goa-validate-'))
afterAll(() => fs.rmSync(tmp, { recursive: true, force: true }))

const run = (dir: string, ...flags: string[]) => {
  const { status, stdout, stderr } = spawnSync(tsx, [script, dir, ...flags], { encoding: 'utf8' })
  return { status, stdout, problems: stderr.trim().split('\n').filter(Boolean) }
}

type Json = Record<string, unknown>
const edit = (dir: string, file: string, change: (rows: Json[]) => void) => {
  const rows = JSON.parse(fs.readFileSync(path.join(dir, file), 'utf8')) as Json[]
  change(rows)
  fs.writeFileSync(path.join(dir, file), JSON.stringify(rows))
}
/** The sample set with every sample marker renamed away, plus whatever `change` puts back. */
const shippable = (change: (dir: string) => void = () => {}) => {
  const dir = fs.mkdtempSync(path.join(tmp, 'data-'))
  fs.cpSync('scripts/fixtures/goa', dir, { recursive: true })
  for (const file of fs.readdirSync(dir, { recursive: true, encoding: 'utf8' }).filter(f => f.endsWith('.json'))) {
    const text = fs.readFileSync(path.join(dir, file), 'utf8')
    fs.writeFileSync(path.join(dir, file), text.replace(/"sample": true,/, '').replaceAll('sample', 'real').replaceAll('Sample', 'Real'))
  }
  change(dir)
  return dir
}

describe('validate-data --no-sample', () => {
  it('lets the sample set through without the flag', () => {
    expect(run('scripts/fixtures/goa')).toMatchObject({ status: 0, problems: [] })
  })
  it('passes content that carries no sample marker', () => {
    const r = run(shippable(), '--no-sample')
    expect(r.problems).toEqual([])
    expect(r.status).toBe(0)
    expect(r.stdout).toMatch(/^content ok: 7 places, 3 events, 1 lists, 1 guides/)
  })
  it('names every kind of sample entry in the sample set', () => {
    const r = run('scripts/fixtures/goa', '--no-sample')
    expect(r.status).toBe(1)
    expect(r.problems).toContain('meta.sample is true: sample data must not ship')
    expect(r.problems).toContain('sample-dinner-assagao: sample entry must not ship')
    expect(r.problems).toContain('sample-nye-party-vagator: sample entry must not ship')
    expect(r.problems).toContain('list sample-award-list: sample entry must not ship')
    expect(r.problems).toContain('watchlist sample_venue: sample entry must not ship')
    expect(r.problems).toContain('guide getting-around: sample entry must not ship')
  })
  it('stops a list whose id starts sample-', () => {
    const r = run(shippable(dir => edit(dir, 'lists.json', rows => { rows[0].id = 'sample-award-list' })), '--no-sample')
    expect(r.problems.slice(0, 1)).toEqual(['list sample-award-list: sample entry must not ship'])
    expect(r.problems.at(-1)).toMatch(/^1 problem\(s\)/)
    expect(r.status).toBe(1)
  })
  it('stops a watchlist handle that starts sample', () => {
    const r = run(shippable(dir => edit(dir, 'instagram-watchlist.json', rows => { rows[0].handle = 'samplevenue' })), '--no-sample')
    expect(r.problems.slice(0, 1)).toEqual(['watchlist samplevenue: sample entry must not ship'])
    expect(r.problems.at(-1)).toMatch(/^1 problem\(s\)/)
    expect(r.status).toBe(1)
  })
  it('stops a guide whose summary starts Sample', () => {
    const r = run(shippable(dir => edit(dir, 'guides.json', rows => { rows[0].summary = 'Sample guide. Research replaces every step.' })), '--no-sample')
    expect(r.problems.slice(0, 1)).toEqual(['guide getting-around: sample entry must not ship'])
    expect(r.problems.at(-1)).toMatch(/^1 problem\(s\)/)
    expect(r.status).toBe(1)
  })
})
