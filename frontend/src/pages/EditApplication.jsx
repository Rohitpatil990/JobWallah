import { useState, useEffect, useCallback } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { FaArrowLeft, FaBriefcase } from 'react-icons/fa'
import { useApplicationStore } from '../store/application.store.js'
import { useReminderStore } from '../store/reminder.store.js'
import ReminderForm from '../components/ReminderForm.jsx'
import ReminderList from '../components/ReminderList.jsx'
import Button from '../components/ui/Button.jsx'
import PageHeader from '../components/ui/PageHeader.jsx'

const EditApplication = () => {
  const { id } = useParams()
  const navigate = useNavigate()
  const { getApplicationById, updateApplication, loading, err } = useApplicationStore()
  const { getReminderByApplication, reminders, clearReminders } = useReminderStore()
  const [isLoadingApplication, setIsLoadingApplication] = useState(true)
  const [applicationExists, setApplicationExists] = useState(true)
  const [form, setForm] = useState({
    company: '',
    role: '',
    status: 'Applied',
    appliedDate: '',
    notes: '',
  })

  const fetchReminders = useCallback(async () => {
    await getReminderByApplication(id)
  }, [getReminderByApplication, id])

  useEffect(() => {
    let active = true
    setIsLoadingApplication(true)
    setApplicationExists(true)

    const fetchApplication = async () => {
      try {
        const application = await getApplicationById(id)
        if (!active) return
        if (!application) {
          setApplicationExists(false)
          return
        }
        setForm({
          company: application.company || '',
          role: application.role || '',
          status: application.status || 'Applied',
          notes: application.notes || '',
          appliedDate: application.appliedDate ? application.appliedDate.split('T')[0] : '',
        })
      } finally {
        if (active) setIsLoadingApplication(false)
      }
    }

    fetchApplication()
    fetchReminders()
    return () => {
      active = false
      clearReminders()
    }
  }, [id, getApplicationById, fetchReminders, clearReminders])

  const handleSubmit = async (event) => {
    event.preventDefault()
    const success = await updateApplication(id, {
      ...form,
      company: form.company.trim(),
      role: form.role.trim(),
    })
    if (success) navigate('/applications')
  }

  return (
    <main className="workspace-page form-page">
      <PageHeader
        eyebrow="Application tracker"
        title="Edit Application"
        description={applicationExists && !isLoadingApplication
          ? `${form.role} at ${form.company}`
          : 'Update the details and follow-up reminders for this application.'}
        action={
          <Link to="/applications" className="ui-button ui-button--secondary">
            <FaArrowLeft aria-hidden="true" />
            Back to Applications
          </Link>
        }
      />

      {isLoadingApplication ? (
        <div className="surface-card application-editor-state" role="status">Loading application details…</div>
      ) : !applicationExists ? (
        <div className="page-alert" role="alert">{err || 'This application could not be found.'}</div>
      ) : (
        <div className="application-editor-grid">
          <section className="surface-card application-editor">
            <div className="application-editor__heading">
              <span className="dashboard-stat__icon"><FaBriefcase aria-hidden="true" /></span>
              <div>
                <h2>Application Details</h2>
                <p>Keep your opportunity details and progress up to date.</p>
              </div>
            </div>
            <form onSubmit={handleSubmit} className="application-editor__form">
              <div>
                <label className="form-label" htmlFor="application-company">Company *</label>
                <input
                  id="application-company"
                  type="text"
                  required
                  maxLength={120}
                  className="form-control"
                  placeholder="e.g. Google, Microsoft"
                  value={form.company}
                  onChange={(event) => setForm({ ...form, company: event.target.value })}
                />
              </div>
              <div>
                <label className="form-label" htmlFor="application-role">Role *</label>
                <input
                  id="application-role"
                  type="text"
                  required
                  maxLength={120}
                  className="form-control"
                  placeholder="e.g. Software Engineer"
                  value={form.role}
                  onChange={(event) => setForm({ ...form, role: event.target.value })}
                />
              </div>
              <div className="application-editor__row">
                <div>
                  <label className="form-label" htmlFor="application-status">Status</label>
                  <select
                    id="application-status"
                    value={form.status}
                    onChange={(event) => setForm({ ...form, status: event.target.value })}
                    className="form-control"
                  >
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
                    type="date"
                    value={form.appliedDate}
                    onChange={(event) => setForm({ ...form, appliedDate: event.target.value })}
                    className="form-control"
                  />
                </div>
              </div>
              <div>
                <label className="form-label" htmlFor="application-notes">Notes</label>
                <textarea
                  id="application-notes"
                  rows={5}
                  maxLength={2000}
                  className="form-control form-control--textarea"
                  placeholder="Add any notes about this application..."
                  value={form.notes}
                  onChange={(event) => setForm({ ...form, notes: event.target.value })}
                />
              </div>
              {err && <p className="page-alert" role="alert">{err}</p>}
              <div className="application-editor__footer">
                <span>Fields marked * are required.</span>
                <Button type="submit" disabled={loading}>
                  {loading ? 'Updating…' : 'Update Application'}
                </Button>
              </div>
            </form>
          </section>

          <aside className="application-reminders">
            <ReminderForm applicationId={id} onReminderAdded={fetchReminders} />
            <ReminderList reminders={reminders} onReminderUpdate={fetchReminders} />
          </aside>
        </div>
      )}
    </main>
  )
}

export default EditApplication
