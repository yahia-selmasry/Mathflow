const express = require('express');
const { listTopics, getTopic } = require('../controllers/topicsController');
const authenticate = require('../middleware/auth');

const router = express.Router();

router.use(authenticate);
router.get('/', listTopics);
router.get('/:topicId', getTopic);

module.exports = router;
