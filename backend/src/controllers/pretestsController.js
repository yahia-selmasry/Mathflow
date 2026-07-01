const prisma = require('../config/prisma');
const AppError = require('../utils/AppError');
const asyncHandler = require('../utils/asyncHandler');

const PASS_THRESHOLD = 3; // out of 5 (60%)

const submitPretest = asyncHandler(async (req, res) => {
  const { topicId } = req.params;
  const { answers } = req.body || {};

  if (!Array.isArray(answers) || answers.length === 0) {
    throw new AppError(400, 'answers must be a non-empty array of { questionId, answer }');
  }

  const topic = await prisma.topic.findUnique({ where: { id: topicId } });
  if (!topic) {
    throw new AppError(404, 'Topic not found');
  }

  const questions = await prisma.pretest.findMany({ where: { topicId } });
  const questionById = new Map(questions.map((q) => [q.id, q]));

  let score = 0;
  for (const submitted of answers) {
    const question = questionById.get(submitted.questionId);
    if (!question) continue;
    if (
      typeof submitted.answer === 'string' &&
      submitted.answer.trim().toLowerCase() === (question.correctAnswer || '').trim().toLowerCase()
    ) {
      score += 1;
    }
  }

  const passed = score >= PASS_THRESHOLD;

  await prisma.pretestResult.upsert({
    where: { userId_topicId: { userId: req.user.id, topicId } },
    update: { score, passed, completedAt: new Date() },
    create: { userId: req.user.id, topicId, score, passed },
  });

  res.status(200).json({
    score,
    passed,
    feedback: passed
      ? `Great! You got ${score}/5 correct. Ready for games?`
      : `You got ${score}/5 correct. You can try again or skip to games.`,
    nextStep: 'games',
  });
});

module.exports = { submitPretest };
