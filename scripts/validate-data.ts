import path from 'node:path'
import { loadContent } from './load-content'
import { validateContent } from './validate-content'

const args = process.argv.slice(2)
const dir = path.resolve(args.find(a => !a.startsWith('--')) ?? 'data/goa')
const { content, errors } = loadContent(dir)
if (content) errors.push(...validateContent(content))
if (content && args.includes('--no-sample')) {
  if (content.meta.sample) errors.push('meta.sample is true: sample data must not ship')
  for (const id of [...content.places, ...content.events].map(x => x.id).filter(id => id.startsWith('sample-'))) {
    errors.push(`${id}: sample entry must not ship`)
  }
}

if (errors.length) {
  console.error(errors.join('\n'))
  console.error(`\n${errors.length} problem(s) in ${dir}`)
  process.exit(1)
}
console.log(`content ok: ${content!.places.length} places, ${content!.events.length} events, ${content!.lists.length} lists, ${content!.guides.length} guides`)
