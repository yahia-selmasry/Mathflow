import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

const HOBBIES = [
  { value: 'gaming', label: 'Gaming', icon: '🎮' },
  { value: 'sports', label: 'Sports', icon: '⚽' },
  { value: 'music', label: 'Music', icon: '🎵' },
  { value: 'art', label: 'Art', icon: '🎨' },
  { value: 'coding', label: 'Coding', icon: '💻' },
  { value: 'anime', label: 'Anime', icon: '🍥' },
  { value: 'fitness', label: 'Fitness', icon: '💪' },
  { value: 'cooking', label: 'Cooking', icon: '🍳' },
]

function getPasswordStrength(password) {
  if (!password) return { label: '', score: 0 }

  let score = 0
  if (password.length >= 8) score += 1
  if (password.length >= 12) score += 1
  if (/[A-Z]/.test(password)) score += 1
  if (/[0-9]/.test(password)) score += 1
  if (/[^A-Za-z0-9]/.test(password)) score += 1

  if (score <= 1) return { label: 'Weak', score: 1, color: 'bg-red-500', text: 'text-red-600' }
  if (score <= 3) return { label: 'Medium', score: 2, color: 'bg-amber-500', text: 'text-amber-600' }
  return { label: 'Strong', score: 3, color: 'bg-emerald-500', text: 'text-emerald-600' }
}

export default function SignupPage() {
  const { signup, loading, error } = useAuth()
  const navigate = useNavigate()

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [grade, setGrade] = useState('9')
  const [displayName, setDisplayName] = useState('')
  const [hobbyPreference, setHobbyPreference] = useState('')
  const [formError, setFormError] = useState(null)

  const strength = getPasswordStrength(password)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setFormError(null)

    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    if (!email || !emailPattern.test(email)) {
      setFormError('Please enter a valid email address.')
      return
    }
    if (!password || password.length < 8) {
      setFormError('Password must be at least 8 characters long.')
      return
    }
    if (!displayName.trim()) {
      setFormError('Please enter a display name.')
      return
    }
    if (!grade) {
      setFormError('Please select your grade.')
      return
    }
    if (!hobbyPreference) {
      setFormError('Please select a hobby.')
      return
    }

    try {
      await signup({
        email,
        password,
        grade: Number(grade),
        displayName: displayName.trim(),
        hobbyPreference,
      })
      navigate('/dashboard')
    } catch {
      // error already captured in auth context
    }
  }

  return (
    <div className="max-w-2xl mx-auto flex flex-col gap-6 py-6 sm:py-10">
      <h1 className="text-2xl sm:text-3xl font-bold text-ink text-center">Create Your Account</h1>

      <form onSubmit={handleSubmit} className="card flex flex-col gap-5">
        {(formError || error) && (
          <div className="text-sm text-red-600 bg-red-50 border border-red-200 rounded-lg px-3 py-2">
            {formError || error}
          </div>
        )}

        <div>
          <label htmlFor="email" className="label">
            Email
          </label>
          <input
            id="email"
            type="email"
            className="input-field"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            autoComplete="email"
          />
        </div>

        <div>
          <label htmlFor="password" className="label">
            Password
          </label>
          <input
            id="password"
            type="password"
            className="input-field"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            autoComplete="new-password"
          />
          {password && (
            <div className="mt-2">
              <div className="h-1.5 w-full rounded-full bg-gray-200 overflow-hidden">
                <div
                  className={`h-full ${strength.color} transition-all duration-150`}
                  style={{ width: `${(strength.score / 3) * 100}%` }}
                />
              </div>
              <p className={`text-xs mt-1 font-medium ${strength.text}`}>{strength.label} password</p>
            </div>
          )}
        </div>

        <div>
          <label htmlFor="displayName" className="label">
            Display Name
          </label>
          <input
            id="displayName"
            type="text"
            className="input-field"
            value={displayName}
            onChange={(e) => setDisplayName(e.target.value)}
            autoComplete="nickname"
          />
        </div>

        <div>
          <label htmlFor="grade" className="label">
            Grade
          </label>
          <select
            id="grade"
            className="input-field"
            value={grade}
            onChange={(e) => setGrade(e.target.value)}
          >
            <option value="9">Grade 9</option>
            <option value="10">Grade 10</option>
          </select>
        </div>

        <div>
          <span className="label">Pick a Hobby</span>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {HOBBIES.map((hobby) => {
              const selected = hobbyPreference === hobby.value
              return (
                <button
                  key={hobby.value}
                  type="button"
                  onClick={() => setHobbyPreference(hobby.value)}
                  aria-pressed={selected}
                  className={`min-h-touch flex flex-col items-center justify-center gap-1 rounded-lg border-2 px-3 py-3 text-sm font-medium transition-colors ${
                    selected
                      ? 'border-primary bg-primary/10 text-primary'
                      : 'border-gray-200 text-ink hover:border-primary-light'
                  }`}
                >
                  <span className="text-xl" aria-hidden="true">
                    {hobby.icon}
                  </span>
                  {hobby.label}
                </button>
              )
            })}
          </div>
        </div>

        <button type="submit" className="btn-primary w-full" disabled={loading}>
          {loading ? 'Creating account…' : 'Sign Up'}
        </button>
      </form>
    </div>
  )
}
