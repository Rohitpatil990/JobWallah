const ResumePreview = ({ resumeData = {} }) => {
    const personalInfo = resumeData.personalInfo || {}
    const education = Array.isArray(resumeData.education) ? resumeData.education : []
    const experience = Array.isArray(resumeData.experience) ? resumeData.experience : []
    const projects = Array.isArray(resumeData.projects) ? resumeData.projects : []
    const achievements = Array.isArray(resumeData.achievements) ? resumeData.achievements : []
    const skills = resumeData.skills || {}
    const skillGroups = [
        ['Languages', skills.languages],
        ['Frameworks', skills.frameworks],
        ['AI & ML', skills.aiTools],
        ['Databases & Cloud', skills.databases],
        ['Core CS', skills.coreCS]
    ].filter(([, values]) => Array.isArray(values) && values.some(Boolean))

    const contactDetails = [
        personalInfo.email,
        personalInfo.phone,
        personalInfo.location,
        personalInfo.linkedin,
        personalInfo.github
    ].filter(Boolean)

    return (
        <section className="resume-preview" aria-label="Live resume preview">
            <div className="resume-preview__caption">
                <span>Live preview</span>
                <span>Default template · Professional</span>
            </div>
            <div className="resume-preview__frame">
                <article className="resume-preview__paper" id="resume-content">
                    <header className="resume-preview__identity">
                        <p className="resume-preview__template-name">Professional resume</p>
                        <h1>{personalInfo.name?.trim() || 'Your Name'}</h1>
                        {contactDetails.length > 0 ? (
                            <p className="resume-preview__contact">{contactDetails.join(' · ')}</p>
                        ) : (
                            <p className="resume-preview__placeholder">Add your contact details in Basic.</p>
                        )}
                    </header>

                    <section className="resume-preview__section">
                        <h2>Professional Summary</h2>
                        {resumeData.summary ? (
                            <p>{resumeData.summary}</p>
                        ) : (
                            <p className="resume-preview__placeholder">Add a concise summary of your experience and strengths.</p>
                        )}
                    </section>

                    <section className="resume-preview__section">
                        <h2>Experience</h2>
                        {experience.some(entry => entry?.role || entry?.company) ? experience.map((entry, index) => (
                            <div className="resume-preview__entry" key={index}>
                                <div className="resume-preview__entry-heading">
                                    <strong>{[entry.role, entry.company].filter(Boolean).join(' · ')}</strong>
                                    <span>{[entry.startDate, entry.endDate].filter(Boolean).join(' – ')}</span>
                                </div>
                                {entry.location && <p className="resume-preview__entry-meta">{entry.location}</p>}
                                {Array.isArray(entry.bullets) && entry.bullets.some(Boolean) && (
                                    <ul>
                                        {entry.bullets.filter(Boolean).map((bullet, bulletIndex) => (
                                            <li key={bulletIndex}>{bullet}</li>
                                        ))}
                                    </ul>
                                )}
                            </div>
                        )) : (
                            <p className="resume-preview__placeholder">Add roles, employers, dates, and accomplishments.</p>
                        )}
                    </section>

                    <section className="resume-preview__section">
                        <h2>Education</h2>
                        {education.some(entry => entry?.institution || entry?.degree) ? education.map((entry, index) => (
                            <div className="resume-preview__entry" key={index}>
                                <div className="resume-preview__entry-heading">
                                    <strong>{[entry.institution, entry.degree].filter(Boolean).join(' · ')}</strong>
                                    <span>{[entry.startDate, entry.endDate].filter(Boolean).join(' – ')}</span>
                                </div>
                                {entry.location && <p className="resume-preview__entry-meta">{entry.location}</p>}
                            </div>
                        )) : (
                            <p className="resume-preview__placeholder">Add your education and qualifications.</p>
                        )}
                    </section>

                    <section className="resume-preview__section">
                        <h2>Projects</h2>
                        {projects.some(project => project?.name) ? projects.map((project, index) => (
                            <div className="resume-preview__entry" key={index}>
                                <div className="resume-preview__entry-heading">
                                    <strong>{project.name}</strong>
                                    <span>{[project.startDate, project.endDate].filter(Boolean).join(' – ')}</span>
                                </div>
                                {Array.isArray(project.techStack) && project.techStack.length > 0 && (
                                    <p className="resume-preview__entry-meta">{project.techStack.join(', ')}</p>
                                )}
                                {Array.isArray(project.bullets) && project.bullets.some(Boolean) && (
                                    <ul>
                                        {project.bullets.filter(Boolean).map((bullet, bulletIndex) => (
                                            <li key={bulletIndex}>{bullet}</li>
                                        ))}
                                    </ul>
                                )}
                            </div>
                        )) : (
                            <p className="resume-preview__placeholder">Add projects that demonstrate your skills.</p>
                        )}
                    </section>

                    <section className="resume-preview__section">
                        <h2>Technical Skills</h2>
                        {skillGroups.length > 0 ? (
                            <div className="resume-preview__skills">
                                {skillGroups.map(([label, values]) => (
                                    <p key={label}><strong>{label}:</strong> {values.filter(Boolean).join(', ')}</p>
                                ))}
                            </div>
                        ) : (
                            <p className="resume-preview__placeholder">Add relevant skills in the Skills section.</p>
                        )}
                    </section>

                    <section className="resume-preview__section">
                        <h2>Achievements</h2>
                        {achievements.some(Boolean) ? (
                            <ul>
                                {achievements.filter(Boolean).map((achievement, index) => (
                                    <li key={index}>{achievement}</li>
                                ))}
                            </ul>
                        ) : (
                            <p className="resume-preview__placeholder">Add awards, certifications, or other highlights.</p>
                        )}
                    </section>
                </article>
            </div>
        </section>
    )
}

export default ResumePreview
