import { useId, useRef, useState, type ChangeEvent } from 'react'
import { imageSource } from '../../utils/image'
import { imageFileSchema } from '../../utils/formSchemas'
import { FormError } from '../FormError'

interface ImageFieldProps {
  label: string
  image: string | null
  removable?: boolean
  validationError?: string
  onChange: (image: string | null) => void
  onReading: (reading: boolean) => void
}

export function ImageField({ label, image, removable, validationError, onChange, onReading }: ImageFieldProps) {
  const inputId = useId()
  const input = useRef<HTMLInputElement>(null)
  const [error, setError] = useState('')
  const message = error || validationError
  const errorId = inputId + '-error'

  function selectImage(event: ChangeEvent<HTMLInputElement>) {
    const picker = event.currentTarget
    const file = picker.files?.[0]
    if (!file) return

    setError('')
    const result = imageFileSchema.safeParse(file)
    if (!result.success) {
      picker.value = ''
      setError(result.error.issues[0].message)
      return
    }

    function reportUnreadableImage() {
      picker.value = ''
      setError('We couldn’t open the image.')
      onReading(false)
    }

    const reader = new FileReader()
    reader.onload = async () => {
      if (typeof reader.result !== 'string') {
        reportUnreadableImage()
        return
      }

      const preview = new Image()
      preview.src = reader.result
      try {
        await preview.decode()
      } catch {
        reportUnreadableImage()
        return
      }

      onChange(reader.result)
      onReading(false)
    }
    reader.onerror = reportUnreadableImage
    reader.onabort = reportUnreadableImage
    onReading(true)
    reader.readAsDataURL(result.data)
  }

  function removeImage() {
    if (input.current) input.current.value = ''
    setError('')
    onChange(null)
  }

  return (
    <div className="admin-image-field">
      <label htmlFor={inputId}>
        {label}
        <input ref={input} id={inputId} type="file" accept="image/*" onChange={selectImage}
          aria-invalid={message ? true : undefined} aria-describedby={message ? errorId : undefined} />
      </label>
      {image && (
        <div className="admin-image-preview">
          <img src={imageSource(image)} alt="" />
          {removable && <button className="text-button" type="button" onClick={removeImage}>Remove image</button>}
        </div>
      )}
      <FormError id={errorId} message={message} />
    </div>
  )
}
