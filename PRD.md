# MathFlow: Adaptive Math Learning Platform
## Product Requirements Document (PRD)

**Version:** 1.0  
**Date:** July 2024  
**Target Deployment:** 4 weeks  
**Tech Stack:** React (frontend) + Node.js/Express (backend) + PostgreSQL (database)

---

## 1. PRODUCT OVERVIEW

**Product Name:** MathFlow  
**Target Users:** High school students, grades 9-10 (ages 14-16)  
**Problem:** Traditional math learning (textbooks, Khan Academy) is often boring and disconnected from students' interests. Students don't know where they stand before starting, leading to frustration or boredom.

**Solution:** MathFlow diagnoses student knowledge with a pretest, then delivers personalized math mini-games tailored to their hobbies/interests, followed by quizzes. A progress graph shows improvement over time.

**Unique Value Prop:** 
- Pretest → know your level before you start
- Hobby-contextualized games (same math concept, different story/scenario based on student interests)
- Fun, interactive game mechanics (not just gamified quizzes)
- Clear progress tracking

**Launch Scope:** Math only (4 topics). Single-player, web-only. No teacher/admin features.

---

## 2. TARGET USERS & PERSONAS

**Primary User:** Grade 9-10 student (ages 14-16) who finds traditional math boring or struggles with motivation.

**User Segment:**
- Self-directed learners seeking supplementary practice
- Students who need a break from textbooks
- Students interested in connecting math to their hobbies (gaming, sports, music, etc.)

**Not in scope:** Students needing special education, teachers, parents (Phase 2).

---

## 3. CORE FEATURES (MVP)

### 3.1 Authentication & Onboarding
- **Sign up** with email, password, grade (9 or 10), display name
- **Select hobby preference** from list of 8 options: gaming, sports, music, art, coding, anime, fitness, cooking
- **Login** with email/password
- JWT token-based session (expires 7 days)
- **Password reset** (basic email recovery — stretch goal if time allows)

### 3.2 Topic Selection & Pretest
- **Browse topics:** Linear Equations, Systems of Equations, Quadratics, Factoring
- **Linear progression:** Topics unlock sequentially (must pass pretest to proceed)
- **Pretest:** 5 multiple-choice questions per topic
  - Pass threshold: 3/5 correct (60%)
  - Instant feedback: "You got X/5 correct"
  - If passed: Unlock games
  - If failed: Option to retry or skip to games anyway
- **Display:** Topics shown as cards (locked/unlocked/completed status)

### 3.3 Mini-Games (Hobby-Contextualized)
Two game types, repeated across all 4 topics:

#### Game Type 1: Equation Solver
- **Mechanic:** Drag steps or click to solve an equation step-by-step
- **Context:** Scenario changes based on hobby
  - Gaming: "Calculate attack power: 10x + 15 = 85"
  - Sports: "Calculate final score: 2x + 10 = 50"
  - Music: "Calculate frequency: 3x - 5 = 22"
- **Scoring:** Points for correct steps, hints deduct points
- **Duration:** ~2-3 minutes per game

#### Game Type 2: Real-World Challenge
- **Mechanic:** Multiple choice problem set (4-5 questions) in real-world context
- **Context:** Student's hobby determines scenario
  - Gaming: "Your game charges mana based on a system of equations..."
  - Sports: "Calculate team standings using quadratic..."
  - Music: "Mixing levels and factoring audio frequencies..."
- **Scoring:** 1 point per correct answer, 0 for wrong
- **Duration:** ~3-5 minutes per game

**Game Flow:**
1. Student picks a topic → sees 2 games to complete
2. Game 1: Equation Solver (contextual to hobby)
3. Game 2: Real-World Challenge (contextual to hobby)
4. After both games complete → unlock post-game quiz

### 3.4 Post-Topic Quiz
- **Format:** 5 multiple-choice questions
- **Difficulty:** Mixed (easier + medium + harder questions)
- **Scoring:** Out of 100 points (20 points per correct)
- **Instant feedback:** Show correct/incorrect, reveal correct answer
- **Storage:** Save score to track progress over time

### 3.5 Progress Tracking & Graph
- **Dashboard:** Show all 4 topics with status badges (Not Started / In Progress / Completed)
- **Progress Graph:** Line chart showing quiz scores over time
  - X-axis: Time (date)
  - Y-axis: Score (0-100)
  - One line per topic, or aggregate score
  - Hover to see exact score + date
- **Stats:** Show average quiz score per topic, total topics completed
- **No backtracking:** Once a topic is "completed," it's done (no re-taking quizzes for now)

