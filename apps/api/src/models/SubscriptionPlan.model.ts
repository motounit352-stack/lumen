import { Schema, model, type Document } from 'mongoose';

export interface ISubscriptionPlan extends Document {
  code: 'free' | 'premium';
  name: string;
  dailyAiRequestsLimit: number;
  monthlyTokenLimit: number;
  features: string[];
  active: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const subscriptionPlanSchema = new Schema<ISubscriptionPlan>(
  {
    code: { type: String, enum: ['free', 'premium'], required: true, unique: true },
    name: { type: String, required: true, trim: true },
    dailyAiRequestsLimit: { type: Number, required: true, min: 0 },
    monthlyTokenLimit: { type: Number, required: true, min: 0 },
    features: { type: [String], default: [] },
    active: { type: Boolean, default: true, required: true },
  },
  { timestamps: true },
);

export const SubscriptionPlanModel = model<ISubscriptionPlan>(
  'SubscriptionPlan',
  subscriptionPlanSchema,
);
