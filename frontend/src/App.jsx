import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { Toaster } from 'react-hot-toast'
import { AuthProvider, useAuth } from './context/AuthContext'
import Navbar from './components/Navbar'
import LandingPage from './pages/LandingPage'
import LoginPage from './pages/LoginPage'
import RegisterPage from './pages/RegisterPage'
import FreelancerDashboard from './pages/FreelancerDashboard'
import RecruiterDashboard from './pages/RecruiterDashboard'
import ProfilePage from './pages/ProfilePage'
import JobDetailPage from './pages/JobDetailPage'
import CreateJobPage from './pages/CreateJobPage'
import JobApplicationsPage from './pages/JobApplicationsPage'
import MyApplicationsPage from './pages/MyApplicationsPage'

function ProtectedRoute({ children, allowedType }) {
  const { user, loading } = useAuth()
  if (loading) return <div className="loading-center"><div className="spinner" /></div>
  if (!user) return <Navigate to="/login" replace />
  if (allowedType && user.user_type !== allowedType) {
    return <Navigate to={user.user_type === 'recruiter' ? '/recruiter' : '/freelancer'} replace />
  }
  return children
}

function AppRoutes() {
  const { user, loading } = useAuth()
  if (loading) return <div className="loading-center"><div className="spinner" /></div>

  return (
    <>
      <Navbar />
      <Routes>
        <Route path="/" element={user
          ? <Navigate to={user.user_type === 'recruiter' ? '/recruiter' : '/freelancer'} replace />
          : <LandingPage />}
        />
        <Route path="/login" element={!user ? <LoginPage /> : <Navigate to="/" replace />} />
        <Route path="/register" element={!user ? <RegisterPage /> : <Navigate to="/" replace />} />

        <Route path="/freelancer" element={
          <ProtectedRoute allowedType="freelancer"><FreelancerDashboard /></ProtectedRoute>
        } />
        <Route path="/freelancer/profile" element={
          <ProtectedRoute allowedType="freelancer"><ProfilePage /></ProtectedRoute>
        } />
        <Route path="/freelancer/applications" element={
          <ProtectedRoute allowedType="freelancer"><MyApplicationsPage /></ProtectedRoute>
        } />

        <Route path="/recruiter" element={
          <ProtectedRoute allowedType="recruiter"><RecruiterDashboard /></ProtectedRoute>
        } />
        <Route path="/recruiter/create-job" element={
          <ProtectedRoute allowedType="recruiter"><CreateJobPage /></ProtectedRoute>
        } />
        <Route path="/recruiter/jobs/:jobId/applications" element={
          <ProtectedRoute allowedType="recruiter"><JobApplicationsPage /></ProtectedRoute>
        } />

        <Route path="/jobs/:id" element={
          <ProtectedRoute><JobDetailPage /></ProtectedRoute>
        } />

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </>
  )
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <AppRoutes />
        <Toaster
          position="top-right"
          toastOptions={{
            style: {
              background: '#1a1a24',
              color: '#f0f0f5',
              border: '1px solid rgba(255,255,255,0.07)',
              fontFamily: "'DM Sans', sans-serif",
            },
          }}
        />
      </AuthProvider>
    </BrowserRouter>
  )
}
