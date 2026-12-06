import { Router } from 'express';
import { apiLimiter } from '../middleware/rateLimit.middleware.js';
import healthRoutes from './health.routes.js';
import linkRoutes from './link.routes.js';
import analyticsRoutes from './analytics.routes.js';
import qrRoutes from './qr.routes.js';
import dashboardRoutes from './dashboard.routes.js';

const router = Router();

router.use(apiLimiter);

// Mount route groups
router.use('/', healthRoutes);
router.use('/links', linkRoutes);
router.use('/analytics', analyticsRoutes);
router.use('/qr', qrRoutes);
router.use('/dashboard', dashboardRoutes);

export default router;
