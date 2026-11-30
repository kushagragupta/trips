import { CheckCircleIcon, CircleIcon } from '@phosphor-icons/react/dist/ssr'
import type { ItemState } from '@/lib/store'

export type MarkState = 'none' | 'saved' | 'booked' | 'done'

const LABEL: Record<MarkState, string> = { none: 'Not saved', saved: 'Saved', booked: 'Booked', done: 'Done' }

/** Which mark an item's stored state earns: done outranks booked, booked outranks saved. */
export const markOf = (mine?: ItemState): MarkState => (mine?.done ? 'done' : mine?.booking ? 'booked' : mine?.saved ? 'saved' : 'none')

/**
 * The one status mark an item carries on its row, its map pin and its Saved row.
 * Hollow: not saved. Solid ink: saved. Solid red: booked. Ticked: done. It takes the size of the text beside it.
 */
export function Mark({ state }: { state: MarkState }) {
  const Icon = state === 'done' ? CheckCircleIcon : CircleIcon
  const solid = state === 'saved' || state === 'booked'
  return (
    <span className={`inline-flex shrink-0 align-[-0.125em] ${state === 'booked' ? 'text-go' : 'text-ink'}`}>
      <Icon aria-hidden weight={solid ? 'fill' : 'bold'} />
      <span className="sr-only">{LABEL[state]}</span>
    </span>
  )
}

/** The lifeguard flag, red over yellow: what leads on Now. It stands in the mark's place, and still says the item's state to a screen reader. */
export function Flag({ state }: { state: MarkState }) {
  return (
    <span className="inline-flex shrink-0">
      <svg aria-hidden viewBox="0 0 22 14" className="mt-[0.15em] h-[0.7em] w-[1.1em]">
        <rect width="22" height="7" className="fill-go" />
        <rect y="7" width="22" height="7" className="fill-sun" />
      </svg>
      <span className="sr-only">{LABEL[state]}</span>
    </span>
  )
}
