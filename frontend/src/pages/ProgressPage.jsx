import { useEffect, useState } from 'react'
import {
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { getProgress, getGraphData } from '../api/endpoints'

const LINE_COLORS = ['#3B82F6', '#10B981', '#F59E0B', '#8B5CF6', '#EC4899', '#14B8A6']

function buildChartData(graphData) {
  const topicNames = Array.from(new Set(graphData.map((point) => point.topic)))
  const dates = Array.from(new Set(graphData.map((point) => point.date))).sort(
    (a, b) => new Date(a) - new Date(b)
  )

  const rows = dates.map((date) => {
    const row = { date }
    graphData
      .filter((point) => point.date === date)
      .forEach((point) => {
        row[point.topic] = point.score
      })
    return row
  })

  return { rows, topicNames }
}

export default function ProgressPage() {
  const [progress, setProgress] = useState(null)
  const [graphData, setGraphData] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    let cancelled = false

    async function loadProgress() {
      setLoading(true)
      setError(null)
      try {
        const [progressRes, graphRes] = await Promise.all([getProgress(), getGraphData()])
        if (!cancelled) {
          setProgress(progressRes.data)
          setGraphData(graphRes.data.graphData || [])
        }
      } catch {
        if (!cancelled) setError('Could not load progress data. Please try again.')
      } finally {
        if (!cancelled) setLoading(false)
      }
    }

    loadProgress()
    return () => {
      cancelled = true
    }
  }, [])

  if (loading) return <p className="text-gray-500">Loading progress…</p>

  if (error) {
    return (
      <div className="text-sm text-red-600 bg-red-50 border border-red-200 rounded-lg px-3 py-2">
        {error}
      </div>
    )
  }

  const stats = progress?.overallStats
  const topics = progress?.topics || []
  const { rows, topicNames } = buildChartData(graphData)

  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-2xl sm:text-3xl font-bold text-ink">Your Progress</h1>

      {stats && (
        <div className="card">
          <p className="text-ink font-medium">
            {stats.topicsCompleted}/{stats.totalTopics} topics complete · Average score:{' '}
            {stats.averageScore}
          </p>
        </div>
      )}

      <div className="card">
        <h2 className="text-lg font-semibold text-ink mb-4">Score Over Time</h2>
        {rows.length === 0 ? (
          <p className="text-gray-500 text-sm">No progress data yet.</p>
        ) : (
          <div className="w-full h-72 sm:h-96">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={rows} margin={{ top: 8, right: 16, left: 0, bottom: 8 }}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="date" tick={{ fontSize: 12 }} />
                <YAxis domain={[0, 100]} tick={{ fontSize: 12 }} />
                <Tooltip />
                <Legend />
                {topicNames.map((topicName, index) => (
                  <Line
                    key={topicName}
                    type="monotone"
                    dataKey={topicName}
                    name={topicName}
                    stroke={LINE_COLORS[index % LINE_COLORS.length]}
                    connectNulls
                    strokeWidth={2}
                  />
                ))}
              </LineChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>

      <div className="flex flex-col gap-4">
        <h2 className="text-lg font-semibold text-ink">Topic Breakdown</h2>
        {topics.length === 0 && <p className="text-gray-500 text-sm">No topic data yet.</p>}
        {topics.map((topic) => (
          <div key={topic.topicId} className="card flex flex-col gap-2">
            <div className="flex items-center justify-between">
              <h3 className="font-semibold text-ink">{topic.topicName}</h3>
              <span
                className={
                  topic.status === 'completed'
                    ? 'badge-completed'
                    : topic.status === 'in_progress'
                    ? 'badge-progress'
                    : 'badge-locked'
                }
              >
                {topic.status?.replace('_', ' ')}
              </span>
            </div>
            <dl className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-sm text-gray-600">
              <div>
                <dt className="text-gray-400">Pretest Score</dt>
                <dd className="font-medium text-ink">{topic.pretestScore ?? '—'}</dd>
              </div>
              <div>
                <dt className="text-gray-400">Games Completed</dt>
                <dd className="font-medium text-ink">{topic.gamesCompleted ?? '—'}</dd>
              </div>
              <div>
                <dt className="text-gray-400">Quiz Scores</dt>
                <dd className="font-medium text-ink">
                  {Array.isArray(topic.quizScores) && topic.quizScores.length > 0
                    ? topic.quizScores.join(', ')
                    : '—'}
                </dd>
              </div>
              <div>
                <dt className="text-gray-400">Avg Quiz Score</dt>
                <dd className="font-medium text-ink">{topic.averageQuizScore ?? '—'}</dd>
              </div>
            </dl>
          </div>
        ))}
      </div>
    </div>
  )
}
