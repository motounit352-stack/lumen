import { Schema, model, type Document, type Types } from 'mongoose';

export interface IFlashcard extends Document {
  userId: Types.ObjectId;
  setId: string;
  setTitle: string;
  subjectId?: Types.ObjectId;
  subjectName?: string;
  topicName?: string;
  sourceNoteId?: Types.ObjectId;
  front: string;
  back: string;
  reviewStatus: 'new' | 'learning' | 'reviewed';
  lastConfidence?: 'again' | 'hard' | 'good' | 'easy';
  reviewCount: number;
  intervalDays: number;
  lastReviewedAt?: Date;
  dueAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const flashcardSchema = new Schema<IFlashcard>(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    setId: { type: String, required: true, trim: true },
    setTitle: { type: String, required: true, trim: true, maxlength: 180 },
    subjectId: { type: Schema.Types.ObjectId, ref: 'Subject' },
    subjectName: { type: String, trim: true, maxlength: 120 },
    topicName: { type: String, trim: true, maxlength: 150 },
    sourceNoteId: { type: Schema.Types.ObjectId, ref: 'Note' },
    front: { type: String, required: true, trim: true, maxlength: 1000 },
    back: { type: String, required: true, trim: true, maxlength: 2000 },
    reviewStatus: {
      type: String,
      enum: ['new', 'learning', 'reviewed'],
      default: 'new',
      required: true,
    },
    lastConfidence: { type: String, enum: ['again', 'hard', 'good', 'easy'] },
    reviewCount: { type: Number, default: 0, min: 0, required: true },
    intervalDays: { type: Number, default: 0, min: 0, required: true },
    lastReviewedAt: { type: Date },
    dueAt: { type: Date },
  },
  { timestamps: true },
);

flashcardSchema.index({ userId: 1, setId: 1 });
flashcardSchema.index({ userId: 1, dueAt: 1 });

export const FlashcardModel = model<IFlashcard>('Flashcard', flashcardSchema);
