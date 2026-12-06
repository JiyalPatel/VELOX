/**
 * Require an authenticated user session for private routes.
 */
export function requireAuth(req, res, next) {
  if (req.isAuthenticated && req.isAuthenticated() && req.user) {
    return next();
  }

  return res.status(401).json({
    status: 'error',
    message: 'Authentication required.',
  });
}
