import { Router } from 'express';
import { handleRedirect } from '../controllers/redirect.controller.js';

const router = Router();

router.get('/:shortCode', handleRedirect);

export default router;
