import type { Request, Response } from 'express';
import { getApiMetadata, getHealthSnapshot } from '../services/health.service.js';
import { sendSuccess } from '../utils/apiResponse.js';
import type { SampleValidationInput } from '../validators/system.validator.js';

export function getHealth(_req: Request, res: Response): Response {
  const snapshot = getHealthSnapshot();
  const statusCode = snapshot.database.connected ? 200 : 503;

  return res.status(statusCode).json({
    success: snapshot.database.connected,
    message: snapshot.database.connected
      ? 'Lumen AI API is healthy'
      : 'Lumen AI API is running in degraded mode (database unavailable)',
    data: snapshot,
    meta: {
      requestId: _req.requestId ?? 'unknown',
      timestamp: new Date().toISOString(),
    },
  });
}

export function getMeta(req: Request, res: Response): Response {
  return sendSuccess(req, res, 200, 'API metadata retrieved', getApiMetadata());
}

export function validateSample(req: Request, res: Response): Response {
  const payload = req.body as SampleValidationInput;
  return sendSuccess(req, res, 200, 'Payload validated successfully', {
    validated: payload,
  });
}
