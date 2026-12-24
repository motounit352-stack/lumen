import { Schema, model, type Document, type Types } from 'mongoose';
import type { ExplanationFormat } from './Conversation.model.js';

export interface IMessage extends Document {
  conversationId: Types.ObjectId;
  userId: Types.ObjectId;
  role: 'user' | 'assistant';
  content: string;
  status: 'completed' | 'error';
  explanationFormat?: ExplanationFormat;
  structuredBlocks?: {
    directAnswer?: string;
    conceptExplanation?: string;
    steps?: string[];
    example?: string;
    keyPoints?: string[];
    suggestedFollowUp?: string;
  };
  suggestedFollowUps: string[];
  provenanceTag: 'general_ai' | 'source_grounded' | 'user_input';
  idempotencyKey?: string;
  createdAt: Date;
  updatedAt: Date;
}

const messageSchema = new Schema<IMessage>(
  {
    conversationId: { type: Schema.Types.ObjectId, ref: 'Conversation', required: true },
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    role: { type: String, enum: ['user', 'assistant'], required: true },
    content: { type: String, required: true },
    status: { type: String, enum: ['completed', 'error'], default: 'completed', required: true },
    explanationFormat: {
      type: String,
      enum: [
        'simple',
        'step_by_step',
        'detailed',
        'example_based',
        'exam_oriented',
        'revision_summary',
      ],
    },
    structuredBlocks: {
      directAnswer: String,
      conceptExplanation: String,
      steps: [String],
      example: String,
      keyPoints: [String],
      suggestedFollowUp: String,
    },
    suggestedFollowUps: { type: [String], default: [] },
    provenanceTag: {
      type: String,
      enum: ['general_ai', 'source_grounded', 'user_input'],
      default: 'user_input',
      required: true,
    },
    idempotencyKey: { type: String, trim: true },
  },
  { timestamps: true },
);

messageSchema.index({ conversationId: 1, createdAt: 1 });
messageSchema.index({ userId: 1, idempotencyKey: 1 }, { unique: true, sparse: true });

export const MessageModel = model<IMessage>('Message', messageSchema);
