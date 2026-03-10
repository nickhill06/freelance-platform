import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import api from '../api/client'
import toast from 'react-hot-toast'

export default function JobDetailPage() {
  const { id } = useParams()
  const { user } = useAuth()
  const navigate = useNavigate()
  const [job, setJob] = useState(null)
  const [loading, setLoading] = useState(true)
  const [applyModal, setApplyModal] = useState(false)
  const [coverLetter, setCoverLetter] = useState('')
  const [applying, setApplying] = useState(false)

  useEffect(() => {
    api.get(`/jobs/${id}/`)
      .then(({ data }) => setJob(data))
      .catch(() => { toast.error('Job not found'); navigate(-1) })
      .finally(() => setLoading(false))
  }, [id])

  const handleApply = async () => {
    setApplying(true)
    try {
      await api.post('/applications/', { job_id: job.id, cover_letter: coverLetter })
      toast.success('Application submitted! 🎉')
      setApplyModal(false)
      setJob(j => ({ ...j, user_application_status: 'applied' }))
    } catch (err) {
      toast.error(err.response?.data?.non_field_errors?.[0] || 'Failed to apply')
    } finally {
      setApplying(false)
    }
  }

  if (loading) return <div className="loading-center"><div className="spinner" /></div>
  if (!job) return null

  return (
    <div className="container" style={{ padding: '0 24px 60px', maxWidth: 760 }}>
      <div style={{ padding: '24px 0' }}>
        <button className="btn btn-secondary btn-sm" onClick={() => navigate(-1)}>
          ← Back
        </button>
      </div>

      <div className="card card-elevated fade-in">
        {/* Header */}
        <div style={{ borderBottom: '1px solid var(--border)', paddingBottom: 24, marginBottom: 24 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 16 }}>
            <h1 style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: 26, flex: 1 }}>
              {job.title}
            </h1>
            <div style={{ textAlign: 'right', flexShrink: 0 }}>
              <div style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: 24, color: 'var(--accent-2)' }}>
                ${job.pay_per_hour}/hr
              </div>
            </div>
          </div>
          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginTop: 12 }}>
            <span className="tag">{job.experience_level}</span>
            <span className={`tag ${job.is_active ? 'tag-success' : 'tag-danger'}`}>
              {job.is_active ? 'Active' : 'Closed'}
            </span>
            <span className="tag">{job.application_count} applicants</span>
          </div>
          <div style={{ color: 'var(--text-2)', fontSize: 13, marginTop: 10 }}>
            Posted by{' '}
            <strong style={{ color: 'var(--text)' }}>
              {job.recruiter.first_name} {job.recruiter.last_name}
            </strong>{' '}
            on {new Date(job.created_at).toLocaleDateString()}
          </div>
        </div>

        {/* Description */}
        <div style={{ marginBottom: 24 }}>
          <h2 style={{ fontFamily: 'var(--font-display)', fontWeight: 700, marginBottom: 10 }}>
            Description
          </h2>
          <p style={{ color: 'var(--text-2)', lineHeight: 1.8, whiteSpace: 'pre-wrap' }}>
            {job.description}
          </p>
        </div>

        {/* Skills */}
        {job.required_skills.length > 0 && (
          <div style={{ marginBottom: 24 }}>
            <h2 style={{ fontFamily: 'var(--font-display)', fontWeight: 700, marginBottom: 10 }}>
              Required Skills
            </h2>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
              {job.required_skills.map(s => (
                <span key={s.id} className="tag tag-accent">{s.name}</span>
              ))}
            </div>
          </div>
        )}

        {/* Tech Stack */}
        {job.tech_stack.length > 0 && (
          <div style={{ marginBottom: 32 }}>
            <h2 style={{ fontFamily: 'var(--font-display)', fontWeight: 700, marginBottom: 10 }}>
              Tech Stack
            </h2>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
              {job.tech_stack.map(t => (
                <span key={t.id} className="tag">{t.name}</span>
              ))}
            </div>
          </div>
        )}

        {/* Apply button */}
        {user.user_type === 'freelancer' && (
          <div>
            {job.user_application_status ? (
              <span
                className={`badge badge-${job.user_application_status}`}
                style={{ fontSize: 14, padding: '8px 16px' }}
              >
                Application: {job.user_application_status}
              </span>
            ) : (
              <button className="btn btn-primary btn-lg" onClick={() => setApplyModal(true)}>
                I'm Interested 🚀
              </button>
            )}
          </div>
        )}
      </div>

      {/* Apply Modal */}
      {applyModal && (
        <div style={{
          position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.7)',
          backdropFilter: 'blur(4px)', display: 'flex', alignItems: 'center',
          justifyContent: 'center', zIndex: 999, padding: 24,
        }} onClick={e => e.target === e.currentTarget && setApplyModal(false)}>
          <div className="card card-elevated fade-in" style={{ width: '100%', maxWidth: 500 }}>
            <h2 style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: 20, marginBottom: 16 }}>
              Apply for this position
            </h2>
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
              <button className="btn btn-secondary" onClick={() => setApplyModal(false)}>
                Cancel
              </button>
              <button className="btn btn-primary" onClick={handleApply} disabled={applying}>
                {applying ? 'Submitting…' : 'Submit Application'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}