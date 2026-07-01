import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { getTopic, submitPretest, getGames } from '../api/endpoints'

export default function PretestPage() {
  const { topicId } = useParams()

  const [topic, setTopic] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  const [currentIndex, setCurrentIndex] = useState(0)
  const [answers, setAnswers] = useState({})

  const [submitting, setSubmitting] = useState(false)
  const [result, setResult] = useState(null)
  const [games, setGames] = useState([])

  useEffect(() => {
    let cancelled = false

    async function loadTopic() {
      setLoading(true)
      setError(null)
      try {
        const { data } = await getTopic(topicId)
        if (!cancelled) setTopic(data.topic)
      } catch {
        if (!cancelled) setError('Could not load the pretest. Please try again.')
      } finally {
        if (!cancelled) setLoading(false)
      }
    }

    loadTopic()
    return () => {
      cancelled = true
    }
  }, [topicId])

  const questions = topic?.pretest_questions || []
  const currentQuestion = questions[currentIndex]

  const handleSelectAnswer = (questionId, answer) => {
    setAnswers((prev) => ({ ...prev, [questionId]: answer }))
  }

  const handleNext = () => {
    setCurrentIndex((i) => Math.min(i + 1, questions.length - 1))
  }

  const handlePrevious = () => {
    setCurrentIndex((i) => Math.max(i - 1, 0))
  }

  const handleSubmit = async () => {
    setSubmitting(true)
    setError(null)
    try {
      const payload = Object.entries(answers).map(([questionId, answer]) => ({
        questionId,
        answer,
      }))
      const { data } = await submitPretest(topicId, payload)
      setResult(data)

      try {
        const { data: gamesData } = await getGames(topicId)
        setGames(gamesData.games || [])
      } catch {
        setGames([])
      }
    } catch {
      setError('Could not submit your pretest. Please try again.')
    } finally {
      setSubmitting(false)
    }
  }

  const handleRetry = () => {
    setResult(null)
    setAnswers({})
    setCurrentIndex(0)
  }

  if (loading) return <p className="text-gray-500">Loading…</p>

  if (error && !result) {
    return (
      <div className="text-sm text-red-600 bg-red-50 border border-red-200 rounded-lg px-3 py-2">
        {error}
      </div>
    )
  }

  if (result) {
    return (
      <div className="max-w-lg mx-auto flex flex-col gap-6 py-6">
        <div className="card text-center flex flex-col gap-3">
          <h1 className="text-2xl font-bold text-ink">Pretest Results</h1>
          <p className="text-3xl font-extrabold text-primary">{result.score}/5</p>
          <p className={`font-semibold ${result.passed ? 'text-emerald-600' : 'text-amber-600'}`}>
            {result.passed ? 'You passed!' : "You didn't pass — that's okay!"}
          </p>
          {result.feedback && <p className="text-sm text-gray-500">{result.feedback}</p>}
        </div>

        <div className="flex flex-col gap-3">
          {games.length > 0 ? (
            games.map((game) => (
              <Link
                key={game.id}
                to={`/topics/${topicId}/games/${game.id}`}
                className="btn-primary w-full"
              >
                Play {game.type === 'real_world_challenge' ? 'Real-World Challenge' : 'Equation Solver'}
              </Link>
            ))
          ) : (
            <Link to="/dashboard" className="btn-primary w-full">
              Back to Dashboard
            </Link>
          )}

          {!result.passed && (
            <button type="button" onClick={handleRetry} className="btn-outline w-full">
              Retry Pretest
            </button>
          )}

          <Link to="/dashboard" className="btn-outline w-full">
            Dashboard
          </Link>
        </div>
      </div>
    )
  }

  if (!currentQuestion) {
    return <p className="text-gray-500">No pretest questions available for this topic.</p>
  }

  const isLast = currentIndex === questions.length - 1
  const selectedAnswer = answers[currentQuestion.id]

  return (
    <div className="max-w-2xl mx-auto flex flex-col gap-6 py-4">
      <div>
        <h1 className="text-2xl font-bold text-ink">{topic?.name}</h1>
        <p className="text-sm text-gray-500 mt-1">
          Question {currentIndex + 1}/{questions.length}
        </p>
      </div>

      <div className="card flex flex-col gap-4">
        <p className="text-lg font-medium text-ink">{currentQuestion.question_text}</p>

        <div className="flex flex-col gap-2">
          {(currentQuestion.options || []).map((option) => {
            const selected = selectedAnswer === option
            return (
              <button
                key={option}
                type="button"
                onClick={() => handleSelectAnswer(currentQuestion.id, option)}
                aria-pressed={selected}
                className={`min-h-touch text-left px-4 py-3 rounded-lg border-2 font-medium transition-colors ${
                  selected
                    ? 'border-primary bg-primary/10 text-primary'
                    : 'border-gray-200 text-ink hover:border-primary-light'
                }`}
              >
                {option}
              </button>
            )
          })}
        </div>
      </div>

      {error && (
        <div className="text-sm text-red-600 bg-red-50 border border-red-200 rounded-lg px-3 py-2">
          {error}
        </div>
      )}

      <div className="flex justify-between gap-3">
        <button
          type="button"
          onClick={handlePrevious}
          disabled={currentIndex === 0}
          className="btn-outline"
        >
          Previous
        </button>

        {isLast ? (
          <button
            type="button"
            onClick={handleSubmit}
            disabled={submitting || !selectedAnswer}
            className="btn-primary"
          >
            {submitting ? 'Submitting…' : 'Submit Pretest'}
          </button>
        ) : (
          <button
            type="button"
            onClick={handleNext}
            disabled={!selectedAnswer}
            className="btn-primary"
          >
            Next
          </button>
        )}
      </div>
    </div>
  )
}
