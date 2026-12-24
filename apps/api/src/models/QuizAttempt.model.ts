import { Schema, model, type Document, type Types } from 'mongoose';

export interface IAttemptAnswer {
  questionId: Types.ObjectId;
  selectedAnswer: string;
  isCorrect: boolean;
}

export interface IQuizAttempt extends Document {
  quizId: Types.ObjectId;
  userId: Types.ObjectId;
  answers: IAttemptAnswer[];
  score: number;
  maxScore: number;
  durationSeconds?: number;
  startedAt: Date;
  submittedAt: Date;
  idempotencyKey: string;
  createdAt: Date;
  updatedAt: Date;
}

const attemptAnswerSubSchema = new Schema<IAttemptAnswer>(
  {
    questionId: { type: Schema.Types.ObjectId, required: true },
    selectedAnswer: { type: String, required: true },
    isCorrect: { type: Boolean, required: true },
  },
  { _id: false },
);

const quizAttemptSchema = new Schema<IQuizAttempt>(
  {
    quizId: { type: Schema.Types.ObjectId, ref: 'Quiz', required: true },
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    answers: { type: [attemptAnswerSubSchema], default: [] },
    score: { type: Number, required: true, min: 0 },
    maxScore: { type: Number, required: true, min: 0 },
    durationSeconds: { type: Number, min: 0 },
    startedAt: { type: Date, required: true },
    submittedAt: { type: Date, default: Date.now, required: true },
    idempotencyKey: { type: String, required: true, trim: true },
  },
  { timestamps: true },
);

quizAttemptSchema.index({ userId: 1, submittedAt: -1 });
quizAttemptSchema.index({ userId: 1, idempotencyKey: 1 }, { unique: true });

export const QuizAttemptModel = model<IQuizAttempt>('QuizAttempt', quizAttemptSchema);
