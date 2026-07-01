import { useState } from 'react'
import { Link } from 'react-router-dom'
import { submitGame } from '../api/endpoints'

export default function GameRealWorldChallengePage({ content, topicId, gameId }) {
  const questions = Array.isArray(content?.questions) ? content.questions : null

  if (questions) {
    return <MultiQuestionChallenge questions={questions} gameId={gameId} topicId={topicId} content={content} />
  }

  return <FreeformChallenge content={content} topicId={topicId} gameId={gameId} />
}

function MultiQuestionChallenge({ questions, gameId, topicId, content }) {
  const [currentIndex, setCurrentIndex] = useState(0)
  const [answer, setAnswer] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState(null)
  const [responses, setResponses] = useState([])
  const [finished, setFinished] = useState(false)
  const [lastFeedback, setLastFeedback] = useState(null)

  const currentQuestion = questions[currentIndex]
  const isLast = currentIndex === questions.length - 1

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!answer) return

    setSubmitting(true)
    setError(null)
    try {
      const { data } = await submitGame(gameId, answer)
      setResponses((prev) => [...prev, data])
      setLastFeedback(data)

      if (isLast || data.nextAction === 'game_complete') {
        setFinished(true)
      } else {
        setCurrentIndex((i) => i + 1)
        setAnswer('')
      }
    } catch {
      setError('Could not submit your answer. Please try again.')
    } finally {
      setSubmitting(false)
    }
  }

  if (finished) {
    const totalScore = responses.reduce((sum, r) => sum + (r.score || 0), 0)
    const correctCount = responses.filter((r) => r.correct).length

    return (
      <div className="max-w-lg mx-auto flex flex-col gap-6 py-6">
        <div className="card text-center flex flex-col gap-3">
          <h1 className="text-2xl font-bold text-ink">{content?.title || 'Real-World Challenge'} Complete</h1>
          <p className="text-3xl font-extrabold text-primary">{totalScore} pts</p>
          <p className="text-sm text-gray-500">
            {correctCount}/{responses.length} correct
          </p>
          {lastFeedback?.feedback && <p className="text-sm text-gray-500">{lastFeedback.feedback}</p>}
        </div>
        <div className="flex flex-col gap-3">
          <Link to={`/topics/${topicId}/quiz`} className="btn-primary w-full">
            Take the Quiz
          </Link>
          <Link to="/dashboard" className="btn-outline w-full">
            Back to Dashboard
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="max-w-2xl mx-auto flex flex-col gap-6 py-4">
      <div>
        <h1 className="text-2xl font-bold text-ink">{content?.title || 'Real-World Challenge'}</h1>
        <p className="text-sm text-gray-500 mt-1">
          Question {currentIndex + 1}/{questions.length}
        </p>
      </div>

      <form onSubmit={handleSubmit} className="card flex flex-col gap-4">
        <p className="text-lg font-medium text-ink">{currentQuestion?.question_text}</p>

        <div className="flex flex-col gap-2">
          {(currentQuestion?.options || []).map((option) => {
            const selected = answer === option
            return (
              <button
                key={option}
                type="button"
                onClick={() => setAnswer(option)}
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

        {error && (
          <div className="text-sm text-red-600 bg-red-50 border border-red-200 rounded-lg px-3 py-2">
            {error}
          </div>
        )}

        <button type="submit" className="btn-primary w-full" disabled={submitting || !answer}>
          {submitting ? 'Submitting…' : isLast ? 'Finish' : 'Next Question'}
        </button>
      </form>
    </div>
  )
}

function FreeformChallenge({ content, topicId, gameId }) {
  const [answer, setAnswer] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [feedback, setFeedback] = useState(null)
  const [error, setError] = useState(null)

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

  const gameComplete = feedback?.nextAction === 'game_complete'

  return (
    <div className="max-w-2xl mx-auto flex flex-col gap-6 py-4">
      <div>
        <h1 className="text-2xl font-bold text-ink">{content?.title || 'Real-World Challenge'}</h1>
        {content?.scenario && <p className="text-sm text-gray-500 mt-1">{content.scenario}</p>}
      </div>

      <div className="card flex flex-col gap-4">
        {!gameComplete && (
          <form onSubmit={handleSubmit} className="flex flex-col gap-3">
            <div>
              <label htmlFor="challenge-answer" className="label">
                Your Answer
              </label>
              <input
                id="challenge-answer"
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
