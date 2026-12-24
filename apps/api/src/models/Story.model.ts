import { Schema, model, type Document, type Types } from 'mongoose';

export interface IStorySection {
  heading: string;
  narrative: string;
  conceptHighlight: string;
}

export interface IStory extends Document {
  userId: Types.ObjectId;
  title: string;
  topicName: string;
  subjectName?: string;
  academicLevel?: string;
  length: 'short' | 'medium' | 'long';
  language: 'english' | 'hindi' | 'hinglish';
  sections: IStorySection[];
  keyLearningPoints: string[];
  factualRecap: string;
  fictionalAnalogyNotice: string;
  savedToLibrary: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const storySectionSchema = new Schema<IStorySection>(
  {
    heading: { type: String, required: true, trim: true },
    narrative: { type: String, required: true },
    conceptHighlight: { type: String, required: true },
  },
  { _id: false },
);

const storySchema = new Schema<IStory>(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    title: { type: String, required: true, trim: true, maxlength: 200 },
    topicName: { type: String, required: true, trim: true, maxlength: 150 },
    subjectName: { type: String, trim: true, maxlength: 120 },
    academicLevel: { type: String, trim: true, maxlength: 80 },
    length: { type: String, enum: ['short', 'medium', 'long'], default: 'medium', required: true },
    language: {
      type: String,
      enum: ['english', 'hindi', 'hinglish'],
      default: 'english',
      required: true,
    },
    sections: { type: [storySectionSchema], default: [] },
    keyLearningPoints: { type: [String], default: [] },
    factualRecap: { type: String, required: true },
    fictionalAnalogyNotice: {
      type: String,
      default: 'Fictional Analogy — Used to illustrate concepts; refer to Factual Recap for syllabus facts.',
      required: true,
    },
    savedToLibrary: { type: Boolean, default: true, required: true },
  },
  { timestamps: true },
);

storySchema.index({ userId: 1, createdAt: -1 });

export const StoryModel = model<IStory>('Story', storySchema);
