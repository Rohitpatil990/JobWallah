import { createElement, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import {
    FaArrowLeft,
    FaAward,
    FaBriefcase,
    FaCode,
    FaFileAlt,
    FaGraduationCap,
    FaTools,
    FaUser
} from 'react-icons/fa'
import { useAuthStore } from '../store/auth.store'
import { useResumeStore } from '../store/resume.store'
import { useToastStore } from '../store/toast.store'
import Button from '../components/ui/Button.jsx'
import ResumePreview from '../components/resume/ResumePreview'
import BasicDetailsEditor from '../components/resume/editors/BasicDetailsEditor'
import SummaryEditor from '../components/resume/editors/SummaryEditor'
import EducationEditor from '../components/resume/editors/EducationEditor'
import ExperienceEditor from '../components/resume/editors/ExperienceEditor'
import ProjectsEditor from '../components/resume/editors/ProjectsEditor'
import SkillsEditor from '../components/resume/editors/SkillsEditor'
import AchievementsEditor from '../components/resume/editors/AchievementsEditor'

const Resume = () => {
    const { user, authChecked } = useAuthStore()

    if (!authChecked) {
        return <div className="min-h-screen flex items-center justify-center text-gray-400">Loading resume...</div>
    }

    return <ResumeEditor key={user?.email || 'guest'} user={user} />
}

const ResumeEditor = ({ user }) => {
    const { downloadResume, createResume, updateResume, loading } = useResumeStore()
    const { showToast } = useToastStore()
    const location = useLocation()
    const navigate = useNavigate()

    const [activeSection, setActiveSection] = useState('basic')
    const [currentResumeId, setCurrentResumeId] = useState(location.state?.resume?._id || null)
    const [resumeData, setResumeData] = useState(() => location.state?.resume || ({
        title: 'Professional Resume',
        personalInfo: {
            name: user?.name || '',
            email: user?.email || '',
            phone: '',
            location: '',
            linkedin: '',
            github: ''
        },
        summary: '',
        education: [],
        experience: [],
        projects: [],
        skills: {
            languages: [],
            frameworks: [],
            aiTools: [],
            databases: [],
            coreCS: []
        },
        achievements: []
    }))

    const handleSave = async () => {
        try {
            if (currentResumeId) {
                await updateResume(currentResumeId, resumeData)
                showToast('Resume updated successfully!', 'success')
            } else {
                const saved = await createResume(resumeData)
                setCurrentResumeId(saved._id)
                showToast('Resume saved successfully!', 'success')
                navigate('/resume/my-resumes')
            }
        } catch (error) {
            console.error('Save error:', error)
            showToast('Failed to save resume', 'error')
        }
    }

    const handleDownload = async () => {
        try {
            const blob = await downloadResume(resumeData)
            const url = window.URL.createObjectURL(blob)
            const a = document.createElement('a')
            a.href = url
            const filename = (resumeData.personalInfo?.name?.trim() || 'Resume')
                .replace(/[^\w-]+/g, '_')
            a.download = `${filename}_Resume.pdf`
            document.body.appendChild(a)
            a.click()
            window.URL.revokeObjectURL(url)
            document.body.removeChild(a)
        } catch (error) {
            console.error('Download error:', error)
            showToast('Could not download your resume. Please try again.', 'error')
        }
    }

    const handleBack = () => {
        navigate('/resume')
    }

    const updateResumeData = (section, data) => {
        setResumeData(prev => ({ ...prev, [section]: data }))
    }

    const sections = [
        { key: 'basic', label: 'Basic', icon: FaUser },
        { key: 'summary', label: 'Summary', icon: FaFileAlt },
        { key: 'education', label: 'Education', icon: FaGraduationCap },
        { key: 'experience', label: 'Experience', icon: FaBriefcase },
        { key: 'projects', label: 'Projects', icon: FaCode },
        { key: 'skills', label: 'Skills', icon: FaTools },
        { key: 'achievements', label: 'Achievements', icon: FaAward }
    ]

    return (
        <main className="resume-editor-page">
            <header className="resume-editor-toolbar">
                <div className="resume-editor-toolbar__title">
                    <button type="button" className="ui-button ui-button--quiet" onClick={handleBack} aria-label="Back to resume workspace">
                        <FaArrowLeft aria-hidden="true" />
                    </button>
                    <div>
                        <p className="page-eyebrow">Resume workspace</p>
                        <h1>{currentResumeId ? 'Edit Resume' : 'Create Resume'}</h1>
                        <p className="resume-editor-toolbar__hint">Default professional layout · Changes update the preview live</p>
                    </div>
                </div>
                <div className="resume-editor-toolbar__actions">
                    <Button variant="secondary" onClick={handleSave} disabled={loading}>
                        {loading ? 'Saving…' : currentResumeId ? 'Update' : 'Save'}
                    </Button>
                    <Button onClick={handleDownload} disabled={loading}>Download PDF</Button>
                </div>
            </header>

            <div className="resume-editor-layout">
                <section className="resume-editor-form surface-card">
                    <nav className="resume-editor-sections" aria-label="Resume sections">
                        {sections.map(section => {
                            return (
                                <button
                                    key={section.key}
                                    type="button"
                                    onClick={() => setActiveSection(section.key)}
                                    className={`resume-editor-section ${activeSection === section.key ? 'is-active' : ''}`}
                                    aria-current={activeSection === section.key ? 'step' : undefined}
                                >
                                    {createElement(section.icon, { 'aria-hidden': true })}
                                    <span>{section.label}</span>
                                </button>
                            )
                        })}
                    </nav>

                    <div className="resume-editor-fields">
                        {activeSection === 'basic' && <BasicDetailsEditor data={resumeData.personalInfo} onChange={(data) => updateResumeData('personalInfo', data)} />}
                        {activeSection === 'summary' && <SummaryEditor data={resumeData.summary} onChange={(data) => updateResumeData('summary', data)} />}
                        {activeSection === 'education' && <EducationEditor data={resumeData.education} onChange={(data) => updateResumeData('education', data)} />}
                        {activeSection === 'experience' && <ExperienceEditor data={resumeData.experience} onChange={(data) => updateResumeData('experience', data)} />}
                        {activeSection === 'projects' && <ProjectsEditor data={resumeData.projects} onChange={(data) => updateResumeData('projects', data)} />}
                        {activeSection === 'skills' && <SkillsEditor data={resumeData.skills} onChange={(data) => updateResumeData('skills', data)} />}
                        {activeSection === 'achievements' && <AchievementsEditor data={resumeData.achievements} onChange={(data) => updateResumeData('achievements', data)} />}
                    </div>
                </section>
                <ResumePreview resumeData={resumeData} />
            </div>
        </main>
    )
}

export default Resume
