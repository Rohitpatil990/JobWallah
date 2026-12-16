import { useState } from 'react'
import { FaBell } from 'react-icons/fa'
import { useReminderStore } from '../store/reminder.store.js'
import Button from './ui/Button.jsx'

const ReminderForm = ({ applicationId, onReminderAdded }) => {
  const [title, setTitle] = useState('')
  const [remindAt, setRemindAt] = useState('')
  const [validationError, setValidationError] = useState('')
  const { createReminder, loading, err, clearError } = useReminderStore()

  const handleSubmit = async (event) => {
    event.preventDefault()
    clearError()
    if (!title.trim()) {
      setValidationError('Enter a reminder title.')
      return
    }
    setValidationError('')
    const remindAtDate = new Date(remindAt)
    if (Number.isNaN(remindAtDate.getTime())) {
      setValidationError('Choose a valid reminder date and time.')
      return
    }

    try {
      const success = await createReminder({
        title: title.trim(),
        remindAt: remindAtDate.toISOString(),
        applicationId
      })

      if (success) {
        setTitle('')
        setRemindAt('')
        await onReminderAdded?.()
      }
    } catch {
      // The store exposes the API error in the form.
    }
  }

  return (
    <section className="reminder-panel surface-card">
      <div className="reminder-panel__heading">
        <span className="dashboard-stat__icon"><FaBell aria-hidden="true" /></span>
        <div>
          <h2>Add Reminder</h2>
          <p>Set a follow-up date for this application.</p>
        </div>
      </div>
      <form onSubmit={handleSubmit} className="reminder-form">
        <div>
          <label className="form-label" htmlFor="reminder-title">Reminder title</label>
          <input
            id="reminder-title"
            type="text"
            placeholder="e.g. Follow up with the recruiter"
            value={title}
            onChange={(event) => {
              setTitle(event.target.value)
              setValidationError('')
            }}
            className="form-control"
            maxLength={120}
            required
          />
        </div>
        <div>
          <label className="form-label" htmlFor="reminder-date">Remind me at</label>
          <input
            id="reminder-date"
            type="datetime-local"
            value={remindAt}
            onChange={(event) => {
              setRemindAt(event.target.value)
              setValidationError('')
            }}
            className="form-control"
            required
          />
        </div>
        {validationError && <p className="page-alert" role="alert">{validationError}</p>}
        {err && <p className="page-alert" role="alert">{err}</p>}
        <Button type="submit" disabled={loading}>
          {loading ? 'Adding reminder…' : 'Add Reminder'}
        </Button>
      </form>
    </section>
  )
}

export default ReminderForm
