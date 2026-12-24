import { Schema, model, type Document, type Types } from 'mongoose';

export interface IAIUsage extends Document {
  userId: Types.ObjectId;
  feature: string;
  provider: string;
  modelName: string;
  inputTokens?: number;
  outputTokens?: number;
  estimatedCostUsd?: number;
  latencyMs: number;
  status: 'success' | 'error' | 'rate_limited' | 'timeout';
  errorCategory?: string;
  createdAt: Date;
  updatedAt: Date;
}

const aiUsageSchema = new Schema<IAIUsage>(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    feature: { type: String, required: true, trim: true },
    provider: { type: String, required: true, trim: true },
    modelName: { type: String, required: true, trim: true },
    inputTokens: { type: Number, min: 0 },
    outputTokens: { type: Number, min: 0 },
    estimatedCostUsd: { type: Number, min: 0 },
    latencyMs: { type: Number, default: 0, min: 0, required: true },
    status: {
      type: String,
      enum: ['success', 'error', 'rate_limited', 'timeout'],
      required: true,
    },
    errorCategory: { type: String, trim: true },
  },
  { timestamps: true },
);

aiUsageSchema.index({ userId: 1, createdAt: -1 });
aiUsageSchema.index({ feature: 1, createdAt: -1 });

export const AIUsageModel = model<IAIUsage>('AIUsage', aiUsageSchema);
