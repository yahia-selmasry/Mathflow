const express = require('express');
const { listGamesForTopic, startGame, submitGame } = require('../controllers/gamesController');
const authenticate = require('../middleware/auth');

const router = express.Router();

router.use(authenticate);
router.get('/:topicId', listGamesForTopic);
router.post('/:gameId/start', startGame);
router.post('/:gameId/submit', submitGame);

module.exports = router;
