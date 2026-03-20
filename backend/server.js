require('dotenv').config();

const validateEnv = require('./utils/validateEnv');
validateEnv();

const express  = require('express');
const cors     = require('cors');
const helmet   = require('helmet');
const mongoose = require('mongoose');

const connectDB       = require('./config/db');
const logger          = require('./utils/logger');
const requestLogger   = require('./middleware/requestLogger');
const { apiLimiter, executionLimiter } = require('./middleware/rateLimiter');
const notFound        = require('./middleware/notFound');
const errorHandler    = require('./middleware/errorHandler');

// Routes
const workflowRoutes  = require('./routes/workflowRoutes');
const stepRoutes      = require('./routes/stepRoutes');
const ruleRoutes      = require('./routes/ruleRoutes');
const executionRoutes = require('./routes/executionRoutes');

const app  = express();

// 🔥 FORCE PORT 5000 (VERY IMPORTANT)
const PORT = 5000;

connectDB();

// 🔥 SIMPLE CORS (FIX NETWORK ERROR)
app.use(cors());

// Security
app.use(helmet());

// Logging
app.use(requestLogger);

// Body parsing
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Rate limit
app.use('/api', apiLimiter);

// Health
app.get('/health', (req, res) => {
  const dbState = ['disconnected', 'connected', 'connecting', 'disconnecting'];
  res.status(200).json({
    success: true,
    db: dbState[mongoose.connection.readyState],
  });
});

// Routes
const v1 = express.Router();

v1.use('/workflows', workflowRoutes);
v1.use('/steps', stepRoutes);
v1.use('/rules', ruleRoutes);
v1.use('/executions', executionRoutes);

v1.use('/executions/run', executionLimiter);

app.use('/api/v1', v1);

// Errors
app.use(notFound);
app.use(errorHandler);

// Start
const server = app.listen(PORT, () => {
  console.log(` Server running on http://localhost:${PORT}`);
});

// Shutdown
process.on('SIGINT', () => {
  server.close(() => {
    mongoose.connection.close();
    process.exit(0);
  });
});

module.exports = app;