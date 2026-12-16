import { useState } from 'react'
import { FaFilePdf, FaLightbulb, FaTimes, FaUpload } from 'react-icons/fa'
import { useAIAnalysisStore } from '../store/aiAnalysis.store'
import { useToastStore } from '../store/toast.store'
import Button from '../components/ui/Button.jsx'
import PageHeader from '../components/ui/PageHeader.jsx'

const scoreTone = (score) => {
  if (score >= 80) return 'analysis-score--high'
  if (score >= 60) return 'analysis-score--medium'
  return 'analysis-score--low'
}

const AnalysisList = ({ title, items, className = '' }) => (
  <section className={`analysis-result-card surface-card ${className}`}>
    <h2>{title}</h2>
    {items?.length ? (
      <ul>
        {items.map((item, index) => <li key={`${item}-${index}`}>{item}</li>)}
      </ul>
    ) : (
      <p className="analysis-result-card__empty">No items returned for this section.</p>
    )}
  </section>
)

const Analysis = () => {
  const { analyzeResume, analysis, loading, clearAnalysis } = useAIAnalysisStore()
  const { showToast } = useToastStore()
  const [resumeFile, setResumeFile] = useState(null)
  const [jobDescription, setJobDescription] = useState('')

  const handleFileChange = (event) => {
    const file = event.target.files?.[0]
    if (!file) return

    if (file.type !== 'application/pdf') {
      setResumeFile(null)
      showToast('Choose a PDF file to analyze.', 'warning')
      return
    }

    if (file.size > 5 * 1024 * 1024) {
      setResumeFile(null)
      showToast('The PDF must be 5 MB or smaller.', 'warning')
      return
    }

    setResumeFile(file)
  }

  const handleAnalyze = async (event) => {
    event.preventDefault()
    if (!resumeFile) {
      showToast('Upload your resume PDF to continue.', 'warning')
      return
    }

    if (!jobDescription.trim()) {
      showToast('Add the job description to continue.', 'warning')
      return
    }

    try {
      await analyzeResume(resumeFile, jobDescription)
    } catch (error) {
      console.error('Analysis error:', error)
      showToast(error.response?.data?.message || error.message || 'Analysis failed. Please try again.', 'error')
    }
  }

  const handleReset = () => {
    setResumeFile(null)
    setJobDescription('')
    clearAnalysis()
  }

  return (
    <main className="workspace-page analysis-page">
      <PageHeader
        eyebrow="Resume insights"
        title="Resume vs Job Description Analysis"
        description="Review how a resume compares with a role, including matched skills, gaps, and recommendations."
      />

      {!analysis ? (
        <form className="analysis-form" onSubmit={handleAnalyze}>
          <section className="analysis-input-card surface-card">
            <div className="analysis-input-card__heading">
              <span className="dashboard-stat__icon"><FaFilePdf aria-hidden="true" /></span>
              <div>
                <h2>Your resume</h2>
                <p>Upload a PDF file up to 5 MB.</p>
              </div>
            </div>
            <input
              type="file"
              accept="application/pdf,.pdf"
              onChange={handleFileChange}
              className="sr-only"
              id="resume-upload"
            />
            <label htmlFor="resume-upload" className={`analysis-upload ${resumeFile ? 'is-selected' : ''}`}>
              {resumeFile ? <FaFilePdf aria-hidden="true" /> : <FaUpload aria-hidden="true" />}
              <strong>{resumeFile?.name || 'Choose a resume PDF'}</strong>
              <span>{resumeFile ? 'Select another file' : 'Browse files · PDF only · 5 MB max'}</span>
            </label>
            {resumeFile && (
              <button type="button" className="analysis-remove-file" onClick={() => setResumeFile(null)}>
                <FaTimes aria-hidden="true" /> Remove file
              </button>
            )}
          </section>

          <section className="analysis-input-card surface-card">
            <div className="analysis-input-card__heading">
              <span className="dashboard-stat__icon"><FaLightbulb aria-hidden="true" /></span>
              <div>
                <h2>Job description</h2>
                <p>Include the responsibilities and qualifications for the role.</p>
              </div>
            </div>
            <label className="sr-only" htmlFor="analysis-job-description">Job description</label>
            <textarea
              id="analysis-job-description"
              value={jobDescription}
              onChange={(event) => setJobDescription(event.target.value)}
              placeholder="Paste the job description here…"
              className="form-control form-control--textarea analysis-description-input"
              required
            />
          </section>

          <div className="analysis-form__footer">
            <p>Your resume is used for this analysis request.</p>
            <Button type="submit" disabled={loading}>
              {loading ? 'Analyzing…' : 'Analyze match'}
            </Button>
          </div>
        </form>
      ) : (
        <section className="analysis-results">
          <div className="analysis-results__heading">
            <div>
              <p className="page-eyebrow">Analysis complete</p>
              <h2>Your match overview</h2>
            </div>
            <Button variant="secondary" onClick={handleReset}>Start new analysis</Button>
          </div>

          <div className="analysis-scores">
            {[
              ['Overall match', analysis.overallScore],
              ['Keyword match', analysis.keywordMatch],
              ['Experience match', analysis.experienceMatch]
            ].map(([label, score]) => (
              <article className={`analysis-score surface-card ${scoreTone(score)}`} key={label}>
                <span>{label}</span>
                <strong>{score}%</strong>
              </article>
            ))}
          </div>

          <section className="analysis-summary surface-card">
            <p className="page-eyebrow">Summary</p>
            <p>{analysis.summary}</p>
          </section>

          <div className="analysis-results__grid">
            <AnalysisList title="Matched skills" items={analysis.matchedSkills} />
            <AnalysisList title="Skills to address" items={analysis.missingSkills} />
            <AnalysisList title="Strengths" items={analysis.strengths} />
            <AnalysisList title="Areas to improve" items={analysis.weaknesses} />
          </div>
          <AnalysisList title="Recommendations" items={analysis.recommendations} className="analysis-recommendations" />
        </section>
      )}
    </main>
  )
}

export default Analysis
