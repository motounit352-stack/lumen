import { Schema, model, type Document, type Types } from 'mongoose';

export interface IStudentProfile extends Document {
  userId: Types.ObjectId;
  educationLevel: 'school' | 'senior_secondary' | 'university' | 'independent';
  boardOrCurriculum: 'CBSE' | 'ICSE_CISCE' | 'NIOS' | 'State_Board' | 'University' | 'Custom';
  boardLabel?: string;
  gradeOrCourse?: string;
  semester?: string;
  institutionName?: string;
  subjects: string[];
  preferredLanguage: 'english' | 'hindi' | 'hinglish';
  explanationMode: 'guided_hint' | 'full_explanation';
  learningGoals?: string;
  studyPreferences?: {
    dailyGoalMinutes?: number;
    preferredStudyTime?: 'morning' | 'afternoon' | 'evening' | 'night' | 'flexible';
    remindersEnabled?: boolean;
  };
  onboardingCompleted: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const studentProfileSchema = new Schema<IStudentProfile>(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
    educationLevel: {
      type: String,
      enum: ['school', 'senior_secondary', 'university', 'independent'],
      default: 'school',
      required: true,
    },
    boardOrCurriculum: {
      type: String,
      enum: ['CBSE', 'ICSE_CISCE', 'NIOS', 'State_Board', 'University', 'Custom'],
      default: 'Custom',
      required: true,
    },
    boardLabel: { type: String, trim: true, maxlength: 120 },
    gradeOrCourse: { type: String, trim: true, maxlength: 120 },
    semester: { type: String, trim: true, maxlength: 60 },
    institutionName: { type: String, trim: true, maxlength: 160 },
    subjects: { type: [String], default: [] },
    preferredLanguage: {
      type: String,
      enum: ['english', 'hindi', 'hinglish'],
      default: 'english',
      required: true,
    },
    explanationMode: {
      type: String,
      enum: ['guided_hint', 'full_explanation'],
      default: 'full_explanation',
      required: true,
    },
    learningGoals: { type: String, trim: true, maxlength: 500 },
    studyPreferences: {
      dailyGoalMinutes: { type: Number, min: 15, max: 720 },
      preferredStudyTime: {
        type: String,
        enum: ['morning', 'afternoon', 'evening', 'night', 'flexible'],
        default: 'flexible',
      },
      remindersEnabled: { type: Boolean, default: false },
    },
    onboardingCompleted: { type: Boolean, default: false, required: true },
  },
  { timestamps: true },
);

export const StudentProfileModel = model<IStudentProfile>('StudentProfile', studentProfileSchema);
