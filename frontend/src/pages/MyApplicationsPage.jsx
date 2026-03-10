import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import api from '../api/client'
import toast from 'react-hot-toast'

export default function MyApplicationsPage() {
  const [applications, setApplications] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    api.get('/applications/')
      .then(({ data }) => setApplications(data.results || data))
      .catch(() => toast.error('Failed to load applications'))
      .finally(() => setLoading(false))
  }, [])

  if (loading) return <div className="loading-center"><div className="spinner" /></div>

  return (
    <div className="container" style={{ padding: '0 24px 60px' }}>
      <div className="page-header">
        <h1 className="page-title">My Applications</h1>
        <p className="page-subtitle">{applications.length} total applications</p>
      </div>

      {applications.length === 0 ? (
        <div className="empty-state">
          <div className="empty-state-icon">📋</div>
          <div className="empty-state-title">No applications yet</div>
          <p style={{ marginBottom: 20 }}>Browse jobs and hit "I'm Interested" to apply</p>
          <Link to="/freelancer" className="btn btn-primary">Browse Jobs</Link>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          {applications.map(app => (
            <div key={app.id} className="card card-elevated fade-in">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 16 }}>
                <div style={{ flex: 1 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 6 }}>
                    <h3 style={{ fontFamily: 'var(--font-display)', fontWeight: 700 }}>
                      {app.job.title}
                    </h3>
                    <span className={`badge badge-${app.status}`}>{app.status}</span>
                  </div>
                  <div style={{ color: 'var(--text-2)', fontSize: 13, marginBottom: 8 }}>
                    by {app.job.recruiter.first_name || app.job.recruiter.email} ·{' '}
                    ${app.job.pay_per_hour}/hr · {app.job.experience_level}
                  </div>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginBottom: 8 }}>
                    {app.job.required_skills.slice(0, 4).map(s => (
                      <span key={s.id} className="tag tag-accent" style={{ fontSize: 11 }}>
                        {s.name}
                      </span>
                    ))}
                  </div>
                  {app.cover_letter && (
                    <p style={{ fontSize: 13, color: 'var(--text-2)', lineHeight: 1.5 }}>
                      <span style={{ fontWeight: 500, color: 'var(--text)' }}>Your note: </span>
                      {app.cover_letter.length > 120
                        ? app.cover_letter.slice(0, 120) + '…'
                        : app.cover_letter}
                    </p>
                  )}
                </div>
                <div style={{ flexShrink: 0, textAlign: 'right' }}>
                  <div style={{ fontSize: 12, color: 'var(--text-3)', marginBottom: 8 }}>
                    {new Date(app.applied_at).toLocaleDateString()}
                  </div>
                  <Link to={`/jobs/${app.job.id}`} className="btn btn-secondary btn-sm">
                    View Job
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}