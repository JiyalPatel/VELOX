import { Router } from 'express';
import mongoose from 'mongoose';
import { z } from 'zod';
import { requireAuth } from '../middleware/auth.middleware.js';
import { validate } from '../middleware/validate.middleware.js';
import { createResourceLimiter } from '../middleware/rateLimit.middleware.js';
import * as qrController from '../controllers/qr.controller.js';

const router = Router();

const objectIdParamsSchema = z.object({
  id: z.string().refine((val) => mongoose.Types.ObjectId.isValid(val), 'Invalid QR design ID.'),
});

const createQRBodySchema = z.object({
  linkId: z.string().refine((val) => mongoose.Types.ObjectId.isValid(val), 'Invalid link ID.'),
  name: z.string().trim().max(100, 'Name must be 100 characters or fewer.').optional(),
  designConfig: z.record(z.string(), z.any()),
});

const updateQRBodySchema = z
  .object({
    linkId: z
      .string()
      .refine((val) => mongoose.Types.ObjectId.isValid(val), 'Invalid link ID.')
      .optional(),
    name: z.string().trim().max(100, 'Name must be 100 characters or fewer.').optional(),
    designConfig: z.record(z.string(), z.any()).optional(),
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: 'At least one field must be provided to update.',
  });

router.use(requireAuth);

router.post('/', createResourceLimiter, validate({ body: createQRBodySchema }), qrController.createQR);
router.get('/', qrController.listQRs);
router.get('/:id', validate({ params: objectIdParamsSchema }), qrController.getQR);
router.patch(
  '/:id',
  validate({ params: objectIdParamsSchema, body: updateQRBodySchema }),
  qrController.updateQR
);
router.delete('/:id', validate({ params: objectIdParamsSchema }), qrController.deleteQR);

export default router;
