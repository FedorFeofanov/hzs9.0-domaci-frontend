import { useState, type FormEvent } from 'react'
import type { EventCreate, EventResponse } from '../../api/generated'
import { FormError } from './FormError'
import { ImageField } from './ImageField'

interface EventEditorProps {
  initial?: EventResponse
  busy: boolean
  error?: string
  onSave: (event: EventCreate, finished: boolean) => void
  onCancel: () => void
}

export function EventEditor({ initial, busy, error, onSave, onCancel }: EventEditorProps) {
  const [image, setImage] = useState<string | null>(initial?.badge_image_base64 ?? null)
  const [reading, setReading] = useState(false)
  const [validation, setValidation] = useState('')

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const fields = new FormData(event.currentTarget)
    const name = String(fields.get('name')).trim()
    const prize = String(fields.get('prize')).trim()

    if (!name || !prize || (!initial && !image)) {
      setValidation('Enter an event name and a reward, and choose a badge image.')
      return
    }

    setValidation('')
    onSave({ name, prize_name: prize, badge_image_base64: image ?? '' }, fields.has('finished'))
  }

  return (
    <form className="admin-form" onSubmit={submit}>
      <fieldset disabled={busy || reading}>
        <label>Event name
          <input name="name" defaultValue={initial?.name} required maxLength={255} />
        </label>
        <label>Reward name
          <input name="prize" defaultValue={initial?.prize_name} required maxLength={255} />
        </label>
        <ImageField label="Badge image" image={image} onChange={setImage} onReading={setReading} />
        {initial && (
          <label className="admin-checkbox">
            <input type="checkbox" name="finished" defaultChecked={initial.is_finished} />
            Event finished
          </label>
        )}
        <FormError message={validation || error} />
        <div className="admin-actions">
          <button className="action action-primary" type="submit">
            {busy ? 'Saving…' : initial ? 'Save changes' : 'Create event'}
          </button>
          <button className="action action-outline" type="button" onClick={onCancel}>Cancel</button>
        </div>
      </fieldset>
    </form>
  )
}
