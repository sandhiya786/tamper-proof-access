import mongoose from 'mongoose';

export const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/tamper-proof-access');
    console.log(`📊 MongoDB Connected: ${conn.connection.host}`);
  } catch (error) {
    console.error('❌ Database connection failed:', error);
    // Don't exit process in WebContainer environment
    console.log('⚠️  Continuing without database connection (demo mode)');
  }
};

export const isConnected = () => {
  return mongoose.connection.readyState === 1;
};