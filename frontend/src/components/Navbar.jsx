import { createElement, useEffect, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import jobWallahLogo from '../assets/logo2.png'
import {
  FaBriefcase,
  FaChartLine,
  FaChevronDown,
  FaFileAlt,
  FaSearch,
  FaRobot,
  FaUser,
  FaBars,
  FaTimes
} from 'react-icons/fa'
import { useAuthStore } from '../store/auth.store.js'
import Button from './ui/Button.jsx'

const featureLinks = [
  { name: 'Resume Builder', path: '/resume', icon: FaFileAlt },
  { name: 'AI Analysis', path: '/analysis', icon: FaRobot },
  { name: 'Applications', path: '/applications', icon: FaBriefcase },
  { name: 'Job Search', path: '/job-search', icon: FaSearch }
]

const Navbar = () => {
  const { user, logout } = useAuthStore()
  const location = useLocation()
  const [featuresOpen, setFeaturesOpen] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)

  useEffect(() => {
    queueMicrotask(() => {
      setFeaturesOpen(false)
      setMobileOpen(false)
    })
  }, [location.pathname])

  const handleLogout = async () => {
    try {
      await logout()
    } catch (error) {
      console.error('Logout error:', error)
    }
  }

  const routeFor = (path) => user ? path : '/login'

  return (
    <header className="site-navbar">
      <div className="site-navbar__inner">
        <Link to="/" className="brand-lockup" aria-label="JobWallah home">
          <img src={jobWallahLogo} alt="JobWallah" className="brand-lockup__image" />
        </Link>

        <button
          type="button"
          className="site-nav__toggle"
          aria-label={mobileOpen ? 'Close navigation' : 'Open navigation'}
          aria-expanded={mobileOpen}
          onClick={() => setMobileOpen(open => !open)}
        >
          {mobileOpen ? <FaTimes aria-hidden="true" /> : <FaBars aria-hidden="true" />}
        </button>

        <nav className={`site-nav__links ${mobileOpen ? 'is-open' : ''}`} aria-label="Main navigation">
          <Link
            to={user ? '/profile' : '/'}
            className={`site-nav__link ${location.pathname === (user ? '/profile' : '/') ? 'is-active' : ''}`}
          >
            <FaChartLine aria-hidden="true" />
            Overview
          </Link>

          <div className="site-nav__feature-menu">
            <button
              type="button"
              className="site-nav__menu-button"
              aria-expanded={featuresOpen}
              onClick={() => setFeaturesOpen(open => !open)}
            >
              Features
              <FaChevronDown aria-hidden="true" size={10} />
            </button>
            {featuresOpen && (
              <div className="site-nav__dropdown">
                {featureLinks.map(({ name, path, icon }) => (
                  <Link
                    key={path}
                    to={routeFor(path)}
                    className={`site-nav__dropdown-link ${location.pathname.startsWith(path) ? 'is-active' : ''}`}
                    onClick={() => setFeaturesOpen(false)}
                  >
                    <span className="site-nav__dropdown-icon">{createElement(icon, { 'aria-hidden': true })}</span>
                    <span>{name}</span>
                  </Link>
                ))}
              </div>
            )}
          </div>

          {user && (
            <Link
              to="/applications"
              className={`site-nav__link ${location.pathname.startsWith('/applications') ? 'is-active' : ''}`}
            >
              <FaBriefcase aria-hidden="true" />
              Applications
            </Link>
          )}
        </nav>

        <div className={`site-nav__actions ${mobileOpen ? 'is-open' : ''}`}>
          {user ? (
            <>
              {user.isPremium ? null : (
                <Link to="/premium" className="site-nav__link">
                  Premium
                </Link>
              )}
              <Link to="/profile" className="site-nav__user" aria-label="Profile">
                <span className="site-nav__avatar">{user.name?.charAt(0).toUpperCase() || <FaUser aria-hidden="true" />}</span>
                <span>{user.name?.split(' ')[0]}</span>
              </Link>
              <Button variant="secondary" onClick={handleLogout}>Logout</Button>
            </>
          ) : (
            <>
              <Link to="/login" className="site-nav__link">Sign in</Link>
              <Link to="/signup" className="ui-button ui-button--primary">Create account</Link>
            </>
          )}
        </div>
      </div>
    </header>
  )
}

export default Navbar
