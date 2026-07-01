const prisma = require('../config/prisma');
const AppError = require('../utils/AppError');
const asyncHandler = require('../utils/asyncHandler');
const { buildTopicStatusMap } = require('../utils/progress');

const listTopics = asyncHandler(async (req, res) => {
  const statusMap = await buildTopicStatusMap(req.user.id);

  const topics = [...statusMap.values()].map(({ topic, status }) => ({
    id: topic.id,
    name: topic.name,
    order: topic.orderNum,
    status,
  }));

  res.status(200).json({ topics });
});

const getTopic = asyncHandler(async (req, res) => {
  const { topicId } = req.params;

  const topic = await prisma.topic.findUnique({
    where: { id: topicId },
    include: {
      pretests: {
        orderBy: { createdAt: 'asc' },
      },
    },
  });

  if (!topic) {
    throw new AppError(404, 'Topic not found');
  }

  res.status(200).json({
    topic: {
      id: topic.id,
      name: topic.name,
      description: topic.description,
      pretest_questions: topic.pretests.map((q) => ({
        id: q.id,
        question_text: q.questionText,
        options: q.options,
        type: q.questionType || 'multiple_choice',
      })),
    },
  });
});

module.exports = { listTopics, getTopic };