---

## 4. USER FLOWS

### Flow 1: New Student Signup to First Game
```
1. Land on homepage
2. Click "Sign Up"
3. Enter email, password, grade, display name → Submit
4. Select hobby preference from 8 options → Confirm
5. Redirect to topic selection screen
6. See "Topic 1: Linear Equations" (locked/available)
7. Click "Start Topic"
8. See pretest questions (5 questions)
9. Submit pretest
10. If passed (3+/5): "Great! Unlock games"
11. If failed (<3/5): "Try again or skip" (user choice)
12. Click first game (Equation Solver)
13. Play game → Submit answer
14. See score
15. Play second game (Real-World Challenge)
16. Both games done → "Ready for quiz?"
17. Click quiz
18. Take 5-question quiz
19. Submit → See score
20. Redirect to dashboard
```

### Flow 2: Returning Student
```
1. Login with email/password
2. Redirect to dashboard
3. See topic progress
4. Click next incomplete topic
5. Skip to games (if already passed pretest) OR retake pretest
6. Play games → Quiz
7. See score updated on graph
```

### Flow 3: Progress Tracking
```
1. Student on dashboard
2. Scroll down to "Your Progress"
3. See line graph of all quiz scores
4. Hover over point → See score + date + topic
5. See stats: "3/4 topics complete, avg score: 87"
```

---

## 5. DATA MODEL & DATABASE SCHEMA

### Tables (PostgreSQL)

```sql
-- Users
CREATE TABLE users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email VARCHAR(255) UNIQUE NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  display_name VARCHAR(100),
  grade INT CHECK (grade IN (9, 10)),
  hobby_preference VARCHAR(50),
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);
CREATE INDEX idx_users_email ON users(email);

-- Topics
CREATE TABLE topics (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR(100) NOT NULL,
  subject VARCHAR(50) DEFAULT 'math',
  description TEXT,
  order_num INT,
  created_at TIMESTAMP DEFAULT NOW()
);

-- Pretests (questions)
CREATE TABLE pretests (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  topic_id UUID REFERENCES topics(id) ON DELETE CASCADE,
  question_text TEXT NOT NULL,
  question_type VARCHAR(20), -- "multiple_choice"
  options JSONB, -- ["Option A", "Option B", "Option C", "Option D"]
  correct_answer VARCHAR(100),
  created_at TIMESTAMP DEFAULT NOW()
);

-- Pretest results
CREATE TABLE pretest_results (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  topic_id UUID REFERENCES topics(id) ON DELETE CASCADE,
  score INT, -- 0-5
  passed BOOLEAN,
  completed_at TIMESTAMP DEFAULT NOW(),
  UNIQUE(user_id, topic_id)
);
CREATE INDEX idx_pretest_results_user_topic ON pretest_results(user_id, topic_id);

-- Games
CREATE TABLE games (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  topic_id UUID REFERENCES topics(id) ON DELETE CASCADE,
  game_type VARCHAR(50), -- "equation_solver" or "real_world_challenge"
  hobby VARCHAR(50), -- the hobby this game is designed for
  content JSONB, -- game-specific data (scenario, equation, options, etc.)
  created_at TIMESTAMP DEFAULT NOW()
);

-- Game progress
CREATE TABLE game_progress (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  game_id UUID REFERENCES games(id) ON DELETE CASCADE,
  topic_id UUID REFERENCES topics(id) ON DELETE CASCADE,
  completed BOOLEAN DEFAULT FALSE,
  score INT, -- 0-100
  attempts INT DEFAULT 1,
  started_at TIMESTAMP DEFAULT NOW(),
  completed_at TIMESTAMP,
  UNIQUE(user_id, game_id)
);
CREATE INDEX idx_game_progress_user_topic ON game_progress(user_id, topic_id);

-- Quizzes (questions)
CREATE TABLE quizzes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  topic_id UUID REFERENCES topics(id) ON DELETE CASCADE,
  question_text TEXT NOT NULL,
  options JSONB, -- ["Option A", "Option B", "Option C", "Option D"]
  correct_answer VARCHAR(100),
  difficulty INT, -- 1-5 (for future sorting)
  created_at TIMESTAMP DEFAULT NOW()
);

-- Quiz results
CREATE TABLE quiz_results (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  topic_id UUID REFERENCES topics(id) ON DELETE CASCADE,
  quiz_id UUID REFERENCES quizzes(id) ON DELETE CASCADE,
  score INT, -- 0-100
  submitted_at TIMESTAMP DEFAULT NOW()
);
CREATE INDEX idx_quiz_results_user_topic ON quiz_results(user_id, topic_id);
CREATE INDEX idx_quiz_results_submitted ON quiz_results(submitted_at);
```

