import mongoose from 'mongoose';
import session from 'express-session';
import MongoStore from 'connect-mongo';

const SEVEN_DAYS_MS = 7 * 24 * 60 * 60 * 1000;
const SEVEN_DAYS_SECONDS = 7 * 24 * 60 * 60;

/**
 * Create Express session middleware backed by MongoDB when Mongoose is connected.
 */
export function createSessionMiddleware() {
  const isProduction = process.env.NODE_ENV === 'production';
  const secret = process.env.SESSION_SECRET;

  if (isProduction && !secret) {
    throw new Error('SESSION_SECRET must be defined in production.');
  }

  let store;
  if (mongoose.connection.readyState === 1) {
    store = MongoStore.create({
      client: mongoose.connection.getClient(),
      collectionName: 'sessions',
      ttl: SEVEN_DAYS_SECONDS,
      autoRemove: 'native',
    });

    store.on('error', (error) => {
      console.error('[Session] MongoStore error:', error.message);
    });
  } else if (isProduction) {
    throw new Error('Cannot initialize production session store without an active MongoDB connection.');
  }

  return session({
    name: 'velox.sid',
    secret: secret || 'velox-dev-session-secret-change-me',
    resave: false,
    saveUninitialized: false,
    proxy: isProduction,
    store,
    cookie: {
      httpOnly: true,
      secure: isProduction,
      sameSite: isProduction ? 'none' : 'lax',
      maxAge: SEVEN_DAYS_MS,
    },
  });
}
