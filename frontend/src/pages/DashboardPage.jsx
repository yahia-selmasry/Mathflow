import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { getTopics } from '../api/endpoints'

const STATUS_CONFIG = {
  not_started: { label: 'Not Started', badgeClass: 'badge-locked' },
  in_progress: { label: 'In Progress', badgeClass: 'badge-progress' },
  completed: { label: 'Completed', badgeClass: 'badge-completed' },
}

export default function DashboardPage() {
  const { user } = useAuth()
  const [topics, setTopics] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    let cancelled = false

    async function loadTopics() {
      setLoading(true)
      setError(null)
      try {
        const { data } = await getTopics()
        if (!cancelled) setTopics(data.topics || [])
      } catch {
        if (!cancelled) setError('Could not load topics. Please try again.')
      } finally {
        if (!cancelled) setLoading(false)
      }
    }

    loadTopics()
    return () => {
      cancelled = true
    }
  }, [])

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <h1 className="text-2xl sm:text-3xl font-bold text-ink">
          Welcome, {user?.displayName || 'Student'}!
        </h1>
        <Link to="/progress" className="btn-outline self-start sm:self-auto">
          View Progress
        </Link>
      </div>

      {loading && <p className="text-gray-500">Loading topics…</p>}

      {error && (
        <div className="text-sm text-red-600 bg-red-50 border border-red-200 rounded-lg px-3 py-2">
          {error}
        </div>
      )}

      {!loading && !error && topics.length === 0 && (
        <p className="text-gray-500">No topics available yet.</p>
      )}

      {!loading && !error && topics.length > 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 sm:gap-6">
          {topics.map((topic) => {
            const status = STATUS_CONFIG[topic.status] || STATUS_CONFIG.not_started
            return (
              <div key={topic.id} className="card flex flex-col gap-3">
                <div className="flex items-start justify-between gap-2">
                  <h2 className="text-lg font-semibold text-ink">{topic.name}</h2>
                  <span className={status.badgeClass}>{status.label}</span>
                </div>
                <Link to={`/topics/${topic.id}/pretest`} className="btn-primary mt-auto">
                  Start Topic
                </Link>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
