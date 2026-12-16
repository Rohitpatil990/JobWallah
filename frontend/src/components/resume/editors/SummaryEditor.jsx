import { useState } from 'react'
import { FaMagic } from 'react-icons/fa'
import AIModal from '../AIModal'
import { useToastStore } from '../../../store/toast.store'
import Button from '../../ui/Button.jsx'

const SummaryEditor = ({ data, onChange }) => {
    const { showToast } = useToastStore()
    const [showSection, setShowSection] = useState(true)
    const [aiModalOpen, setAiModalOpen] = useState(false)

    const handleDelete = () => {
        setShowSection(false)
        onChange('')
    }

    const handleAdd = () => {
        setShowSection(true)
        onChange('')
    }

    const handleAIClick = () => {
        if (!data || !data.trim()) {
            showToast('Please add some content first', 'warning')
            return
        }
        setAiModalOpen(true)
    }

    const handleAIApply = (improvedSummary) => {
        onChange(improvedSummary)
        setAiModalOpen(false)
    }

    if (!showSection) {
        return (
            <div className="text-center py-8">
                <p className="text-gray-400 mb-4">Summary section is hidden</p>
                <button onClick={handleAdd} className="px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700 transition-colors">Add Summary Section</button>
            </div>
        )
    }

    return (
        <div>
            <div className="flex justify-between items-center mb-4 pr-4">
                <h3 className="text-lg font-semibold text-white">Professional Summary</h3>
                <div className="flex space-x-2">
                    <Button variant="secondary" onClick={handleAIClick}>
                        <FaMagic aria-hidden="true" />
                        Use AI
                    </Button>
                    <Button variant="danger" onClick={handleDelete}>Delete Section</Button>
                </div>
            </div>
            <div className="pr-4">
                <textarea value={data} onChange={(e) => onChange(e.target.value)} rows="4" className="form-control form-control--textarea" placeholder="Write a brief summary..." />
            </div>

            <AIModal
                isOpen={aiModalOpen}
                onClose={() => setAiModalOpen(false)}
                content={data}
                onApply={handleAIApply}
                type="summary"
            />
        </div>
    )
}

export default SummaryEditor

