import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import fs from 'fs';
import { env } from './config/env';
import { errorHandler } from './shared/middleware/errorHandler';
import healthRoutes from './modules/health/health.routes';
import authRoutes from './modules/auth/auth.routes';
import interviewRoutes from './modules/interview/interview.routes';
import reportRoutes from './modules/report/report.routes';
import articulationRoutes from './modules/articulation/articulation.routes';

/**
 * Builds and configures the Express application (no listen).
 * Socket.IO attaches to the HTTP server in server.ts.
 */
export function createApp() {
  const app = express();

  if (!fs.existsSync(env.uploadPath)) {
    fs.mkdirSync(env.uploadPath, { recursive: true });
  }

  app.use(
    helmet({
      crossOriginResourcePolicy: { policy: 'cross-origin' },
    }),
  );
  app.use(
    cors({
      origin: env.corsOrigins,
      credentials: true,
    }),
  );
  app.use(morgan(env.isDev ? 'dev' : 'combined'));
  app.use(express.json({ limit: '1mb' }));
  app.use(express.urlencoded({ extended: true }));

  app.use('/media', express.static(env.uploadPath));

  app.use('/api/v1', healthRoutes);
  app.use('/api/v1/auth', authRoutes);
  app.use('/api/v1/interviews', interviewRoutes);
  app.use('/api/v1/reports', reportRoutes);
  app.use('/api/v1/articulation', articulationRoutes);

  app.use(errorHandler);

  return app;
}
