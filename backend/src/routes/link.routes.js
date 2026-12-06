import { Router } from 'express';
import mongoose from 'mongoose';
import { z } from 'zod';
import { requireAuth } from '../middleware/auth.middleware.js';
import { validate } from '../middleware/validate.middleware.js';
import { createResourceLimiter } from '../middleware/rateLimit.middleware.js';
import { normalizeAndValidateUrl, validateShortCode } from '../utils/url.js';
import * as linkController from '../controllers/link.controller.js';

const router = Router();

const destinationUrlSchema = z.string().transform((val, ctx) => {
  const result = normalizeAndValidateUrl(val);
  if (!result.valid) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      message: result.error,
    });
    return z.NEVER;
  }
  return result.normalizedUrl;
});

const customShortCodeSchema = z.string().transform((val, ctx) => {
  const result = validateShortCode(val);
  if (!result.valid) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      message: result.error,
    });
    return z.NEVER;
  }
  return result.shortCode;
});

const expiresAtSchema = z
  .union([z.string().datetime({ offset: true }), z.string().datetime({ local: true }), z.null()])
  .transform((val, ctx) => {
    if (val === null) return null;
    const date = new Date(val);
    if (Number.isNaN(date.getTime())) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: 'Invalid expiry date format.',
      });
      return z.NEVER;
    }
    if (date <= new Date()) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: 'Expiry date must be in the future.',
      });
      return z.NEVER;
    }
    return date;
  });

const objectIdParamsSchema = z.object({
  id: z.string().refine((val) => mongoose.Types.ObjectId.isValid(val), {
    message: 'Invalid link ID.',
  }),
});

const createLinkBodySchema = z.object({
  originalUrl: destinationUrlSchema,
  shortCode: customShortCodeSchema.optional(),
  title: z.string().trim().max(120, 'Title must be 120 characters or fewer.').optional(),
  isActive: z.boolean().optional(),
  expiresAt: expiresAtSchema.optional(),
});

const updateLinkBodySchema = z
  .object({
    originalUrl: destinationUrlSchema.optional(),
    title: z.string().trim().max(120, 'Title must be 120 characters or fewer.').optional(),
    isActive: z.boolean().optional(),
    expiresAt: expiresAtSchema.optional(),
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: 'At least one field must be provided to update.',
  });

const listLinksQuerySchema = z.object({
  search: z.string().trim().max(100).optional(),
  status: z.enum(['all', 'active', 'disabled', 'expired']).optional().default('all'),
  page: z.coerce.number().int().min(1).optional().default(1),
  limit: z.coerce.number().int().min(1).max(100).optional().default(20),
});

const checkAliasQuerySchema = z.object({
  shortCode: z.string().trim().min(1, 'shortCode query parameter is required.'),
});

router.use(requireAuth);

router.get(
  '/check-alias',
  validate({ query: checkAliasQuerySchema }),
  linkController.checkAlias
);

router.post(
  '/',
  createResourceLimiter,
  validate({ body: createLinkBodySchema }),
  linkController.createLink
);

router.get(
  '/',
  validate({ query: listLinksQuerySchema }),
  linkController.listLinks
);

router.get(
  '/:id',
  validate({ params: objectIdParamsSchema }),
  linkController.getLink
);

router.patch(
  '/:id',
  validate({ params: objectIdParamsSchema, body: updateLinkBodySchema }),
  linkController.updateLink
);

router.delete(
  '/:id',
  validate({ params: objectIdParamsSchema }),
  linkController.deleteLink
);

export default router;
