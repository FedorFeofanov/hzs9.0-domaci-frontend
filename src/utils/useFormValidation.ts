import { useCallback, useId, useState } from 'react'
import type { ZodType } from 'zod'

export function useFormValidation() {
  const id = useId()
  const [errors, setErrors] = useState<Record<string, string>>({})

  function validate<T>(schema: ZodType<T>, input: unknown) {
    const result = schema.safeParse(input)
    const nextErrors: Record<string, string> = {}
    if (!result.success) {
      for (const issue of result.error.issues) {
        const field = issue.path.join('.')
        nextErrors[field] ??= issue.message
      }
    }
    setErrors(nextErrors)
    return result
  }

  const clear = useCallback((name?: string) => {
    if (name === undefined) {
      setErrors({})
      return
    }

    setErrors((current) => {
      const matching = Object.keys(current).filter((field) => field === name || field.startsWith(name + '.'))
      if (matching.length === 0) return current

      const next = { ...current }
      for (const field of matching) delete next[field]
      return next
    })
  }, [])

  function field(name: string) {
    const message = errors[name]
    const errorId = id + '-' + name
    return {
      input: {
        'aria-invalid': message ? true : undefined,
        'aria-describedby': message ? errorId : undefined,
        onChange: () => clear(name),
      },
      error: { id: errorId, message },
    }
  }

  return { validate, clear, field }
}
