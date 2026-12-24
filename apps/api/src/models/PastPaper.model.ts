import { Schema, model, type Document, type Types } from 'mongoose';

export interface IPastPaper extends Document {
  userId: Types.ObjectId;
  title: string;
  boardOrCurriculum: string;
  classOrCourse: string;
  subjectName: string;
  year: number;
  questionsText: string;
  studentSolutions?: string;
  rightsAttested: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const pastPaperSchema = new Schema<IPastPaper>(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    title: { type: String, required: true, trim: true, maxlength: 200 },
    boardOrCurriculum: { type: String, required: true, trim: true, maxlength: 100 },
    classOrCourse: { type: String, required: true, trim: true, maxlength: 100 },
    subjectName: { type: String, required: true, trim: true, maxlength: 120 },
    year: { type: Number, required: true, min: 1990, max: 2100 },
    questionsText: { type: String, required: true },
    studentSolutions: { type: String, default: '' },
    rightsAttested: { type: Boolean, default: true, required: true },
  },
  { timestamps: true },
);

pastPaperSchema.index({ userId: 1, year: -1, subjectName: 1 });

export const PastPaperModel = model<IPastPaper>('PastPaper', pastPaperSchema);
