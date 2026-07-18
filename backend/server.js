require('dotenv').config({ path: require('path').join(__dirname, '.env') });
const express = require('express');
const cors = require('cors');
const path = require('path');
const connectDB = require('./utils/db');

const authRoutes = require('./routes/authRoutes');
const projectRoutes = require('./routes/projectRoutes');
const userRoutes = require('./routes/userRoutes');
const User = require('./models/User');
const Project = require('./models/Project');

const app = express();

const corsOrigins = (process.env.CORS_ORIGIN || 'http://localhost:5173')
  .split(',')
  .map((origin) => origin.trim())
  .filter(Boolean);

app.use(
  cors({
    origin: corsOrigins,
    credentials: true,
  })
);
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// Static access to generated PDF reports
app.use('/reports', express.static(path.join(__dirname, 'uploads', 'reports')));

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', service: 'CodePilot AI API', time: new Date().toISOString() });
});

app.use('/api/auth', authRoutes);
app.use('/api/projects', projectRoutes);
app.use('/api/users', userRoutes);

// Central error handler
app.use((err, req, res, next) => {
  const statusCode = err.status || err.statusCode || 500;
  console.error('Request error:', err.stack || err);
  res.status(statusCode).json({
    message: err.message || 'Internal server error',
  });
});

const PORT = process.env.PORT || 5055;

let server;

async function start() {
  await connectDB();
  await Promise.all([User.init(), Project.init()]);
  server = app.listen(PORT, () => console.log(`CodePilot AI backend running on port ${PORT}`));
  server.on('error', (error) => {
    if (error.code === 'EADDRINUSE') {
      console.error(`Port ${PORT} is already in use. Stop the existing server or choose a different PORT.`);
      process.exit(1);
    }
    throw error;
  });
}

async function shutdown(signal) {
  if (server) {
    await new Promise((resolve) => server.close(resolve));
  }
  await require('mongoose').connection.close();
  console.log(`Received ${signal}. Shutdown complete.`);
}

process.on('SIGINT', () => shutdown('SIGINT').finally(() => process.exit(0)));
process.on('SIGTERM', () => shutdown('SIGTERM').finally(() => process.exit(0)));

start().catch((err) => {
  console.error('Failed to start CodePilot AI backend:', err.message);
  process.exit(1);
});

module.exports = app;
