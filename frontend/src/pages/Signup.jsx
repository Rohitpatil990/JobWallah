import { useEffect, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { FaEye, FaEyeSlash } from 'react-icons/fa'
import AuthLayout from '../components/AuthLayout.jsx'
import Button from '../components/ui/Button.jsx'
import { useAuthStore } from '../store/auth.store.js'

const Signup = () => {
  const navigate = useNavigate()
  const location = useLocation()
  const [form, setForm] = useState({ name: '', email: '', password: '' })
  const [showPassword, setShowPassword] = useState(false)
  const { loading, err, signup, user } = useAuthStore()
  const destination = location.state?.redirectTo || '/'

  useEffect(() => {
    if (user) navigate(destination, { replace: true })
  }, [destination, navigate, user])

  const handleSubmit = async (event) => {
    event.preventDefault()
    try {
      const signedUp = await signup(form)
      if (signedUp) {
        const state = location.state?.search ? { search: location.state.search } : undefined
        navigate(destination, { replace: true, state })
      }
    } catch {
      return
    }
  }

  return (
    <AuthLayout>
      <div className="auth-form">
        <div className="auth-form__heading">
          <p className="page-eyebrow">Start with a clear plan</p>
          <h1>Create your account</h1>
          <p>Set up your workspace and keep your job search moving.</p>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="auth-form__fields">
            <div>
              <label className="form-label" htmlFor="signup-name">Full name</label>
              <input
                id="signup-name"
                name="name"
                type="text"
                autoComplete="name"
                placeholder="Enter your name"
                className="form-control"
                value={form.name}
                onChange={(event) => setForm({ ...form, name: event.target.value })}
                required
              />
            </div>
            <div>
              <label className="form-label" htmlFor="signup-email">Email address</label>
              <input
                id="signup-email"
                name="email"
                type="email"
                autoComplete="email"
                placeholder="Enter your email"
                className="form-control"
                value={form.email}
                onChange={(event) => setForm({ ...form, email: event.target.value })}
                required
              />
            </div>
            <div>
              <label className="form-label" htmlFor="signup-password">Password</label>
              <div className="auth-form__password">
                <input
                  id="signup-password"
                  name="password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="new-password"
                  placeholder="Create a password"
                  className="form-control"
                  value={form.password}
                  onChange={(event) => setForm({ ...form, password: event.target.value })}
                  required
                />
                <button
                  type="button"
                  className="auth-form__password-toggle"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  onClick={() => setShowPassword(value => !value)}
                >
                  {showPassword ? <FaEyeSlash aria-hidden="true" /> : <FaEye aria-hidden="true" />}
                </button>
              </div>
            </div>
          </div>

          {err && <div className="auth-form__error" role="alert">{err}</div>}

          <Button type="submit" className="auth-form__submit" disabled={loading}>
            {loading ? 'Creating account…' : 'Create account'}
          </Button>
        </form>

        <p className="auth-form__footer">
          Already have an account? <Link to="/login">Sign in</Link>
        </p>
      </div>
    </AuthLayout>
  )
}

export default Signup
