'use client'
import { useEffect, useId, useRef, useState, type FormEvent, type InputHTMLAttributes } from 'react'
import { WarningIcon } from '@phosphor-icons/react'
import { META } from '@/lib/data'
import { bookingMessage, nextBookable, whatsappUrl } from '@/lib/links'
import { setPending } from '@/lib/pending'
import type { GoaEvent, Place } from '@/lib/schema'
import { setBooking, setProfile, type UserState } from '@/lib/store'
import { dateOf, fmtDay, slotMinute, sunFor, tripDay } from '@/lib/time'
import { update, useStore } from '@/lib/use-store'
import { PILL } from './pill'

type Props = { item: Place | GoaEvent; open: boolean; via: 'whatsapp' | 'manual'; onClose(): void }
type Form = { date: string; time: string; people: string; name: string; note: string }

/**
 * The small sheet that asks when. `whatsapp` composes the message and opens the chat; `manual` records a booking made elsewhere.
 * It is mounted only while open, so it starts from fresh defaults and a page never holds two sets of its fields.
 */
export function BookingSheet({ open, ...rest }: Props) {
  return open ? <Sheet {...rest} /> : null
}

const hhmm = (min: number) => `${String(Math.floor(min / 60) % 24).padStart(2, '0')}:${String(min % 60).padStart(2, '0')}`

/**
 * The instant a booking is for. The date field holds the trip day, the evening a night out starts on, so a time before
 * 03:00 is that night, on the next calendar date (spec 7.2), on the first trip day as on every other.
 */
export const bookingAt = (day: string, hhmm: string) => `${dateOf(day, hhmm)}T${hhmm}:00+05:30`

/**
 * An existing booking first, then an event's own start. A time is shown on its evening, as `bookingAt` reads it back.
 * A place opens on the next time it can be booked (`nextBookable`), so the sheet never offers an hour already gone.
 * When the trip holds no such time it is today, or the first day, at the place's first slot (sunset for a sunset
 * spot, 7 pm for dinner), so the field never shows a blank "--:--".
 */
export function defaults(item: Place | GoaEvent, state: UserState, now = new Date()): Form {
  const booking = state.items[item.id]?.booking
  const at = booking?.at ?? ('name' in item ? undefined : item.start) // both are written as Goa wall time
  // An event with no time announced gives its date only: the hour on record is a placeholder, and the visitor's ticket has the real one.
  const dateOnly = !booking && !('name' in item) && item.timeTba ? item.start.slice(0, 10) : undefined
  const { start, end } = META.window
  const today = tripDay(now)
  const next = !at && 'name' in item ? nextBookable(item, now, META) : null
  const date = dateOnly ?? (at ? tripDay(new Date(at)) : (next?.date ?? (today >= start && today <= end ? today : start)))
  return {
    date,
    time: dateOnly ? '' : at?.slice(11, 16) ?? next?.time ?? ('name' in item ? hhmm(slotMinute(item.slots[0], sunFor(date, META).sunset)) : ''),
    people: String(booking?.partySize ?? state.profile.partySize),
    name: state.profile.name,
    note: booking?.note ?? '',
  }
}

/** One labelled input in the pill shape, with its error under it. */
export function Field({ label, error, ...input }: { label: string; error?: string } & InputHTMLAttributes<HTMLInputElement>) {
  const id = useId()
  return (
    <div className="min-w-0">
      <label htmlFor={id} className="mb-1 block text-[0.8125rem] leading-[1.3] font-bold">
        {label}
      </label>
      <input
        id={id}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? `${id}-error` : undefined}
        className="block h-11 w-full min-w-0 appearance-none rounded-full border-[1.5px] border-ink bg-raised px-4 text-base font-semibold aria-invalid:border-go"
        {...input}
      />
      {error ? (
        <p id={`${id}-error`} role="alert" className="mt-1 flex gap-1 text-[0.8125rem] leading-[1.3] font-bold text-go">
          <WarningIcon aria-hidden size={14} weight="fill" className="mt-px shrink-0" />
          {error}
        </p>
      ) : null}
    </div>
  )
}

