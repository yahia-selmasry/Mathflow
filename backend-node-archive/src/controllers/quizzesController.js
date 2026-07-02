const prisma = require('../config/prisma');
const AppError = require('../utils/AppError');
const asyncHandler = require('../utils/asyncHandler');

const POINTS_PER_CORRECT = 20; // 5 questions x 20 = 100 max

// Both games (equation_solver + real_world_challenge, for the user's
// hobby) in the topic must be completed before the quiz unlocks.
async function assertGamesCompleted(userId, topicId, hobby) {
  const games = await prisma.game.findMany({ where: { topicId, hobby } });
  if (games.length === 0) {
    throw new AppError(404, 'No games configured for this topic/hobby');
  }

  const progress = await prisma.gameProgress.findMany({
    where: { userId, gameId: { in: games.map((g) => g.id) } },
  });
  const completedGameIds = new Set(progress.filter((p) => p.completed).map((p) => p.gameId));

  const allComplete = games.every((g) => completedGameIds.has(g.id));
  if (!allComplete) {
    throw new AppError(403, 'Both games for this topic must be completed before taking the quiz');
  }
}

const listQuizzesForTopic = asyncHandler(async (req, res) => {
  const { topicId } = req.params;

  const topic = await prisma.topic.findUnique({ where: { id: topicId } });
  if (!topic) {
    throw new AppError(404, 'Topic not found');
  }

  const user = await prisma.user.findUnique({ where: { id: req.user.id } });
  await assertGamesCompleted(req.user.id, topicId, user.hobbyPreference || 'gaming');

  const quizzes = await prisma.quiz.findMany({ where: { topicId }, orderBy: { createdAt: 'asc' } });

  res.status(200).json({
    quizzes: quizzes.map((q) => ({
      id: q.id,
      question_text: q.questionText,
      options: q.options,
      type: 'multiple_choice',
    })),
  });
});

const submitQuiz = asyncHandler(async (req, res) => {
  const { topicId } = req.params;
  const { answers } = req.body || {};

  if (!Array.isArray(answers) || answers.length === 0) {
    throw new AppError(400, 'answers must be a non-empty array of { quizId, answer }');
  }

  const topic = await prisma.topic.findUnique({ where: { id: topicId } });
  if (!topic) {
    throw new AppError(404, 'Topic not found');
  }

  const user = await prisma.user.findUnique({ where: { id: req.user.id } });
  await assertGamesCompleted(req.user.id, topicId, user.hobbyPreference || 'gaming');

  const quizQuestions = await prisma.quiz.findMany({ where: { topicId } });
  const quizById = new Map(quizQuestions.map((q) => [q.id, q]));

  let correctAnswers = 0;
  for (const submitted of answers) {
    const question = quizById.get(submitted.quizId);
    if (!question) continue;
    if (
      typeof submitted.answer === 'string' &&
      submitted.answer.trim().toLowerCase() === (question.correctAnswer || '').trim().toLowerCase()
    ) {
      correctAnswers += 1;
    }
  }

  const totalQuestions = quizQuestions.length;
  const score = Math.min(100, correctAnswers * POINTS_PER_CORRECT);

  // Store one quiz_result row referencing the first answered quiz question
  // as the representative quiz_id for this attempt (schema ties each
  // result to a single quiz row, while the attempt covers the full set).
  const primaryQuizId = quizQuestions[0]?.id;
  if (primaryQuizId) {
    await prisma.quizResult.create({
      data: {
        userId: req.user.id,
        topicId,
        quizId: primaryQuizId,
        score,
      },
    });
  }

  res.status(200).json({
    score,
    totalQuestions,
    correctAnswers,
    feedback: `${score >= 80 ? 'Excellent work!' : score >= 60 ? 'Good job!' : 'Keep practicing!'} ${correctAnswers}/${totalQuestions} correct.`,
    topicStatus: 'completed',
  });
});

module.exports = { listQuizzesForTopic, submitQuiz };
