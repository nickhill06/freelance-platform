import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import api from '../api/client'
import toast from 'react-hot-toast'

function MultiSelect({ label, options, selected, onChange }) {
  const [search, setSearch] = useState('')
  const filtered = options.filter(o =>
    o.name.toLowerCase().includes(search.toLowerCase()) && !selected.find(s => s.id === o.id)
  )

  return (
    <div className="form-group">
      <label className="form-label">{label}</label>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginBottom: 8 }}>
        {selected.map(s => (
          <span
            key={s.id}
            className="tag tag-accent"
            style={{ cursor: 'pointer' }}
            onClick={() => onChange(selected.filter(x => x.id !== s.id))}
          >
            {s.name} ✕
          </span>
        ))}
      </div>
      <input
        className="form-input"
        placeholder="Search and add..."
        value={search}
        onChange={e => setSearch(e.target.value)}
      />
      {search && filtered.length > 0 && (
        <div style={{
          background: 'var(--bg-3)',
          border: '1px solid var(--border)',
          borderRadius: 'var(--radius-sm)',
          marginTop: 4,
          maxHeight: 150,
          overflowY: 'auto',
        }}>
          {filtered.slice(0, 8).map(o => (
            <div
              key={o.id}
              style={{ padding: '8px 12px', cursor: 'pointer', fontSize: 13 }}
              onMouseEnter={e => e.target.style.background = 'var(--bg-4)'}
              onMouseLeave={e => e.target.style.background = 'transparent'}
              onClick={() => { onChange([...selected, o]); setSearch('') }}
            >
              {o.name}
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

export default function CreateJobPage() {
  const navigate = useNavigate()
  const [skills, setSkills] = useState([])
  const [techStacks, setTechStacks] = useState([])
  const [loading, setLoading] = useState(false)
  const [form, setForm] = useState({
    title: '', description: '', pay_per_hour: '', experience_level: 'mid',
    selectedSkills: [], selectedTechStacks: [],
  })

  useEffect(() => {
    Promise.all([api.get('/skills/'), api.get('/techstack/')])
      .then(([s, t]) => {
        setSkills(s.data.results || s.data)
        setTechStacks(t.data.results || t.data)
      })
  }, [])

  const set = k => e => setForm(p => ({ ...p, [k]: e.target.value }))

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    try {
      await api.post('/jobs/', {
        title: form.title,
        description: form.description,
        pay_per_hour: form.pay_per_hour,
        experience_level: form.experience_level,
        skill_ids: form.selectedSkills.map(s => s.id),
        tech_stack_ids: form.selectedTechStacks.map(s => s.id),
      })
      toast.success('Job posted successfully! 🎉')
      navigate('/recruiter')
    } catch (err) {
      const data = err.response?.data
      toast.error(data ? Object.values(data).flat().join(' ') : 'Failed to create job')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="container" style={{ padding: '40px 24px 60px', maxWidth: 700 }}>
      <div className="page-header">
        <h1 className="page-title">Post a New Job</h1>
        <p className="page-subtitle">Fill in the details to attract the right candidates</p>
      </div>

      <div className="card card-elevated fade-in">
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">Job Title *</label>
            <input
              className="form-input"
              placeholder="e.g. Senior React Developer"
              value={form.title}
              onChange={set('title')}
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label">Job Description *</label>
            <textarea
              className="form-textarea"
              placeholder="Describe the role, responsibilities, and requirements..."
              value={form.description}
              onChange={set('description')}
              style={{ minHeight: 140 }}
              required
            />
          </div>

          <div className="grid-2">
            <div className="form-group">
              <label className="form-label">Pay per Hour ($) *</label>
              <input
                type="number"
                className="form-input"
                placeholder="e.g. 75"
                value={form.pay_per_hour}
                onChange={set('pay_per_hour')}
                min="1"
                required
              />
            </div>
            <div className="form-group">
              <label className="form-label">Experience Level *</label>
              <select
                className="form-select"
                value={form.experience_level}
                onChange={set('experience_level')}
              >
                <option value="junior">Junior</option>
                <option value="mid">Mid-level</option>
                <option value="senior">Senior</option>
              </select>
            </div>
          </div>

          <MultiSelect
            label="Required Skills"
            options={skills}
            selected={form.selectedSkills}
            onChange={v => setForm(p => ({ ...p, selectedSkills: v }))}
          />

          <MultiSelect
            label="Tech Stack"
            options={techStacks}
            selected={form.selectedTechStacks}
            onChange={v => setForm(p => ({ ...p, selectedTechStacks: v }))}
          />

          <div style={{ display: 'flex', gap: 10, marginTop: 8 }}>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => navigate('/recruiter')}
            >
              Cancel
            </button>
            <button type="submit" className="btn btn-primary" disabled={loading}>
              {loading ? 'Posting…' : 'Post Job 🚀'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}