import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import api from '../api/client'
import toast from 'react-hot-toast'

export default function RecruiterDashboard() {
  const { user } = useAuth()
  const [jobs, setJobs] = useState([])
  const [loading, setLoading] = useState(true)
  const [stats, setStats] = useState({})

  const fetchJobs = async () => {
    setLoading(true)
    try {
      const { data } = await api.get('/jobs/')
      setJobs(data.results || data)
    } catch {
      toast.error('Failed to load jobs')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchJobs()
    api.get('/dashboard/stats/').then(({ data }) => setStats(data)).catch(() => {})
  }, [])

  const toggleActive = async (job) => {
    try {
      await api.patch(`/jobs/${job.id}/`, { is_active: !job.is_active })
      toast.success(job.is_active ? 'Job deactivated' : 'Job activated')
      fetchJobs()
    } catch {
      toast.error('Failed to update job')
    }
  }

  const deleteJob = async (id) => {
    if (!confirm('Delete this job?')) return
    try {
      await api.delete(`/jobs/${id}/`)
      toast.success('Job deleted')
      fetchJobs()
    } catch {
      toast.error('Failed to delete job')
    }
  }

  return (
    <div className="container" style={{ padding: '0 24px 60px' }}>
      <div className="page-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end' }}>
        <div>
          <h1 className="page-title">Recruiter Dashboard</h1>
          <p className="page-subtitle">Welcome back, {user.first_name || user.email.split('@')[0]}</p>
        </div>
        <Link to="/recruiter/create-job" className="btn btn-primary">+ Post New Job</Link>
      </div>

      {/* Stats */}
      <div className="grid-3" style={{ marginBottom: 36 }}>
        {[
          { label: 'Total Jobs', value: stats.total_jobs || 0, icon: '💼' },
          { label: 'Active Jobs', value: stats.active_jobs || 0, icon: '✅' },
          { label: 'Total Applications', value: stats.total_applications || 0, icon: '📨' },
        ].map(s => (
          <div key={s.label} className="stat-card" style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
            <span style={{ fontSize: 32 }}>{s.icon}</span>
            <div>
              <div className="stat-value">{s.value}</div>
              <div className="stat-label">{s.label}</div>
            </div>
          </div>
        ))}
      </div>

      {/* Jobs List */}
      <h2 style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: 20, marginBottom: 16 }}>
        Your Job Postings
      </h2>

      {loading ? (
        <div className="loading-center"><div className="spinner" /></div>
      ) : jobs.length === 0 ? (
        <div className="empty-state">
          <div className="empty-state-icon">📭</div>
          <div className="empty-state-title">No jobs posted yet</div>
          <p style={{ marginBottom: 20 }}>Create your first job posting to start finding talent</p>
          <Link to="/recruiter/create-job" className="btn btn-primary">Post a Job</Link>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {jobs.map(job => (
            <div key={job.id} className="card fade-in" style={{
              display: 'flex', alignItems: 'center', gap: 16, flexWrap: 'wrap',
            }}>
              <div style={{ flex: 1, minWidth: 200 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 4 }}>
                  <h3 style={{ fontFamily: 'var(--font-display)', fontWeight: 700 }}>{job.title}</h3>
                  <span className={`badge ${job.is_active ? 'badge-accepted' : 'badge-rejected'}`}>
                    {job.is_active ? 'Active' : 'Inactive'}
                  </span>
                </div>
                <div style={{ color: 'var(--text-2)', fontSize: 13 }}>
                  ${job.pay_per_hour}/hr · {job.experience_level} · {new Date(job.created_at).toLocaleDateString()}
                </div>
                <div style={{ marginTop: 6, display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                  {job.required_skills.slice(0, 3).map(s => (
                    <span key={s.id} className="tag tag-accent" style={{ fontSize: 11 }}>{s.name}</span>
                  ))}
                </div>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                <Link to={`/recruiter/jobs/${job.id}/applications`} className="btn btn-secondary btn-sm">
                  📨 {job.application_count} Applications
                </Link>
                <button className="btn btn-secondary btn-sm" onClick={() => toggleActive(job)}>
                  {job.is_active ? 'Deactivate' : 'Activate'}
                </button>
                <button className="btn btn-danger btn-sm" onClick={() => deleteJob(job.id)}>Delete</button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}