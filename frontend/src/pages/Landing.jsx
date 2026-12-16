import { createElement, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import jobWallahLogo from '../assets/logo2.png'
import {
  FaArrowRight,
  FaBriefcase,
  FaChartLine,
  FaFileAlt,
  FaRobot,
  FaSearch,
  FaMapMarkerAlt,
  FaGithub
} from 'react-icons/fa'
import { useAuthStore } from '../store/auth.store'
import Button from '../components/ui/Button.jsx'

const features = [
  {
    icon: FaFileAlt,
    title: 'Resume builder',
    description: 'Create a structured resume, preview it as you edit, and export a PDF.',
    path: '/resume'
  },
  {
    icon: FaRobot,
    title: 'Resume analysis',
    description: 'Compare a resume PDF with a job description and review match insights.',
    path: '/analysis'
  },
  {
    icon: FaBriefcase,
    title: 'Application tracking',
    description: 'Keep application statuses and follow-up reminders in one place.',
    path: '/applications'
  },
  {
    icon: FaSearch,
    title: 'Job search',
    description: 'Search listings by keyword, location, and the available job filters.',
    path: '/job-search'
  }
]

const Landing = () => {
  const { user } = useAuthStore()
  const navigate = useNavigate()
  const [keyword, setKeyword] = useState('')
  const [location, setLocation] = useState('')

  const handleSearch = (event) => {
    event.preventDefault()
    const search = { keyword: keyword.trim(), location: location.trim() }
    const destination = user ? '/job-search' : '/login'
    navigate(destination, {
      state: user ? { search } : { redirectTo: '/job-search', search }
    })
  }

  return (
    <main className="landing-page">
      <section className="landing-hero">
        <div className="landing-hero__copy">
          <div className="landing-hero__eyebrow">
            <FaBriefcase aria-hidden="true" />
            A clearer career workspace
          </div>
          <h1 className="landing-hero__title">
            Make your next move <span>count.</span>
          </h1>
          <p className="landing-hero__description">
            Search opportunities, prepare your resume, and keep every application organized in one focused workspace.
          </p>

          <form className="landing-search" onSubmit={handleSearch}>
            <div className="landing-search__field">
              <label htmlFor="landing-keyword">Role or keyword</label>
              <input
                id="landing-keyword"
                name="keyword"
                value={keyword}
                onChange={(event) => setKeyword(event.target.value)}
                placeholder="e.g. Product designer"
                required
              />
            </div>
            <div className="landing-search__field">
              <label htmlFor="landing-location">Location</label>
              <input
                id="landing-location"
                name="location"
                value={location}
                onChange={(event) => setLocation(event.target.value)}
                placeholder="City or remote"
              />
            </div>
            <Button className="landing-search__submit" type="submit">
              <FaSearch aria-hidden="true" />
              Find jobs
            </Button>
          </form>
          <p className="landing-hero__note">Job results depend on the configured search provider.</p>
        </div>

        <div className="landing-hero__preview" aria-label="Job search workspace features">
          <div className="landing-preview__top">
            <div>
              <p className="landing-preview__label">Your workspace</p>
              <p className="landing-preview__title">Everything in one place</p>
            </div>
            <span className="landing-preview__status">Built for your search</span>
          </div>
          <div className="landing-preview__row">
            <span className="landing-preview__company-mark"><FaSearch aria-hidden="true" /></span>
            <span className="landing-preview__row-copy">
              <strong>Explore roles</strong>
              <span>Search by title, location, and work type</span>
            </span>
            <FaArrowRight aria-hidden="true" className="text-gray-400" />
          </div>
          <div className="landing-preview__row">
            <span className="landing-preview__company-mark"><FaFileAlt aria-hidden="true" /></span>
            <span className="landing-preview__row-copy">
              <strong>Prepare your resume</strong>
              <span>Build, review, and export a PDF</span>
            </span>
            <FaArrowRight aria-hidden="true" className="text-gray-400" />
          </div>
          <div className="landing-preview__row">
            <span className="landing-preview__company-mark"><FaChartLine aria-hidden="true" /></span>
            <span className="landing-preview__row-copy">
              <strong>Stay organized</strong>
              <span>Track applications and follow-ups</span>
            </span>
            <FaArrowRight aria-hidden="true" className="text-gray-400" />
          </div>
        </div>
      </section>

      <section className="landing-features" id="features">
        <div className="landing-features__inner">
          <div className="landing-section-heading">
            <p className="page-eyebrow">One practical toolkit</p>
            <h2>Make the process easier to manage.</h2>
            <p>Use the tools that fit your search, with your work and application details kept together.</p>
          </div>

          <div className="landing-feature-grid">
            {features.map(({ icon, title, description, path }) => (
              <Link
                key={path}
                to={user ? path : '/login'}
                className="landing-feature"
              >
                <span className="landing-feature__icon">{createElement(icon, { 'aria-hidden': true })}</span>
                <h3>{title}</h3>
                <p>{description}</p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <footer className="landing-footer">
        <img src={jobWallahLogo} alt="JobWallah" className="landing-footer__logo" />
        <a href="https://github.com/Rohitpatil990/JobWallah" target="_blank" rel="noreferrer">
          <FaGithub aria-hidden="true" />
          GitHub
        </a>
      </footer>
    </main>
  )
}

export default Landing
