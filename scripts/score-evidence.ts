import fs from 'node:fs'
import path from 'node:path'
import { EvidenceSchema, assignTiers, scoreCandidates, type Evidence } from './evidence'

const inDir = path.resolve('research/evidence')
const outDir = path.resolve('research/scores')
fs.mkdirSync(outDir, { recursive: true })

let bad = 0
for (const file of fs.readdirSync(inDir).filter(f => f.endsWith('.jsonl')).sort()) {
  const lines: Evidence[] = []
  fs.readFileSync(path.join(inDir, file), 'utf8').split('\n').forEach((text, i) => {
    if (!text.trim()) return
    let raw: unknown
    try {
      raw = JSON.parse(text)
    } catch {
      console.error(`${file}:${i + 1}: not JSON`)
      bad++
      return
    }
    const r = EvidenceSchema.safeParse(raw)
    if (!r.success) {
      console.error(`${file}:${i + 1}: ${r.error.issues.map(x => `${x.path.join('.')}: ${x.message}`).join('; ')}`)
      bad++
    } else if (`${r.data.category}.jsonl` !== file) {
      // tiers are shared out per file, so a stray line would be ranked against the wrong category
      console.error(`${file}:${i + 1}: category "${r.data.category}" does not match the file`)
      bad++
    } else lines.push(r.data)
  })
  const scored = scoreCandidates(lines)
  const tiers = assignTiers(scored)
  const rows = scored.map(s => ({ ...s, tier: tiers.get(s.key) ?? null }))
  const name = file.replace(/\.jsonl$/, '.json')
  fs.writeFileSync(path.join(outDir, name), `${JSON.stringify(rows, null, 2)}\n`)
  const kept = rows.filter(r => r.tier !== null).length
  console.log(`${name}: ${lines.length} lines, ${rows.length} candidates, ${kept} kept`)
}
if (bad) {
  console.error(`\n${bad} malformed line(s)`)
  process.exit(1)
}
