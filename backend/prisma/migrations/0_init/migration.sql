-- Enable UUID generation
CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- Users
CREATE TABLE "users" (
  "id" UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  "email" VARCHAR(255) UNIQUE NOT NULL,
  "password_hash" VARCHAR(255) NOT NULL,
  "display_name" VARCHAR(100),
  "grade" INT CHECK ("grade" IN (9, 10)),
  "hobby_preference" VARCHAR(50),
  "created_at" TIMESTAMP NOT NULL DEFAULT NOW(),
  "updated_at" TIMESTAMP NOT NULL DEFAULT NOW()
);
CREATE INDEX "idx_users_email" ON "users"("email");

-- Topics
CREATE TABLE "topics" (
  "id" UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  "name" VARCHAR(100) NOT NULL,
  "subject" VARCHAR(50) DEFAULT 'math',
  "description" TEXT,
  "order_num" INT,
  "created_at" TIMESTAMP NOT NULL DEFAULT NOW()
);

-- Pretests (questions)
CREATE TABLE "pretests" (
  "id" UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  "topic_id" UUID REFERENCES "topics"("id") ON DELETE CASCADE,
  "question_text" TEXT NOT NULL,
  "question_type" VARCHAR(20),
  "options" JSONB,
  "correct_answer" VARCHAR(100),
  "created_at" TIMESTAMP NOT NULL DEFAULT NOW()
);

-- Pretest results
CREATE TABLE "pretest_results" (
  "id" UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  "user_id" UUID REFERENCES "users"("id") ON DELETE CASCADE,
  "topic_id" UUID REFERENCES "topics"("id") ON DELETE CASCADE,
  "score" INT,
  "passed" BOOLEAN,
  "completed_at" TIMESTAMP NOT NULL DEFAULT NOW(),
  UNIQUE("user_id", "topic_id")
);
CREATE INDEX "idx_pretest_results_user_topic" ON "pretest_results"("user_id", "topic_id");

-- Games
CREATE TABLE "games" (
  "id" UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  "topic_id" UUID REFERENCES "topics"("id") ON DELETE CASCADE,
  "game_type" VARCHAR(50),
  "hobby" VARCHAR(50),
  "content" JSONB,
  "created_at" TIMESTAMP NOT NULL DEFAULT NOW()
);

-- Game progress
CREATE TABLE "game_progress" (
  "id" UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  "user_id" UUID REFERENCES "users"("id") ON DELETE CASCADE,
  "game_id" UUID REFERENCES "games"("id") ON DELETE CASCADE,
  "topic_id" UUID REFERENCES "topics"("id") ON DELETE CASCADE,
  "completed" BOOLEAN DEFAULT FALSE,
  "score" INT,
  "attempts" INT DEFAULT 1,
  "started_at" TIMESTAMP NOT NULL DEFAULT NOW(),
  "completed_at" TIMESTAMP,
  UNIQUE("user_id", "game_id")
);
CREATE INDEX "idx_game_progress_user_topic" ON "game_progress"("user_id", "topic_id");

-- Quizzes (questions)
CREATE TABLE "quizzes" (
  "id" UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  "topic_id" UUID REFERENCES "topics"("id") ON DELETE CASCADE,
  "question_text" TEXT NOT NULL,
  "options" JSONB,
  "correct_answer" VARCHAR(100),
  "difficulty" INT,
  "created_at" TIMESTAMP NOT NULL DEFAULT NOW()
);

-- Quiz results
CREATE TABLE "quiz_results" (
  "id" UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  "user_id" UUID REFERENCES "users"("id") ON DELETE CASCADE,
  "topic_id" UUID REFERENCES "topics"("id") ON DELETE CASCADE,
  "quiz_id" UUID REFERENCES "quizzes"("id") ON DELETE CASCADE,
  "score" INT,
  "submitted_at" TIMESTAMP NOT NULL DEFAULT NOW()
);
CREATE INDEX "idx_quiz_results_user_topic" ON "quiz_results"("user_id", "topic_id");
CREATE INDEX "idx_quiz_results_submitted" ON "quiz_results"("submitted_at");
