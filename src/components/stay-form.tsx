'use client'
import { useState } from 'react'
import { AREAS } from '@/lib/data'
import { haversineKm, inGoa, type LatLng } from '@/lib/geo'
import { upsertStay, type Stay } from '@/lib/store'
import { update } from '@/lib/use-store'
import { Field } from './booking-sheet'
import { AreaOptions } from './browse-parts'
import { PILL } from './pill'
import { FormShell, PAIR, SelectField } from './trip-parts'

const HERE = 'here' // the select's value while the location is a position, not an area's centre
const isDate = (s: string) => /^\d{4}-\d\d-\d\d$/.test(s)

/** Adds a stay, or edits the one given. `from` and `to` are the dates a new stay starts with. */
export function StayForm({ stay, from, to, onClose }: { stay?: Stay; from: string; to: string; onClose(): void }) {
  const [form, setForm] = useState(() => ({
    id: stay?.id ?? crypto.randomUUID(),
    name: stay?.name ?? '',
    address: stay?.address ?? '',
    from: stay?.from ?? from,
    to: stay?.to ?? to,
    phone: stay?.phone ?? '',
    ref: stay?.ref ?? '',
  }))
  const [pos, setPos] = useState<LatLng | undefined>(stay?.lat === undefined || stay.lng === undefined ? undefined : { lat: stay.lat, lng: stay.lng })
  // What the location line says while a position is being read, or why it could not be used.
  const [note, setNote] = useState('')
  const [tried, setTried] = useState(false)

  // A stay keeps only a point. One that is exactly an area's centre was picked from the list.
  const area = pos && AREAS.find(a => a.lat === pos.lat && a.lng === pos.lng)
  const nearest = pos && !area ? [...AREAS].sort((a, b) => haversineKm(pos, a) - haversineKm(pos, b))[0] : undefined

  const errors = {
    name: form.name.trim() ? '' : 'Enter a name for the stay.',
    from: isDate(form.from) ? '' : 'Pick a date.',
    to: !isDate(form.to) ? 'Pick a date.' : form.to < form.from ? 'Pick a date on or after From.' : '',
    phone: !form.phone.trim() || /^\+?[\d\s()-]{6,}$/.test(form.phone.trim()) ? '' : 'Use digits only, with the country code.',
  }
  const bad = (['name', 'from', 'to', 'phone'] as const).find(k => errors[k])
  const field = (key: keyof typeof form) => ({
    name: key,
    value: form[key],
    onChange: (e: { target: { value: string } }) => setForm(f => ({ ...f, [key]: e.target.value })),
    error: tried && key in errors ? errors[key as keyof typeof errors] : undefined,
  })

  function locate() {
    if (!('geolocation' in navigator)) return setNote('This browser cannot share a location. Pick an area instead.')
    setNote('Finding your location.')
    navigator.geolocation.getCurrentPosition(
      p => {
        const here = { lat: p.coords.latitude, lng: p.coords.longitude }
        // Set up from home, the phone is not at the stay. A point outside Goa would put every distance out.
        if (!inGoa(here)) return setNote('You are not in Goa right now. Pick an area instead.')
        setPos(here)
        setNote('')
      },
      () => setNote('Could not read your location. Pick an area instead.'),
      { maximumAge: 60_000, timeout: 15_000 },
    )
  }

  function submit(el: HTMLFormElement) {
    setTried(true)
    if (bad) {
      ;(el.elements.namedItem(bad) as HTMLElement | null)?.focus()
      return
    }
    update(s =>
      upsertStay(s, {
        id: form.id,
        name: form.name.trim(),
        address: form.address.trim(),
        from: form.from,
        to: form.to,
        ...(pos ? { lat: pos.lat, lng: pos.lng } : null),
        ...(form.phone.trim() ? { phone: form.phone.trim() } : null),
        ...(form.ref.trim() ? { ref: form.ref.trim() } : null),
      }),
    )
    onClose()
  }

  return (
    <FormShell title={stay ? 'Edit stay' : 'Add stay'} onSubmit={submit} onCancel={onClose}>
      <Field label="Name" type="text" autoComplete="off" enterKeyHint="next" required {...field('name')} />
      <Field label="Address" type="text" autoComplete="off" enterKeyHint="next" {...field('address')} />
      <div className={PAIR}>
        <Field label="From" type="date" required {...field('from')} />
        <Field label="To" type="date" min={form.from} required {...field('to')} />
      </div>
      <div className={PAIR}>
        <Field label="Phone" type="tel" inputMode="tel" autoComplete="off" enterKeyHint="next" {...field('phone')} />
        <Field label="Booking reference" type="text" autoCapitalize="characters" autoComplete="off" spellCheck={false} enterKeyHint="done" {...field('ref')} />
      </div>
      <div>
        <SelectField
          label="Location"
          value={area?.id ?? (pos ? HERE : '')}
          onChange={e => {
            const picked = AREAS.find(a => a.id === e.target.value)
            if (e.target.value !== HERE) setPos(picked && { lat: picked.lat, lng: picked.lng })
            setNote('')
          }}
        >
          <option value="">Not set</option>
          {pos && !area ? <option value={HERE}>Your location{nearest ? `, near ${nearest.name}` : ''}</option> : null}
          <AreaOptions areas={AREAS} />
        </SelectField>
        <button type="button" className={`${PILL.sm} ${PILL.line} mt-3`} onClick={locate}>
          Use my current location
        </button>
        <p role="status" className="mt-2 text-sm leading-[1.35] font-semibold">
          {note || 'Distances are measured from here when your own location is off.'}
        </p>
      </div>
    </FormShell>
  )
}
