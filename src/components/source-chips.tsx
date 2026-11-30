import { ArrowUpRightIcon } from '@phosphor-icons/react/dist/ssr'
import { SOURCE_LABEL } from '@/lib/labels'
import type { Mention } from '@/lib/schema'

/** Where a claim came from, as small links set right beside it. The tap area is taller than the chip. */
export function SourceChips({ mentions, max }: { mentions: Mention[]; max?: number }) {
  return mentions.slice(0, max).map((m, i) => (
    <a
      key={i}
      href={m.url}
      target="_blank"
      rel="noopener noreferrer"
      className="relative ml-1.5 inline-flex h-5 items-center gap-0.5 rounded-full bg-ink/10 px-2 align-middle text-[0.78125rem] leading-none font-bold whitespace-nowrap after:absolute after:-inset-x-0.5 after:-inset-y-3 hover:bg-ink/20 active:bg-ink/25"
    >
      {SOURCE_LABEL[m.source]}
      <ArrowUpRightIcon aria-hidden size={11} weight="bold" />
    </a>
  ))
}
