import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { getQuizzes, submitQuiz, getTopics } from '../api/endpoints'

export default function QuizPage() {
  const { topicId } = useParams()

  const [questions, setQuestions] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  const [currentIndex, setCurrentIndex] = useState(0)
  const [answers, setAnswers] = useState({})

  const [submitting, setSubmitting] = useState(false)
  const [result, setResult] = useState(null)

  const [nextTopic, setNextTopic] = useState(null)
  const [nextTopicChecked, setNextTopicChecked] = useState(false)

  useEffect(() => {
    let cancelled = false

    async function loadQuizzes() {
      setLoading(true)
      setError(null)
      try {
        const { data } = await getQuizzes(topicId)
        if (!cancelled) setQuestions(data.quizzes || [])
      } catch {
        if (!cancelled) setError('Could not load the quiz. Please try again.')
      } finally {
        if (!cancelled) setLoading(false)
      }
    }

    loadQuizzes()
    return () => {
      cancelled = true
    }
  }, [topicId])

  useEffect(() => {
    if (!result) return
    let cancelled = false

    async function loadNextTopic() {
      try {
        const { data } = await getTopics()
        const topics = (data.topics || []).slice().sort((a, b) => a.order - b.order)
        const currentTopicIndex = topics.findIndex((t) => String(t.id) === String(topicId))
        const candidate = topics
          .slice(currentTopicIndex + 1)
          .find((t) => t.status !== 'completed')
        if (!cancelled) setNextTopic(candidate || null)
      } catch {
        if (!cancelled) setNextTopic(null)
      } finally {
        if (!cancelled) setNextTopicChecked(true)
      }
    }

    loadNextTopic()
    return () => {
      cancelled = true
    }
  }, [result, topicId])

  const currentQuestion = questions[currentIndex]

  const handleSelectAnswer = (quizId, answer) => {
    setAnswers((prev) => ({ ...prev, [quizId]: answer }))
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
      const payload = Object.entries(answers).map(([quizId, answer]) => ({ quizId, answer }))
      const { data } = await submitQuiz(topicId, payload)
      setResult(data)
    } catch {
      setError('Could not submit your quiz. Please try again.')
    } finally {
      setSubmitting(false)
    }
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
          <h1 className="text-2xl font-bold text-ink">Quiz Results</h1>
          <p className="text-3xl font-extrabold text-primary">
            {result.correctAnswers ?? result.score}/{result.totalQuestions ?? questions.length}
          </p>
          {result.feedback && <p className="text-sm text-gray-500">{result.feedback}</p>}
        </div>

        <div className="flex flex-col gap-3">
          <Link to="/dashboard" className="btn-outline w-full">
            View Dashboard
          </Link>
          {nextTopicChecked && nextTopic ? (
            <Link to={`/topics/${nextTopic.id}/pretest`} className="btn-primary w-full">
              Next Topic: {nextTopic.name}
            </Link>
          ) : (
            <Link to="/dashboard" className="btn-primary w-full">
              Next Topic
            </Link>
          )}
        </div>
      </div>
    )
  }

  if (!currentQuestion) {
    return <p className="text-gray-500">No quiz questions available for this topic.</p>
  }

  const isLast = currentIndex === questions.length - 1
  const selectedAnswer = answers[currentQuestion.id]

  return (
    <div className="max-w-2xl mx-auto flex flex-col gap-6 py-4">
      <div>
        <h1 className="text-2xl font-bold text-ink">Quiz</h1>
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
            {submitting ? 'Submitting…' : 'Submit Quiz'}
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
