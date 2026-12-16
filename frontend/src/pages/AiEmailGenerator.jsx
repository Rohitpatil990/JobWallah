import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { FaArrowLeft, FaCopy, FaEnvelope } from 'react-icons/fa'
import { useAiEmailStore } from '../store/aiEmail.store.js'
import { useApplicationStore } from '../store/application.store.js'
import { useToastStore } from '../store/toast.store.js'
import Button from '../components/ui/Button.jsx'
import PageHeader from '../components/ui/PageHeader.jsx'

const GeneratedEmailPreview = ({ emailBody }) => {
  const { showToast } = useToastStore()

  const copyToClipboard = async () => {
    try {
      await navigator.clipboard.writeText(emailBody)
      showToast('Email copied to clipboard.', 'success')
    } catch (error) {
      console.error('Copy email failed:', error)
      showToast('Could not copy the email. Select and copy the text instead.', 'error')
    }
  }

  return (
    <section className="generated-email surface-card">
      <div className="generated-email__heading">
        <div>
          <p className="page-eyebrow">Draft ready</p>
          <h2>Generated email</h2>
        </div>
        <Button variant="secondary" onClick={copyToClipboard}>
          <FaCopy aria-hidden="true" />
          Copy email
        </Button>
      </div>
      <label className="sr-only" htmlFor="generated-email-body">Generated email content</label>
      <textarea id="generated-email-body" value={emailBody} readOnly rows={12} className="form-control form-control--textarea" />
    </section>
  )
}

const AiEmailGenerator = () => {
  const { applicationId } = useParams()
  const { generateEmail, emailResult, loading, err, clearEmailResult } = useAiEmailStore()
  const { getApplicationById } = useApplicationStore()
  const [emailType, setEmailType] = useState('follow_up')
  const [customContext, setCustomContext] = useState('')
  const [manualCompany, setManualCompany] = useState('')
  const [manualRole, setManualRole] = useState('')
  const [validationError, setValidationError] = useState('')
  const [loadedApplication, setLoadedApplication] = useState({ id: null, value: null, error: '' })
  const application = loadedApplication.id === applicationId ? loadedApplication.value : null
  const isLoadingApplication = Boolean(applicationId) && loadedApplication.id !== applicationId
  const applicationLoadError = loadedApplication.id === applicationId ? loadedApplication.error : ''

  useEffect(() => {
    if (!applicationId) return
    let active = true
    getApplicationById(applicationId).then(result => {
      if (!active) return
      setLoadedApplication({
        id: applicationId,
        value: result || null,
        error: result ? '' : 'Could not load the application details. Return to your applications and try again.'
      })
    }).catch(error => {
      if (!active) return
      console.error('Loading application details failed:', error)
      setLoadedApplication({
        id: applicationId,
        value: null,
        error: 'Could not load the application details. Return to your applications and try again.'
      })
    })
    return () => { active = false }
  }, [applicationId, getApplicationById])

  const handleGenerate = async (event) => {
    event.preventDefault()
    if (applicationId && !application) return
    if (!applicationId && (!manualCompany.trim() || !manualRole.trim())) {
      setValidationError('Enter both a company and role before generating.')
      return
    }
    setValidationError('')
    clearEmailResult()

    await generateEmail({
      emailType,
      customContext,
      ...(applicationId
        ? { applicationId }
        : { manualCompany: manualCompany.trim(), manualRole: manualRole.trim() })
    })
  }

  return (
    <main className="workspace-page email-page">
      <PageHeader
        eyebrow="Application follow-up"
        title="AI Email Generator"
        description={application
          ? `Prepare a draft for ${application.company} · ${application.role}`
          : 'Create a draft for an opportunity and tailor it with the context that matters.'}
        action={
          <Link to="/applications" className="ui-button ui-button--secondary">
            <FaArrowLeft aria-hidden="true" />
            Back to Applications
          </Link>
        }
      />

      {isLoadingApplication && (
        <div className="surface-card application-editor-state" role="status">Loading application details…</div>
      )}
      {applicationLoadError && <p className="page-alert" role="alert">{applicationLoadError}</p>}

      <form className="email-form surface-card" onSubmit={handleGenerate}>
        <div className="email-form__heading">
          <span className="dashboard-stat__icon"><FaEnvelope aria-hidden="true" /></span>
          <div>
            <h2>Draft details</h2>
            <p>Generated copy is a starting point. Review it before sending.</p>
          </div>
        </div>

        <div className="email-form__fields">
          <div className={applicationId ? 'email-form__full' : ''}>
            <label className="form-label" htmlFor="email-type">Email type</label>
            <select id="email-type" value={emailType} onChange={(event) => setEmailType(event.target.value)} className="form-control">
              <option value="cold_outreach">Cold outreach</option>
              <option value="follow_up">Follow-up</option>
              <option value="custom">Custom</option>
            </select>
          </div>

          {!applicationId && (
            <>
              <div>
                <label className="form-label" htmlFor="email-company">Company</label>
                <input
                  id="email-company"
                  type="text"
                  placeholder="e.g. Google, Microsoft"
                  value={manualCompany}
                  onChange={(event) => {
                    setManualCompany(event.target.value)
                    setValidationError('')
                  }}
                  className="form-control"
                  required
                />
              </div>
              <div>
                <label className="form-label" htmlFor="email-role">Role</label>
                <input
                  id="email-role"
                  type="text"
                  placeholder="e.g. Software Engineer"
                  value={manualRole}
                  onChange={(event) => {
                    setManualRole(event.target.value)
                    setValidationError('')
                  }}
                  className="form-control"
                  required
                />
              </div>
            </>
          )}

          <div className="email-form__full">
            <label className="form-label" htmlFor="email-context">Additional context</label>
            <textarea
              id="email-context"
              placeholder="Add relevant details or a specific point you want the draft to include."
              value={customContext}
              onChange={(event) => setCustomContext(event.target.value)}
              rows={4}
              className="form-control form-control--textarea"
            />
          </div>
        </div>

        {validationError && <p className="page-alert" role="alert">{validationError}</p>}
        {err && <p className="page-alert" role="alert">{err}</p>}

        <div className="email-form__footer">
          <span>AI generation requires a working Gemini configuration.</span>
          <Button type="submit" disabled={loading || isLoadingApplication || Boolean(applicationLoadError)}>
            {loading ? 'Generating…' : 'Generate email'}
          </Button>
        </div>
      </form>

      {emailResult?.emailBody && <GeneratedEmailPreview emailBody={emailResult.emailBody} />}
    </main>
  )
}

export default AiEmailGenerator
