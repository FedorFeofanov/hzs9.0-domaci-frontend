import { useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { useLogin } from '../api/generated'
import { tokenStorage } from '../utils/token'
import { ROUTES } from '../constants/routes'

export function Login() {
  const [nickname, setNickname] = useState('')
  const [password, setPassword] = useState('')


  const navigate = useNavigate()
  const login = useLogin({
    mutation: {
      onSuccess: (data) => {
        tokenStorage.set(data.token)
        navigate(ROUTES.HOME)
      },
    },
  })

  const onSubmit = (e: FormEvent) => {
    e.preventDefault()
    login.mutate({data: {nickname: nickname, password: password}})
    console.log({ nickname, password })
  }

  return (
    <form onSubmit={onSubmit} style={{ maxWidth: 320, margin: '80px auto', display: 'grid', gap: 12 }}>
      <h1>Вход</h1>
      <input
        placeholder="Никнейм"
        value={nickname}
        onChange={(e) => setNickname(e.target.value)}
        autoComplete="username"
        required
      />
      <input
        type="password"
        placeholder="Пароль"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        autoComplete="current-password"
        required
      />
      <button type="submit" disabled={login.isPending}>Войти</button>
    </form>
  )
}