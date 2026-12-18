import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { FaArrowLeft, FaBriefcase } from 'react-icons/fa'
import { useApplicationStore } from '../store/application.store.js'
import Button from '../components/ui/Button.jsx'
import PageHeader from '../components/ui/PageHeader.jsx'
import { getApplicationPrefillFromJob } from '../utils/jobApplicationPrefill.js'

const initialForm = {
  company: '',
  role: '',
  status: 'Applied',
  appliedDate: '',
  notes: ''
}

const CreateApplication = () => {
  const location = useLocation()
  const [form, setForm] = useState(() => ({
    ...initialForm,
    ...getApplicationPrefillFromJob(location.state?.job)
  }))
  const navigate = useNavigate()
  const { createApplication, loading, err } = useApplicationStore()

  const handleSubmit = async (event) => {
    event.preventDefault()
    const created = await createApplication(form)
    if (created) navigate('/applications')
  }

  const updateField = (event) => {
    const { name, value } = event.target
    setForm(current => ({ ...current, [name]: value }))
  }

  return (
    <main className="workspace-page form-page">
      <PageHeader
        eyebrow="Application tracker"
        title="Add an application"
        description="Record an opportunity and keep its progress easy to find."
        action={
          <Link to="/applications" className="ui-button ui-button--secondary">
            <FaArrowLeft aria-hidden="true" />
            Back to applications
          </Link>
        }
      />

      <form className="form-page__card" onSubmit={handleSubmit}>
        <div className="form-card-heading">
          <span className="dashboard-stat__icon"><FaBriefcase aria-hidden="true" /></span>
          <div>
            <h2>Opportunity details</h2>
            <p>Company and role are required to save this application.</p>
            {location.state?.job && <p>Review the job details and add your application progress.</p>}
          </div>
        </div>

        <div className="application-form-grid">
          <div>
            <label className="form-label" htmlFor="application-company">Company *</label>
            <input
              id="application-company"
              name="company"
              type="text"
              placeholder="e.g. Google, Microsoft"
              className="form-control"
              value={form.company}
              onChange={updateField}
              required
            />
          </div>
          <div>
            <label className="form-label" htmlFor="application-role">Role *</label>
            <input
              id="application-role"
              name="role"
              type="text"
              placeholder="e.g. Software Engineer"
              className="form-control"
              value={form.role}
              onChange={updateField}
              required
            />
          </div>
          <div>
            <label className="form-label" htmlFor="application-status">Status</label>
            <select id="application-status" name="status" value={form.status} onChange={updateField} className="form-control">
              <option value="Applied">Applied</option>
              <option value="Interview">Interview</option>
              <option value="Offer">Offer</option>
              <option value="Rejected">Rejected</option>
            </select>
          </div>
          <div>
            <label className="form-label" htmlFor="application-date">Applied date</label>
            <input
              id="application-date"
              name="appliedDate"
              type="date"
              className="form-control"
              value={form.appliedDate}
              onChange={updateField}
            />
          </div>
          <div className="application-form-grid__full">
            <label className="form-label" htmlFor="application-notes">Notes</label>
            <textarea
              id="application-notes"
              name="notes"
              rows={4}
              placeholder="Add a note about this opportunity or your next step."
              className="form-control"
              value={form.notes}
              onChange={updateField}
            />
          </div>
        </div>

        {err && <p className="page-alert" role="alert">{err}</p>}

        <div className="form-page__actions">
          <Link to="/applications" className="ui-button ui-button--secondary">Cancel</Link>
          <Button type="submit" disabled={loading}>
            {loading ? 'Saving…' : 'Create Application'}
          </Button>
        </div>
      </form>
    </main>
  )
}

export default CreateApplication
