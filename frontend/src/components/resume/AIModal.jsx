import { useState } from 'react'
import { FaCheck, FaMagic, FaTimes } from 'react-icons/fa'
import { useAISuggestionsStore } from '../../store/aiSuggestions.store'
import { useToastStore } from '../../store/toast.store'
import Button from '../ui/Button.jsx'

const AIModal = ({ isOpen, onClose, content, onApply, type = 'bullets' }) => {
  const { improveContent, improveSummary, loading } = useAISuggestionsStore()
  const { showToast } = useToastStore()
  const [numberOfPoints, setNumberOfPoints] = useState(3)
  const [improvedContent, setImprovedContent] = useState(null)

  if (!isOpen) return null

  const handleImprove = async () => {
    try {
      setImprovedContent(null)
      if (type === 'summary') {
        const summary = await improveSummary(content)
        setImprovedContent([summary])
      } else {
        const points = await improveContent(content, numberOfPoints)
        setImprovedContent(points)
      }
    } catch (error) {
      console.error('AI content improvement failed:', error)
      const message = error.response?.data?.message || error.message || 'AI content improvement failed.'
      showToast(message, 'error')
    }
  }

  const handleApply = () => {
    if (!improvedContent) return
    onApply(type === 'summary' ? improvedContent[0] : improvedContent)
    onClose()
  }

  return (
    <div className="ai-dialog-backdrop">
      <section
        className="ai-dialog surface-card"
        role="dialog"
        aria-modal="true"
        aria-labelledby="ai-dialog-title"
      >
        <header className="ai-dialog__header">
          <div className="ai-dialog__title">
            <span className="dashboard-stat__icon"><FaMagic aria-hidden="true" /></span>
            <div>
              <p className="page-eyebrow">Optional writing aid</p>
              <h2 id="ai-dialog-title">Improve resume content</h2>
            </div>
          </div>
          <Button variant="quiet" className="ai-dialog__close" onClick={onClose} aria-label="Close dialog">
            <FaTimes aria-hidden="true" />
          </Button>
        </header>

        <div className="ai-dialog__body">
          <div>
            <label className="form-label" htmlFor="ai-current-content">Current content</label>
            <div id="ai-current-content" className="ai-dialog__current">
              {content || 'No content entered yet.'}
            </div>
          </div>

          {type === 'bullets' && (
            <div>
              <label className="form-label" htmlFor="ai-point-count">Number of suggestions</label>
              <select
                id="ai-point-count"
                value={numberOfPoints}
                onChange={(event) => setNumberOfPoints(Number(event.target.value))}
                className="form-control"
              >
                {[1, 2, 3, 4, 5, 6, 7, 8].map(number => (
                  <option key={number} value={number}>{number} {number === 1 ? 'point' : 'points'}</option>
                ))}
              </select>
            </div>
          )}

          {improvedContent && (
            <div>
              <p className="form-label">Suggested content</p>
              <div className="ai-dialog__suggestion">
                {type === 'summary' ? (
                  <p>{improvedContent[0]}</p>
                ) : (
                  <ul>
                    {improvedContent.map((point, index) => <li key={`${index}-${point}`}>{point}</li>)}
                  </ul>
                )}
              </div>
            </div>
          )}
        </div>

        <footer className="ai-dialog__footer">
          {!improvedContent ? (
            <Button onClick={handleImprove} disabled={loading}>
              <FaMagic aria-hidden="true" />
              {loading ? 'Generating suggestions…' : 'Generate suggestions'}
            </Button>
          ) : (
            <>
              <Button variant="secondary" onClick={handleImprove} disabled={loading}>
                {loading ? 'Generating…' : 'Regenerate'}
              </Button>
              <Button onClick={handleApply}>
                <FaCheck aria-hidden="true" />
                Apply suggestion
              </Button>
            </>
          )}
        </footer>
      </section>
    </div>
  )
}

export default AIModal
