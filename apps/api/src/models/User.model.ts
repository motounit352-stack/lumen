import { Schema, model, type Document } from 'mongoose';

export interface IUser extends Document {
  email: string;
  passwordHash?: string;
  displayName: string;
  avatarUrl?: string;
  role: 'student';
  status: 'active' | 'pending_deletion' | 'suspended';
  subscriptionTier: 'free' | 'premium';
  sessionVersion: number;
  termsAcceptedAt?: Date;
  privacyAcceptedAt?: Date;
  resetPasswordTokenHash?: string;
  resetPasswordExpiresAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const userSchema = new Schema<IUser>(
  {
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    passwordHash: { type: String, select: false },
    displayName: { type: String, required: true, trim: true, maxlength: 100 },
    avatarUrl: { type: String, trim: true },
    role: { type: String, enum: ['student'], default: 'student', required: true },
    status: {
      type: String,
      enum: ['active', 'pending_deletion', 'suspended'],
      default: 'active',
      required: true,
    },
    subscriptionTier: {
      type: String,
      enum: ['free', 'premium'],
      default: 'free',
      required: true,
    },
    sessionVersion: { type: Number, default: 1, required: true },
    termsAcceptedAt: { type: Date },
    privacyAcceptedAt: { type: Date },
    resetPasswordTokenHash: { type: String, select: false },
    resetPasswordExpiresAt: { type: Date, select: false },
  },
  { timestamps: true },
);

export const UserModel = model<IUser>('User', userSchema);
