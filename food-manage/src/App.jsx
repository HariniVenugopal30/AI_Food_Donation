import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { useEffect, useState } from 'react'
import HomePage from './pages/HomePage'
import LoginPage from './pages/LoginPage'
import RegisterPage from './pages/RegisterPage'
import DonorDashboard from './pages/DonorDashboard'
import AddDonationPage from './pages/AddDonationPage'
import DonationHistoryPage from './pages/DonationHistoryPage'
import DonationDetailsPage from './pages/DonationDetailsPage'
import NGODashboard from './pages/NGODashboard'
import NGOHistoryPage from './pages/NGOHistoryPage'
import VolunteerDashboard from './pages/VolunteerDashboard'
import VolunteerHistoryPage from './pages/VolunteerHistoryPage'
import AIInsightsDashboard from './pages/AIInsightsDashboard'

const getDashboardRoute = (role) => {
  switch (role) {
    case 'donor':
      return '/donor-dashboard'
    case 'ngo':
      return '/ngo-dashboard'
    case 'volunteer':
      return '/volunteer-dashboard'
    default:
      return '/'
  }
}

// Safe parser to avoid JSON.parse crashes that can blank the app.
const getStoredAuth = () => {
  const token = localStorage.getItem('token')
  const rawUser = localStorage.getItem('user')
  if (!token || !rawUser) return { token: null, user: null }

  try {
    return { token, user: JSON.parse(rawUser) }
  } catch (err) {
    // Corrupt storage previously caused runtime error and white screen; clear and fallback.
    localStorage.removeItem('token')
    localStorage.removeItem('user')
    return { token: null, user: null }
  }
}

// Simple protection: load auth once, show fallback while loading to avoid early Navigate loops.
const ProtectedRoute = ({ children, allowedRoles }) => {
  const [authState, setAuthState] = useState({ token: null, user: null, ready: false })

  useEffect(() => {
    const { token, user } = getStoredAuth()
    setAuthState({ token, user, ready: true })
  }, [])

  // Avoid blocking render during initial check to prevent blank screen.
  if (!authState.ready) {
    return <div className="p-6 text-center text-slate-600">Loading...</div>
  }

  // If no auth info, force login
  if (!authState.token || !authState.user) {
    return <Navigate to="/login" replace />
  }

  // If role is required but doesn't match, send user to their dashboard to avoid loops.
  if (allowedRoles && !allowedRoles.includes(authState.user.role)) {
    return <Navigate to={getDashboardRoute(authState.user.role)} replace />
  }

  return children
}

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route
          path="/donor"
          element={(
            <ProtectedRoute allowedRoles={['donor']}>
              <DonorDashboard />
            </ProtectedRoute>
          )}
        />
        <Route
          path="/donor-dashboard"
          element={(
            <ProtectedRoute allowedRoles={['donor']}>
              <DonorDashboard />
            </ProtectedRoute>
          )}
        />
        <Route
          path="/donor/add"
          element={(
            <ProtectedRoute allowedRoles={['donor']}>
              <AddDonationPage />
            </ProtectedRoute>
          )}
        />
        <Route
          path="/donor/history"
          element={(
            <ProtectedRoute allowedRoles={['donor']}>
              <DonationHistoryPage />
            </ProtectedRoute>
          )}
        />
        <Route
          path="/donor/view/:id"
          element={(
            <ProtectedRoute allowedRoles={['donor']}>
              <DonationDetailsPage />
            </ProtectedRoute>
          )}
        />
        <Route
          path="/ngo"
          element={(
            <ProtectedRoute allowedRoles={['ngo']}>
              <NGODashboard />
            </ProtectedRoute>
          )}
        />
        <Route
          path="/ngo-dashboard"
          element={(
            <ProtectedRoute allowedRoles={['ngo']}>
              <NGODashboard />
            </ProtectedRoute>
          )}
        />
        <Route
          path="/ngo/history"
          element={(
            <ProtectedRoute allowedRoles={['ngo']}>
              <NGOHistoryPage />
            </ProtectedRoute>
          )}
        />
        <Route
          path="/volunteer"
          element={(
            <ProtectedRoute allowedRoles={['volunteer']}>
              <VolunteerDashboard />
            </ProtectedRoute>
          )}
        />
        <Route
          path="/volunteer-dashboard"
          element={(
            <ProtectedRoute allowedRoles={['volunteer']}>
              <VolunteerDashboard />
            </ProtectedRoute>
          )}
        />
        <Route
          path="/volunteer/history"
          element={(
            <ProtectedRoute allowedRoles={['volunteer']}>
              <VolunteerHistoryPage />
            </ProtectedRoute>
          )}
        />
        <Route
          path="/ai-insights"
          element={(
            <ProtectedRoute allowedRoles={['donor', 'ngo', 'volunteer']}>
              <AIInsightsDashboard />
            </ProtectedRoute>
          )}
        />
      </Routes>
    </BrowserRouter>
  )
}

export default App
