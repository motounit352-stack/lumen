import type { CorsOptions } from 'cors';
import { env } from './env.js';
import { ApiError } from '../utils/ApiError.js';

export const corsOptions: CorsOptions = {
  origin(origin, callback) {
    if (!origin) {
      return callback(null, true);
    }
    if (env.corsOriginList.includes(origin)) {
      return callback(null, true);
    }
    return callback(new ApiError(403, 'CORS_ORIGIN_DENIED', 'Origin is not allowed by CORS policy'));
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-Request-Id', 'X-CSRF-Token'],
};
