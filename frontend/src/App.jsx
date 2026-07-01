import { Navigate, Route, Routes } from 'react-router-dom'
import Layout from './components/Layout'
import ProtectedRoute from './components/ProtectedRoute'
import LandingPage from './pages/LandingPage'
import SignupPage from './pages/SignupPage'
import LoginPage from './pages/LoginPage'
import DashboardPage from './pages/DashboardPage'
import PretestPage from './pages/PretestPage'
import GamePage from './pages/GamePage'
import QuizPage from './pages/QuizPage'
import ProgressPage from './pages/ProgressPage'

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route path="/" element={<LandingPage />} />
        <Route path="/signup" element={<SignupPage />} />
        <Route path="/login" element={<LoginPage />} />

        <Route element={<ProtectedRoute />}>
          <Route path="/dashboard" element={<DashboardPage />} />
          <Route path="/topics/:topicId/pretest" element={<PretestPage />} />
          <Route path="/topics/:topicId/games/:gameId" element={<GamePage />} />
          <Route path="/topics/:topicId/quiz" element={<QuizPage />} />
          <Route path="/progress" element={<ProgressPage />} />
        </Route>
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}
