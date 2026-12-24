import { Schema, model, type Document, type Types } from 'mongoose';

export interface IPhotoEssaySection {
  id: string;
  heading: string;
  caption: string;
  visualDescription: string;
  explanation: string;
  provenance: 'descriptive_placeholder' | 'ai_illustration' | 'sourced_photo';
  imageUrl?: string;
  attribution?: string;
}

export interface IPhotoEssay extends Document {
  userId: Types.ObjectId;
  title: string;
  topicName: string;
  subjectName?: string;
  language: 'english' | 'hindi' | 'hinglish';
  sections: IPhotoEssaySection[];
  savedToLibrary: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const essaySectionSchema = new Schema<IPhotoEssaySection>(
  {
    id: { type: String, required: true },
    heading: { type: String, required: true, trim: true },
    caption: { type: String, required: true, trim: true },
    visualDescription: { type: String, required: true },
    explanation: { type: String, required: true },
    provenance: {
      type: String,
      enum: ['descriptive_placeholder', 'ai_illustration', 'sourced_photo'],
      default: 'descriptive_placeholder',
      required: true,
    },
    imageUrl: { type: String },
    attribution: { type: String },
  },
  { _id: false },
);

const photoEssaySchema = new Schema<IPhotoEssay>(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    title: { type: String, required: true, trim: true, maxlength: 200 },
    topicName: { type: String, required: true, trim: true, maxlength: 150 },
    subjectName: { type: String, trim: true, maxlength: 120 },
    language: {
      type: String,
      enum: ['english', 'hindi', 'hinglish'],
      default: 'english',
      required: true,
    },
    sections: { type: [essaySectionSchema], default: [] },
    savedToLibrary: { type: Boolean, default: true, required: true },
  },
  { timestamps: true },
);

photoEssaySchema.index({ userId: 1, createdAt: -1 });

export const PhotoEssayModel = model<IPhotoEssay>('PhotoEssay', photoEssaySchema);
