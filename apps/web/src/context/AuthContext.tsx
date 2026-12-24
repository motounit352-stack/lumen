import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from 'react';
import { ApiClientError, apiRequest } from '../lib/api';

export interface AuthUser {
  id: string;
  email: string;
  displayName: string;
  avatarUrl?: string;
  role: 'student';
  status: string;
  subscriptionTier: 'free' | 'premium';
  createdAt: string;
}

export interface StudentProfile {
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
}

interface AuthSessionResponse {
  user: AuthUser;
  profile: StudentProfile | null;
}

interface AuthContextValue {
  user: AuthUser | null;
  profile: StudentProfile | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<AuthSessionResponse>;
  register: (payload: {
    fullName: string;
    email: string;
    password: string;
    confirmPassword: string;
    acceptTermsAndPrivacy: boolean;
  }) => Promise<AuthSessionResponse>;
  logout: () => Promise<void>;
  refreshSession: () => Promise<void>;
  updateProfile: (payload: Partial<StudentProfile> & { fullName?: string; avatarUrl?: string }) => Promise<AuthSessionResponse>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [profile, setProfile] = useState<StudentProfile | null>(null);
  const [loading, setLoading] = useState(true);

  const refreshSession = useCallback(async () => {
    try {
      const data = await apiRequest<AuthSessionResponse>('/auth/me');
      setUser(data.user);
      setProfile(data.profile);
    } catch (err) {
      if (err instanceof ApiClientError && err.status === 401) {
        try {
          const refreshed = await apiRequest<AuthSessionResponse>('/auth/refresh', {
            method: 'POST',
          });
          setUser(refreshed.user);
          setProfile(refreshed.profile);
          return;
        } catch {
          // Not signed in
        }
      }
      setUser(null);
      setProfile(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void refreshSession();
  }, [refreshSession]);

  const login = useCallback(async (email: string, password: string) => {
    const data = await apiRequest<AuthSessionResponse>('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });
    setUser(data.user);
    setProfile(data.profile);
    return data;
  }, []);

  const register = useCallback(
    async (payload: {
      fullName: string;
      email: string;
      password: string;
      confirmPassword: string;
      acceptTermsAndPrivacy: boolean;
    }) => {
      const data = await apiRequest<AuthSessionResponse>('/auth/register', {
        method: 'POST',
        body: JSON.stringify(payload),
      });
      setUser(data.user);
      setProfile(data.profile);
      return data;
    },
    [],
  );

  const logout = useCallback(async () => {
    try {
      await apiRequest('/auth/logout', { method: 'POST' });
    } finally {
      setUser(null);
      setProfile(null);
    }
  }, []);

  const updateProfile = useCallback(
    async (payload: Partial<StudentProfile> & { fullName?: string; avatarUrl?: string }) => {
      const data = await apiRequest<AuthSessionResponse>('/profile', {
        method: 'PATCH',
        body: JSON.stringify(payload),
      });
      setUser(data.user);
      setProfile(data.profile);
      return data;
    },
    [],
  );

  return (
    <AuthContext.Provider
      value={{
        user,
        profile,
        loading,
        login,
        register,
        logout,
        refreshSession,
        updateProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside AuthProvider');
  }
  return ctx;
}