function Sheet({ item, via, onClose }: Omit<Props, 'open'>) {
  const state = useStore()
  const dialog = useRef<HTMLDialogElement>(null)
  const titleId = useId()
  const [form, setForm] = useState(() => defaults(item, state))
  const [tried, setTried] = useState(false)
  // This tab refused to keep the booking, so "Mark as booked?" cannot come on the way back: the sheet saves it instead.
  const [unkept, setUnkept] = useState(false)
  const opens = via === 'whatsapp' && !unkept

  useEffect(() => {
    if (!dialog.current?.open) dialog.current?.showModal()
  }, [])

  const number = 'name' in item ? item.links.whatsapp : undefined
  const { start, end } = META.window
  const people = Number(form.people)
  const errors: Partial<Record<keyof Form, string>> = {
    date: form.date >= start && form.date <= end ? '' : `Pick a date from ${fmtDay(start)} to ${fmtDay(end)}.`,
    time: /^\d\d:\d\d/.test(form.time) ? '' : 'Pick a time.',
    people: Number.isInteger(people) && people >= 1 ? '' : 'At least 1.',
  }
  const bad = (['date', 'time', 'people'] as const).find(k => errors[k])
  const message = bad ? null : bookingMessage({ place: 'name' in item ? item : undefined, name: form.name, partySize: people, date: form.date, time: form.time })
  // A time after midnight falls on the next calendar date, said under the fields so the date picked is not misread.
  const on = errors.date || errors.time ? undefined : bookingAt(form.date, form.time.slice(0, 5)).slice(0, 10)
  const late = on !== form.date ? on : undefined
  const field = (key: keyof Form) => ({
    name: key,
    value: form[key],
    onChange: (e: { target: { value: string } }) => setForm(f => ({ ...f, [key]: e.target.value })),
    error: tried ? errors[key] : undefined,
  })

  function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setTried(true)
    if (bad) {
      ;(e.currentTarget.elements.namedItem(bad) as HTMLElement | null)?.focus()
      return
    }
    const name = form.name.trim()
    const note = form.note.trim()
    const at = bookingAt(form.date, form.time.slice(0, 5))
    if (name !== state.profile.name || people !== state.profile.partySize) update(s => setProfile(s, { name, partySize: people }))
    if (opens && number && message) {
      const kept = setPending({ id: item.id, at, partySize: people, over: state.items[item.id]?.booking?.at })
      window.open(whatsappUrl(number, message), '_blank', 'noopener,noreferrer')
      if (!kept) {
        setUnkept(true) // the sheet stays open, with what was typed, to be saved once the venue confirms
        return
      }
    } else {
      update(s => setBooking(s, item.id, { at, partySize: people, ...(note ? { note } : null) }))
    }
    dialog.current?.close()
  }

  return (
    <dialog
      ref={dialog}
      aria-labelledby={titleId}
      onClose={onClose}
      // A tap on the scrim lands on the dialog itself; anything inside lands on the form.
      onClick={e => e.target === e.currentTarget && e.currentTarget.close()}
      className="mx-auto mt-auto mb-0 max-h-[calc(100dvh-2rem)] w-full max-w-lg overflow-y-auto border-t-[1.5px] border-ink bg-raised text-ink backdrop:bg-scrim"
    >
      <form noValidate onSubmit={submit} className="px-5 pt-5 pb-[calc(1.25rem+env(safe-area-inset-bottom))]">
        <h2 id={titleId} className="font-display text-[1.875rem] leading-none font-extrabold">
          {via === 'whatsapp' ? 'Book on WhatsApp' : 'Your booking'}
        </h2>
        <p className="mt-1 text-sm leading-[1.3] font-semibold">{'name' in item ? item.name : item.title}</p>

        <div className="mt-4 grid grid-cols-2 gap-x-3">
          <Field label="Date" type="date" min={start} max={end} required {...field('date')} />
          <Field label="Time" type="time" required {...field('time')} />
        </div>
        {late ? <p className="mt-1.5 text-[0.8125rem] leading-[1.3] font-bold">After midnight, so early on {fmtDay(late)}.</p> : null}
        <div className="mt-3.5 grid grid-cols-[6.5rem_minmax(0,1fr)] gap-x-3">
          <Field label="People" type="number" inputMode="numeric" min={1} step={1} required {...field('people')} />
          <Field label="Name" type="text" autoComplete="name" enterKeyHint="done" {...field('name')} />
        </div>
        {via === 'manual' ? (
          <div className="mt-3.5">
            <Field label="Note (optional)" type="text" maxLength={140} enterKeyHint="done" {...field('note')} />
          </div>
        ) : null}

        {via === 'whatsapp' ? (
          <div className="mt-4 border-t-[1.5px] border-line pt-3">
            <p className="text-[0.8125rem] leading-[1.3] font-bold">Message</p>
            <p className="mt-1 text-sm leading-normal font-semibold">{message ?? 'Pick a date and a time to see the message.'}</p>
          </div>
        ) : null}

        {unkept ? (
          <p role="alert" className="mt-4 flex gap-2 text-sm leading-[1.35] font-bold">
            <WarningIcon aria-hidden size={18} weight="fill" className="shrink-0 text-go" />
            This device could not keep this booking to ask about it later. Once the venue confirms, tap Save booking.
          </p>
        ) : null}

        <div className="mt-5 flex gap-2">
          <button type="submit" className={`${PILL.lg} ${PILL.go} flex-1`}>
            {opens ? 'Open WhatsApp' : 'Save booking'}
          </button>
          <button type="button" className={`${PILL.lg} ${PILL.line}`} onClick={() => dialog.current?.close()}>
            Cancel
          </button>
        </div>
      </form>
    </dialog>
  )
}
