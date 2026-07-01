import { useState } from 'react'
import { Link } from 'react-router-dom'
import { submitGame } from '../api/endpoints'

export default function GameEquationSolverPage({ content, topicId, gameId }) {
  const [answer, setAnswer] = useState('')
  const [hintsUsed, setHintsUsed] = useState(0)
  const [submitting, setSubmitting] = useState(false)
  const [feedback, setFeedback] = useState(null)
  const [error, setError] = useState(null)

  const hints = content?.hints || []
  const visibleHints = hints.slice(0, hintsUsed)
  const estimatedDeduction = Math.min(hintsUsed * 10, 100)

  const handleHint = () => {
    setHintsUsed((count) => Math.min(count + 1, hints.length))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!answer.trim()) return

    setSubmitting(true)
    setError(null)
    try {
      const { data } = await submitGame(gameId, answer)
      setFeedback(data)
    } catch {
      setError('Could not submit your answer. Please try again.')
    } finally {
      setSubmitting(false)
    }
  }

  const handleRetry = () => {
    setFeedback(null)
    setAnswer('')
  }

  const gameComplete = feedback?.nextAction === 'game_complete'

  return (
    <div className="max-w-2xl mx-auto flex flex-col gap-6 py-4">
      <div>
        <h1 className="text-2xl font-bold text-ink">{content?.title || 'Equation Solver'}</h1>
        {content?.scenario && <p className="text-sm text-gray-500 mt-1">{content.scenario}</p>}
      </div>

      <div className="card flex flex-col gap-4">
        {content?.equation && (
          <p className="text-xl font-mono font-semibold text-ink text-center bg-surface rounded-lg py-4">
            {content.equation}
          </p>
        )}

        {hints.length > 0 && (
          <div className="flex flex-col gap-2">
            <button
              type="button"
              onClick={handleHint}
              disabled={hintsUsed >= hints.length}
              className="btn-accent self-start px-4 py-2 text-sm"
            >
              {hintsUsed >= hints.length ? 'No More Hints' : 'Hint'}
            </button>
            {visibleHints.length > 0 && (
              <ul className="text-sm text-gray-600 list-disc list-inside flex flex-col gap-1">
                {visibleHints.map((hint, index) => (
                  <li key={index}>{hint}</li>
                ))}
              </ul>
            )}
            {hintsUsed > 0 && (
              <p className="text-xs text-gray-400">
                Hints used: {hintsUsed} (approx. -{estimatedDeduction} pts)
              </p>
            )}
          </div>
        )}

        {!gameComplete && (
          <form onSubmit={handleSubmit} className="flex flex-col gap-3">
            <div>
              <label htmlFor="answer" className="label">
                Your Answer
              </label>
              <input
                id="answer"
                type="text"
                className="input-field"
                value={answer}
                onChange={(e) => setAnswer(e.target.value)}
              />
            </div>
            <button type="submit" className="btn-primary w-full" disabled={submitting || !answer.trim()}>
              {submitting ? 'Submitting…' : 'Submit'}
            </button>
          </form>
        )}

        {error && (
          <div className="text-sm text-red-600 bg-red-50 border border-red-200 rounded-lg px-3 py-2">
            {error}
          </div>
        )}

        {feedback && (
          <div
            className={`rounded-lg px-3 py-3 text-sm font-medium ${
              feedback.correct
                ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                : 'bg-amber-50 text-amber-700 border border-amber-200'
            }`}
          >
            <p>{feedback.correct ? 'Correct!' : 'Not quite — try again.'}</p>
            {feedback.feedback && <p className="mt-1 font-normal">{feedback.feedback}</p>}
            {typeof feedback.score === 'number' && (
              <p className="mt-1 font-normal">Score: {feedback.score}</p>
            )}
          </div>
        )}

        {feedback && !feedback.correct && !gameComplete && (
          <button type="button" onClick={handleRetry} className="btn-outline w-full">
            Try Again
          </button>
        )}

        {gameComplete && (
          <div className="flex flex-col gap-3 pt-2">
            <Link to={`/topics/${topicId}/quiz`} className="btn-primary w-full">
              Take the Quiz
            </Link>
            <Link to="/dashboard" className="btn-outline w-full">
              Back to Dashboard
            </Link>
          </div>
        )}
      </div>
    </div>
  )
}
