import { useMemo, useRef, useState, type FormEvent } from 'react'
import type { Coordinates, QuestionCardCreate, QuestionCardResponse } from '../../api/generated'
import { CardLocationPicker } from './CardLocationPicker'
import { FormError } from './FormError'
import { ImageField } from './ImageField'

interface CardEditorProps {
  initial?: QuestionCardResponse
  eventCards: QuestionCardResponse[]
  busy: boolean
  error?: string
  onSave: (data: QuestionCardCreate) => void
  onCancel: () => void
}

export function CardEditor({ initial, eventCards, busy, error, onSave, onCancel }: CardEditorProps) {
  const cardId = initial?.id
  const otherStops = useMemo(() => eventCards.filter((card) => card.id !== cardId)
    .map((card) => card.coordinates), [eventCards, cardId])
  const [coordinates, setCoordinates] = useState<Coordinates | null>(initial?.coordinates ?? null)
  const [choices, setChoices] = useState(() => (
    initial?.answer_options.map((option, index) => ({ key: index + 1, text: option.text }))
    ?? [{ key: 1, text: '' }, { key: 2, text: '' }]
  ))
  const [correct, setCorrect] = useState(() => Math.max(1, (initial?.answer_options.findIndex((option) => option.is_correct) ?? -1) + 1))
  const nextKey = useRef(choices.length + 1)
  const [image, setImage] = useState(initial?.picture_base64 ?? null)
  const [reading, setReading] = useState(false)
  const [validation, setValidation] = useState('')

  function addChoice() {
    const key = nextKey.current++
    setChoices([...choices, { key, text: '' }])
  }

  function removeChoice(key: number) {
    if (choices.length <= 2) return
    const remaining = choices.filter((choice) => choice.key !== key)
    setChoices(remaining)
    if (correct === key) setCorrect(remaining[0].key)
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const fields = new FormData(event.currentTarget)
    const question = String(fields.get('question')).trim()
    const options = choices.map(({ key, text }) => ({ text: text.trim(), is_correct: key === correct }))
    if (!question || options.some((option) => !option.text)) {
      setValidation('Enter a question and text for each answer.')
      return
    }
    if (options.length < 2 || !options.some((option) => option.is_correct)) {
      setValidation('Enter at least two answers and mark the correct one.')
      return
    }

    if (!coordinates) {
      setValidation('Drop a pin on the map to set the card location.')
      return
    }

    setValidation('')
    onSave({
      question_text: question,
      fact_text: String(fields.get('fact')),
      picture_base64: image,
      coordinates,
      options,
    })
  }

  return (
    <form className="admin-form" onSubmit={submit}>
      <fieldset disabled={busy || reading}>
        <CardLocationPicker
          value={coordinates}
          otherStops={otherStops}
          disabled={busy || reading}
          onChange={setCoordinates}
        />
        <ImageField label="Card image" image={image} removable onChange={setImage} onReading={setReading} />
        <label>Fact text
          <textarea name="fact" rows={5} defaultValue={initial?.fact_text} />
        </label>
        <label>Question text
          <textarea name="question" rows={2} defaultValue={initial?.question_text} required />
        </label>

        <fieldset className="admin-options">
          <legend>Answer options</legend>
          {choices.map((choice, index) => (
            <div className="admin-option" key={choice.key}>
              <label>Answer {index + 1}
                <input
                  value={choice.text}
                  onChange={(event) => setChoices(choices.map((item) =>
                    item.key === choice.key ? { ...item, text: event.target.value } : item,
                  ))}
                  required
                />
              </label>
              <label className="admin-checkbox">
                <input type="radio" name="correct" checked={correct === choice.key}
                  aria-label={'Mark answer ' + (index + 1) + ' as correct'}
                  onChange={() => setCorrect(choice.key)} />
                Correct
              </label>
              <button className="text-button" type="button" aria-label={'Remove answer ' + (index + 1)}
                disabled={choices.length <= 2} onClick={() => removeChoice(choice.key)}>Remove</button>
            </div>
          ))}
          <button className="action action-outline" type="button" onClick={addChoice}>Add answer</button>
        </fieldset>
        <FormError message={validation || error} />
        <div className="admin-actions">
          <button className="action action-primary" type="submit">
            {busy ? 'Saving…' : initial ? 'Save question card' : 'Create question card'}
          </button>
          <button className="action action-outline" type="button" onClick={onCancel}>Cancel</button>
        </div>
      </fieldset>
    </form>
  )
}
