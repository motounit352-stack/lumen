import { useState, type FormEvent } from 'react';
import { Plus, X } from 'lucide-react';
import type { StudentProfile } from '../../context/AuthContext';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';

export interface ProfileFormValues {
  fullName: string;
  avatarUrl: string;
  educationLevel: StudentProfile['educationLevel'];
  boardOrCurriculum: StudentProfile['boardOrCurriculum'];
  boardLabel: string;
  gradeOrCourse: string;
  semester: string;
  institutionName: string;
  subjects: string[];
  preferredLanguage: StudentProfile['preferredLanguage'];
  explanationMode: StudentProfile['explanationMode'];
  learningGoals: string;
  dailyGoalMinutes: number;
  preferredStudyTime: 'morning' | 'afternoon' | 'evening' | 'night' | 'flexible';
}

interface ProfileEditorFormProps {
  initialValues: ProfileFormValues;
  submitLabel: string;
  submitting: boolean;
  onSubmit: (values: ProfileFormValues) => Promise<void>;
  onCancel?: () => void;
  showFullIdentityFields?: boolean;
}

const SUGGESTED_SUBJECTS = [
  'Mathematics',
  'Physics',
  'Chemistry',
  'Biology',
  'English',
  'Hindi',
  'Computer Science',
  'Economics',
  'History',
];

