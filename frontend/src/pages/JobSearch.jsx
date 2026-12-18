import { useEffect, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { FaBriefcase, FaExternalLinkAlt, FaMapMarkerAlt, FaSearch } from 'react-icons/fa'
import { useJobSearchStore } from '../store/jobSearch.store.js'
import { useToastStore } from '../store/toast.store.js'
import Button from '../components/ui/Button.jsx'
import PageHeader from '../components/ui/PageHeader.jsx'

const initialForm = {
  keyword: '',
  location: '',
  jobType: '',
  remoteFilter: '',
  experienceLevel: '',
  dateSincePosted: 'past Week'
}

const JobSearch = () => {
  const location = useLocation()
  const { jobs, isLoading, searchesRemaining, error, warnings, hasSearched, searchJobs } = useJobSearchStore()
  const { showToast } = useToastStore()
  const [formData, setFormData] = useState(() => ({
    ...initialForm,
    ...location.state?.search
  }))
  const emptyResultsMessage = error
    ? 'Review the provider status above or try again later.'
    : searchesRemaining === 0
      ? 'Your free daily search allowance has been used. Return after it resets or explore Premium.'
      : 'No listings matched this search. Try a broader title or location.'

  useEffect(() => {
    const search = location.state?.search
    if (!search?.keyword) return

    searchJobs({ ...initialForm, ...search }).catch((searchError) => {
      showToast(searchError.response?.data?.message || 'Search failed', 'error')
    })
  }, [location.key, location.state, searchJobs, showToast])

  const handleChange = (event) => {
    const { name, value } = event.target
    setFormData(current => ({ ...current, [name]: value }))
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    try {
      await searchJobs(formData)
    } catch (searchError) {
      showToast(searchError.response?.data?.message || 'Search failed', 'error')
    }
  }

  return (
    <main className="workspace-page job-search-page">
      <PageHeader
        eyebrow="Discover opportunities"
        title="Job Search"
        description="Search current listings by role, location, and the filters supported by your provider."
      />

      {searchesRemaining !== null && (
        <div className={`search-limit ${searchesRemaining === 'unlimited' ? 'search-limit--premium' : ''}`}>
          <div>
            <strong>
              {searchesRemaining === 'unlimited'
                ? 'Premium search access'
                : `${searchesRemaining} of 3 searches remaining today`}
            </strong>
            <span>
              {searchesRemaining === 'unlimited'
                ? 'You have unlimited job searches.'
                : 'Daily search allowance for the free plan.'}
            </span>
          </div>
          {searchesRemaining !== 'unlimited' && (
            <Link to="/premium" className="text-link">Explore Premium</Link>
          )}
        </div>
      )}

      <form className="job-search-form surface-card" onSubmit={handleSubmit}>
        <div className="job-search-form__heading">
          <span className="dashboard-stat__icon"><FaSearch aria-hidden="true" /></span>
          <div>
            <h2>Search jobs</h2>
            <p>Use a title or skill, then narrow the listings with available filters.</p>
          </div>
        </div>

        <div className="job-search-form__fields">
          <div className="job-search-form__keyword">
            <label className="form-label" htmlFor="job-keyword">Job title or keywords *</label>
            <input
              id="job-keyword"
              type="text"
              name="keyword"
              value={formData.keyword}
              onChange={handleChange}
              placeholder="e.g. Software Engineer"
              className="form-control"
              required
            />
          </div>
          <div>
            <label className="form-label" htmlFor="job-location">Location</label>
            <input
              id="job-location"
              type="text"
              name="location"
              value={formData.location}
              onChange={handleChange}
              placeholder="City, region, or remote"
              className="form-control"
            />
          </div>
          <div>
            <label className="form-label" htmlFor="job-type">Job type</label>
            <select id="job-type" name="jobType" value={formData.jobType} onChange={handleChange} className="form-control">
              <option value="">Any</option>
              <option value="full time">Full time</option>
              <option value="part time">Part time</option>
              <option value="contract">Contract</option>
              <option value="internship">Internship</option>
              <option value="temporary">Temporary</option>
            </select>
          </div>
          <div>
            <label className="form-label" htmlFor="job-work-mode">Work mode</label>
            <select id="job-work-mode" name="remoteFilter" value={formData.remoteFilter} onChange={handleChange} className="form-control">
              <option value="">Any</option>
              <option value="remote">Remote</option>
              <option value="on site">On site</option>
              <option value="hybrid">Hybrid</option>
            </select>
          </div>
          <div>
            <label className="form-label" htmlFor="job-experience">Experience level</label>
            <select id="job-experience" name="experienceLevel" value={formData.experienceLevel} onChange={handleChange} className="form-control">
              <option value="">Any</option>
              <option value="internship">Internship</option>
              <option value="entry level">Entry level</option>
              <option value="associate">Associate</option>
              <option value="senior">Senior</option>
              <option value="director">Director</option>
              <option value="executive">Executive</option>
            </select>
          </div>
          <div>
            <label className="form-label" htmlFor="job-posted">Date posted</label>
            <select id="job-posted" name="dateSincePosted" value={formData.dateSincePosted} onChange={handleChange} className="form-control">
              <option value="24hr">Past 24 hours</option>
              <option value="past Week">Past week</option>
              <option value="past month">Past month</option>
            </select>
          </div>
        </div>

        <div className="job-search-form__footer">
          <span>Google Jobs listings are provided by SerpAPI and may not include every opening.</span>
          <Button type="submit" disabled={isLoading || searchesRemaining === 0}>
            <FaSearch aria-hidden="true" />
            {isLoading ? 'Searching…' : searchesRemaining === 0 ? 'Daily limit reached' : 'Search jobs'}
          </Button>
        </div>
      </form>

      {error && <p className="page-alert" role="alert">{error}</p>}
      {warnings.length > 0 && (
        <div className="job-search-warning" role="status">
          {warnings.map((warning, index) => <p key={`${warning}-${index}`}>{warning}</p>)}
        </div>
      )}

      {jobs.length > 0 ? (
        <section className="job-results">
          <div className="job-results__heading">
            <div>
              <p className="page-eyebrow">Search results</p>
              <h2>{jobs.length} {jobs.length === 1 ? 'listing' : 'listings'}</h2>
            </div>
          </div>
          <div className="job-results__grid">
            {jobs.map((job, index) => (
              <article className="job-card surface-card" key={`${job.title}-${job.company}-${index}`}>
                <div className="job-card__top">
                  <span className="job-card__mark">{job.company?.charAt(0)?.toUpperCase() || <FaBriefcase aria-hidden="true" />}</span>
                  {job.source && <span className="job-card__source">{job.source}</span>}
                </div>
                <h3>{job.title}</h3>
                <p className="job-card__company">{job.company}</p>
                <div className="job-card__details">
                  {job.location && <span><FaMapMarkerAlt aria-hidden="true" />{job.location}</span>}
                  {job.jobType && <span>{job.jobType}</span>}
                  {job.salary && <span>{job.salary}</span>}
                </div>
                {job.description && <p className="job-card__description">{job.description}</p>}
                {job.postedDate && <p className="job-card__posted">Posted {job.postedDate}</p>}
                <div className="job-card__actions">
                  <Link
                    className="ui-button ui-button--secondary"
                    to="/applications/new"
                    state={{ job }}
                  >
                    Track application
                  </Link>
                  {job.applyLink && (
                    <a
                      className="ui-button ui-button--secondary job-card__apply"
                      href={job.applyLink}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      View listing <FaExternalLinkAlt aria-hidden="true" />
                    </a>
                  )}
                </div>
              </article>
            ))}
          </div>
        </section>
      ) : isLoading ? (
        <div className="page-loading" role="status">Finding relevant listings…</div>
      ) : (
        <div className="job-search-empty empty-state">
          <div>
            <span className="empty-state__icon"><FaSearch aria-hidden="true" /></span>
            <h2>{hasSearched ? 'No listings to show' : 'Start with a role or skill'}</h2>
            <p>
              {hasSearched
                ? emptyResultsMessage
                : 'Search results will appear here when you submit a query.'}
            </p>
          </div>
        </div>
      )}
    </main>
  )
}

export default JobSearch
