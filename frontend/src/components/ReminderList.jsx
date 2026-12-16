import { FaBell, FaCheck, FaTrashAlt } from 'react-icons/fa'
import { useReminderStore } from '../store/reminder.store.js'
import Button from './ui/Button.jsx'
import StatusBadge from './ui/StatusBadge.jsx'

const ReminderList = ({ reminders, onReminderUpdate }) => {
  const { updateReminder, deleteReminder, loading, err } = useReminderStore()

  const handleToggleCompleted = async (reminder) => {
    try {
      await updateReminder(reminder._id, { completed: !reminder.completed })
      await onReminderUpdate?.()
    } catch {
      // The store exposes the API error in the reminder list.
    }
  }

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this reminder?')) return
    try {
      await deleteReminder(id)
      await onReminderUpdate?.()
    } catch {
      // The store exposes the API error in the reminder list.
    }
  }

  return (
    <section className="reminder-panel surface-card">
      <div className="reminder-panel__heading">
        <span className="dashboard-stat__icon"><FaBell aria-hidden="true" /></span>
        <div>
          <h2>Reminders</h2>
          <p>Keep track of follow-ups related to this application.</p>
        </div>
      </div>
      {err && <p className="page-alert" role="alert">{err}</p>}
      {!reminders?.length ? (
        <div className="reminder-empty">
          <p>No reminders yet</p>
          <span>Add a reminder when you want to follow up.</span>
        </div>
      ) : (
        <ul className="reminder-list">
          {reminders.map((reminder) => (
            <li className="reminder-item" key={reminder._id}>
              <div className="reminder-item__copy">
                <strong className={reminder.completed ? 'is-completed' : ''}>{reminder.title}</strong>
                <time dateTime={reminder.remindAt}>
                  {new Date(reminder.remindAt).toLocaleString()}
                </time>
                <div className="reminder-item__badges">
                  {reminder.completed && <StatusBadge status="Completed" />}
                  {reminder.emailSent && <StatusBadge status="Email sent" />}
                </div>
              </div>
              <div className="reminder-item__actions">
                <Button
                  variant="secondary"
                  disabled={loading}
                  onClick={() => handleToggleCompleted(reminder)}
                  aria-label={reminder.completed ? 'Undo reminder completion' : 'Complete reminder'}
                >
                  <FaCheck aria-hidden="true" />
                  {reminder.completed ? 'Undo' : 'Complete'}
                </Button>
                <Button
                  variant="danger"
                  disabled={loading}
                  onClick={() => handleDelete(reminder._id)}
                  aria-label={`Delete ${reminder.title}`}
                >
                  <FaTrashAlt aria-hidden="true" />
                  Delete
                </Button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}

export default ReminderList
