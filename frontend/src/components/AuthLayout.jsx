import { createElement } from 'react'
import { Link } from 'react-router-dom'
import jobWallahLogo from '../assets/logo2.png'
import { FaFileAlt, FaSearch, FaChartLine } from 'react-icons/fa'

const features = [
  { icon: FaFileAlt, label: 'Build and export a resume' },
  { icon: FaSearch, label: 'Explore job listings' },
  { icon: FaChartLine, label: 'Track your applications' }
]

const AuthLayout = ({ children }) => (
  <main className="auth-page">
    <div className="auth-layout">
      <aside className="auth-aside">
        <Link to="/" className="brand-lockup" aria-label="JobWallah home">
          <img src={jobWallahLogo} alt="JobWallah" className="brand-lockup__image" />
        </Link>

        <div className="auth-aside__content">
          <p className="auth-aside__kicker">Your career workspace</p>
          <h2 className="auth-aside__title">Make your next move with clarity.</h2>
          <p className="auth-aside__description">
            Keep the practical parts of your job search together, from your resume to your follow-ups.
          </p>
          <div className="auth-aside__features">
            {features.map(({ icon, label }) => (
              <div className="auth-aside__feature" key={label}>
                {createElement(icon, { 'aria-hidden': true })}
                <span>{label}</span>
              </div>
            ))}
          </div>
        </div>

        <p className="auth-aside__footnote">A focused space for your next opportunity.</p>
      </aside>
      <section className="auth-panel">{children}</section>
    </div>
  </main>
)

export default AuthLayout
