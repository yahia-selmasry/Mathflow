const express = require('express');
const { listQuizzesForTopic, submitQuiz } = require('../controllers/quizzesController');
const authenticate = require('../middleware/auth');

const router = express.Router();

router.use(authenticate);
router.get('/:topicId', listQuizzesForTopic);
router.post('/:topicId/submit', submitQuiz);

module.exports = router;
