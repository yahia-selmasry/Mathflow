import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function Navbar() {
  const { isAuthenticated, user, logout } = useAuth()
  const navigate = useNavigate()

  const handleLogout = async () => {
    await logout()
    navigate('/login')
  }

  return (
    <header className="bg-white border-b border-gray-200 sticky top-0 z-10">
      <nav className="max-w-app mx-auto flex items-center justify-between px-4 sm:px-6 py-3">
        <Link to={isAuthenticated ? '/dashboard' : '/'} className="flex items-center gap-2 font-bold text-lg text-primary">
          <span aria-hidden="true">📐</span>
          MathFlow
        </Link>

        {isAuthenticated ? (
          <div className="flex items-center gap-3 sm:gap-4">
            <Link to="/dashboard" className="hidden sm:inline text-sm font-medium text-ink hover:text-primary min-h-touch flex items-center">
              Dashboard
            </Link>
            <Link to="/progress" className="hidden sm:inline text-sm font-medium text-ink hover:text-primary min-h-touch flex items-center">
              Progress
            </Link>
            <span className="text-sm text-gray-500 hidden md:inline">Hi, {user?.displayName || 'Student'}</span>
            <button type="button" onClick={handleLogout} className="btn-outline px-4 py-2 text-sm">
              Log out
            </button>
          </div>
        ) : (
          <div className="flex items-center gap-2 sm:gap-3">
            <Link to="/login" className="btn-outline px-4 py-2 text-sm">
              Login
            </Link>
            <Link to="/signup" className="btn-primary px-4 py-2 text-sm">
              Sign Up
            </Link>
          </div>
        )}
      </nav>
    </header>
  )
}
