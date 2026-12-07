import './config/env.js';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import passport from 'passport';
import { createSessionMiddleware } from './config/session.js';
import { configurePassport } from './config/passport.js';
import apiRoutes from './routes/index.js';
import authRoutes from './routes/auth.routes.js';
import redirectRoutes from './routes/redirect.routes.js';
import { redirectLimiter } from './middleware/rateLimit.middleware.js';
import { notFoundHandler } from './middleware/notFound.middleware.js';
import { errorHandler } from './middleware/error.middleware.js';

export function createApp() {
  const app = express();

  if (process.env.NODE_ENV === 'production') {
    app.set('trust proxy', 1);
  }

  const clientUrl = (process.env.CLIENT_URL || 'http://localhost:5173').replace(/\/+$/, '');

  // Security & request parsing middleware
  app.use(helmet());
  app.use(cors({
    origin: clientUrl,
    credentials: true,
  }));

  app.use(express.json());
  app.use(express.urlencoded({ extended: true }));

  // Session & Passport authentication
  app.use(createSessionMiddleware());
  configurePassport();
  app.use(passport.initialize());
  app.use(passport.session());

  // Root welcome route
  app.get('/', (req, res) => {
    res.json({
      name: 'VELOX API',
      version: '0.1.0',
      description: 'URL shortener and customizable QR code studio API',
      endpoints: {
        health: '/api/health',
        auth: '/auth/me',
      },
    });
  });

  // Routes
  app.use('/auth', authRoutes);
  app.use('/api', apiRoutes);
  app.use('/s', redirectLimiter, redirectRoutes);

  // 404 & Centralized Error Handlers
  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}

export default createApp;
