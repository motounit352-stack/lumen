import 'express';

export interface AuthenticatedRequestUser {
  userId: string;
  role: 'student';
  subscriptionTier: 'free' | 'premium';
  sessionVersion: number;
}

declare global {
  namespace Express {
    interface Request {
      requestId?: string;
      authUser?: AuthenticatedRequestUser;
    }
  }
}
