import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { supabase } from '../supabaseClient'

export default function AuthPage({ register = false }) {
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [message, setMessage] = useState('')
  const [busy, setBusy] = useState(false)
  async function submit(event) {
    event.preventDefault()
    setBusy(true)
    setMessage('')
    try {
      const credentials = { email: email.trim(), password }
      const { data, error } = register
        ? await supabase.auth.signUp(credentials)
        : await supabase.auth.signInWithPassword(credentials)
      if (error) throw error
      if (data.session) navigate('/shops')
      else setMessage('Проверьте почту для подтверждения регистрации.')
    } catch (error) {
      setMessage(error.message)
    } finally {
      setBusy(false)
    }
  }
  return (
    <main className="page">
      <section className="form-section db-form">
        <h2>{register ? 'Регистрация' : 'Вход'}</h2>
        <form onSubmit={submit}>
          <div className="form-field">
            <label htmlFor="auth-email">Электронная почта</label>
            <input id="auth-email" type="email" autoComplete="email" required value={email} onChange={event => setEmail(event.target.value)} />
          </div>
          <div className="form-field">
            <label htmlFor="auth-password">Пароль</label>
            <input id="auth-password" type="password" autoComplete={register ? 'new-password' : 'current-password'} required value={password} onChange={event => setPassword(event.target.value)} />
          </div>
          <div className="form-buttons">
            <button className="btn" disabled={busy}>{register ? 'Зарегистрироваться' : 'Войти'}</button>
            <Link className="btn btn-reset" to={register ? '/login' : '/register'}>
              {register ? 'Уже есть аккаунт' : 'Создать аккаунт'}
            </Link>
          </div>
        </form>
        <p role="status">{message}</p>
      </section>
    </main>
  )
}
