import { Schema, model, type Document, type Types } from 'mongoose';

export interface IStudySession extends Document {
  userId: Types.ObjectId;
  subjectName?: string;
  label?: string;
  mode: 'pomodoro' | 'custom';
  plannedDurationSec: number;
  actualDurationSec: number;
  startedAt: Date;
  endedAt: Date;
  completed: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const studySessionSchema = new Schema<IStudySession>(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    subjectName: { type: String, trim: true, maxlength: 120 },
    label: { type: String, trim: true, maxlength: 180 },
    mode: { type: String, enum: ['pomodoro', 'custom'], default: 'pomodoro', required: true },
    plannedDurationSec: { type: Number, required: true, min: 60, max: 14400 },
    actualDurationSec: { type: Number, required: true, min: 60, max: 14400 },
    startedAt: { type: Date, required: true },
    endedAt: { type: Date, required: true },
    completed: { type: Boolean, default: true, required: true },
  },
  { timestamps: true },
);

studySessionSchema.index({ userId: 1, endedAt: -1 });

export const StudySessionModel = model<IStudySession>('StudySession', studySessionSchema);
