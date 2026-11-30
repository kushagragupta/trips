import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { afterAll, describe, expect, it } from 'vitest'
import { loadContent } from './load-content'

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'goa-load-'))
afterAll(() => fs.rmSync(tmp, { recursive: true, force: true }))

describe('loadContent', () => {
  it('loads the sample set', () => {
    const { content, errors } = loadContent(path.resolve('scripts/fixtures/goa'))
    expect(errors).toEqual([])
    expect(content!.places.map(p => p.category)).toEqual(['eat', 'eat', 'drink', 'beach', 'beach', 'daytrip', 'shop'])
  })
  it('rejects a place filed under another category', () => {
    const dir = path.join(tmp, 'misfiled')
    fs.cpSync('scripts/fixtures/goa', dir, { recursive: true })
    const eat = path.join(dir, 'places', 'eat.json')
    const drink = path.join(dir, 'places', 'drink.json')
    const rows = (file: string) => JSON.parse(fs.readFileSync(file, 'utf8')) as unknown[]
    fs.writeFileSync(eat, JSON.stringify([...rows(eat), ...rows(drink)]))
    fs.writeFileSync(drink, '[]')

    const { content, errors } = loadContent(dir)
    expect(errors).toEqual([`${eat}: sample-cocktail-bar-anjuna: category "drink" does not match the file`])
    expect(content).toBeNull()
  })
})
