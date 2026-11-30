import { Fragment, type ReactNode } from 'react'
import { ArrowUpRightIcon } from '@phosphor-icons/react/dist/ssr'
import { SOURCE_LABEL } from '@/lib/labels'
import type { Mention } from '@/lib/schema'

/** One small outbound link. The tap area is taller than the chip, and at least 44 pixels wide even when the chip reads only "X". */
export function Chip({ href, className = '', children }: { href: string; className?: string; children: ReactNode }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className={`relative inline-flex h-5 items-center gap-0.5 rounded-full bg-ink/10 px-2 align-middle text-[0.78125rem] leading-none font-bold whitespace-nowrap after:absolute after:inset-x-[min(-0.125rem,50%_-_1.375rem)] after:-inset-y-3 hover:bg-ink/20 active:bg-ink/25 ${className}`}
    >
      {children}
      <ArrowUpRightIcon aria-hidden size={11} weight="bold" />
    </a>
  )
}

/**
 * Where a claim came from, as small links set right beside it: one chip for each kind of source, so two lists read
 * "List", not "List List". Every mention is listed under Sources on the item's page.
 * Each chip follows a plain space, not a margin, so a chip that wraps starts flush with the text.
 */
export function SourceChips({ mentions, max }: { mentions: Mention[]; max?: number }) {
  const kinds = mentions.filter((m, i) => mentions.findIndex(n => n.source === m.source) === i)
  return kinds.slice(0, max).map((m, i) => (
    <Fragment key={i}>
      {' '}
      <Chip href={m.url}>{SOURCE_LABEL[m.source]}</Chip>
    </Fragment>
  ))
}
