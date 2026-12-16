import { Link } from 'react-router-dom'
import { FaArrowRight, FaFileAlt, FaFolderOpen, FaMagic } from 'react-icons/fa'
import PageHeader from '../components/ui/PageHeader.jsx'

const ResumeLanding = () => (
  <main className="workspace-page resume-home">
    <PageHeader
      eyebrow="Resume workspace"
      title="Resume Builder"
      description="Create a structured resume, refine its content, and keep your saved versions organized."
    />

    <section className="resume-home__actions" aria-label="Resume actions">
      <Link to="/resume/create" className="resume-action-card surface-card">
        <span className="resume-action-card__icon"><FaFileAlt aria-hidden="true" /></span>
        <span className="resume-action-card__copy">
          <strong>Create a resume</strong>
          <small>Start with your details, experience, and skills.</small>
        </span>
        <FaArrowRight aria-hidden="true" className="resume-action-card__arrow" />
      </Link>
      <Link to="/resume/my-resumes" className="resume-action-card surface-card">
        <span className="resume-action-card__icon"><FaFolderOpen aria-hidden="true" /></span>
        <span className="resume-action-card__copy">
          <strong>My resumes</strong>
          <small>Open, update, download, or remove a saved resume.</small>
        </span>
        <FaArrowRight aria-hidden="true" className="resume-action-card__arrow" />
      </Link>
    </section>

    <section className="resume-home__note surface-card">
      <span className="resume-action-card__icon"><FaMagic aria-hidden="true" /></span>
      <div>
        <h2>Writing suggestions when you need them</h2>
        <p>Optional AI suggestions are available in the editor when the Gemini integration is configured.</p>
      </div>
    </section>
  </main>
)

export default ResumeLanding
