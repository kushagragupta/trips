import { CheckCircleIcon, CircleIcon } from '@phosphor-icons/react/dist/ssr'

export type MarkState = 'none' | 'saved' | 'booked' | 'done'

const LABEL: Record<MarkState, string> = { none: 'Not saved', saved: 'Saved', booked: 'Booked', done: 'Done' }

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
