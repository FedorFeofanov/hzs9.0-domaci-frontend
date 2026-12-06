import { useCallback, useState, type FormEvent } from 'react'
import { useLogin, useLoginWithGoogle, useRegister, type AuthResponse } from '../api/generated'
import { loginSchema, registerSchema } from '../utils/formSchemas'
import { useFormValidation } from '../utils/useFormValidation'
import { FormError } from './FormError'
import { GoogleButton } from './GoogleButton'

export function AuthForm({ onAuthenticated }: { onAuthenticated: (response: AuthResponse) => void }) {
  const [creating, setCreating] = useState(false)
  const validation = useFormValidation()
  const login = useLogin({ mutation: { onSuccess: onAuthenticated } })
  const register = useRegister({ mutation: { onSuccess: onAuthenticated } })
  const { mutate: signInWithGoogle, isPending: signingInWithGoogle } = useLoginWithGoogle({
    mutation: { onSuccess: onAuthenticated },
  })
  const busy = login.isPending || register.isPending || signingInWithGoogle
  const onGoogleCredential = useCallback((credential: string) => {
    signInWithGoogle({ data: { credential } })
  }, [signInWithGoogle])

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const fields = Object.fromEntries(new FormData(event.currentTarget))

    if (creating) {
      const result = validation.validate(registerSchema, fields)
      if (result.success) register.mutate({ data: result.data })
    } else {
      const result = validation.validate(loginSchema, fields)
      if (result.success) login.mutate({ data: result.data })
    }
  }

  const username = validation.field('username')
  const email = validation.field('email')
  const password = validation.field('password')

  return (
    <section className={creating ? 'auth-panel' : 'auth-panel auth-panel-sign-in'} aria-labelledby="auth-title">
      <h2 id="auth-title">{creating ? 'Create an account' : 'Sign in'}</h2>
      <p>Save your answers and collect your event badges.</p>
      <form noValidate onSubmit={submit}>
        <fieldset disabled={busy}>
          {creating && (
            <div className="form-field">
              <label>Username
                <input name="username" required autoComplete="username" {...username.input} />
              </label>
              <FormError {...username.error} />
            </div>
          )}
          <div className="form-field">
            <label>Email
              <input name="email" type="email" required autoComplete="email" {...email.input} />
            </label>
            <FormError {...email.error} />
          </div>
          <div className="form-field">
            <label>Password
              <input name="password" type="password" required
                autoComplete={creating ? 'new-password' : 'current-password'} {...password.input} />
            </label>
            <FormError {...password.error} />
          </div>
          <button className="action action-primary" type="submit">
            {busy ? 'Please wait…' : creating ? 'Create account' : 'Sign in'}
          </button>
        </fieldset>
      </form>
      <div inert={busy}><GoogleButton onCredential={onGoogleCredential} /></div>
      <button className="text-button" type="button" disabled={busy} onClick={() => { validation.clear(); setCreating(!creating) }}>
        {creating ? 'Already have an account? Sign in' : 'New to Zevaki? Create an account'}
      </button>
    </section>
  )
}
