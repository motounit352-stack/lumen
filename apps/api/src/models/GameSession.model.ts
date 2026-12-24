import { Schema, model, type Document, type Types } from 'mongoose';

export type GameType = 'quiz_challenge' | 'concept_match' | 'fill_blank' | 'true_false';

export interface IGameItem {
  id: string;
  prompt: string;
  options?: string[];
  matchRight?: string;
  correctAnswer: string;
  explanation: string;
}

export interface IGameAttempt {
  score: number;
  maxScore: number;
  completedAt: Date;
}

export interface IGameSession extends Document {
  userId: Types.ObjectId;
  title: string;
  subjectName?: string;
  topicName: string;
  academicLevel?: string;
  difficulty: 'easy' | 'medium' | 'hard';
  gameType: GameType;
  learningObjective: string;
  items: IGameItem[];
  attempts: IGameAttempt[];
  bestScore: number;
  createdAt: Date;
  updatedAt: Date;
}

const gameItemSchema = new Schema<IGameItem>(
  {
    id: { type: String, required: true },
    prompt: { type: String, required: true },
    options: { type: [String], default: undefined },
    matchRight: { type: String },
    correctAnswer: { type: String, required: true },
    explanation: { type: String, required: true },
  },
  { _id: false },
);

const gameAttemptSchema = new Schema<IGameAttempt>(
  {
    score: { type: Number, required: true, min: 0 },
    maxScore: { type: Number, required: true, min: 1 },
    completedAt: { type: Date, default: Date.now, required: true },
  },
  { _id: false },
);

const gameSessionSchema = new Schema<IGameSession>(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    title: { type: String, required: true, trim: true, maxlength: 180 },
    subjectName: { type: String, trim: true, maxlength: 120 },
    topicName: { type: String, required: true, trim: true, maxlength: 150 },
    academicLevel: { type: String, trim: true, maxlength: 80 },
    difficulty: { type: String, enum: ['easy', 'medium', 'hard'], default: 'medium', required: true },
    gameType: {
      type: String,
      enum: ['quiz_challenge', 'concept_match', 'fill_blank', 'true_false'],
      required: true,
    },
    learningObjective: { type: String, required: true, trim: true, maxlength: 300 },
    items: { type: [gameItemSchema], default: [] },
    attempts: { type: [gameAttemptSchema], default: [] },
    bestScore: { type: Number, default: 0, min: 0, required: true },
  },
  { timestamps: true },
);

gameSessionSchema.index({ userId: 1, createdAt: -1 });

export const GameSessionModel = model<IGameSession>('GameSession', gameSessionSchema);
