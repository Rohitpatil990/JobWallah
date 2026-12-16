import { createElement, useCallback, useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  FaArrowRight,
  FaBriefcase,
  FaChartLine,
  FaFileAlt,
  FaRobot,
  FaSearch,
  FaUser
} from 'react-icons/fa'
import { useAuthStore } from '../store/auth.store.js'
import { useResumeStore } from '../store/resume.store.js'
import { useApplicationStore } from '../store/application.store.js'
import PageHeader from '../components/ui/PageHeader.jsx'
import StatusBadge from '../components/ui/StatusBadge.jsx'

const DashboardStat = ({ icon, label, value, note }) => (
  <article className="dashboard-stat surface-card">
    <span className="dashboard-stat__icon">{createElement(icon, { 'aria-hidden': true })}</span>
    <div>
      <p className="dashboard-stat__label">{label}</p>
      <p className="dashboard-stat__value">{value}</p>
      <p className="dashboard-stat__note">{note}</p>
    </div>
  </article>
)

const Profile = () => {
  const { user, err: authError, authChecked } = useAuthStore()
  const { getResumes } = useResumeStore()
  const { applications, getApplications, err: applicationsError } = useApplicationStore()
  const navigate = useNavigate()
  const [stats, setStats] = useState({
    totalResumes: 0,
    totalApplications: 0,
    interviewsScheduled: 0,
    responseRate: 0
  })

  useEffect(() => {
    if (authChecked && !user) navigate('/login', { replace: true })
  }, [authChecked, user, navigate])

  const loadDashboardData = useCallback(async () => {
    try {
      const [resumes, loadedApplications] = await Promise.all([
        getResumes(),
        getApplications()
      ])
      const applicationList = loadedApplications || []
      const responded = applicationList.filter(app => app.status !== 'Applied').length

      setStats({
        totalResumes: resumes?.length || 0,
        totalApplications: applicationList.length,
        interviewsScheduled: applicationList.filter(app => app.status === 'Interview').length,
        responseRate: applicationList.length
          ? Math.round((responded / applicationList.length) * 100)
          : 0
      })
    } catch (error) {
      console.error('Error loading dashboard data:', error)
    }
  }, [getApplications, getResumes])

  useEffect(() => {
    if (user) queueMicrotask(loadDashboardData)
  }, [user, loadDashboardData])

  if (!authChecked || !user) {
    return (
      <main className="workspace-page">
        <div className="page-loading" role="status">Loading your workspace…</div>
      </main>
    )
  }

  const hour = new Date().getHours()
  const greeting = hour < 12 ? 'Good Morning' : hour < 17 ? 'Good Afternoon' : 'Good Evening'
  const recentApplications = applications.slice(0, 4)

  return (
    <main className="workspace-page dashboard-page">
      {authError && <p className="page-alert" role="alert">{authError}</p>}
      {applicationsError && <p className="page-alert" role="alert">{applicationsError}</p>}

      <PageHeader
        eyebrow="Your workspace"
        title={`${greeting}, ${user.name}.`}
        description="A clear view of your resumes, applications, and next steps."
        action={
          <Link to="/job-search" className="ui-button ui-button--primary">
            <FaSearch aria-hidden="true" />
            Search jobs
          </Link>
        }
      />

      <section className="dashboard-stats" aria-label="Career activity">
        <DashboardStat icon={FaFileAlt} label="Resumes" value={stats.totalResumes} note="Saved in your workspace" />
        <DashboardStat icon={FaBriefcase} label="Applications" value={stats.totalApplications} note="Tracked opportunities" />
        <DashboardStat icon={FaUser} label="Interviews" value={stats.interviewsScheduled} note="In your pipeline" />
        <DashboardStat icon={FaChartLine} label="Response rate" value={`${stats.responseRate}%`} note="Applications with updates" />
      </section>

      <div className="dashboard-content">
        <section className="dashboard-profile surface-card">
          <div className="dashboard-section-heading">
            <div>
              <p className="page-eyebrow">Account</p>
              <h2>Profile details</h2>
            </div>
            <span className="dashboard-profile__avatar" aria-hidden="true">
              {user.name?.charAt(0).toUpperCase()}
            </span>
          </div>
          <dl className="profile-details">
            <div>
              <dt>Full name</dt>
              <dd>{user.name}</dd>
            </div>
            <div>
              <dt>Email address</dt>
              <dd>{user.email}</dd>
            </div>
            <div>
              <dt>Plan</dt>
              <dd>
                <span className={`plan-badge ${user.isPremium ? 'plan-badge--premium' : ''}`}>
                  {user.isPremium ? 'Premium' : 'Free'}
                </span>
              </dd>
            </div>
            <div>
              <dt>Member since</dt>
              <dd>{user.createdAt ? new Date(user.createdAt).toLocaleDateString() : 'Recently joined'}</dd>
            </div>
          </dl>
          {!user.isPremium && (
            <Link to="/premium" className="dashboard-profile__upgrade">
              Explore Premium <FaArrowRight aria-hidden="true" />
            </Link>
          )}
        </section>

        <section className="dashboard-recent surface-card">
          <div className="dashboard-section-heading">
            <div>
              <p className="page-eyebrow">Your pipeline</p>
              <h2>Recent applications</h2>
            </div>
            <Link to="/applications" className="text-link">View all <FaArrowRight aria-hidden="true" /></Link>
          </div>

          {recentApplications.length ? (
            <div className="dashboard-application-list">
              {recentApplications.map(app => (
                <Link
                  key={app._id}
                  to={`/applications/${app._id}`}
                  className="dashboard-application"
                >
                  <span className="dashboard-application__mark">{app.company?.charAt(0)?.toUpperCase()}</span>
                  <span className="dashboard-application__copy">
                    <strong>{app.role}</strong>
                    <span>{app.company}</span>
                  </span>
                  <StatusBadge status={app.status} />
                </Link>
              ))}
            </div>
          ) : (
            <div className="dashboard-empty">
              <span className="dashboard-stat__icon"><FaBriefcase aria-hidden="true" /></span>
              <p>No applications yet</p>
              <span>Add the roles you apply to and keep your follow-ups in view.</span>
              <Link to="/applications/new" className="ui-button ui-button--secondary">Add an application</Link>
            </div>
          )}
        </section>
      </div>

      <section className="dashboard-quick-actions">
        <div className="dashboard-section-heading">
          <div>
            <p className="page-eyebrow">Get moving</p>
            <h2>Quick actions</h2>
          </div>
        </div>
        <div className="quick-action-grid">
          <Link to="/resume/create" className="quick-action surface-card">
            <span className="dashboard-stat__icon"><FaFileAlt aria-hidden="true" /></span>
            <span><strong>Create a resume</strong><small>Build and export your resume</small></span>
            <FaArrowRight aria-hidden="true" />
          </Link>
          <Link to="/applications/new" className="quick-action surface-card">
            <span className="dashboard-stat__icon"><FaBriefcase aria-hidden="true" /></span>
            <span><strong>Track an application</strong><small>Record an opportunity and status</small></span>
            <FaArrowRight aria-hidden="true" />
          </Link>
          <Link to="/analysis" className="quick-action surface-card">
            <span className="dashboard-stat__icon"><FaRobot aria-hidden="true" /></span>
            <span><strong>Review your match</strong><small>Compare a resume and job description</small></span>
            <FaArrowRight aria-hidden="true" />
          </Link>
          <Link to="/job-search" className="quick-action surface-card">
            <span className="dashboard-stat__icon"><FaSearch aria-hidden="true" /></span>
            <span><strong>Explore jobs</strong><small>Search by role and location</small></span>
            <FaArrowRight aria-hidden="true" />
          </Link>
        </div>
      </section>
    </main>
  )
}

export default Profile
