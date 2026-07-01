const express = require('express');
const { submitPretest } = require('../controllers/pretestsController');
const authenticate = require('../middleware/auth');

const router = express.Router();

router.use(authenticate);
router.post('/:topicId/submit', submitPretest);

module.exports = router;
