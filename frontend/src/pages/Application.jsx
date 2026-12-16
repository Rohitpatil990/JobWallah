import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { FaBriefcase, FaCalendarAlt, FaPlus, FaSearch, FaTrash } from 'react-icons/fa'
import { useApplicationStore } from '../store/application.store.js'
import Button from '../components/ui/Button.jsx'
import PageHeader from '../components/ui/PageHeader.jsx'
import StatusBadge from '../components/ui/StatusBadge.jsx'

const statuses = ['Applied', 'Interview', 'Offer', 'Rejected']

const Application = () => {
  const { applications, loading, err, getApplications, deleteApplication } = useApplicationStore()
  const [query, setQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState('All statuses')

  useEffect(() => {
    queueMicrotask(getApplications)
  }, [getApplications])

  const filteredApplications = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase()
    return applications.filter(app => {
      const matchesQuery = !normalizedQuery
        || `${app.company} ${app.role} ${app.notes || ''}`.toLowerCase().includes(normalizedQuery)
      const matchesStatus = statusFilter === 'All statuses' || app.status === statusFilter
      return matchesQuery && matchesStatus
    })
  }, [applications, query, statusFilter])

  const handleDelete = async (appId) => {
    if (window.confirm('Are you sure you want to delete this application?')) {
      await deleteApplication(appId)
    }
  }

  return (
    <main className="workspace-page applications-page">
      <PageHeader
        eyebrow="Application tracker"
        title="My Applications"
        description="Keep an eye on each opportunity, status, and follow-up."
        action={
          <Link to="/applications/new" className="ui-button ui-button--primary">
            <FaPlus aria-hidden="true" />
            Add application
          </Link>
        }
      />

      <section className="application-summary" aria-label="Application status summary">
        {statuses.map(status => (
          <article className="application-summary__item surface-card" key={status}>
            <span className={`application-summary__dot application-summary__dot--${status.toLowerCase()}`} />
            <span>
              <strong>{applications.filter(app => app.status === status).length}</strong>
              <small>{status}</small>
            </span>
          </article>
        ))}
      </section>

      <section className="application-toolbar surface-card" aria-label="Filter applications">
        <label className="application-search">
          <FaSearch aria-hidden="true" />
          <span className="sr-only">Search applications</span>
          <input
            type="search"
            placeholder="Search company, role, or notes"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
          />
        </label>
        <label className="application-filter">
          <span className="sr-only">Filter by status</span>
          <select value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)}>
            <option>All statuses</option>
            {statuses.map(status => <option key={status}>{status}</option>)}
          </select>
        </label>
        <span className="application-toolbar__count">
          {filteredApplications.length} of {applications.length}
        </span>
      </section>

      {err && <p className="page-alert" role="alert">{err}</p>}

      {loading ? (
        <div className="page-loading" role="status">Loading applications…</div>
      ) : filteredApplications.length ? (
        <section className="application-grid" aria-label="Your applications">
          {filteredApplications.map(app => (
            <article className="application-card surface-card" key={app._id}>
              <div className="application-card__top">
                <span className="application-card__mark">{app.company?.charAt(0)?.toUpperCase()}</span>
                <StatusBadge status={app.status} />
              </div>
              <h2>{app.company}</h2>
              <p className="application-card__role">{app.role}</p>
              {app.appliedDate && (
                <p className="application-card__date">
                  <FaCalendarAlt aria-hidden="true" />
                  Applied {new Date(app.appliedDate).toLocaleDateString()}
                </p>
              )}
              {app.notes && <p className="application-card__notes">{app.notes}</p>}
              <div className="application-card__actions">
                <Link to={`/applications/${app._id}`} className="ui-button ui-button--secondary">
                  Edit
                </Link>
                <Link to={`/ai-email/${app._id}`} className="ui-button ui-button--quiet">
                  AI Email
                </Link>
                <button
                  type="button"
                  className="application-card__delete"
                  aria-label={`Delete ${app.company} application`}
                  onClick={() => handleDelete(app._id)}
                >
                  <FaTrash aria-hidden="true" />
                </button>
              </div>
            </article>
          ))}
        </section>
      ) : applications.length ? (
        <div className="empty-state">
          <div>
            <span className="empty-state__icon"><FaSearch aria-hidden="true" /></span>
            <h2>No applications match those filters</h2>
            <p>Try a different search term or status.</p>
            <Button variant="secondary" onClick={() => { setQuery(''); setStatusFilter('All statuses') }}>
              Clear filters
            </Button>
          </div>
        </div>
      ) : (
        <div className="empty-state">
          <div>
            <span className="empty-state__icon"><FaBriefcase aria-hidden="true" /></span>
            <h2>No Applications Yet</h2>
            <p>Add the opportunities you apply to and keep every update in one place.</p>
            <Link to="/applications/new" className="ui-button ui-button--primary">
              <FaPlus aria-hidden="true" />
              Add your first application
            </Link>
          </div>
        </div>
      )}
    </main>
  )
}

export default Application
