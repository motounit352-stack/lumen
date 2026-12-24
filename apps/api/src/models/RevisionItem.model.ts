import { Schema, model, type Document, type Types } from 'mongoose';

export interface IRevisionItem extends Document {
  userId: Types.ObjectId;
  sourceType: 'manual_topic' | 'flashcard' | 'mistake' | 'quiz_topic';
  sourceId?: string;
  title: string;
  subjectName?: string;
  topicName?: string;
  dueDate: Date;
  status: 'pending' | 'revised';
  revisedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const revisionItemSchema = new Schema<IRevisionItem>(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    sourceType: {
      type: String,
      enum: ['manual_topic', 'flashcard', 'mistake', 'quiz_topic'],
      default: 'manual_topic',
      required: true,
    },
    sourceId: { type: String, trim: true },
    title: { type: String, required: true, trim: true, maxlength: 200 },
    subjectName: { type: String, trim: true, maxlength: 120 },
    topicName: { type: String, trim: true, maxlength: 150 },
    dueDate: { type: Date, required: true },
    status: { type: String, enum: ['pending', 'revised'], default: 'pending', required: true },
    revisedAt: { type: Date },
  },
  { timestamps: true },
);

revisionItemSchema.index({ userId: 1, status: 1, dueDate: 1 });
revisionItemSchema.index({ userId: 1, sourceType: 1, sourceId: 1 }, { sparse: true });

export const RevisionItemModel = model<IRevisionItem>('RevisionItem', revisionItemSchema);
