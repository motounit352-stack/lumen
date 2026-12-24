import mongoose from 'mongoose';
import { env } from '../config/env.js';
import type { DatabaseStatus } from '../types/api.types.js';
import { logger } from '../utils/logger.js';

let listenersRegistered = false;

function registerConnectionListeners(): void {
  if (listenersRegistered) return;
  listenersRegistered = true;

  mongoose.connection.on('connected', () => {
    logger.info('MongoDB connection established');
  });

  mongoose.connection.on('disconnected', () => {
    logger.warn('MongoDB disconnected');
  });

  mongoose.connection.on('error', (err) => {
    logger.error('MongoDB connection error', { errorName: err.name, message: err.message });
  });
}

export function getDatabaseStatus(): DatabaseStatus {
  const states: Record<number, DatabaseStatus> = {
    0: 'disconnected',
    1: 'connected',
    2: 'connecting',
    3: 'disconnecting',
  };
  return states[mongoose.connection.readyState] ?? 'disconnected';
}

export function isDatabaseConnected(): boolean {
  return mongoose.connection.readyState === 1;
}

export async function connectDatabase(): Promise<boolean> {
  registerConnectionListeners();

  if (!env.MONGODB_URI) {
    logger.warn('MONGODB_URI is not configured; starting API in degraded mode without DB');
    return false;
  }

  try {
    await mongoose.connect(env.MONGODB_URI, {
      serverSelectionTimeoutMS: 5000,
    });
    return true;
  } catch (error) {
    const err = error as Error;
    logger.error('Initial MongoDB connection failed; API running in degraded mode', {
      errorName: err.name,
      message: err.message,
    });
    return false;
  }
}

export async function disconnectDatabase(): Promise<void> {
  if (mongoose.connection.readyState !== 0) {
    await mongoose.disconnect();
  }
}
