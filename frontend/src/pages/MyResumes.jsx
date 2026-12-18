import { useCallback, useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { FaDownload, FaEdit, FaFileAlt, FaPlus, FaTrash } from 'react-icons/fa'
import { useResumeStore } from '../store/resume.store'
import { useToastStore } from '../store/toast.store'
import Button from '../components/ui/Button.jsx'
import PageHeader from '../components/ui/PageHeader.jsx'

const MyResumes = () => {
  const navigate = useNavigate()
  const { getResumes, deleteResume, downloadResume, error } = useResumeStore()
  const { showToast } = useToastStore()
  const [resumes, setResumes] = useState([])
  const [loading, setLoading] = useState(true)

  const loadResumes = useCallback(async () => {
    try {
      setLoading(true)
      const data = await getResumes()
      setResumes(data || [])
    } catch (loadError) {
      console.error('Load resumes failed:', loadError)
    } finally {
      setLoading(false)
    }
  }, [getResumes])

  useEffect(() => {
    queueMicrotask(loadResumes)
  }, [loadResumes])

  const handleDownload = async (resume) => {
    try {
      const blob = await downloadResume(resume)
      const url = window.URL.createObjectURL(blob)
      const anchor = document.createElement('a')
      anchor.href = url
      const filename = (resume.personalInfo?.name?.trim() || 'Resume')
        .replace(/[^\w-]+/g, '_')
      anchor.download = `${filename}_Resume.pdf`
      document.body.appendChild(anchor)
      anchor.click()
      window.URL.revokeObjectURL(url)
      document.body.removeChild(anchor)
    } catch (downloadError) {
      console.error('Resume download failed:', downloadError)
      showToast('Could not download this resume. Please try again.', 'error')
    }
  }

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this resume?')) return
    try {
      await deleteResume(id)
      setResumes(current => current.filter(resume => resume._id !== id))
      showToast('Resume deleted.', 'success')
    } catch (deleteError) {
      console.error('Resume deletion failed:', deleteError)
      showToast('Could not delete this resume. Please try again.', 'error')
    }
  }

  return (
    <main className="workspace-page resumes-page">
      <PageHeader
        eyebrow="Resume workspace"
        title="My Resumes"
        description="Manage the resumes you have saved to your account."
        action={
          <Link to="/resume/create" className="ui-button ui-button--primary">
            <FaPlus aria-hidden="true" />
            Create resume
          </Link>
        }
      />

      {error && <p className="page-alert" role="alert">{error}</p>}

      {loading ? (
        <div className="page-loading" role="status">Loading your resumes…</div>
      ) : resumes.length === 0 ? (
        <div className="empty-state">
          <div>
            <span className="empty-state__icon"><FaFileAlt aria-hidden="true" /></span>
            <h2>No resumes yet</h2>
            <p>Create a resume to start organizing your experience and prepare a PDF for your applications.</p>
            <Button onClick={() => navigate('/resume/create')}>
              <FaPlus aria-hidden="true" />
              Create your first resume
            </Button>
          </div>
        </div>
      ) : (
        <section className="resume-card-grid" aria-label="Saved resumes">
          {resumes.map(resume => (
            <article className="resume-card surface-card group" key={resume._id}>
              <div className="resume-card__top">
                <span className="resume-action-card__icon"><FaFileAlt aria-hidden="true" /></span>
                <span className="resume-card__label">Resume</span>
              </div>
              <h2>{resume.personalInfo?.name || 'Untitled Resume'}</h2>
              <p className="resume-card__email">{resume.personalInfo?.email}</p>
              <dl className="resume-card__details">
                <div>
                  <dt>Experience</dt>
                  <dd>{resume.experience?.filter(item => item.role).length || 0}</dd>
                </div>
                <div>
                  <dt>Education</dt>
                  <dd>{resume.education?.filter(item => item.institution).length || 0}</dd>
                </div>
                <div>
                  <dt>Projects</dt>
                  <dd>{resume.projects?.filter(item => item.name).length || 0}</dd>
                </div>
              </dl>
              <div className="resume-card__actions">
                <Button
                  variant="secondary"
                  onClick={() => navigate('/resume/create', { state: { resume } })}
                >
                  <FaEdit aria-hidden="true" />
                  Edit
                </Button>
                <Button variant="quiet" onClick={() => handleDownload(resume)}>
                  <FaDownload aria-hidden="true" />
                  Download PDF
                </Button>
                <button
                  type="button"
                  className="application-card__delete"
                  aria-label={`Delete ${resume.personalInfo?.name || 'resume'}`}
                  onClick={() => handleDelete(resume._id)}
                >
                  <FaTrash aria-hidden="true" />
                </button>
              </div>
            </article>
          ))}
        </section>
      )}
    </main>
  )
}

export default MyResumes
