import { useState, type FormEvent } from 'react'
import type { EventCreate, EventResponse } from '../../api/generated'
import { eventSchema, newEventSchema } from '../../utils/formSchemas'
import { useFormValidation } from '../../utils/useFormValidation'
import { FormError } from '../FormError'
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
  const validation = useFormValidation()

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const fields = new FormData(event.currentTarget)
    const result = validation.validate(initial ? eventSchema : newEventSchema, {
      name: fields.get('name'),
      prize_name: fields.get('prize'),
      badge_image_base64: image ?? '',
      is_finished: fields.has('finished'),
    })
    if (!result.success) return

    const { is_finished, ...data } = result.data
    onSave(data, is_finished)
  }

  const name = validation.field('name')
  const reward = validation.field('prize_name')

  return (
    <form className="admin-form" noValidate onSubmit={submit}>
      <fieldset disabled={busy || reading}>
        <div className="form-field">
          <label>Event name
            <input name="name" defaultValue={initial?.name} required {...name.input} />
          </label>
          <FormError {...name.error} />
        </div>
        <div className="form-field">
          <label>Reward name
            <input name="prize" defaultValue={initial?.prize_name} required {...reward.input} />
          </label>
          <FormError {...reward.error} />
        </div>
        <ImageField label="Badge image" image={image}
          validationError={validation.field('badge_image_base64').error.message}
          onChange={(value) => { setImage(value); validation.clear('badge_image_base64') }}
          onReading={setReading} />
        {initial && (
          <label className="admin-checkbox">
            <input type="checkbox" name="finished" defaultChecked={initial.is_finished} />
            Event finished
          </label>
        )}
        <FormError message={error} />
        <div className="admin-actions">
          <button className={initial ? 'action action-primary' : 'action action-admin-create'} type="submit">
            {busy ? 'Saving…' : initial ? 'Save changes' : 'Create event'}
          </button>
          <button className="action action-outline" type="button" onClick={onCancel}>Cancel</button>
        </div>
      </fieldset>
    </form>
  )
}
