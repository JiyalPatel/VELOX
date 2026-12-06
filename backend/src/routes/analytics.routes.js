import { Router } from 'express';
import mongoose from 'mongoose';
import { z } from 'zod';
import { requireAuth } from '../middleware/auth.middleware.js';
import { validate } from '../middleware/validate.middleware.js';
import * as analyticsController from '../controllers/analytics.controller.js';

const router = Router();

const daysQuerySchema = z.object({
  days: z.coerce.number().int().min(1).max(90).optional().default(30),
});

const trendsQuerySchema = z.object({
  days: z.coerce.number().int().min(1).max(90).optional().default(30),
  linkId: z
    .string()
    .refine((val) => mongoose.Types.ObjectId.isValid(val), 'Invalid link ID.')
    .optional(),
});

const linkIdParamsSchema = z.object({
  id: z.string().refine((val) => mongoose.Types.ObjectId.isValid(val), 'Invalid link ID.'),
});

router.use(requireAuth);

router.get('/overview', validate({ query: daysQuerySchema }), analyticsController.getOverview);
router.get('/trends', validate({ query: trendsQuerySchema }), analyticsController.getTrends);
router.get(
  '/links/:id',
  validate({ params: linkIdParamsSchema, query: daysQuerySchema }),
  analyticsController.getLinkAnalytics
);

export default router;
