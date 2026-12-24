import { env } from '../config/env.js';
import { getDatabaseStatus, isDatabaseConnected } from '../database/connection.js';

export function getHealthSnapshot() {
  const dbStatus = getDatabaseStatus();
  const dbConnected = isDatabaseConnected();

  return {
    status: dbConnected ? ('healthy' as const) : ('degraded' as const),
    service: 'lumen-ai-api',
    version: 'v1',
    environment: env.NODE_ENV,
    uptimeSeconds: Math.floor(process.uptime()),
    database: {
      status: dbStatus,
      connected: dbConnected,
    },
  };
}

export function getApiMetadata() {
  return {
    service: 'Lumen AI Backend API',
    apiVersion: 'v1',
    phase: 'Phase 2 — Backend & Database Foundation',
    capabilities: {
      authentication: false,
      geminiAi: false,
      payments: false,
      databaseConfigured: Boolean(env.MONGODB_URI),
    },
  };
}
