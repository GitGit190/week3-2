import { useState } from 'react'
import type { ReactNode } from 'react'
import { apiError } from '../axios/axios'
import Modal from './Modal'

interface Props {
  title: string
  message: ReactNode
  onConfirm: () => Promise<void>
  onClose: () => void
}

export default function DeleteConfirmation({ title, message, onConfirm, onClose }: Props) {
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  async function confirm() {
    setError('')
    setBusy(true)
    try {
      await onConfirm()
      onClose()
    } catch (error) {
      setError(apiError(error, 'Could not complete the deletion. Please try again.'))
      setBusy(false)
    }
  }

  return (
    <Modal title={title} onClose={onClose} busy={busy}>
      <p className="text-body-sm">{message}</p>
      {error && <p role="alert" className="mt-3 text-body-sm text-red-700">{error}</p>}
      <div className="mt-6 form-actions">
        <button type="button" className="button button-outline" disabled={busy} onClick={onClose}>Cancel</button>
        <button type="button" className="button button-primary" disabled={busy} onClick={confirm}>{busy ? 'Deleting…' : title}</button>
      </div>
    </Modal>
  )
}
