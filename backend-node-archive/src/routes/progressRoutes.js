const express = require('express');
const { getProgress, getGraphData } = require('../controllers/progressController');
const authenticate = require('../middleware/auth');

const router = express.Router();

router.use(authenticate);
router.get('/', getProgress);
router.get('/graph-data', getGraphData);

module.exports = router;
