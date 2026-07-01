import { Link } from 'react-router-dom'

const FEATURES = [
  {
    icon: '🎯',
    title: 'Personalized',
    description: 'A quick pretest for every topic tailors your learning path from day one.',
  },
  {
    icon: '🎮',
    title: 'Fun',
    description: 'Practice through hobby-themed games built around what you actually enjoy.',
  },
  {
    icon: '📈',
    title: 'Track Progress',
    description: 'Visual graphs show your improvement across every topic over time.',
  },
]

export default function LandingPage() {
  return (
    <div className="flex flex-col gap-12 sm:gap-16 py-6 sm:py-10">
      <section className="text-center flex flex-col items-center gap-5">
        <h1 className="text-3xl sm:text-5xl font-extrabold text-ink tracking-tight">
          Master Math Your Way
        </h1>
        <p className="text-base sm:text-lg text-gray-500 max-w-2xl">
          MathFlow adapts to your level and your interests, turning math practice into a
          personalized, hobby-themed adventure.
        </p>
        <div className="flex flex-col sm:flex-row gap-3 mt-2">
          <Link to="/signup" className="btn-primary">
            Sign Up
          </Link>
          <Link to="/login" className="btn-outline">
            Login
          </Link>
        </div>
      </section>

      <section className="grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-6">
        {FEATURES.map((feature) => (
          <div key={feature.title} className="card text-center flex flex-col items-center gap-2">
            <span className="text-3xl" aria-hidden="true">
              {feature.icon}
            </span>
            <h2 className="text-lg font-semibold text-ink">{feature.title}</h2>
            <p className="text-sm text-gray-500">{feature.description}</p>
          </div>
        ))}
      </section>
    </div>
  )
}
