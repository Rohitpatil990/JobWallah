const ResumePreview = ({ resumeData }) => {
    return (
        <section className="resume-preview" aria-label="Live resume preview">
            <div className="resume-preview__frame">
                    <div className="resume-preview__paper" id="resume-content">
                        <div className="text-center mb-6">
                            <h1 className="text-2xl font-bold mb-2 text-black">{resumeData.personalInfo.name}</h1>
                            <div className="text-sm text-gray-600">{[resumeData.personalInfo.phone, resumeData.personalInfo.email, resumeData.personalInfo.linkedin, resumeData.personalInfo.github].filter(Boolean).join(' | ')}</div>
                        </div>

                        {resumeData.summary && (
                            <div className="mb-5">
                                <h2 className="text-sm font-bold uppercase mb-2 border-b border-black pb-1 text-black">Summary</h2>
                                <p className="text-sm leading-relaxed text-black">{resumeData.summary}</p>
                            </div>
                        )}

                        {resumeData.education.length > 0 && resumeData.education[0].institution && (
                            <div className="mb-5">
                                <h2 className="text-sm font-bold uppercase mb-2 border-b border-black pb-1 text-black">Education</h2>
                                {resumeData.education.map((edu, index) => (
                                    <div key={index} className="mb-3">
                                        <div className="flex justify-between items-start">
                                            <div><h3 className="font-bold text-sm text-black">{edu.institution}</h3><p className="text-sm italic text-gray-700">{edu.degree}</p></div>
                                            <div className="text-right text-sm text-gray-700"><p>{edu.location}</p><p>{edu.startDate} - {edu.endDate}</p></div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}

                        {resumeData.experience.length > 0 && resumeData.experience[0].role && (
                            <div className="mb-5">
                                <h2 className="text-sm font-bold uppercase mb-2 border-b border-black pb-1 text-black">Experience</h2>
                                {resumeData.experience.map((exp, index) => (
                                    <div key={index} className="mb-3">
                                        <div className="flex justify-between items-start mb-1">
                                            <h3 className="font-bold text-sm text-black">{exp.role}</h3>
                                            <p className="text-sm text-gray-700">{exp.startDate} - {exp.endDate}</p>
                                        </div>
                                        <div className="flex justify-between items-start mb-2">
                                            <p className="text-sm italic text-gray-700">{exp.company}</p>
                                            <p className="text-sm text-gray-700">{exp.location}</p>
                                        </div>
                                        <ul className="text-sm space-y-1">
                                            {exp.bullets.map((bullet, bulletIndex) => bullet && (
                                                <li key={bulletIndex} className="flex text-black"><span className="mr-2">•</span><span className="leading-relaxed">{bullet}</span></li>
                                            ))}
                                        </ul>
                                    </div>
                                ))}
                            </div>
                        )}

                        {resumeData.projects.length > 0 && resumeData.projects[0].name && (
                            <div className="mb-5">
                                <h2 className="text-sm font-bold uppercase mb-2 border-b border-black pb-1 text-black">Projects</h2>
                                {resumeData.projects.map((project, index) => (
                                    <div key={index} className="mb-3">
                                        <div className="flex justify-between items-start mb-1">
                                            <h3 className="font-bold text-sm text-black">{project.name}</h3>
                                            <p className="text-sm text-gray-700">{project.startDate} - {project.endDate}</p>
                                        </div>
                                        <p className="text-sm italic mb-2 text-gray-700">{project.techStack.join(', ')}</p>
                                        <ul className="text-sm space-y-1">
                                            {project.bullets.map((bullet, bulletIndex) => bullet && (
                                                <li key={bulletIndex} className="flex text-black"><span className="mr-2">•</span><span className="leading-relaxed">{bullet}</span></li>
                                            ))}
                                        </ul>
                                    </div>
                                ))}
                            </div>
                        )}

                        {(resumeData.skills.languages.length > 0 || resumeData.skills.frameworks.length > 0 || resumeData.skills.aiTools.length > 0 || resumeData.skills.databases.length > 0 || resumeData.skills.coreCS.length > 0) && (
                            <div className="mb-5">
                                <h2 className="text-sm font-bold uppercase mb-2 border-b border-black pb-1 text-black">Technical Skills</h2>
                                <div className="text-sm space-y-1 text-black">
                                    {resumeData.skills.languages.length > 0 && <p><span className="font-bold">Languages:</span> {resumeData.skills.languages.join(', ')}</p>}
                                    {resumeData.skills.frameworks.length > 0 && <p><span className="font-bold">Frameworks & Libraries:</span> {resumeData.skills.frameworks.join(', ')}</p>}
                                    {resumeData.skills.aiTools.length > 0 && <p><span className="font-bold">AI & ML Tools:</span> {resumeData.skills.aiTools.join(', ')}</p>}
                                    {resumeData.skills.databases.length > 0 && <p><span className="font-bold">Databases & Cloud:</span> {resumeData.skills.databases.join(', ')}</p>}
                                    {resumeData.skills.coreCS.length > 0 && <p><span className="font-bold">Core CS:</span> {resumeData.skills.coreCS.join(', ')}</p>}
                                </div>
                            </div>
                        )}

                        {resumeData.achievements.length > 0 && resumeData.achievements[0] && (
                            <div className="mb-5">
                                <h2 className="text-sm font-bold uppercase mb-2 border-b border-black pb-1 text-black">Achievements</h2>
                                <ul className="text-sm space-y-1">
                                    {resumeData.achievements.map((achievement, index) => achievement && (
                                        <li key={index} className="flex text-black"><span className="mr-2">•</span><span className="leading-relaxed">{achievement}</span></li>
                                    ))}
                                </ul>
                            </div>
                        )}
                    </div>
            </div>
        </section>
    )
}

export default ResumePreview
