import { Schema, model, type Document, type Types } from 'mongoose';

export interface IProgress extends Document {
  userId: Types.ObjectId;
  periodKey: string;
  recordedStudyMinutes: number;
  completedTasksCount: number;
  completedQuizzesCount: number;
  totalQuestionsAnswered: number;
  correctAnswersCount: number;
  lastComputedAt: Date;
  createdAt: Date;
  updatedAt: Date;
}

const progressSchema = new Schema<IProgress>(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    periodKey: { type: String, required: true, trim: true },
    recordedStudyMinutes: { type: Number, default: 0, min: 0, required: true },
    completedTasksCount: { type: Number, default: 0, min: 0, required: true },
    completedQuizzesCount: { type: Number, default: 0, min: 0, required: true },
    totalQuestionsAnswered: { type: Number, default: 0, min: 0, required: true },
    correctAnswersCount: { type: Number, default: 0, min: 0, required: true },
    lastComputedAt: { type: Date, default: Date.now, required: true },
  },
  { timestamps: true },
);

progressSchema.index({ userId: 1, periodKey: 1 }, { unique: true });

export const ProgressModel = model<IProgress>('Progress', progressSchema);