---

## 6. API SPECIFICATION

### Authentication Endpoints

**POST /api/auth/signup**
- Input: `{ email, password, grade, displayName, hobbyPreference }`
- Output: `{ token, user: { id, email, displayName, grade, hobbyPreference } }`
- Status: 201 Created
- Validations:
  - Email must be valid format
  - Password must be 8+ chars
  - Grade must be 9 or 10
  - Hobby must be one of: gaming, sports, music, art, coding, anime, fitness, cooking

**POST /api/auth/login**
- Input: `{ email, password }`
- Output: `{ token, user: { id, email, displayName, grade, hobbyPreference } }`
- Status: 200 OK
- Validations: Email exists, password matches

**POST /api/auth/logout**
- Input: (empty body, requires token)
- Output: `{ message: "Logged out" }`
- Status: 200 OK

---

### Topic & Pretest Endpoints

**GET /api/topics**
- Requires: JWT token
- Output:
  ```json
  {
    "topics": [
      {
        "id": "uuid",
        "name": "Linear Equations",
        "order": 1,
        "status": "not_started" // or "in_progress", "completed"
      }
    ]
  }
  ```
- Status: 200 OK

**GET /api/topics/:topicId**
- Requires: JWT token
- Output:
  ```json
  {
    "topic": {
      "id": "uuid",
      "name": "Linear Equations",
      "description": "...",
      "pretest_questions": [
        {
          "id": "q1",
          "question_text": "Solve: 2x + 3 = 7",
          "options": ["x = 1", "x = 2", "x = 3", "x = 4"],
          "type": "multiple_choice"
        }
      ]
    }
  }
  ```
- Status: 200 OK

**POST /api/pretests/:topicId/submit**
- Requires: JWT token
- Input:
  ```json
  {
    "answers": [
      { "questionId": "q1", "answer": "x = 2" },
      { "questionId": "q2", "answer": "A" }
    ]
  }
  ```
- Output:
  ```json
  {
    "score": 4,
    "passed": true,
    "feedback": "Great! You got 4/5 correct. Ready for games?",
    "nextStep": "games"
  }
  ```
- Status: 200 OK
- Logic: Score >= 3 = passed

---

### Game Endpoints

**GET /api/games/:topicId**
- Requires: JWT token
- Output:
  ```json
  {
    "games": [
      {
        "id": "game-1",
        "type": "equation_solver",
        "title": "Attack Power Calculator",
        "scenario": "In your favorite game...",
        "status": "not_started" // or "in_progress", "completed"
      },
      {
        "id": "game-2",
        "type": "real_world_challenge",
        "title": "Gaming Tournament Scores",
        "status": "not_started"
      }
    ]
  }
  ```
- Status: 200 OK
- Logic: Return 2 games per topic, filtered by user's hobby preference

**POST /api/games/:gameId/start**
- Requires: JWT token
- Input: (empty)
- Output: `{ gameId, content: { ...game data... } }`
- Status: 200 OK
- Logic: Create or fetch game_progress record

**POST /api/games/:gameId/submit**
- Requires: JWT token
- Input: `{ answer }` (varies by game type)
- Output:
  ```json
  {
    "correct": true,
    "score": 85,
    "feedback": "Correct! You solved it in 3 steps.",
    "nextAction": "game_complete" // or "next_step"
  }
  ```
- Status: 200 OK

---

### Quiz Endpoints

**GET /api/quizzes/:topicId**
- Requires: JWT token + both games in topic completed
- Output:
  ```json
  {
    "quizzes": [
      {
        "id": "quiz-1",
        "question_text": "Solve: 3x + 5 = 20",
        "options": ["x = 3", "x = 5", "x = 15", "x = 10"],
        "type": "multiple_choice"
      }
    ]
  }
  ```
- Status: 200 OK (or 403 if games not complete)

**POST /api/quizzes/:topicId/submit**
- Requires: JWT token
- Input:
  ```json
  {
    "answers": [
      { "quizId": "quiz-1", "answer": "x = 5" }
    ]
  }
  ```
- Output:
  ```json
  {
    "score": 80,
    "totalQuestions": 5,
    "correctAnswers": 4,
    "feedback": "Excellent work! 4/5 correct.",
    "topicStatus": "completed"
  }
  ```
