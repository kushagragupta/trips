'use client'
import { useEffect, useId, useRef, type ReactNode, type SelectHTMLAttributes } from 'react'
import { CaretDownIcon } from '@phosphor-icons/react'
import { PILL } from './pill'

/** Two fields side by side. On the narrowest phones a date and its picker do not fit in half the width, so they stack. */
export const PAIR = 'grid gap-x-3 gap-y-3.5 min-[21.25rem]:grid-cols-2'

/** An id for a new flight or stay. Browsers leave out randomUUID on plain http, as when testing from a phone on the LAN. */
export const newId = () =>
  crypto.randomUUID?.() ?? Array.from(crypto.getRandomValues(new Uint8Array(16)), b => b.toString(16).padStart(2, '0')).join('')

/** The small label over a control that is not a plain field. */
export const LABEL = 'mb-1 block text-[0.8125rem] leading-[1.3] font-bold'

/** A native select in the shape of the text fields, so a long list opens as the phone's own picker. */
export function SelectField({ label, children, ...select }: { label: string; children: ReactNode } & SelectHTMLAttributes<HTMLSelectElement>) {
  const id = useId()
  return (
    <div className="min-w-0">
      <label htmlFor={id} className={LABEL}>
        {label}
      </label>
      <span className="relative block">
        <select
          id={id}
          className="block h-11 w-full cursor-pointer appearance-none truncate rounded-full border-[1.5px] border-ink bg-raised pr-9 pl-4 text-base font-semibold"
          {...select}
        >
          {children}
        </select>
        <CaretDownIcon aria-hidden size={14} weight="bold" className="pointer-events-none absolute top-1/2 right-3.5 -translate-y-1/2" />
      </span>
    </div>
  )
}

/**
 * A form opened in place on the Trip screen, in the row it adds or edits. Focus moves to its title when it opens,
 * so it is announced and the next Tab lands on its first field.
 */
export function FormShell({ title, onSubmit, onCancel, children }: { title: string; onSubmit(form: HTMLFormElement): void; onCancel(): void; children: ReactNode }) {
  const heading = useRef<HTMLHeadingElement>(null)
  const id = useId()
  useEffect(() => heading.current?.focus(), [])
  return (
    <form
      noValidate
      aria-labelledby={id}
      className="py-3.5"
      onSubmit={e => {
        e.preventDefault()
        onSubmit(e.currentTarget)
      }}
    >
      <h3 ref={heading} id={id} tabIndex={-1} className="font-display text-[1.375rem] leading-none font-extrabold">
        {title}
      </h3>
      <div className="mt-3.5 grid gap-y-3.5">{children}</div>
      <div className="mt-5 flex gap-2">
        <button type="submit" className={`${PILL.lg} ${PILL.go} flex-1`}>
          Save
        </button>
        <button type="button" className={`${PILL.lg} ${PILL.line}`} onClick={onCancel}>
          Cancel
        </button>
      </div>
    </form>
  )
}
