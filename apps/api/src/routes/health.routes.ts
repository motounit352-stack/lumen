import { Router } from 'express';
import { getHealth, getMeta, validateSample } from '../controllers/health.controller.js';
import { validateRequest } from '../middleware/validateRequest.js';
import { sampleValidationSchema } from '../validators/system.validator.js';

export const healthRouter = Router();

healthRouter.get('/health', getHealth);
healthRouter.get('/meta', getMeta);
healthRouter.post(
  '/system/validate-sample',
  validateRequest({ body: sampleValidationSchema }),
  validateSample,
);
