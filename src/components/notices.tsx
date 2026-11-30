'use client'
import { InfoIcon, WarningIcon } from '@phosphor-icons/react'
import { META } from '@/lib/data'
import { useSaveFailed } from '@/lib/use-store'

/** What a screen says before its own content: that the data is a sample, and that a change could not be stored. */
export function Notices() {
  const failed = useSaveFailed()
  return (
    <>
      {META.sample ? (
        <p role="note" className="flex items-center gap-2 border-b-[1.5px] border-line bg-raised px-5 py-2 text-[0.8125rem] leading-[1.3] font-semibold">
          <InfoIcon aria-hidden size={16} weight="bold" className="shrink-0" />
          Sample data. Real places arrive when research lands.
        </p>
      ) : null}
      {failed ? (
        <p role="alert" className="sticky top-0 z-10 flex gap-2 border-y-[1.5px] border-go bg-raised px-5 py-2.5 text-sm leading-[1.35] font-bold">
          <WarningIcon aria-hidden size={18} weight="fill" className="shrink-0 text-go" />
          Could not save on this device. Your changes will be lost when you close the app.
        </p>
      ) : null}
    </>
  )
}
