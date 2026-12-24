import { Schema, model, type Document, type Types } from 'mongoose';

export interface IMistake extends Document {
  userId: Types.ObjectId;
  attemptId?: Types.ObjectId;
  questionId?: Types.ObjectId;
  subjectId?: Types.ObjectId;
  subjectName?: string;
  topicName?: string;
  difficulty?: 'easy' | 'medium' | 'hard';
  questionSnapshot: string;
  options: string[];
  studentAnswer: string;
  correctAnswer: string;
  explanation: string;
  personalNote?: string;
  reviewStatus: 'needs_review' | 'reviewed' | 'resolved';
  repeatCount: number;
  createdAt: Date;
  updatedAt: Date;
}

const mistakeSchema = new Schema<IMistake>(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    attemptId: { type: Schema.Types.ObjectId, ref: 'QuizAttempt' },
    questionId: { type: Schema.Types.ObjectId },
    subjectId: { type: Schema.Types.ObjectId, ref: 'Subject' },
    subjectName: { type: String, trim: true, maxlength: 120 },
    topicName: { type: String, trim: true, maxlength: 150 },
    difficulty: { type: String, enum: ['easy', 'medium', 'hard'] },
    questionSnapshot: { type: String, required: true },
    options: { type: [String], default: [] },
    studentAnswer: { type: String, required: true },
    correctAnswer: { type: String, required: true },
    explanation: { type: String, required: true },
    personalNote: { type: String, trim: true, maxlength: 1000 },
    reviewStatus: {
      type: String,
      enum: ['needs_review', 'reviewed', 'resolved'],
      default: 'needs_review',
      required: true,
    },
    repeatCount: { type: Number, default: 1, min: 1, required: true },
  },
  { timestamps: true },
);

mistakeSchema.index({ userId: 1, reviewStatus: 1, createdAt: -1 });

export const MistakeModel = model<IMistake>('Mistake', mistakeSchema);
