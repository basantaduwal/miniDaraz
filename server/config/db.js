import mongoose from 'mongoose';

mongoose.set('bufferCommands', false); // CRITICAL: fail fast, don't hang

/**
 * Establishes connection to MongoDB database
 */
const connectDB = async () => {
  const uri = process.env.MONGO_URI;
  if (!uri) {
    console.warn('[AI Studio] MONGO_URI not configured — running without MongoDB');
    return;
  }
  try {
    const conn = await mongoose.connect(uri, { serverSelectionTimeoutMS: 10000 });
    console.log(`MongoDB Connected: ${conn.connection.host}`);
  } catch (error) {
    console.error(`MongoDB connection failed (${error.message}). Retrying in 15s...`);
    setTimeout(connectDB, 15000).unref();
  }
};

export default connectDB;