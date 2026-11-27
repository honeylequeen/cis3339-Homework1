const mongoose = require('mongoose');

/**
 * Connects to MongoDB and makes sure every collection and index exists.
 * Works against an empty or nonexistent database — no manual setup needed.
 */
async function connectDB(uri) {
  if (!uri) {
    console.error('MONGODB_URI is not set. Check backend/.env.');
    process.exit(1);
  }

  mongoose.connection.on('disconnected', () => console.warn('MongoDB disconnected'));
  mongoose.connection.on('reconnected', () => console.log('MongoDB reconnected'));
  mongoose.connection.on('error', (err) => console.error('MongoDB error:', err.message));

  try {
    await mongoose.connect(uri, { serverSelectionTimeoutMS: 5000 });
    console.log(`Connected to MongoDB (${mongoose.connection.name})`);

    // Load every model, then create its collection and indexes (e.g. unique IDs)
    // up front so duplicate protection works from the very first request.
    require('../models');
    await Promise.all(Object.values(mongoose.models).map((model) => model.init()));
    console.log('MongoDB collections and indexes are ready');
  } catch (err) {
    console.error(`Could not connect to MongoDB at ${uri}`);
    console.error('Make sure MongoDB Community Edition is installed and running.');
    console.error(`Details: ${err.message}`);
    process.exit(1);
  }
}

module.exports = { connectDB };
