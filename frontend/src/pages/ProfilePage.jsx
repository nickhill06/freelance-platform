import { useState, useEffect } from 'react'
import { useAuth } from '../context/AuthContext'
import api from '../api/client'
import toast from 'react-hot-toast'

function MultiSelect({ label, options, selected, onChange, placeholder }) {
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
        placeholder={placeholder || 'Search and add...'}
        value={search}
        onChange={e => setSearch(e.target.value)}
      />
      {search && filtered.length > 0 && (
        <div style={{
          background: 'var(--bg-3)',
          border: '1px solid var(--border)',
          borderRadius: 'var(--radius-sm)',
          marginTop: 4,
          maxHeight: 160,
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

export default function ProfilePage() {
  const { user } = useAuth()
  const [profile, setProfile] = useState(null)
  const [skills, setSkills] = useState([])
  const [techStacks, setTechStacks] = useState([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [form, setForm] = useState({
    education: '', experience: '', bio: '', hourly_rate: '',
    selectedSkills: [], selectedTechStacks: [],
  })

  useEffect(() => {
    Promise.all([
      api.get('/skills/'),
      api.get('/techstack/'),
      api.get('/profile/').catch(() => null),
    ]).then(([s, t, p]) => {
      setSkills(s.data.results || s.data)
      setTechStacks(t.data.results || t.data)
      if (p) {
        const prof = p.data
        setProfile(prof)
        setForm({
          education: prof.education || '',
          experience: prof.experience || '',
          bio: prof.bio || '',
          hourly_rate: prof.hourly_rate || '',
          selectedSkills: prof.skills || [],
          selectedTechStacks: prof.tech_stack || [],
        })
      }
    }).finally(() => setLoading(false))
  }, [])

  const handleSave = async (e) => {
    e.preventDefault()
    setSaving(true)
    const payload = {
      education: form.education,
      experience: form.experience,
      bio: form.bio,
      hourly_rate: form.hourly_rate || null,
      skill_ids: form.selectedSkills.map(s => s.id),
      tech_stack_ids: form.selectedTechStacks.map(s => s.id),
    }
    try {
      if (profile) {
        const { data } = await api.put('/profile/', payload)
        setProfile(data)
      } else {
        const { data } = await api.post('/profile/', payload)
        setProfile(data)
      }
      toast.success('Profile saved!')
    } catch {
      toast.error('Failed to save profile')
    } finally {
      setSaving(false)
    }
  }

  const set = k => e => setForm(p => ({ ...p, [k]: e.target.value }))

  if (loading) return <div className="loading-center"><div className="spinner" /></div>

  return (
    <div className="container" style={{ padding: '40px 24px', maxWidth: 760 }}>
      <div className="page-header">
        <h1 className="page-title">My Profile</h1>
        <p className="page-subtitle">Build your freelancer profile to attract recruiters</p>
      </div>

      <div className="card card-elevated fade-in">
        {/* User info header */}
        <div style={{
          display: 'flex', alignItems: 'center', gap: 16, marginBottom: 28,
          padding: '0 0 24px', borderBottom: '1px solid var(--border)'
        }}>
          <div style={{
            width: 56, height: 56, borderRadius: '50%',
            background: 'linear-gradient(135deg, var(--accent), var(--accent-2))',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: 22, color: '#fff',
          }}>
            {(user.first_name?.[0] || user.email[0]).toUpperCase()}
          </div>
          <div>
            <div style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: 18 }}>
              {user.first_name} {user.last_name}
            </div>
            <div style={{ color: 'var(--text-2)', fontSize: 14 }}>{user.email}</div>
          </div>
          {profile && <span className="badge badge-accepted" style={{ marginLeft: 'auto' }}>Profile Active</span>}
        </div>

        <form onSubmit={handleSave}>
          <div className="form-group">
            <label className="form-label">Education</label>
            <input
              className="form-input"
              placeholder="e.g. B.Tech CS, XYZ University"
              value={form.education}
              onChange={set('education')}
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label">Experience</label>
            <textarea
              className="form-textarea"
              placeholder="Describe your work experience..."
              value={form.experience}
              onChange={set('experience')}
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label">Bio</label>
            <textarea
              className="form-textarea"
              placeholder="A short intro about yourself..."
              value={form.bio}
              onChange={set('bio')}
              style={{ minHeight: 80 }}
            />
          </div>

          <div className="form-group">
            <label className="form-label">Hourly Rate ($/hr)</label>
            <input
              type="number"
              className="form-input"
              placeholder="e.g. 50"
              value={form.hourly_rate}
              onChange={set('hourly_rate')}
              min="0"
              step="0.01"
            />
          </div>

          <MultiSelect
            label="Skills"
            options={skills}
            selected={form.selectedSkills}
            onChange={v => setForm(p => ({ ...p, selectedSkills: v }))}
            placeholder="Search skills..."
          />

          <MultiSelect
            label="Tech Stack"
            options={techStacks}
            selected={form.selectedTechStacks}
            onChange={v => setForm(p => ({ ...p, selectedTechStacks: v }))}
            placeholder="Search tech stack..."
          />

          <button
            type="submit"
            className="btn btn-primary"
            disabled={saving}
            style={{ marginTop: 8 }}
          >
            {saving ? 'Saving…' : profile ? 'Update Profile' : 'Create Profile'}
          </button>
        </form>
      </div>
    </div>
  )
}