import { Schema, model, type Document, type Types } from 'mongoose';

export interface IQuizQuestion {
  _id: Types.ObjectId;
  prompt: string;
  options: string[];
  correctAnswer: string;
  explanation: string;
}

export interface IQuiz extends Document {
  userId: Types.ObjectId;
  title: string;
  subjectId?: Types.ObjectId;
  subjectName?: string;
  topicName?: string;
  difficulty: 'easy' | 'medium' | 'hard';
  language: 'english' | 'hindi' | 'hinglish';
  mode: 'practice' | 'mock_exam';
  timeLimitMinutes?: number;
  sourceNoteId?: Types.ObjectId;
  questions: IQuizQuestion[];
  createdAt: Date;
  updatedAt: Date;
}

const questionSubSchema = new Schema<IQuizQuestion>({
  prompt: { type: String, required: true },
  options: { type: [String], required: true },
  correctAnswer: { type: String, required: true },
  explanation: { type: String, required: true },
});

const quizSchema = new Schema<IQuiz>(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    title: { type: String, required: true, trim: true, maxlength: 200 },
    subjectId: { type: Schema.Types.ObjectId, ref: 'Subject' },
    subjectName: { type: String, trim: true, maxlength: 120 },
    topicName: { type: String, trim: true, maxlength: 150 },
    difficulty: { type: String, enum: ['easy', 'medium', 'hard'], default: 'medium', required: true },
    language: {
      type: String,
      enum: ['english', 'hindi', 'hinglish'],
      default: 'english',
      required: true,
    },
    mode: { type: String, enum: ['practice', 'mock_exam'], default: 'practice', required: true },
    timeLimitMinutes: { type: Number, min: 1, max: 180 },
    sourceNoteId: { type: Schema.Types.ObjectId, ref: 'Note' },
    questions: { type: [questionSubSchema], default: [] },
  },
  { timestamps: true },
);

quizSchema.index({ userId: 1, createdAt: -1 });

export const QuizModel = model<IQuiz>('Quiz', quizSchema);
