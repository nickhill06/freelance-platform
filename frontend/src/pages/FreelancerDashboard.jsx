import { useState, useEffect, useCallback } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import api from '../api/client'
import toast from 'react-hot-toast'

function JobCard({ job, onApply }) {
  const statusBadge = job.user_application_status
  return (
    <div className="card card-elevated fade-in" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 12 }}>
        <div style={{ flex: 1 }}>
          <h3 style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: 17, marginBottom: 4 }}>
            {job.title}
          </h3>
          <div style={{ color: 'var(--text-2)', fontSize: 13 }}>
            by {job.recruiter.first_name || job.recruiter.email}
          </div>
        </div>
        <div style={{ textAlign: 'right', flexShrink: 0 }}>
          <div style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: 18, color: 'var(--accent-2)' }}>
            ${job.pay_per_hour}/hr
          </div>
          <span className="tag" style={{ marginTop: 4 }}>{job.experience_level}</span>
        </div>
      </div>

      <p style={{ color: 'var(--text-2)', fontSize: 13, lineHeight: 1.6 }}>
        {job.description.length > 150 ? job.description.slice(0, 150) + '…' : job.description}
      </p>

      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
        {job.required_skills.slice(0, 4).map(s => (
          <span key={s.id} className="tag tag-accent">{s.name}</span>
        ))}
        {job.tech_stack.slice(0, 3).map(t => (
          <span key={t.id} className="tag">{t.name}</span>
        ))}
      </div>

      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: 4 }}>
        <div style={{ fontSize: 12, color: 'var(--text-3)' }}>
          {new Date(job.created_at).toLocaleDateString()} · {job.application_count} applicants
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          <Link to={`/jobs/${job.id}`} className="btn btn-secondary btn-sm">View</Link>
          {statusBadge ? (
            <span className={`badge badge-${statusBadge}`} style={{ alignSelf: 'center' }}>
              {statusBadge}
            </span>
          ) : (
            <button className="btn btn-primary btn-sm" onClick={() => onApply(job)}>
              I'm Interested
            </button>
          )}
        </div>
      </div>
    </div>
  )
}

