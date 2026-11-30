'use client'
import { useState } from 'react'
import { META } from '@/lib/data'
import { upsertFlight, type Flight } from '@/lib/store'
import { update } from '@/lib/use-store'
import { Field } from './booking-sheet'
import { Segmented } from './mode-switch'
import { FormShell, LABEL, PAIR } from './trip-parts'

export const AIRPORT = { GOI: 'Dabolim (GOI)', GOX: 'Mopa (GOX)' } as const

/** An arrival starts on the trip's first day and a departure on its last, until the visitor says otherwise. */
const usualDate = (dir: Flight['dir']) => (dir === 'in' ? META.window.start : META.window.end)

/** Adds a flight, or edits the one given. `dir` is the direction a new flight starts with. */
export function FlightForm({ flight, dir = 'in', onClose }: { flight?: Flight; dir?: Flight['dir']; onClose(): void }) {
  const [form, setForm] = useState<Flight>(() => flight ?? { id: crypto.randomUUID(), dir, airport: 'GOI', number: '', date: usualDate(dir), time: '', pnr: '' })
  const [tried, setTried] = useState(false)

  const errors = {
    number: form.number.trim() ? '' : 'Enter the flight number.',
    date: /^\d{4}-\d\d-\d\d$/.test(form.date) ? '' : 'Pick a date.',
    time: /^\d\d:\d\d/.test(form.time) ? '' : 'Pick a time.',
  }
  const bad = (['number', 'date', 'time'] as const).find(k => errors[k])
  const field = (key: 'number' | 'date' | 'time' | 'pnr') => ({
    name: key,
    value: form[key] ?? '',
    onChange: (e: { target: { value: string } }) => setForm(f => ({ ...f, [key]: e.target.value })),
    error: tried && key !== 'pnr' ? errors[key] : undefined,
  })
  const code = { autoCapitalize: 'characters', autoComplete: 'off', spellCheck: false } as const

  function submit(el: HTMLFormElement) {
    setTried(true)
    if (bad) {
      ;(el.elements.namedItem(bad) as HTMLElement | null)?.focus()
      return
    }
    const pnr = form.pnr?.trim().toUpperCase()
    update(s => upsertFlight(s, { ...form, number: form.number.trim().toUpperCase(), time: form.time.slice(0, 5), pnr: pnr || undefined }))
    onClose()
  }

  return (
    <FormShell title={flight ? 'Edit flight' : 'Add flight'} onSubmit={submit} onCancel={onClose}>
      <div>
        <p aria-hidden className={LABEL}>
          Direction
        </p>
        <Segmented
          label="Direction"
          name="dir"
          options={[['in', 'Arriving'], ['out', 'Leaving']]}
          value={form.dir}
          // A new flight's date follows its direction for as long as the date is still the one it was given.
          onChange={d => setForm(f => ({ ...f, dir: d, date: !flight && f.date === usualDate(f.dir) ? usualDate(d) : f.date }))}
        />
      </div>
      <div>
        <p aria-hidden className={LABEL}>
          Airport
        </p>
        <Segmented
          label="Airport"
          name="airport"
          options={[['GOI', AIRPORT.GOI], ['GOX', AIRPORT.GOX]]}
          value={form.airport}
          onChange={airport => setForm(f => ({ ...f, airport }))}
        />
      </div>
      <div className={PAIR}>
        <Field label="Flight number" type="text" enterKeyHint="next" required {...code} {...field('number')} />
        <Field label="PNR" type="text" enterKeyHint="done" {...code} {...field('pnr')} />
      </div>
      <div className={PAIR}>
        <Field label="Date" type="date" required {...field('date')} />
        <Field label="Time" type="time" required {...field('time')} />
      </div>
    </FormShell>
  )
}
