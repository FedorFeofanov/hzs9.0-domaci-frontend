import { useCallback, useState, type FormEvent } from 'react'
import { useLogin, useLoginWithGoogle, useRegister, type AuthResponse } from '../api/generated'
import { GoogleButton } from './GoogleButton'

export function AuthForm({ onAuthenticated }: { onAuthenticated: (response: AuthResponse) => void }) {
  const [creating, setCreating] = useState(false)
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
    const data = new FormData(event.currentTarget)
    const email = String(data.get('email')).trim()
    const password = String(data.get('password'))

    if (creating) {
      register.mutate({ data: { username: String(data.get('username')).trim(), email, password } })
    } else {
      login.mutate({ data: { email, password } })
    }
  }

  return (
    <section className="auth-panel" aria-labelledby="auth-title">
      <h2 id="auth-title">{creating ? 'Create an account' : 'Sign in'}</h2>
      <p>Save your answers and collect your event badges.</p>
      <form onSubmit={submit}>
        <fieldset disabled={busy}>
          {creating && (
            <label>Username
              <input name="username" required minLength={3} maxLength={50} autoComplete="username" />
            </label>
          )}
          <label>Email
            <input name="email" type="email" required maxLength={255} autoComplete="email" />
          </label>
          <label>Password
            <input name="password" type="password" required minLength={creating ? 6 : undefined}
              maxLength={creating ? 72 : undefined} autoComplete={creating ? 'new-password' : 'current-password'} />
          </label>
          <button className="action action-primary" type="submit">
            {busy ? 'Please wait…' : creating ? 'Create account' : 'Sign in'}
          </button>
        </fieldset>
      </form>
      <div inert={busy}><GoogleButton onCredential={onGoogleCredential} /></div>
      <button className="text-button" type="button" disabled={busy} onClick={() => setCreating(!creating)}>
        {creating ? 'Already have an account? Sign in' : 'New to Zevaki? Create an account'}
      </button>
    </section>
  )
}
