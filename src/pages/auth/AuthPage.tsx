import { useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { Eye, EyeOff } from 'lucide-react'
import { adminApi, patientsApi } from '../../services/api'
import { useAuth } from '../../auth/useAuth'
import type { Session } from '../../services/session'
import './AuthPage.css'

type Mode = 'login' | 'create'

// One sign-in for patients and admins: try the admin account first, so an admin
// who also has a patient account signs in as admin. Fall back to the patient
// account only if the admin login is rejected.
async function signIn(email: string, password: string): Promise<Session> {
  try {
    const a = await adminApi.login(email, password)
    return { token: a.token, role: 'admin', email: a.email }
  } catch (err) {
    if ((err as { status?: number }).status !== 401) throw err
  }
  const r = await patientsApi.login({ email, password })
  return { token: r.token, role: 'patient', email: r.email, name: r.name }
}

function messageFor(err: unknown): string {
  const status = (err as { status?: number })?.status
  if (status === 401) return 'Incorrect email or password.'
  if (status === 409) return 'An account with this email already exists. Please log in.'
  if (status === 429) return 'Too many attempts. Please try again in 15 minutes.'
  if (status === 400) return (err as Error).message.replace(/^API 400: /, '') || 'Please check your details.'
  if (status === undefined) return 'Could not reach the server. Check your connection and try again.'
  return 'Something went wrong. Please try again.'
}

export default function AuthPage() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const [mode, setMode] = useState<Mode>('login')
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  function switchMode(next: Mode) {
    setMode(next)
    setError(null)
  }

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    if (!email.trim() || !password || (mode === 'create' && !name.trim())) {
      setError('Please fill in all the fields.')
      return
    }

    setLoading(true)
    setError(null)
    try {
      if (mode === 'login') {
        login(await signIn(email.trim(), password))
      } else {
        const r = await patientsApi.register({ name: name.trim(), email: email.trim(), password })
        login({ token: r.token, role: 'patient', email: r.email, name: r.name })
      }
      setPassword('')
      navigate('/', { replace: true })
    } catch (err) {
      setError(messageFor(err))
    } finally {
      setLoading(false)
    }
  }

  return (
    <section className="auth">
      <div className="auth__card">
        <div className="auth__tabs" role="tablist">
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'login'}
            className={`auth__tab ${mode === 'login' ? 'auth__tab--active' : ''}`}
            onClick={() => switchMode('login')}
          >
            Log in
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'create'}
            className={`auth__tab ${mode === 'create' ? 'auth__tab--active' : ''}`}
            onClick={() => switchMode('create')}
          >
            Create account
          </button>
        </div>

        <form className="auth__form" onSubmit={handleSubmit} noValidate>
          {mode === 'create' && (
            <label className="auth__field">
              <span>Full name</span>
              <input
                autoComplete="name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                disabled={loading}
              />
            </label>
          )}

          <label className="auth__field">
            <span>Email</span>
            <input
              type="email"
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              disabled={loading}
            />
          </label>

          <div className="auth__field">
            <label htmlFor="auth-password">Password</label>
            <div className="auth__password">
              <input
                id="auth-password"
                type={showPassword ? 'text' : 'password'}
                autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                disabled={loading}
              />
              <button
                type="button"
                className="auth__toggle"
                onClick={() => setShowPassword((v) => !v)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                aria-pressed={showPassword}
                disabled={loading}
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
            {mode === 'create' && <small className="auth__hint">At least 8 characters.</small>}
          </div>

          <button type="submit" className="auth__submit" disabled={loading}>
            {loading
              ? 'Please wait…'
              : mode === 'login'
                ? 'Log in'
                : 'Create account'}
          </button>

          <p className="auth__status" role="alert">
            {error ?? ''}
          </p>
        </form>

        <div className="auth__divider" aria-hidden="true">
          <span>or</span>
        </div>

        <button
          type="button"
          className="auth__google"
          disabled
          title="Google sign-in is not set up yet"
        >
          Sign in with Google (coming soon)
        </button>
      </div>
    </section>
  )
}
