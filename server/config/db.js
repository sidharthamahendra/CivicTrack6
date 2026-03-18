const mongoose = require('mongoose');

const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/civictrack');
    console.log(`MongoDB Connected: ${conn.connection.host}`);

    // Remove old username index if it exists (from previous schema)
    try {
      await conn.connection.db.collection('users').dropIndex('username_1');
      console.log('Dropped old username index');
    } catch (e) {
      // Ignore if index doesn't exist
    }
  } catch (error) {
    console.error('MongoDB connection error:', error.message);
    process.exit(1);
  }
};

module.exports = connectDB;
