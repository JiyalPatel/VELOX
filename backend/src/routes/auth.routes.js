import { Router } from 'express';
import { z } from 'zod';
import passport, { isGoogleOAuthConfigured } from '../config/passport.js';
import { requireAuth } from '../middleware/auth.middleware.js';
import { validate } from '../middleware/validate.middleware.js';
import { authLimiter } from '../middleware/rateLimit.middleware.js';
import { getCurrentUser, logout, deleteAccount } from '../controllers/auth.controller.js';

const router = Router();

function ensureGoogleOAuthConfigured(req, res, next) {
  if (!isGoogleOAuthConfigured()) {
    return res.status(503).json({
      status: 'error',
      message: 'Google OAuth is not configured on the server.',
    });
  }
  return next();
}

router.get(
  '/google',
  authLimiter,
  ensureGoogleOAuthConfigured,
  passport.authenticate('google', {
    scope: ['profile', 'email'],
    state: true,
  })
);

router.get(
  '/google/callback',
  authLimiter,
  ensureGoogleOAuthConfigured,
  (req, res, next) => {
    const clientUrl = (process.env.CLIENT_URL || 'http://localhost:5173').replace(/\/+$/, '');
    passport.authenticate('google', {
      failureRedirect: `${clientUrl}/login?error=oauth_failed`,
    })(req, res, next);
  },
  (req, res) => {
    const clientUrl = (process.env.CLIENT_URL || 'http://localhost:5173').replace(/\/+$/, '');
    res.redirect(`${clientUrl}/dashboard`);
  }
);

const deleteAccountBodySchema = z.object({
  confirm: z.literal('DELETE', {
    errorMap: () => ({ message: 'Type DELETE to confirm account deletion.' }),
  }),
});

router.get('/me', requireAuth, getCurrentUser);
router.post('/logout', logout);
router.delete(
  '/account',
  requireAuth,
  validate({ body: deleteAccountBodySchema }),
  deleteAccount
);

export default router;