- Status: 200 OK

---

### Progress & Analytics Endpoints

**GET /api/progress**
- Requires: JWT token
- Output:
  ```json
  {
    "overallStats": {
      "topicsCompleted": 3,
      "totalTopics": 4,
      "averageScore": 87
    },
    "topics": [
      {
        "topicId": "topic-1",
        "topicName": "Linear Equations",
        "status": "completed",
        "pretestScore": 4,
        "gamesCompleted": 2,
        "quizScores": [85, 90, 92],
        "averageQuizScore": 89,
        "lastActivityAt": "2024-07-01T14:22:00Z"
      }
    ]
  }
  ```
- Status: 200 OK

**GET /api/progress/graph-data**
- Requires: JWT token
- Output:
  ```json
  {
    "graphData": [
      { "date": "2024-07-01", "score": 85, "topic": "Linear Equations" },
      { "date": "2024-07-03", "score": 90, "topic": "Linear Equations" },
      { "date": "2024-07-05", "score": 70, "topic": "Systems of Equations" }
    ]
  }
  ```
- Status: 200 OK
- Logic: Return quiz results sorted by date, include topic name

---

## 7. TECHNICAL REQUIREMENTS

### Backend (Node.js/Express)
- **Runtime:** Node.js 18+
- **Framework:** Express.js
- **Database:** PostgreSQL 14+
- **ORM/Query Builder:** Prisma or pg (raw queries with parameterization)
- **Authentication:** JWT (jsonwebtoken library)
- **Password Hashing:** bcrypt (10 salt rounds)
- **Environment:** Use .env file for secrets (DATABASE_URL, JWT_SECRET, PORT)
- **CORS:** Enable for frontend domain
- **Port:** 3000 (or configurable via ENV)

### Frontend (React)
- **Framework:** React 18+
- **Build Tool:** Vite or Create React App
- **State Management:** React Context API (keep it simple)
- **HTTP Client:** Axios or Fetch API
- **Routing:** React Router v6
- **Charting:** Recharts (for progress graph)
- **Styling:** Tailwind CSS or CSS Modules
- **Port:** 5173 (Vite default)

### Database
- **Engine:** PostgreSQL 14+
- **Host:** Local dev (localhost:5432) or Railway/Neon for production
- **Backups:** Auto-backup on production (Railway handles this)

### Deployment
- **Frontend:** Vercel (auto-deploys from GitHub)
- **Backend:** Railway or Vercel (both support Node.js)
- **Database:** Railway (PostgreSQL add-on) or Neon
- **Cost:** Free tier sufficient for MVP

### Environment Variables
```
# Backend
DATABASE_URL=postgresql://user:pass@localhost:5432/mathflow_db
JWT_SECRET=<random-32-char-string>
JWT_EXPIRE_DAYS=7
PORT=3000
NODE_ENV=development

# Frontend
VITE_API_URL=http://localhost:3000 (or production URL)
```

---

## 8. CONTENT SPECIFICATION

### Topics & Games to Create

**Topic 1: Linear Equations**
- Concept: Solving ax + b = c
- Pretest: 5 questions (basic linear equations)
- Game 1 (Equation Solver): Step-by-step solver for linear equations
  - Gaming version: "Attack Power = 10x + 15. Target: 85"
  - Sports version: "Final Score = 2x + 10. Target: 50"
  - Music version: "Frequency = 3x - 5. Target: 22"
  - (+ art, coding, anime, fitness, cooking versions)
- Game 2 (Real-World Challenge): 4-5 problems applying linear equations
  - Hobby-specific scenarios
- Quiz: 5 multiple-choice (mix of easy, medium, hard)

**Topic 2: Systems of Equations**
- Concept: Solving 2x2 systems (substitution/elimination)
- Pretest: 5 questions
- Game 1: System solver (step-by-step)
  - Gaming: "Balance two power sources: x + y = 100, 2x + y = 150"
- Game 2: Real-world scenarios with systems
- Quiz: 5 multiple-choice

**Topic 3: Quadratics**
- Concept: Solving ax² + bx + c = 0 (factoring, quadratic formula)
- Pretest: 5 questions
- Game 1: Quadratic solver
- Game 2: Real-world (projectile motion, area problems)
- Quiz: 5 multiple-choice

**Topic 4: Factoring**
- Concept: Factoring polynomials
- Pretest: 5 questions
- Game 1: Factoring drag-and-drop or fill-in
- Game 2: Real-world factoring applications
- Quiz: 5 multiple-choice

