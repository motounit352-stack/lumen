import { Schema, model, type Document, type Types } from 'mongoose';

export type ExplanationFormat =
  | 'simple'
  | 'step_by_step'
  | 'detailed'
  | 'example_based'
  | 'exam_oriented'
  | 'revision_summary';

export interface IConversation extends Document {
  userId: Types.ObjectId;
  title: string;
  subjectId?: Types.ObjectId;
  subjectName?: string;
  topicName?: string;
  language: 'english' | 'hindi' | 'hinglish';
  explanationFormat: ExplanationFormat;
  lastMessageAt: Date;
  createdAt: Date;
  updatedAt: Date;
}

const conversationSchema = new Schema<IConversation>(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    title: { type: String, required: true, trim: true, maxlength: 180 },
    subjectId: { type: Schema.Types.ObjectId, ref: 'Subject' },
    subjectName: { type: String, trim: true, maxlength: 120 },
    topicName: { type: String, trim: true, maxlength: 150 },
    language: {
      type: String,
      enum: ['english', 'hindi', 'hinglish'],
      default: 'english',
      required: true,
    },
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
      default: 'step_by_step',
      required: true,
    },
    lastMessageAt: { type: Date, default: Date.now, required: true },
  },
  { timestamps: true },
);

conversationSchema.index({ userId: 1, lastMessageAt: -1 });

export const ConversationModel = model<IConversation>('Conversation', conversationSchema);
