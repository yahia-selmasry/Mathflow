const prisma = require('../config/prisma');
const asyncHandler = require('../utils/asyncHandler');
const { buildTopicStatusMap } = require('../utils/progress');

const getProgress = asyncHandler(async (req, res) => {
  const statusMap = await buildTopicStatusMap(req.user.id);

  const topics = [...statusMap.values()].map(({ topic, status, pretestResult, gameProgressList, quizResultList }) => {
    const quizScores = quizResultList.map((r) => r.score);
    const averageQuizScore = quizScores.length
      ? Math.round(quizScores.reduce((a, b) => a + b, 0) / quizScores.length)
      : null;

    const activityDates = [
      pretestResult?.completedAt,
      ...gameProgressList.map((g) => g.completedAt || g.startedAt),
      ...quizResultList.map((q) => q.submittedAt),
    ].filter(Boolean);
    const lastActivityAt = activityDates.length
      ? new Date(Math.max(...activityDates.map((d) => new Date(d).getTime()))).toISOString()
      : null;

    return {
      topicId: topic.id,
      topicName: topic.name,
      status,
      pretestScore: pretestResult ? pretestResult.score : null,
      gamesCompleted: gameProgressList.filter((g) => g.completed).length,
      quizScores,
      averageQuizScore,
      lastActivityAt,
    };
  });

  const topicsCompleted = topics.filter((t) => t.status === 'completed').length;
  const allQuizScores = topics.flatMap((t) => t.quizScores);
  const averageScore = allQuizScores.length
    ? Math.round(allQuizScores.reduce((a, b) => a + b, 0) / allQuizScores.length)
    : 0;

  res.status(200).json({
    overallStats: {
      topicsCompleted,
      totalTopics: topics.length,
      averageScore,
    },
    topics,
  });
});

const getGraphData = asyncHandler(async (req, res) => {
  const results = await prisma.quizResult.findMany({
    where: { userId: req.user.id },
    include: { topic: true },
    orderBy: { submittedAt: 'asc' },
  });

  const graphData = results.map((r) => ({
    date: r.submittedAt.toISOString().slice(0, 10),
    score: r.score,
    topic: r.topic.name,
  }));

  res.status(200).json({ graphData });
});

module.exports = { getProgress, getGraphData };
