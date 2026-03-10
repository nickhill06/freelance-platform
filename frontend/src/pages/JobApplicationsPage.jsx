import { useState, useEffect } from 'react'
import { useParams, Link } from 'react-router-dom'
import api from '../api/client'
import toast from 'react-hot-toast'

export default function JobApplicationsPage() {
  const { jobId } = useParams()
  const [applications, setApplications] = useState([])
  const [job, setJob] = useState(null)
  const [loading, setLoading] = useState(true)

  const fetchData = async () => {
    setLoading(true)
    try {
      const [appsRes, jobRes] = await Promise.all([
        api.get(`/jobs/${jobId}/applications/`),
        api.get(`/jobs/${jobId}/`),
      ])
      setApplications(appsRes.data.results || appsRes.data)
      setJob(jobRes.data)
    } catch {
      toast.error('Failed to load applications')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { fetchData() }, [jobId])

  const updateStatus = async (appId, status) => {
    try {
      await api.patch(`/applications/${appId}/status/`, { status })
      toast.success(`Application ${status}`)
      fetchData()
    } catch {
      toast.error('Failed to update status')
    }
  }

  if (loading) return <div className="loading-center"><div className="spinner" /></div>

  return (
    <div className="container" style={{ padding: '0 24px 60px' }}>
      <div className="page-header">
        <Link to="/recruiter" style={{ color: 'var(--accent)', textDecoration: 'none', fontSize: 14 }}>
          ← Back to Dashboard
        </Link>
        <h1 className="page-title" style={{ marginTop: 12 }}>
          Applications for: {job?.title}
        </h1>
        <p className="page-subtitle">
          {applications.length} total · {applications.filter(a => a.status === 'applied').length} pending
        </p>
      </div>

      {applications.length === 0 ? (
        <div className="empty-state">
          <div className="empty-state-icon">📭</div>
          <div className="empty-state-title">No applications yet</div>
          <p>Share your job posting to attract candidates</p>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          {applications.map(app => (
            <div key={app.id} className="card card-elevated fade-in">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 16 }}>

                {/* Freelancer Info */}
                <div style={{ flex: 1 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 8 }}>
                    <div style={{
                      width: 44, height: 44, borderRadius: '50%',
                      background: 'linear-gradient(135deg, var(--accent), var(--accent-2))',
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      fontFamily: 'var(--font-display)', fontWeight: 800, color: '#fff',
                    }}>
                      {(app.freelancer.first_name?.[0] || app.freelancer.email[0]).toUpperCase()}
                    </div>
                    <div>
                      <div style={{ fontFamily: 'var(--font-display)', fontWeight: 700 }}>
                        {app.freelancer.first_name} {app.freelancer.last_name}
                      </div>
                      <div style={{ color: 'var(--text-2)', fontSize: 13 }}>
                        {app.freelancer.email}
                      </div>
                    </div>
                    <span className={`badge badge-${app.status}`}>{app.status}</span>
                  </div>

                  {app.cover_letter && (
                    <div style={{
                      background: 'var(--bg-3)',
                      borderRadius: 'var(--radius-sm)',
                      padding: '12px 14px',
                      fontSize: 13,
                      color: 'var(--text-2)',
                      lineHeight: 1.6,
                      marginBottom: 8,
                    }}>
                      <div style={{ fontWeight: 500, color: 'var(--text)', marginBottom: 4 }}>
                        Cover Letter
                      </div>
                      {app.cover_letter}
                    </div>
                  )}

                  <div style={{ fontSize: 12, color: 'var(--text-3)' }}>
                    Applied {new Date(app.applied_at).toLocaleString()}
                  </div>
                </div>

                {/* Actions */}
                {app.status === 'applied' && (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 8, flexShrink: 0 }}>
                    <button
                      className="btn btn-success btn-sm"
                      onClick={() => updateStatus(app.id, 'accepted')}
                    >
                      ✓ Accept
                    </button>
                    <button
                      className="btn btn-danger btn-sm"
                      onClick={() => updateStatus(app.id, 'rejected')}
                    >
                      ✕ Reject
                    </button>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}