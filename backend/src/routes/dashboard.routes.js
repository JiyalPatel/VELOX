import { Router } from 'express';
import { z } from 'zod';
import { requireAuth } from '../middleware/auth.middleware.js';
import { validate } from '../middleware/validate.middleware.js';
import * as dashboardController from '../controllers/dashboard.controller.js';

const router = Router();

const activityQuerySchema = z.object({
  days: z.coerce.number().int().min(1).max(90).optional().default(14),
});

router.use(requireAuth);

router.get('/overview', dashboardController.getOverview);
router.get('/recent-links', dashboardController.getRecentLinks);
router.get('/popular-links', dashboardController.getPopularLinks);
router.get('/activity', validate({ query: activityQuerySchema }), dashboardController.getActivity);

export default router;
