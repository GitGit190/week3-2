import { useTranslation } from 'react-i18next'
import { useState } from 'react'
import type { ReactNode } from 'react'
import * as Dialog from '@radix-ui/react-dialog'
import CloseIcon from '@/assets/close.svg?react'

interface Props {
  title: string
  children: ReactNode
  onClose: () => void
  wide?: boolean
  busy?: boolean
}

export default function Modal({ title, children, onClose, wide = false, busy = false }: Props) {
  const { t } = useTranslation('common')
  const [opener] = useState(() => document.activeElement)

  return (
    <Dialog.Root open onOpenChange={open => { if (!open && !busy) onClose() }}>
      <Dialog.Portal container={opener?.closest<HTMLElement>('.app-theme')}>
        <Dialog.Overlay className="fixed inset-0 z-40 bg-brand/55" />
        <Dialog.Content
          aria-describedby={undefined}
          className={`fixed top-1/2 left-1/2 z-50 flex max-h-[90dvh] w-[calc(100%-2rem)] -translate-x-1/2 -translate-y-1/2 flex-col overflow-hidden rounded-xl border border-divider bg-accent text-text-primary shadow-xl ${wide ? 'max-w-3xl' : 'max-w-lg'}`}
          onPointerDownOutside={event => event.preventDefault()}
          onEscapeKeyDown={event => { if (busy) event.preventDefault() }}
          onCloseAutoFocus={event => {
            if (opener instanceof HTMLElement && opener.isConnected) {
              event.preventDefault()
              opener.focus({ preventScroll: true })
            }
          }}
        >
          <div className="relative z-10 flex shrink-0 items-start justify-between gap-4 px-6 pt-6 pb-5">
            <Dialog.Title className="text-h2 font-semibold">{title}</Dialog.Title>
            <Dialog.Close type="button" className="button button-outline shrink-0 shadow-md shadow-brand/25" aria-label={t('actions.closeDialog')} disabled={busy}>
              <CloseIcon aria-hidden="true" focusable="false" className="icon-small" />
            </Dialog.Close>
          </div>
          <div className="min-h-0 overflow-auto px-6 pb-6">{children}</div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  )
}
