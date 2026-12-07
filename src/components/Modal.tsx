import { useEffect, useId, useRef } from 'react'
import type { ReactNode } from 'react'
import CloseIcon from '../assets/close.svg?react'

interface Props {
  title: string
  children: ReactNode
  onClose: () => void
  wide?: boolean
  busy?: boolean
}

export default function Modal({ title, children, onClose, wide = false, busy = false }: Props) {
  const dialog = useRef<HTMLDialogElement>(null)
  const headingId = useId()

  useEffect(() => {
    const element = dialog.current
    element?.showModal()
    return () => element?.close()
  }, [])

  return (
    <dialog
      ref={dialog}
      aria-labelledby={headingId}
      className={`m-auto max-h-[90dvh] w-[calc(100%-2rem)] flex-col overflow-hidden rounded-xl border border-divider bg-accent p-0 text-text-primary shadow-xl backdrop:bg-brand/55 open:flex ${wide ? 'max-w-3xl' : 'max-w-lg'}`}
      onCancel={(event) => { event.preventDefault(); if (!busy) onClose() }}
    >
      <div className="relative z-10 flex shrink-0 items-start justify-between gap-4 px-6 pt-6 pb-5">
        <h2 id={headingId} className="text-h2 font-semibold">{title}</h2>
        <button type="button" className="button button-outline shrink-0 shadow-md shadow-brand/25" aria-label="Close dialog" disabled={busy} onClick={onClose}>
          <CloseIcon aria-hidden="true" focusable="false" className="icon-small" />
        </button>
      </div>
      <div className="min-h-0 overflow-auto px-6 pb-6">{children}</div>
    </dialog>
  )
}
