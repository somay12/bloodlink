import mongoose from 'mongoose';

const connectDB = async () => {
  const uri = process.env.MONGO_URI;
  if (!uri) {
    throw new Error('MONGO_URI is not defined');
  }
  try {
    const conn = await mongoose.connect(uri);
    console.log(`MongoDB connected: ${conn.connection.host}`);
  } catch (err) {
    const detail = err && err.message ? err.message : String(err || 'unknown error');
    const error = new Error(`MongoDB connection failed: ${detail}`);
    error.cause = err;
    throw error;
  }
};

export default connectDB;
