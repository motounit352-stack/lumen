import { Schema, model, type Document, type Types } from 'mongoose';

export interface ISubjectTopic {
  name: string;
  status: 'not_started' | 'learning' | 'practising' | 'completed';
  sourceStatus: 'verified' | 'partially_mapped' | 'user_defined';
}

export interface ISubject extends Document {
  userId?: Types.ObjectId;
  name: string;
  code?: string;
  coverageStatus: 'verified' | 'partially_mapped' | 'user_defined' | 'not_yet_available';
  topics: ISubjectTopic[];
  archived: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const topicSubSchema = new Schema<ISubjectTopic>(
  {
    name: { type: String, required: true, trim: true, maxlength: 150 },
    status: {
      type: String,
      enum: ['not_started', 'learning', 'practising', 'completed'],
      default: 'not_started',
    },
    sourceStatus: {
      type: String,
      enum: ['verified', 'partially_mapped', 'user_defined'],
      default: 'user_defined',
    },
  },
  { _id: true },
);

const subjectSchema = new Schema<ISubject>(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', index: true },
    name: { type: String, required: true, trim: true, maxlength: 120 },
    code: { type: String, trim: true, maxlength: 40 },
    coverageStatus: {
      type: String,
      enum: ['verified', 'partially_mapped', 'user_defined', 'not_yet_available'],
      default: 'user_defined',
      required: true,
    },
    topics: { type: [topicSubSchema], default: [] },
    archived: { type: Boolean, default: false, required: true },
  },
  { timestamps: true },
);

subjectSchema.index({ userId: 1, archived: 1, name: 1 });

export const SubjectModel = model<ISubject>('Subject', subjectSchema);
