import { useCallback, useMemo, useRef, useState, type FormEvent } from 'react'
import type { Coordinates, QuestionCardCreate, QuestionCardResponse } from '../../api/generated'
import { CardLocationPicker } from './CardLocationPicker'
import { cardSchema } from '../../utils/formSchemas'
import { useFormValidation } from '../../utils/useFormValidation'
import { FormError } from '../FormError'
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
  const { clear, field, validate } = useFormValidation()
  const selectLocation = useCallback((value: Coordinates) => {
    setCoordinates(value)
    clear('coordinates')
  }, [clear])

  function addChoice() {
    const key = nextKey.current++
    setChoices([...choices, { key, text: '' }])
  }

  function removeChoice(key: number) {
    if (choices.length <= 2) return
    const remaining = choices.filter((choice) => choice.key !== key)
    setChoices(remaining)
    clear('options')
    if (correct === key) setCorrect(remaining[0].key)
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const fields = new FormData(event.currentTarget)
    const result = validate(cardSchema, {
      coordinates,
      picture_base64: image,
      fact_text: fields.get('fact'),
      question_text: fields.get('question'),
      options: choices.map(({ key, text }) => ({ text, is_correct: key === correct })),
    })
    if (result.success) onSave(result.data)
  }

  const locationError = field('coordinates').error.message
    ?? field('coordinates.lat').error.message
    ?? field('coordinates.lng').error.message
  const fact = field('fact_text')
  const question = field('question_text')
  const correctAnswer = field('options.correct')

  return (
    <form className="admin-form" noValidate onSubmit={submit}>
      <fieldset disabled={busy || reading}>
        <CardLocationPicker
          value={coordinates}
          otherStops={otherStops}
          disabled={busy || reading}
          onChange={selectLocation}
        />
        <FormError message={locationError && (coordinates ? 'Choose valid card coordinates.' : locationError)} />
        <ImageField label="Card image" image={image} removable onChange={setImage} onReading={setReading} />
        <div className="form-field">
          <label>Fact text
            <textarea name="fact" rows={5} defaultValue={initial?.fact_text} {...fact.input} />
          </label>
          <FormError {...fact.error} />
        </div>
        <div className="form-field">
          <label>Question text
            <textarea name="question" rows={2} defaultValue={initial?.question_text} required {...question.input} />
          </label>
          <FormError {...question.error} />
        </div>

        <fieldset className="admin-options">
          <legend>Answer options</legend>
          {choices.map((choice, index) => {
            const answer = field('options.' + index + '.text')
            return (
              <div className="admin-option" key={choice.key}>
                <label>Answer {index + 1}
                  <input
                    value={choice.text}
                    required
                    {...answer.input}
                    onChange={(event) => {
                      const text = event.target.value
                      setChoices(choices.map((item) => item.key === choice.key ? { ...item, text } : item))
                      answer.input.onChange()
                    }}
                  />
                </label>
                <label className="admin-checkbox">
                  <input type="radio" name="correct" checked={correct === choice.key}
                    aria-label={'Mark answer ' + (index + 1) + ' as correct'}
                    {...correctAnswer.input}
                    onChange={() => { setCorrect(choice.key); correctAnswer.input.onChange() }} />
                  Correct
                </label>
                <button className="text-button" type="button" aria-label={'Remove answer ' + (index + 1)}
                  disabled={choices.length <= 2} onClick={() => removeChoice(choice.key)}>Remove</button>
                <FormError {...answer.error} />
              </div>
            )
          })}
          <FormError {...field('options').error} />
          <FormError {...correctAnswer.error} />
          <button className="action action-outline" type="button" onClick={addChoice}>Add answer</button>
        </fieldset>
        <FormError message={error} />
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
