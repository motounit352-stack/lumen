import { Schema, model, type Document, type Types } from 'mongoose';

export interface INote extends Document {
  userId: Types.ObjectId;
  title: string;
  content: string;
  subjectId?: Types.ObjectId;
  subjectName?: string;
  topicName?: string;
  folder?: string;
  tags: string[];
  pinned: boolean;
  favourite: boolean;
  archived: boolean;
  sourceType: 'manual' | 'doubt_box' | 'summary' | 'ai_generated';
  sourceReferenceId?: Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

const noteSchema = new Schema<INote>(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    title: { type: String, required: true, trim: true, maxlength: 200 },
    content: { type: String, required: true },
    subjectId: { type: Schema.Types.ObjectId, ref: 'Subject' },
    subjectName: { type: String, trim: true, maxlength: 120 },
    topicName: { type: String, trim: true, maxlength: 150 },
    folder: { type: String, trim: true, maxlength: 100 },
    tags: { type: [String], default: [] },
    pinned: { type: Boolean, default: false, required: true },
    favourite: { type: Boolean, default: false, required: true },
    archived: { type: Boolean, default: false, required: true },
    sourceType: {
      type: String,
      enum: ['manual', 'doubt_box', 'summary', 'ai_generated'],
      default: 'manual',
      required: true,
    },
    sourceReferenceId: { type: Schema.Types.ObjectId },
  },
  { timestamps: true },
);

noteSchema.index({ userId: 1, archived: 1, pinned: -1, updatedAt: -1 });
noteSchema.index({ title: 'text', content: 'text' });

export const NoteModel = model<INote>('Note', noteSchema);
