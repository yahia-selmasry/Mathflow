import apiClient from './client'

// Auth
export const signup = (payload) => apiClient.post('/api/auth/signup', payload)
export const login = (payload) => apiClient.post('/api/auth/login', payload)
export const logout = () => apiClient.post('/api/auth/logout')

// Topics & pretests
export const getTopics = () => apiClient.get('/api/topics')
export const getTopic = (topicId) => apiClient.get(`/api/topics/${topicId}`)
export const submitPretest = (topicId, answers) =>
  apiClient.post(`/api/pretests/${topicId}/submit`, { answers })

// Games
export const getGames = (topicId) => apiClient.get(`/api/games/${topicId}`)
export const startGame = (gameId) => apiClient.post(`/api/games/${gameId}/start`)
export const submitGame = (gameId, answer) =>
  apiClient.post(`/api/games/${gameId}/submit`, { answer })

// Quizzes
export const getQuizzes = (topicId) => apiClient.get(`/api/quizzes/${topicId}`)
export const submitQuiz = (topicId, answers) =>
  apiClient.post(`/api/quizzes/${topicId}/submit`, { answers })

// Progress
export const getProgress = () => apiClient.get('/api/progress')
export const getGraphData = () => apiClient.get('/api/progress/graph-data')
