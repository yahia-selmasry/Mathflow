const express = require('express');
const cors = require('cors');
const env = require('./config/env');
const { errorHandler, notFoundHandler } = require('./middleware/errorHandler');

const authRoutes = require('./routes/authRoutes');
const topicsRoutes = require('./routes/topicsRoutes');
const pretestsRoutes = require('./routes/pretestsRoutes');
const gamesRoutes = require('./routes/gamesRoutes');
const quizzesRoutes = require('./routes/quizzesRoutes');
const progressRoutes = require('./routes/progressRoutes');

const app = express();

app.use(cors({ origin: env.CORS_ORIGIN }));
app.use(express.json());

app.get('/health', (req, res) => {
  res.status(200).json({ status: 'ok' });
});

app.use('/api/auth', authRoutes);
app.use('/api/topics', topicsRoutes);
app.use('/api/pretests', pretestsRoutes);
app.use('/api/games', gamesRoutes);
app.use('/api/quizzes', quizzesRoutes);
app.use('/api/progress', progressRoutes);

app.use(notFoundHandler);
app.use(errorHandler);

module.exports = app;
