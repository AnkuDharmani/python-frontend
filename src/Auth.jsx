import { useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { api } from './api'

function AuthForm({ title, fields, action, onSubmit, children }) {
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [busy, setBusy] = useState(false)
  async function submit(e) {
    e.preventDefault()
    setError(''); setNotice(''); setBusy(true)
    try {
      setNotice(await onSubmit(Object.fromEntries(new FormData(e.target))) || '')
    } catch (err) { setError(err.message) }
    setBusy(false)
  }
  return (
    <div className="auth">
      <form onSubmit={submit}>
        <h1>{title}</h1>
        {fields.map(([name, label, type, min]) => (
          <label key={name}>{label}<input name={name} type={type} minLength={min} required /></label>
        ))}
        {error && <p className="error" role="alert">{error}</p>}
        {notice && <p className="notice" role="status">{notice}</p>}
        <button disabled={busy}>{busy ? 'Please wait…' : action}</button>
        {children}
      </form>
    </div>
  )
}

const email = ['email', 'Email', 'email']

async function enter(path, body) {
  const data = await api(path, { method: 'POST', body })
  localStorage.setItem('token', data.token)
  window.location.assign('/dashboard')
}

export const Login = () => (
  <AuthForm title="Log in" action="Log in" fields={[email, ['password', 'Password', 'password']]}
    onSubmit={b => enter('/login', b)}>
    <p><Link to="/forgot-password">Forgot password?</Link></p>
    <p>New here? <Link to="/signup">Create an account</Link></p>
  </AuthForm>
)

export const Signup = () => (
  <AuthForm title="Create an account" action="Sign up"
    fields={[['name', 'Name', 'text'], email, ['password', 'Password (8+ characters)', 'password', 8]]}
    onSubmit={b => enter('/register', b)}>
    <p>Have an account? <Link to="/login">Log in</Link></p>
  </AuthForm>
)

export const Forgot = () => (
  <AuthForm title="Forgot password" action="Send reset link" fields={[email]}
    onSubmit={async b => (await api('/forgot-password', { method: 'POST', body: b })).message}>
    <p><Link to="/login">Back to log in</Link></p>
  </AuthForm>
)

export function Reset() {
  const [params] = useSearchParams()
  return (
    <AuthForm title="Set a new password" action="Save password"
      fields={[['password', 'New password', 'password', 8], ['confirm', 'Confirm password', 'password', 8]]}
      onSubmit={async ({ password, confirm }) => {
        if (password !== confirm) throw new Error('The passwords do not match.')
        const body = { password, token: params.get('token') || '', email: params.get('email') || '' }
        const data = await api('/reset-password', { method: 'POST', body })
        localStorage.removeItem('token')
        return data.message
      }}>
      <p><a href="/login">Go to log in</a></p>
    </AuthForm>
  )
}