### Content Authoring
- **Pretest questions:** 5 per topic = 20 questions total
- **Game scenarios:** 8 hobbies × 2 games × 4 topics = 64 scenarios (reuse formula, just swap context)
- **Quiz questions:** 5 per topic = 20 questions total
- **Total content to write:** ~100 math problems

**Content Format for Games (JSON):**
```json
{
  "topicId": "topic-1",
  "gameType": "equation_solver",
  "hobby": "gaming",
  "title": "Attack Power Calculator",
  "scenario": "Your character's attack power is calculated as 10x + 15. You want to reach 85 attack power. What's the value of x?",
  "equation": "10x + 15 = 85",
  "hints": ["What's 85 - 15?", "Now divide by 10"],
  "correctAnswer": "7"
}
```

---

## 9. UI/UX SPECIFICATIONS

### Pages/Screens

**1. Landing Page (Public)**
- Hero section: "Master Math Your Way"
- CTA buttons: "Sign Up" / "Login"
- 3 feature cards (Personalized, Fun, Track Progress)
- No login required

**2. Signup Page**
- Form fields: Email, Password (with strength indicator), Grade (dropdown: 9/10), Display Name
- Hobby selector: 8 radio buttons or card selection
- "Create Account" button
- Redirect to dashboard on success

**3. Login Page**
- Email & Password fields
- "Login" button
- "Forgot Password?" link (optional)

**4. Dashboard / Topic Selection**
- Header: "Welcome, [Name]!"
- Topic cards grid (4 cards):
  - Card title, description
  - Status badge (🔒 Locked / 🟡 In Progress / ✅ Completed)
  - "Start Topic" button
  - Progress indicator (e.g., "2/2 games done")
- Bottom: "Your Progress" section (see below)

**5. Pretest Screen**
- Topic name as header
- Question counter (1/5, 2/5, etc.)
- Question text
- Multiple choice options (A, B, C, D)
- "Previous" / "Next" buttons
- "Submit Pretest" button on last question
- Results screen after submit (score + message)

**6. Game Screen (Equation Solver)**
- Game title & scenario text
- Equation displayed
- Hint button (reveals hints, deducts points)
- Answer input or step-by-step UI (drag steps or fill in)
- "Submit" button
- Feedback: "Correct!" or "Try again"
- Score display at end

**7. Game Screen (Real-World Challenge)**
- Game title & scenario
- Question 1/4, 2/4, etc.
- Question text
- Multiple choice options
- "Submit" button (auto-advance to next)
- Final score screen

**8. Quiz Screen**
- Similar to Game 2 (Real-World Challenge)
- Question 1/5 through 5/5
- After final submit: Score screen + "Next Topic" or "View Dashboard"

**9. Progress Dashboard**
- Topic summary: "3/4 topics complete, Average score: 87%"
- Progress graph:
  - Line chart (Recharts)
  - X-axis: Date
  - Y-axis: Score (0-100)
  - One line per topic or aggregate
  - Hover tooltip: Date + Score + Topic
- Topic breakdown: Each topic's pretest score, game status, quiz scores
- "Continue Learning" button (next incomplete topic)

