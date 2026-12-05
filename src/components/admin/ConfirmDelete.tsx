import { useEffect, useRef } from 'react'
import { FormError } from '../FormError'

interface ConfirmDeleteProps {
  title: string
  description: string
  busy: boolean
  error?: string
  onCancel: () => void
  onConfirm: () => void
}

export function ConfirmDelete({ title, description, busy, error, onCancel, onConfirm }: ConfirmDeleteProps) {
  const dialog = useRef<HTMLDialogElement>(null)

  useEffect(() => {
    const element = dialog.current
    element?.showModal()
    return () => element?.close()
  }, [])

  return (
    <dialog
      ref={dialog}
      className="admin-dialog"
      aria-labelledby="admin-delete-title"
      aria-describedby="admin-delete-description"
      onCancel={(event) => {
        event.preventDefault()
        if (!busy) onCancel()
      }}
    >
      <h2 id="admin-delete-title">{title}</h2>
      <p id="admin-delete-description">{description}</p>
      <FormError message={error} />
      <div className="admin-actions">
        <button className="action action-outline" type="button" onClick={onCancel} disabled={busy}>Cancel</button>
        <button className="action action-danger" type="button" onClick={onConfirm} disabled={busy}>
          {busy ? 'Deleting…' : 'Delete'}
        </button>
      </div>
    </dialog>
  )
}
