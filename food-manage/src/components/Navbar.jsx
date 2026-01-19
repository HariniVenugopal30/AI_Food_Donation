import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

function Navbar() {
  const { isAuthenticated, ready, logout } = useAuth()
  const navigate = useNavigate()

  const handleLogout = () => {
    // Use context logout to clear auth; navigate without any popups.
    logout()
    navigate('/login')
  }

  return (
    <nav className="fixed top-0 left-0 right-0 h-16 w-full bg-green-600 shadow-lg z-50">
      <div className="h-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between">
        <Link to="/" className="text-xl font-bold text-white hover:text-green-100 transition-colors">
          Food Management
        </Link>
        <div className="flex gap-4 sm:gap-6 md:gap-8">
          <Link to="/" className="text-white hover:text-green-100 transition-colors font-medium">
            Home
          </Link>
          {/* Auth-based rendering: after auth is hydrated, show public entry points only when logged out. */}
          {ready && isAuthenticated === false && (
            <>
              <Link to="/login" className="text-white hover:text-green-100 transition-colors font-medium">
                Login
              </Link>
              <Link to="/register" className="text-white hover:text-green-100 transition-colors font-medium">
                Register
              </Link>
            </>
          )}

          {/* When authenticated (any role), hide login/register and show only logout. */}
          {ready && isAuthenticated === true && (
            <div className="flex items-center gap-4">
              <button
                type="button"
                onClick={handleLogout}
                className="text-white hover:text-green-100 transition-colors font-medium"
              >
                Logout
              </button>
            </div>
          )}
        </div>
      </div>
    </nav>
  )
}

export default Navbar