export default function FreelancerDashboard() {
  const { user } = useAuth()
  const [jobs, setJobs] = useState([])
  const [loading, setLoading] = useState(true)
  const [stats, setStats] = useState({})
  const [search, setSearch] = useState('')
  const [sortBy, setSortBy] = useState('-created_at')
  const [expFilter, setExpFilter] = useState('')
  const [page, setPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)
  const [applyModal, setApplyModal] = useState(null)
  const [coverLetter, setCoverLetter] = useState('')
  const [applying, setApplying] = useState(false)

  const fetchJobs = useCallback(async () => {
    setLoading(true)
    try {
      const params = new URLSearchParams({ page, sort_by: sortBy })
      if (search) params.set('search', search)
      if (expFilter) params.set('experience_level', expFilter)
      const { data } = await api.get(`/jobs/?${params}`)
      setJobs(data.results || data)
      if (data.count) setTotalPages(Math.ceil(data.count / 10))
    } catch {
      toast.error('Failed to load jobs')
    } finally {
      setLoading(false)
    }
  }, [page, sortBy, search, expFilter])

  useEffect(() => { fetchJobs() }, [fetchJobs])
  useEffect(() => {
    api.get('/dashboard/stats/').then(({ data }) => setStats(data)).catch(() => {})
  }, [])

  const handleApply = async () => {
    if (!applyModal) return
    setApplying(true)
    try {
      await api.post('/applications/', { job_id: applyModal.id, cover_letter: coverLetter })
      toast.success('Application submitted! 🎉')
      setApplyModal(null)
      setCoverLetter('')
      fetchJobs()
    } catch (err) {
      toast.error(err.response?.data?.non_field_errors?.[0] || 'Failed to apply')
    } finally {
      setApplying(false)
    }
  }

  const handleSearchSubmit = (e) => { e.preventDefault(); setPage(1); fetchJobs() }

  return (
    <div className="container" style={{ padding: '0 24px 60px' }}>
      <div className="page-header">
        <h1 className="page-title">Find Your Next Gig</h1>
        <p className="page-subtitle">Welcome back, {user.first_name || 'Freelancer'}</p>
      </div>

      {/* Stats */}
      <div className="grid-3" style={{ marginBottom: 32 }}>
        {[
          { label: 'Jobs Applied', value: stats.total_applied || 0 },
          { label: 'Accepted', value: stats.accepted || 0 },
          { label: 'Pending', value: stats.pending || 0 },
        ].map(s => (
          <div key={s.label} className="stat-card">
            <div className="stat-value">{s.value}</div>
            <div className="stat-label">{s.label}</div>
          </div>
        ))}
      </div>

      {/* Filters */}
      <form onSubmit={handleSearchSubmit} style={{ display: 'flex', gap: 10, marginBottom: 24, flexWrap: 'wrap' }}>
        <input
          className="form-input"
          placeholder="Search jobs by title..."
          value={search}
          onChange={e => setSearch(e.target.value)}
          style={{ flex: 1, minWidth: 200 }}
        />
        <select
          className="form-select"
          value={expFilter}
          onChange={e => { setExpFilter(e.target.value); setPage(1) }}
          style={{ width: 150 }}
        >
          <option value="">All Levels</option>
          <option value="junior">Junior</option>
          <option value="mid">Mid-level</option>
          <option value="senior">Senior</option>
        </select>
        <select
          className="form-select"
          value={sortBy}
          onChange={e => { setSortBy(e.target.value); setPage(1) }}
          style={{ width: 170 }}
        >
          <option value="-created_at">Newest First</option>
          <option value="created_at">Oldest First</option>
          <option value="-pay_per_hour">Highest Pay</option>
          <option value="pay_per_hour">Lowest Pay</option>
        </select>
        <button type="submit" className="btn btn-primary">Search</button>
      </form>

      {/* Jobs */}
      {loading ? (
        <div className="loading-center"><div className="spinner" /></div>
      ) : jobs.length === 0 ? (
        <div className="empty-state">
          <div className="empty-state-icon">🔍</div>
          <div className="empty-state-title">No jobs found</div>
          <p>Try adjusting your search filters</p>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          {jobs.map(job => (
            <JobCard key={job.id} job={job} onApply={setApplyModal} />
          ))}
        </div>
      )}

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="pagination">
          <button className="page-btn" onClick={() => setPage(p => p - 1)} disabled={page === 1}>‹</button>
          {Array.from({ length: totalPages }, (_, i) => i + 1).map(p => (
            <button key={p} className={`page-btn ${page === p ? 'active' : ''}`} onClick={() => setPage(p)}>{p}</button>
          ))}
          <button className="page-btn" onClick={() => setPage(p => p + 1)} disabled={page === totalPages}>›</button>
        </div>
      )}

      {/* Apply Modal */}
      {applyModal && (
        <div style={{
          position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.7)', backdropFilter: 'blur(4px)',
          display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 999, padding: 24,
        }} onClick={e => e.target === e.currentTarget && setApplyModal(null)}>
          <div className="card card-elevated fade-in" style={{ width: '100%', maxWidth: 500 }}>
            <h2 style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: 20, marginBottom: 6 }}>
              Apply for: {applyModal.title}
            </h2>
            <p style={{ color: 'var(--text-2)', fontSize: 14, marginBottom: 20 }}>
              ${applyModal.pay_per_hour}/hr · {applyModal.experience_level}
            </p>
            <div className="form-group">
              <label className="form-label">Cover Letter (optional)</label>
              <textarea
                className="form-textarea"
                placeholder="Tell the recruiter why you're a great fit..."
                value={coverLetter}
                onChange={e => setCoverLetter(e.target.value)}
                style={{ minHeight: 120 }}
              />
            </div>
            <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end' }}>
              <button className="btn btn-secondary" onClick={() => setApplyModal(null)}>Cancel</button>
              <button className="btn btn-primary" onClick={handleApply} disabled={applying}>
                {applying ? 'Submitting…' : "I'm Interested 🚀"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}