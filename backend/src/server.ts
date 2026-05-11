import http from 'http';
import { Server as SocketServer } from 'socket.io';
import { createApp } from './app';
import { env } from './config/env';
import { logger } from './config/logger';
import { connectDatabase, disconnectDatabase } from './config/database';
import { redis, disconnectRedis } from './config/redis';
import { registerSocketHandlers } from './sockets';

async function bootstrap() {
  await connectDatabase();
  await redis.ping();

  const app = createApp();
  const server = http.createServer(app);

  const io = new SocketServer(server, {
    cors: { origin: env.CLIENT_URL, credentials: true },
    path: '/socket.io',
  });

  registerSocketHandlers(io);

  server.listen(env.PORT, () => {
    logger.info(
      { port: env.PORT, env: env.NODE_ENV, version: env.API_VERSION },
      `🚀 DentiBuddy API listening on port ${env.PORT}`
    );
  });

  const shutdown = async (signal: string) => {
    logger.info({ signal }, 'Graceful shutdown starting');

    server.close(() => logger.info('HTTP server closed'));
    io.close(() => logger.info('Socket.io closed'));

    try {
      await disconnectDatabase();
      await disconnectRedis();
    } catch (err) {
      logger.error({ err }, 'Error during shutdown');
    }

    process.exit(0);
  };

  process.on('SIGTERM', () => shutdown('SIGTERM'));
  process.on('SIGINT', () => shutdown('SIGINT'));
  process.on('unhandledRejection', (reason) => {
    logger.fatal({ reason }, 'Unhandled promise rejection');
  });
  process.on('uncaughtException', (err) => {
    logger.fatal({ err }, 'Uncaught exception');
    process.exit(1);
  });
}

bootstrap().catch((err) => {
  logger.fatal({ err }, 'Failed to start server');
  process.exit(1);
});
