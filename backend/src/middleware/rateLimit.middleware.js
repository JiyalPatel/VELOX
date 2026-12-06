import rateLimit from 'express-rate-limit';

function createLimiter(windowMs, max, message) {
  return rateLimit({
    windowMs,
    max,
    standardHeaders: 'draft-7',
    legacyHeaders: false,
    message: {
      status: 'error',
      message,
    },
  });
}

// Rate limit for authentication endpoints (20 requests / 15 min)
export const authLimiter = createLimiter(
  15 * 60 * 1000,
  20,
  'Too many authentication attempts. Please try again later.'
);

// Rate limit for link & QR creation (30 requests / 15 min)
export const createResourceLimiter = createLimiter(
  15 * 60 * 1000,
  30,
  'Too many creation requests. Please slow down and try again.'
);

// Rate limit for public short-link redirects (120 requests / min)
export const redirectLimiter = createLimiter(
  60 * 1000,
  120,
  'Too many redirect requests. Please try again shortly.'
);

// General API rate limit (200 requests / 15 min)
export const apiLimiter = createLimiter(
  15 * 60 * 1000,
  200,
  'Too many API requests. Please try again later.'
);