export function ProfileEditorForm({
  initialValues,
  submitLabel,
  submitting,
  onSubmit,
  onCancel,
  showFullIdentityFields = true,
}: ProfileEditorFormProps) {
  const [values, setValues] = useState<ProfileFormValues>(initialValues);
  const [customSubject, setCustomSubject] = useState('');

  const addSubject = (subjectName: string) => {
    const trimmed = subjectName.trim();
    if (!trimmed) return;
    if (values.subjects.some((s) => s.toLowerCase() === trimmed.toLowerCase())) return;
    if (values.subjects.length >= 20) return;
    setValues((prev) => ({ ...prev, subjects: [...prev.subjects, trimmed] }));
  };

  const removeSubject = (subjectName: string) => {
    setValues((prev) => ({
      ...prev,
      subjects: prev.subjects.filter((s) => s !== subjectName),
    }));
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    await onSubmit(values);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      {showFullIdentityFields && (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Input
            label="Full name"
            required
            value={values.fullName}
            onChange={(e) => setValues((p) => ({ ...p, fullName: e.target.value }))}
          />
          <Input
            label="Profile image URL (optional)"
            type="url"
            placeholder="https://..."
            value={values.avatarUrl}
            onChange={(e) => setValues((p) => ({ ...p, avatarUrl: e.target.value }))}
          />
        </div>
      )}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label
            htmlFor="education-level"
            className="mb-1.5 block text-sm font-medium text-[#1B1B24]"
          >
            Academic level
          </label>
          <select
            id="education-level"
            value={values.educationLevel}
            onChange={(e) =>
              setValues((p) => ({
                ...p,
                educationLevel: e.target.value as StudentProfile['educationLevel'],
              }))
            }
            className="h-10 w-full rounded-[10px] border border-[#C7C4D8] bg-white px-3 text-sm text-[#1B1B24]"
          >
            <option value="school">School (Classes 6–10)</option>
            <option value="senior_secondary">Senior Secondary (Classes 11–12)</option>
            <option value="university">College / University (UG / PG)</option>
            <option value="independent">Independent / Other</option>
          </select>
        </div>

        <div>
          <label
            htmlFor="board-curriculum"
            className="mb-1.5 block text-sm font-medium text-[#1B1B24]"
          >
            Education board / curriculum
          </label>
          <select
            id="board-curriculum"
            value={values.boardOrCurriculum}
            onChange={(e) =>
              setValues((p) => ({
                ...p,
                boardOrCurriculum: e.target.value as StudentProfile['boardOrCurriculum'],
              }))
            }
            className="h-10 w-full rounded-[10px] border border-[#C7C4D8] bg-white px-3 text-sm text-[#1B1B24]"
          >
            <option value="CBSE">CBSE</option>
            <option value="ICSE_CISCE">ICSE / CISCE</option>
            <option value="NIOS">NIOS</option>
            <option value="State_Board">State Board</option>
            <option value="University">University / College</option>
            <option value="Custom">Other / Custom Curriculum</option>
          </select>
        </div>
      </div>

      {(values.boardOrCurriculum === 'State_Board' ||
        values.boardOrCurriculum === 'University' ||
        values.boardOrCurriculum === 'Custom') && (
        <Input
          label="Board, state, or university name (optional)"
          placeholder="e.g., Maharashtra State Board, Delhi University, Self-paced"
          value={values.boardLabel}
          onChange={(e) => setValues((p) => ({ ...p, boardLabel: e.target.value }))}
        />
      )}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <Input
          label="Class, grade, or course (optional)"
          placeholder="e.g., Class 12, B.Tech CSE"
          value={values.gradeOrCourse}
          onChange={(e) => setValues((p) => ({ ...p, gradeOrCourse: e.target.value }))}
        />
        <Input
          label="Semester / year (optional)"
          placeholder="e.g., Sem 3"
          value={values.semester}
          onChange={(e) => setValues((p) => ({ ...p, semester: e.target.value }))}
        />
        <Input
          label="School / college name (optional)"
          placeholder="Optional"
          value={values.institutionName}
          onChange={(e) => setValues((p) => ({ ...p, institutionName: e.target.value }))}
        />
      </div>

      {/* Subjects Tag Builder */}
      <div>
        <label htmlFor="custom-subject-input" className="mb-1.5 block text-sm font-medium text-[#1B1B24]">
          Subjects (select or add custom subjects)
        </label>
        <div className="flex gap-2">
          <Input
            id="custom-subject-input"
            placeholder="Add any subject (e.g., Accountancy, Thermodynamics)..."
            value={customSubject}
            onChange={(e) => setCustomSubject(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault();
                addSubject(customSubject);
                setCustomSubject('');
              }
            }}
          />
          <Button
            type="button"
            variant="secondary"
            onClick={() => {
              addSubject(customSubject);
              setCustomSubject('');
            }}
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            Add
          </Button>
        </div>

        <div className="mt-2.5 flex flex-wrap gap-1.5">
          {SUGGESTED_SUBJECTS.map((sub) => {
            const selected = values.subjects.some((s) => s.toLowerCase() === sub.toLowerCase());
            return (
              <button
                key={sub}
                type="button"
                onClick={() => (selected ? removeSubject(sub) : addSubject(sub))}
                className={`rounded-full px-2.5 py-1 text-xs font-medium transition-colors cursor-pointer ${
                  selected
                    ? 'bg-[#3525CD] text-white'
                    : 'bg-[#ECEAF5] text-[#464555] hover:bg-[#E3E0F4]'
                }`}
              >
                {sub}
              </button>
            );
          })}
        </div>

        {values.subjects.length > 0 && (
          <div className="mt-3 flex flex-wrap gap-2 rounded-[12px] bg-[#F3F2FA] p-3">
            {values.subjects.map((sub) => (
              <span
                key={sub}
                className="inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1 text-xs font-medium text-[#1B1B24] border border-[#C7C4D8]"
              >
                {sub}
                <button
                  type="button"
                  onClick={() => removeSubject(sub)}
                  aria-label={`Remove ${sub}`}
                  className="text-[#464555] hover:text-[#BA1A1A] cursor-pointer"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </span>
            ))}
          </div>
        )}
      </div>

      {/* Language & Study Preferences */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div>
          <label
            htmlFor="preferred-language"
            className="mb-1.5 block text-sm font-medium text-[#1B1B24]"
          >
            Preferred language
          </label>
          <select
            id="preferred-language"
            value={values.preferredLanguage}
            onChange={(e) =>
              setValues((p) => ({
                ...p,
                preferredLanguage: e.target.value as StudentProfile['preferredLanguage'],
              }))
            }
            className="h-10 w-full rounded-[10px] border border-[#C7C4D8] bg-white px-3 text-sm text-[#1B1B24]"
          >
            <option value="english">English</option>
            <option value="hindi">Hindi (हिन्दी)</option>
            <option value="hinglish">Hinglish</option>
          </select>
        </div>

        <div>
          <label
            htmlFor="study-time"
            className="mb-1.5 block text-sm font-medium text-[#1B1B24]"
          >
            Preferred study time (optional)
          </label>
          <select
            id="study-time"
            value={values.preferredStudyTime}
            onChange={(e) =>
              setValues((p) => ({
                ...p,
                preferredStudyTime: e.target.value as ProfileFormValues['preferredStudyTime'],
              }))
            }
            className="h-10 w-full rounded-[10px] border border-[#C7C4D8] bg-white px-3 text-sm text-[#1B1B24]"
          >
            <option value="flexible">Flexible</option>
            <option value="morning">Morning</option>
            <option value="afternoon">Afternoon</option>
            <option value="evening">Evening</option>
            <option value="night">Night</option>
          </select>
        </div>

        <Input
          label="Daily study goal (mins, optional)"
          type="number"
          min={15}
          max={720}
          value={values.dailyGoalMinutes}
          onChange={(e) =>
            setValues((p) => ({ ...p, dailyGoalMinutes: Number(e.target.value) || 60 }))
          }
        />
      </div>

      <div>
        <label
          htmlFor="learning-goals"
          className="mb-1.5 block text-sm font-medium text-[#1B1B24]"
        >
          Learning goals (optional)
        </label>
        <textarea
          id="learning-goals"
          rows={3}
          maxLength={500}
          placeholder="e.g., Build clarity in Organic Chemistry & Calculus before final exams"
          value={values.learningGoals}
          onChange={(e) => setValues((p) => ({ ...p, learningGoals: e.target.value }))}
          className="w-full rounded-[10px] border border-[#C7C4D8] bg-white p-3 text-sm text-[#1B1B24] placeholder:text-[#6E6C7E]"
        />
      </div>

      <div className="flex flex-wrap items-center justify-end gap-2.5 pt-2">
        {onCancel && (
          <Button type="button" variant="secondary" onClick={onCancel}>
            Cancel
          </Button>
        )}
        <Button type="submit" disabled={submitting}>
          {submitting ? 'Saving...' : submitLabel}
        </Button>
      </div>
    </form>
  );
}
