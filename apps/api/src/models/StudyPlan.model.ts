import { Schema, model, type Document, type Types } from 'mongoose';

export interface IStudyTaskItem {
  _id: Types.ObjectId;
  title: string;
  subjectId?: Types.ObjectId;
  subjectName?: string;
  topicName?: string;
  scheduledDate: Date;
  startTime?: string;
  endTime?: string;
  durationMin: number;
  priority: 'high' | 'medium' | 'normal';
  status: 'pending' | 'completed' | 'overdue';
  source: 'manual' | 'ai_confirmed';
  completedAt?: Date;
}

export interface IStudyPlan extends Document {
  userId: Types.ObjectId;
  title: string;
  examDates: Array<{ label: string; date: Date }>;
  dailyAvailableMinutes: number;
  preferredStudyDays: string[];
  tasks: IStudyTaskItem[];
  status: 'active' | 'archived';
  createdAt: Date;
  updatedAt: Date;
}

const taskSubSchema = new Schema<IStudyTaskItem>({
  title: { type: String, required: true, trim: true, maxlength: 200 },
  subjectId: { type: Schema.Types.ObjectId, ref: 'Subject' },
  subjectName: { type: String, trim: true, maxlength: 120 },
  topicName: { type: String, trim: true, maxlength: 150 },
  scheduledDate: { type: Date, required: true },
  startTime: { type: String, trim: true, maxlength: 10 },
  endTime: { type: String, trim: true, maxlength: 10 },
  durationMin: { type: Number, required: true, min: 5, max: 600 },
  priority: { type: String, enum: ['high', 'medium', 'normal'], default: 'normal' },
  status: { type: String, enum: ['pending', 'completed', 'overdue'], default: 'pending' },
  source: { type: String, enum: ['manual', 'ai_confirmed'], default: 'manual' },
  completedAt: { type: Date },
});

const studyPlanSchema = new Schema<IStudyPlan>(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    title: { type: String, required: true, trim: true, maxlength: 180 },
    examDates: {
      type: [
        {
          label: { type: String, required: true, trim: true },
          date: { type: Date, required: true },
        },
      ],
      default: [],
    },
    dailyAvailableMinutes: { type: Number, default: 120, min: 15, max: 960 },
    preferredStudyDays: {
      type: [String],
      default: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'],
    },
    tasks: { type: [taskSubSchema], default: [] },
    status: { type: String, enum: ['active', 'archived'], default: 'active', required: true },
  },
  { timestamps: true },
);

studyPlanSchema.index({ userId: 1, status: 1 });

export const StudyPlanModel = model<IStudyPlan>('StudyPlan', studyPlanSchema);