### Design System (Tailwind CSS)
- Primary color: Blue (#3B82F6)
- Secondary: Green (#10B981)
- Accent: Orange (#F59E0B)
- Text: Dark gray (#1F2937)
- Background: White (#FFFFFF) or light gray (#F9FAFB)
- Font: Inter or system sans-serif

### Responsive Design
- Mobile-first approach
- Breakpoints: sm (640px), md (768px), lg (1024px)
- Touch-friendly buttons (48px minimum)
- Full-width on mobile, max 1200px on desktop

---

## 10. DEVELOPMENT MILESTONES (4 Weeks)

### Week 1: Setup & Auth
- [ ] Initialize backend (Express, PostgreSQL, Prisma)
- [ ] Initialize frontend (React, Vite, Tailwind)
- [ ] Create database schema
- [ ] Build auth endpoints (signup, login, logout)
- [ ] Build auth UI (signup, login pages)
- [ ] Test auth flow end-to-end

### Week 2: Topics & Pretests
- [ ] Create topics table seed data (4 topics)
- [ ] Build pretest questions (20 questions) + store in DB
- [ ] Build pretest endpoints (GET, POST submit)
- [ ] Build pretest UI (question display, submit, results)
- [ ] Build topic selection/dashboard UI
- [ ] Test pretest flow

### Week 3: Games & Quizzes
- [ ] Create game content (64 scenarios across hobbies)
- [ ] Build game endpoints (GET, submit)
- [ ] Build Game 1 UI (Equation Solver)
- [ ] Build Game 2 UI (Real-World Challenge)
- [ ] Create quiz questions (20 questions)
- [ ] Build quiz endpoints (GET, submit)
- [ ] Build quiz UI
- [ ] Test game + quiz flow

### Week 4: Progress & Polish
- [ ] Build progress endpoints (GET progress, graph-data)
- [ ] Build progress UI (dashboard, graph, stats)
- [ ] Test entire user flow (signup → pretest → games → quiz → progress)
- [ ] Bug fixes & edge cases
- [ ] Performance testing
- [ ] Deploy backend + frontend
- [ ] Final QA

---

## 11. SUCCESS METRICS

### For the MVP (what proves it works):
1. **Functional completeness:** All 4 topics fully playable end-to-end
2. **User flow:** New user can sign up → pretest → play games → quiz → see progress (< 15 min)
3. **Content quality:** Math problems are accurate, hobbies are represented in games
4. **Performance:** Pages load < 3 seconds, no lag during games
5. **Mobile responsiveness:** Fully functional on phone (375px width)
6. **Bug-free:** Critical bugs fixed (app doesn't crash, data doesn't get lost)

### For your resume:
- Built and deployed a full-stack web app (frontend + backend + database)
- Designed a data model to handle user progression and adaptive learning
- Implemented personalized content delivery based on user interests
- Measured user progress with data visualization
- Shipped to production in 4 weeks (time constraint = credibility boost)

---

## 12. OUT OF SCOPE (Phase 2+)

- Teacher dashboards / class management
- Leaderboards / social features
- Video content or explanations
- Mobile app (iOS/Android native)
- Advanced analytics (learning curves, recommendations)
- Multiple choice for games (currently just multiple choice for quizzes)
- Ability to retake quizzes for higher scores
- Real-time multiplayer challenges
- Achievements / badges system
- Integration with school systems

---

## 13. ASSUMPTIONS & DEPENDENCIES

**Assumptions:**
- Students have internet access + modern browser
- Students are self-motivated (no parent/teacher involvement required)
- Math content aligns with grades 9-10 curriculum
- Hobbies are stereotypically relatable (not niche interests)

**External Dependencies:**
- PostgreSQL database (free tier via Railway or Neon)
- Vercel for hosting (free tier)
- JWT for auth (built-in)

**No third-party APIs required** (keep it simple for 4 weeks).

---

## 14. TESTING STRATEGY

### Manual Testing Checklist
- [ ] Sign up with valid/invalid data
- [ ] Login with correct/incorrect credentials
- [ ] Pretest: pass, fail, retry
- [ ] Game 1: complete, get score
- [ ] Game 2: complete, get score
- [ ] Quiz: complete, get score, see it on graph
- [ ] Progress graph: correct data displayed
- [ ] Logout and login again: data persists
- [ ] Mobile: all interactions work on small screen
- [ ] Edge case: rapid clicking, connection loss, etc.

### Automated Testing (Stretch Goal)
- API tests (Jest + Supertest)
- Database tests (Prisma)
- No frontend tests required for MVP

---

## 15. GLOSSARY

- **Pretest:** Diagnostic quiz to assess starting knowledge (5 questions, must score 60%+ to pass)
- **Game:** Interactive mini-game to learn/practice a concept (2 types: Equation Solver, Real-World Challenge)
- **Quiz:** Final assessment after games (5 questions, no pass/fail, scored 0-100)
- **Topic:** A core math concept (Linear Equations, Systems, Quadratics, Factoring)
- **Hobby:** Student interest category (gaming, sports, music, etc.)
- **Progress Graph:** Line chart showing quiz scores over time
- **Status:** Topic's current state (Not Started, In Progress, Completed)

---

## 16. QUESTIONS FOR CLAUDE CODE

When submitting this PRD to Claude Code, ask for:

1. "Set up the Node.js/Express backend with PostgreSQL schema based on Section 5."
2. "Build all API endpoints from Section 6."
3. "Create the React frontend with pages from Section 9."
4. "Wire up the user authentication flow (signup → login → dashboard)."
5. "Build the pretest, game, and quiz flows."
6. "Implement the progress tracking and graph visualization."
7. "Add sample content (questions, games) for Topic 1 (Linear Equations)."
8. "Test the end-to-end flow and fix bugs."

---

**End of PRD**

Version 1.0 | Ready for development