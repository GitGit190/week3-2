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
      className={`m-auto max-h-[90dvh] w-[calc(100%-2rem)] overflow-auto rounded-xl border border-divider bg-accent p-6 text-text-primary shadow-xl backdrop:bg-brand/55 ${wide ? 'max-w-3xl' : 'max-w-lg'}`}
      onCancel={(event) => { event.preventDefault(); if (!busy) onClose() }}
    >
      <div className="mb-5 flex items-center justify-between gap-4">
        <h2 id={headingId} className="text-h2 font-semibold">{title}</h2>
        <button type="button" className="button button-outline" aria-label="Close dialog" disabled={busy} onClick={onClose}>
          <CloseIcon aria-hidden="true" focusable="false" className="icon-small" />
        </button>
      </div>
      {children}
    </dialog>
  )
}
