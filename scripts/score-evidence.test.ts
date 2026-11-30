import { spawnSync } from 'node:child_process'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { afterAll, describe, expect, it } from 'vitest'

// The script reads research/evidence and writes research/scores under the folder it is run from,
// so each case runs it for real in a folder of its own.
const tsx = path.resolve('node_modules/.bin/tsx')
const script = path.resolve('scripts/score-evidence.ts')
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'goa-score-'))
afterAll(() => fs.rmSync(tmp, { recursive: true, force: true }))

const line = (key: string, category: string) => ({
  candidate: key, key, category, source: 'web', url: `https://example.com/${key}`, sentiment: 'pos', note: 'note',
})
const run = (files: Record<string, object[]>) => {
  const cwd = fs.mkdtempSync(path.join(tmp, 'run-'))
  fs.mkdirSync(path.join(cwd, 'research/evidence'), { recursive: true })
  for (const [name, lines] of Object.entries(files)) {
    fs.writeFileSync(path.join(cwd, 'research/evidence', name), `${lines.map(l => JSON.stringify(l)).join('\n')}\n`)
  }
  const { status, stderr } = spawnSync(tsx, [script], { cwd, encoding: 'utf8' })
  const keys = (name: string) => (JSON.parse(fs.readFileSync(path.join(cwd, 'research/scores', name), 'utf8')) as { key: string }[]).map(r => r.key)
  return { status, stderr, keys }
}

describe('score-evidence', () => {
  it('scores a file whose lines all belong to it', () => {
    const r = run({ 'eat.jsonl': [line('cafe-one', 'eat'), line('cafe-two', 'eat')] })
    expect(r.stderr).toBe('')
    expect(r.status).toBe(0)
    expect(r.keys('eat.json')).toEqual(['cafe-one', 'cafe-two'])
  })
  it('reports a line whose category is not the file it sits in, with file and line number', () => {
    const r = run({ 'eat.jsonl': [line('cafe-one', 'eat'), line('bar-one', 'drink'), line('cafe-two', 'eat')] })
    expect(r.stderr).toContain('eat.jsonl:2: category "drink" does not match the file')
    expect(r.stderr).toContain('1 malformed line(s)')
    expect(r.status).toBe(1)
    expect(r.keys('eat.json')).toEqual(['cafe-one', 'cafe-two']) // the stray line is not scored as food
  })
})
