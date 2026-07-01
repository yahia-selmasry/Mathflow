const prisma = require('../config/prisma');
const AppError = require('../utils/AppError');
const asyncHandler = require('../utils/asyncHandler');

// GET /api/games/:topicId
// Returns the 2 games (equation_solver + real_world_challenge) for the
// requesting user's hobby preference within the given topic.
const listGamesForTopic = asyncHandler(async (req, res) => {
  const { topicId } = req.params;

  const topic = await prisma.topic.findUnique({ where: { id: topicId } });
  if (!topic) {
    throw new AppError(404, 'Topic not found');
  }

  const user = await prisma.user.findUnique({ where: { id: req.user.id } });
  const hobby = user.hobbyPreference || 'gaming';

  const games = await prisma.game.findMany({
    where: { topicId, hobby },
    orderBy: { gameType: 'asc' }, // equation_solver before real_world_challenge
  });

  const progressRows = await prisma.gameProgress.findMany({
    where: { userId: req.user.id, gameId: { in: games.map((g) => g.id) } },
  });
  const progressByGame = new Map(progressRows.map((p) => [p.gameId, p]));

  const payload = games.map((g) => {
    const progress = progressByGame.get(g.id);
    const status = progress ? (progress.completed ? 'completed' : 'in_progress') : 'not_started';
    const content = g.content || {};
    return {
      id: g.id,
      type: g.gameType,
      title: content.title,
      scenario: content.scenario,
      status,
    };
  });

  res.status(200).json({ games: payload });
});

// POST /api/games/:gameId/start
const startGame = asyncHandler(async (req, res) => {
  const { gameId } = req.params;

  const game = await prisma.game.findUnique({ where: { id: gameId } });
  if (!game) {
    throw new AppError(404, 'Game not found');
  }

  // Create the progress record on first start; on subsequent starts,
  // leave existing attempts/score untouched (attempts increments on submit).
  await prisma.gameProgress.upsert({
    where: { userId_gameId: { userId: req.user.id, gameId } },
    update: {},
    create: {
      userId: req.user.id,
      gameId,
      topicId: game.topicId,
      completed: false,
    },
  });

  res.status(200).json({ gameId: game.id, content: game.content });
});

function gradeEquationSolver(content, answer) {
  const correct = String(answer).trim().toLowerCase() === String(content.correctAnswer).trim().toLowerCase();
  return { correct, correctCount: correct ? 1 : 0, totalCount: 1 };
}

function gradeRealWorldChallenge(content, answer) {
  // answer is expected to be an array of { questionId, answer } for the
  // multi-question multiple-choice format.
  const questions = content.questions || [];
  const submitted = Array.isArray(answer) ? answer : [];
  const submittedById = new Map(submitted.map((a) => [a.questionId, a.answer]));

  let correctCount = 0;
  for (const q of questions) {
    const given = submittedById.get(q.id);
    if (typeof given === 'string' && given.trim().toLowerCase() === String(q.correctAnswer).trim().toLowerCase()) {
      correctCount += 1;
    }
  }
  return {
    correct: correctCount === questions.length,
    correctCount,
    totalCount: questions.length || 1,
  };
}

// POST /api/games/:gameId/submit
const submitGame = asyncHandler(async (req, res) => {
  const { gameId } = req.params;
  const { answer, hintsUsed } = req.body || {};

  const game = await prisma.game.findUnique({ where: { id: gameId } });
  if (!game) {
    throw new AppError(404, 'Game not found');
  }

  const content = game.content || {};
  let result;
  if (game.gameType === 'equation_solver') {
    result = gradeEquationSolver(content, answer);
  } else {
    result = gradeRealWorldChallenge(content, answer);
  }

  const rawScore = Math.round((result.correctCount / result.totalCount) * 100);
  const hintPenalty = Number.isInteger(hintsUsed) ? Math.min(hintsUsed, 5) * 5 : 0;
  const score = Math.max(0, rawScore - hintPenalty);

  const existing = await prisma.gameProgress.findUnique({
    where: { userId_gameId: { userId: req.user.id, gameId } },
  });

  const progress = await prisma.gameProgress.upsert({
    where: { userId_gameId: { userId: req.user.id, gameId } },
    update: {
      completed: true,
      score,
      attempts: existing ? existing.attempts + 1 : 1,
      completedAt: new Date(),
    },
    create: {
      userId: req.user.id,
      gameId,
      topicId: game.topicId,
      completed: true,
      score,
      completedAt: new Date(),
    },
  });

  let feedback;
  if (game.gameType === 'equation_solver') {
    feedback = result.correct
      ? `Correct! You solved it${hintsUsed ? ` using ${hintsUsed} hint(s)` : ''}.`
      : `Not quite. The correct answer was ${content.correctAnswer}.`;
  } else {
    feedback = `You got ${result.correctCount}/${result.totalCount} correct.`;
  }

  res.status(200).json({
    correct: result.correct,
    score: progress.score,
    feedback,
    nextAction: 'game_complete',
  });
});

module.exports = { listGamesForTopic, startGame, submitGame };
