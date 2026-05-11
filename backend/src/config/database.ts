import mongoose from 'mongoose';
import { env, isProd } from './env';
import { logger } from './logger';

mongoose.set('strictQuery', true);

export async function connectDatabase(): Promise<void> {
  const uri = env.NODE_ENV === 'test' ? env.MONGODB_TEST_URI || env.MONGODB_URI : env.MONGODB_URI;

  try {
    await mongoose.connect(uri, {
      maxPoolSize: isProd ? 50 : 10,
      minPoolSize: 5,
      serverSelectionTimeoutMS: 5_000,
      socketTimeoutMS: 45_000,
      retryWrites: true,
      autoIndex: !isProd,
    });

    logger.info({ host: mongoose.connection.host, db: mongoose.connection.name }, '✅ MongoDB connected');
  } catch (err) {
    logger.fatal({ err }, '❌ MongoDB connection failed');
    process.exit(1);
  }

  mongoose.connection.on('disconnected', () => {
    logger.warn('MongoDB disconnected');
  });

  mongoose.connection.on('error', (err) => {
    logger.error({ err }, 'MongoDB error');
  });
}

export async function disconnectDatabase(): Promise<void> {
  await mongoose.connection.close();
  logger.info('MongoDB disconnected gracefully');
}
