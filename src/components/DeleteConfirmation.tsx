import { useTranslation } from 'react-i18next'
import { useState } from 'react'
import type { ReactNode } from 'react'
import Modal from './Modal'

interface Props {
  title: string
  message: ReactNode
  onConfirm: () => Promise<void>
  onClose: () => void
}

export default function DeleteConfirmation({ title, message, onConfirm, onClose }: Props) {
  const { t } = useTranslation('common')
  const [failed, setFailed] = useState(false)
  const [busy, setBusy] = useState(false)

  async function confirm() {
    setFailed(false)
    setBusy(true)
    try {
      await onConfirm()
      onClose()
    } catch {
      setFailed(true)
      setBusy(false)
    }
  }

  return (
    <Modal title={title} onClose={onClose} busy={busy}>
      <p className="text-body-sm">{message}</p>
      {failed && <p role="alert" className="mt-3 text-body-sm text-red-700">{t('errors.delete')}</p>}
      <div className="mt-6 form-actions">
        <button type="button" className="button button-outline" disabled={busy} onClick={onClose}>{t('actions.cancel')}</button>
        <button type="button" className="button button-primary" disabled={busy} onClick={confirm}>{busy ? t('actions.deleting') : title}</button>
      </div>
    </Modal>
  )
}
