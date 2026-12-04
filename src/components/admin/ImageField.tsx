import { useId, useRef, useState, type ChangeEvent } from 'react'
import { imageSource } from '../../utils/image'
import { FormError } from './FormError'

interface ImageFieldProps {
  label: string
  image: string | null
  removable?: boolean
  onChange: (image: string | null) => void
  onReading: (reading: boolean) => void
}

export function ImageField({ label, image, removable, onChange, onReading }: ImageFieldProps) {
  const inputId = useId()
  const input = useRef<HTMLInputElement>(null)
  const [error, setError] = useState('')

  function selectImage(event: ChangeEvent<HTMLInputElement>) {
    const picker = event.currentTarget
    const file = picker.files?.[0]
    if (!file) return

    setError('')
    if (!file.type.startsWith('image/')) {
      picker.value = ''
      setError('Choose an image file.')
      return
    }

    onReading(true)
    const reader = new FileReader()
    reader.onload = () => {
      if (typeof reader.result === 'string') onChange(reader.result)
      else setError('We couldn’t open the image.')
    }
    reader.onerror = () => {
      picker.value = ''
      setError('We couldn’t open the image.')
    }
    reader.onloadend = () => onReading(false)
    reader.readAsDataURL(file)
  }

  function removeImage() {
    if (input.current) input.current.value = ''
    onChange(null)
  }

  return (
    <div className="admin-image-field">
      <label htmlFor={inputId}>
        {label}
        <input ref={input} id={inputId} type="file" accept="image/*" onChange={selectImage} />
      </label>
      {image && (
        <div className="admin-image-preview">
          <img src={imageSource(image)} alt="" />
          {removable && <button className="text-button" type="button" onClick={removeImage}>Remove image</button>}
        </div>
      )}
      <FormError message={error} />
    </div>
  )
}
