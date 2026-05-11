import express, { Express } from 'express';
import helmet from 'helmet';
import cors from 'cors';
import compression from 'compression';
import cookieParser from 'cookie-parser';
import morgan from 'morgan';
import mongoSanitize from 'express-mongo-sanitize';
import hpp from 'hpp';
import rateLimit from 'express-rate-limit';
import { env, isProd } from './config/env';
import { logger } from './config/logger';
import { errorHandler, notFoundHandler } from './middleware/error.middleware';
import apiRoutes from './routes';
import { v4 as uuidv4 } from 'uuid';

export function createApp(): Express {
  const app = express();

  app.set('trust proxy', 1);

  app.use(
    helmet({
      contentSecurityPolicy: isProd ? undefined : false,
      crossOriginEmbedderPolicy: false,
    })
  );

  app.use(
    cors({
      origin: env.CLIENT_URL,
      credentials: true,
      methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
      allowedHeaders: ['Content-Type', 'Authorization', 'X-Request-ID'],
    })
  );

  app.use(compression());
  app.use(express.json({ limit: '10mb' }));
  app.use(express.urlencoded({ extended: true, limit: '10mb' }));
  app.use(cookieParser(env.COOKIE_SECRET));
  app.use(mongoSanitize());
  app.use(hpp());

  app.use((req, _res, next) => {
    req.headers['x-request-id'] = (req.headers['x-request-id'] as string) || uuidv4();
    next();
  });

  if (!isProd) {
    app.use(
      morgan('dev', {
        stream: { write: (msg) => logger.debug(msg.trim()) },
      })
    );
  }

  app.use(
    rateLimit({
      windowMs: 15 * 60 * 1000,
      max: 1_000,
      standardHeaders: true,
      legacyHeaders: false,
    })
  );

  app.use(`/api/${env.API_VERSION}`, apiRoutes);

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}
