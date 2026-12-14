import mongoose from 'mongoose';
import { seedDefaultProducts } from '../utils/seedProducts.js';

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
    await seedDefaultProducts();
  } catch (error) {
    console.warn(`MongoDB not connected — running in offline mode (${error.message})`);
    const isLocalUri = uri.includes('127.0.0.1') || uri.includes('localhost');
    if (!isLocalUri && process.env.NODE_ENV === 'production') {
      setTimeout(connectDB, 15000).unref();
    }
  }
};

export default connectDB;