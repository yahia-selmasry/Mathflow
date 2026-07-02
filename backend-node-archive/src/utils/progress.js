const prisma = require('../config/prisma');

/**
 * Computes per-topic status for a user across all topics in one pass.
 *
 * Status rules:
 *  - "completed": user has a quiz_result for the topic
 *  - "in_progress": user has started (pretest attempted, or any game
 *    progress, or games completed) but hasn't completed the quiz yet
 *  - "not_started": no activity at all on the topic
 *
 * Sequential unlocking: topic N is playable once topic N-1 is completed
 * (topics ordered by order_num). Topic 1 is always unlocked. "Locked" is
 * layered on top of the three statuses above for topics the user hasn't
 * reached yet.
 *
 * Returns a Map<topicId, { status, locked, pretestResult, gameProgressList, quizResults }>
 */
async function buildTopicStatusMap(userId) {
  const topics = await prisma.topic.findMany({ orderBy: { orderNum: 'asc' } });

  const [pretestResults, gameProgressRows, quizResults] = await Promise.all([
    prisma.pretestResult.findMany({ where: { userId } }),
    prisma.gameProgress.findMany({ where: { userId } }),
    prisma.quizResult.findMany({ where: { userId }, orderBy: { submittedAt: 'asc' } }),
  ]);

  const pretestByTopic = new Map(pretestResults.map((r) => [r.topicId, r]));
  const gameProgressByTopic = new Map();
  for (const gp of gameProgressRows) {
    if (!gameProgressByTopic.has(gp.topicId)) gameProgressByTopic.set(gp.topicId, []);
    gameProgressByTopic.get(gp.topicId).push(gp);
  }
  const quizResultsByTopic = new Map();
  for (const qr of quizResults) {
    if (!quizResultsByTopic.has(qr.topicId)) quizResultsByTopic.set(qr.topicId, []);
    quizResultsByTopic.get(qr.topicId).push(qr);
  }

  const map = new Map();
  let previousCompleted = true; // topic 1 always unlocked

  for (const topic of topics) {
    const pretestResult = pretestByTopic.get(topic.id) || null;
    const gameProgressList = gameProgressByTopic.get(topic.id) || [];
    const quizResultList = quizResultsByTopic.get(topic.id) || [];

    const completed = quizResultList.length > 0;
    const started = Boolean(pretestResult) || gameProgressList.length > 0 || completed;

    let status = 'not_started';
    if (completed) status = 'completed';
    else if (started) status = 'in_progress';

    const locked = !previousCompleted;

    map.set(topic.id, {
      topic,
      status,
      locked,
      pretestResult,
      gameProgressList,
      quizResultList,
    });

    previousCompleted = completed;
  }

  return map;
}

module.exports = { buildTopicStatusMap };
