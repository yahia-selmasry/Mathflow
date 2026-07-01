import { useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
import { startGame, getGames } from '../api/endpoints'
import GameEquationSolverPage from './GameEquationSolverPage'
import GameRealWorldChallengePage from './GameRealWorldChallengePage'

export default function GamePage() {
  const { topicId, gameId } = useParams()

  const [content, setContent] = useState(null)
  const [gameType, setGameType] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    let cancelled = false

    async function loadGame() {
      setLoading(true)
      setError(null)
      try {
        const { data } = await startGame(gameId)
        if (cancelled) return

        const startedContent = data.content || data
        let type = data.type || startedContent?.type || null

        if (!type) {
          try {
            const { data: gamesData } = await getGames(topicId)
            const match = (gamesData.games || []).find((g) => String(g.id) === String(gameId))
            type = match?.type || null
          } catch {
            type = null
          }
        }

        setContent(startedContent)
        setGameType(type || 'equation_solver')
      } catch {
        if (!cancelled) setError('Could not load this game. Please try again.')
      } finally {
        if (!cancelled) setLoading(false)
      }
    }

    loadGame()
    return () => {
      cancelled = true
    }
  }, [gameId, topicId])

  if (loading) return <p className="text-gray-500">Loading game…</p>

  if (error) {
    return (
      <div className="text-sm text-red-600 bg-red-50 border border-red-200 rounded-lg px-3 py-2">
        {error}
      </div>
    )
  }

  if (gameType === 'real_world_challenge') {
    return <GameRealWorldChallengePage content={content} topicId={topicId} gameId={gameId} />
  }

  return <GameEquationSolverPage content={content} topicId={topicId} gameId={gameId} />
}
