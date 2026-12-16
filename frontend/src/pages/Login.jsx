import { useEffect, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { FaEye, FaEyeSlash } from 'react-icons/fa'
import AuthLayout from '../components/AuthLayout.jsx'
import Button from '../components/ui/Button.jsx'
import { useAuthStore } from '../store/auth.store.js'

const Login = () => {
  const navigate = useNavigate()
  const location = useLocation()
  const [form, setForm] = useState({ email: '', password: '' })
  const [showPassword, setShowPassword] = useState(false)
  const { loading, err, login, user } = useAuthStore()
  const destination = location.state?.redirectTo || location.state?.from?.pathname || '/'

  useEffect(() => {
    if (user) navigate(destination, { replace: true })
  }, [destination, navigate, user])

  const handleSubmit = async (event) => {
    event.preventDefault()
    try {
      const signedIn = await login(form)
      if (signedIn) {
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
          <p className="page-eyebrow">Welcome back</p>
          <h1>Sign in to JobWallah</h1>
          <p>Pick up where you left off in your career workspace.</p>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="auth-form__fields">
            <div>
              <label className="form-label" htmlFor="login-email">Email address</label>
              <input
                id="login-email"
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
              <label className="form-label" htmlFor="login-password">Password</label>
              <div className="auth-form__password">
                <input
                  id="login-password"
                  name="password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  placeholder="Enter your password"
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
            {loading ? 'Signing in…' : 'Sign in'}
          </Button>
        </form>

        <p className="auth-form__footer">
          New to JobWallah? <Link to="/signup">Create an account</Link>
        </p>
      </div>
    </AuthLayout>
  )
}

export default Login
