import path from 'node:path'
import { checkLinks } from './check-links'
import { loadContent } from './load-content'
import { validateContent } from './validate-content'

async function main() {
  const args = process.argv.slice(2)
  const dir = path.resolve(args.find(a => !a.startsWith('--')) ?? 'data/goa')
  const { content, errors } = loadContent(dir)
  const warnings: string[] = []
  if (content) errors.push(...validateContent(content))
  if (content && args.includes('--no-sample')) {
    if (content.meta.sample) errors.push('meta.sample is true: sample data must not ship')
    for (const id of [...content.places, ...content.events].map(x => x.id).filter(id => id.startsWith('sample-'))) {
      errors.push(`${id}: sample entry must not ship`)
    }
  }
  if (content && !errors.length && args.includes('--links')) {
    const report = await checkLinks(content)
    errors.push(...report.errors)
    warnings.push(...report.warnings)
  }

  if (warnings.length) console.warn(`${warnings.join('\n')}\n\n${warnings.length} warning(s): sites that refused an automated check`)
  if (errors.length) {
    console.error(errors.join('\n'))
    console.error(`\n${errors.length} problem(s) in ${dir}`)
    process.exit(1)
  }
  console.log(`content ok: ${content!.places.length} places, ${content!.events.length} events, ${content!.lists.length} lists, ${content!.guides.length} guides`)
}

main()
