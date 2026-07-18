const mongoose = require('mongoose');

async function connectDB() {
  const uri = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/codepilot_ai';
  const retries = Number(process.env.DB_RETRY_COUNT || 5);
  const delayMs = Number(process.env.DB_RETRY_DELAY_MS || 2000);

  for (let attempt = 1; attempt <= retries; attempt += 1) {
    try {
      await mongoose.connect(uri);
      console.log('MongoDB connected:', uri);
      return;
    } catch (err) {
      const finalAttempt = attempt === retries;
      console.error(`MongoDB connection attempt ${attempt} failed:`, err.message);
      if (finalAttempt) {
        throw err;
      }
      await new Promise((resolve) => setTimeout(resolve, delayMs * attempt));
    }
  }
}

module.exports = connectDB;
