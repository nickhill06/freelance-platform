import { Link, useNavigate } from 'react-router-dom'
import { useState, useEffect } from 'react'
import { useAuth } from '../context/AuthContext'
import toast from 'react-hot-toast'
import api from '../api/client'

export default function Navbar() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const [unread, setUnread] = useState(0)

  useEffect(() => {
    if (!user) return
    api.get('/notifications/').then(({ data }) => {
      const items = data.results || data
      setUnread(items.filter(n => !n.is_read).length)
    }).catch(() => {})
    const interval = setInterval(() => {
      api.get('/notifications/').then(({ data }) => {
        const items = data.results || data
        setUnread(items.filter(n => !n.is_read).length)
      }).catch(() => {})
    }, 30000)
    return () => clearInterval(interval)
  }, [user])

  const handleLogout = async () => {
    await logout()
    toast.success('Logged out')
    navigate('/login')
  }

  return (
    <nav className="nav">
      <div className="container nav-inner">
        <Link to="/" className="nav-logo">
          Talent<span>Bridge</span>
        </Link>

        <div className="nav-links">
          {user ? (
            <>
              {user.user_type === 'freelancer' && (
                <>
                  <Link to="/freelancer" className="btn btn-secondary btn-sm">Dashboard</Link>
                  <Link to="/freelancer/applications" className="btn btn-secondary btn-sm">My Applications</Link>
                  <Link to="/freelancer/profile" className="btn btn-secondary btn-sm">Profile</Link>
                </>
              )}
              {user.user_type === 'recruiter' && (
                <>
                  <Link to="/recruiter" className="btn btn-secondary btn-sm">Dashboard</Link>
                  <Link to="/recruiter/create-job" className="btn btn-primary btn-sm">+ Post Job</Link>
                </>
              )}
              {unread > 0 && (
                <span className="tag tag-accent" style={{ cursor: 'default' }}>
                  🔔 {unread}
                </span>
              )}
              <span style={{ fontSize: 13, color: 'var(--text-2)' }}>
                {user.first_name || user.email.split('@')[0]}
              </span>
              <button className="btn btn-secondary btn-sm" onClick={handleLogout}>Logout</button>
            </>
          ) : (
            <>
              <Link to="/login" className="btn btn-secondary btn-sm">Login</Link>
              <Link to="/register" className="btn btn-primary btn-sm">Get Started</Link>
            </>
          )}
        </div>
      </div>
    </nav>
  )
}