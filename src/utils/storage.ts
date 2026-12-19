import { COURSES } from '../data/courses';
import { CertificateRecord, Course, SessionRecord, UserProfile, UserSettings } from '../types/typing';

const STORAGE_KEY = 'typingmaster_profiles_v1';
const ACTIVE_USER_KEY = 'typingmaster_active_user_v1';

export const DEFAULT_SETTINGS: UserSettings = {
  soundEnabled: true,
  showKeyboard: true,
  showHands: true,
  keyboardLayout: 'QWERTY',
  speedUnit: 'WPM',
  durationMultiplier: 1,
};

function createSeedProfile(): UserProfile {
  return {
    id: 'user-istiqlal',
    name: 'Istiqlal Khan',
    createdAt: Date.now() - 86400000 * 3,
    activeCourseId: 'fast-touch-typing',
    completedSubLessonIds: [],
    totalStudySeconds: 3660, // 1:01 h matching screenshot initial aesthetic
    keyStats: {},
    sessions: [],
    certificates: [],
    gameHighScores: {
      bubbles: 0,
      wordDrop: 0,
    },
    settings: { ...DEFAULT_SETTINGS },
  };
}

export function loadProfiles(): UserProfile[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      const seed = [createSeedProfile()];
      localStorage.setItem(STORAGE_KEY, JSON.stringify(seed));
      return seed;
    }
    const parsed = JSON.parse(raw) as UserProfile[];
    if (!Array.isArray(parsed)) {
      const seed = [createSeedProfile()];
      localStorage.setItem(STORAGE_KEY, JSON.stringify(seed));
      return seed;
    }
    return parsed.map((p) => ({
      ...p,
      certificates: Array.isArray(p.certificates) ? p.certificates : [],
    }));
  } catch {
    return [createSeedProfile()];
  }
}

export function saveProfiles(profiles: UserProfile[]): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(profiles));
  } catch {
    // ignore quota errors
  }
}

export function loadActiveUserId(): string | null {
  try {
    return localStorage.getItem(ACTIVE_USER_KEY);
  } catch {
    return null;
  }
}

export function saveActiveUserId(id: string | null): void {
  try {
    if (id) {
      localStorage.setItem(ACTIVE_USER_KEY, id);
    } else {
      localStorage.removeItem(ACTIVE_USER_KEY);
    }
  } catch {
    // ignore
  }
}

export function createNewProfile(name: string): UserProfile {
  return {
    id: `user-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    name: name.trim(),
    createdAt: Date.now(),
    activeCourseId: 'fast-touch-typing',
    completedSubLessonIds: [],
    totalStudySeconds: 0,
    keyStats: {},
    sessions: [],
    certificates: [],
    gameHighScores: {
      bubbles: 0,
      wordDrop: 0,
    },
    settings: { ...DEFAULT_SETTINGS },
  };
}

export function getCourseSubLessonIds(course: Course): string[] {
  return course.lessons.flatMap((l) => l.subLessons.map((s) => s.id));
}

function computeStatsForSessions(
  sessions: SessionRecord[],
  courseId?: string
): { netWpm: number; grossWpm: number; accuracy: number; grade: 'Distinction' | 'Merit' | 'Pass' } {
  const relevant = sessions.filter(
    (s) => s.wpm > 0 && (!courseId || s.courseId === courseId)
  );
  const pool = relevant.length > 0 ? relevant : sessions.filter((s) => s.wpm > 0);
  if (pool.length === 0) {
    return { netWpm: 35, grossWpm: 37, accuracy: 96, grade: 'Merit' };
  }
  const netWpm = Math.round(pool.reduce((sum, s) => sum + s.netWpm, 0) / pool.length);
  const grossWpm = Math.round(pool.reduce((sum, s) => sum + s.wpm, 0) / pool.length);
  const accuracy = Math.round(pool.reduce((sum, s) => sum + s.accuracy, 0) / pool.length);

  const grade: 'Distinction' | 'Merit' | 'Pass' =
    netWpm >= 45 && accuracy >= 96
      ? 'Distinction'
      : netWpm >= 30 && accuracy >= 92
      ? 'Merit'
      : 'Pass';

  return { netWpm, grossWpm, accuracy, grade };
}

export function evaluateNewCertificates(
  user: UserProfile,
  completedIds: string[],
  sessions: SessionRecord[],
  totalStudySeconds: number
): CertificateRecord[] {
  const existing = user.certificates || [];
  const newlyEarned: CertificateRecord[] = [];
  const year = new Date().getFullYear();

  // Check each individual course
  for (const course of COURSES) {
    const reqIds = getCourseSubLessonIds(course);
    const isComplete = reqIds.length > 0 && reqIds.every((id) => completedIds.includes(id));
    const alreadyHas =
      existing.some((c) => c.courseId === course.id) ||
      newlyEarned.some((c) => c.courseId === course.id);

    if (isComplete && !alreadyHas) {
      const stats = computeStatsForSessions(sessions, course.id);
      const randCode = Math.random().toString(36).slice(2, 6).toUpperCase();
      newlyEarned.push({
        id: `cert-${course.id}-${Date.now()}`,
        certificateNumber: `BCA-TM-${year}-${randCode}`,
        courseId: course.id,
        courseName: course.name,
        recipientName: user.name,
        issuedAt: Date.now(),
        netWpm: stats.netWpm,
        grossWpm: stats.grossWpm,
        accuracy: stats.accuracy,
        totalStudySeconds,
        grade: stats.grade,
      });
    }
  }

  // Check All-Courses Master Diploma
  const allSubIds = COURSES.flatMap(getCourseSubLessonIds);
  const allComplete = allSubIds.length > 0 && allSubIds.every((id) => completedIds.includes(id));
  const hasMaster =
    existing.some((c) => c.courseId === 'all-courses-master') ||
    newlyEarned.some((c) => c.courseId === 'all-courses-master');

  if (allComplete && !hasMaster) {
    const stats = computeStatsForSessions(sessions);
    const randCode = Math.random().toString(36).slice(2, 6).toUpperCase();
    newlyEarned.push({
      id: `cert-master-${Date.now()}`,
      certificateNumber: `BCA-TM-${year}-M${randCode}`,
      courseId: 'all-courses-master',
      courseName: 'Complete Touch Typing Master Curriculum (All Courses)',
      recipientName: user.name,
      issuedAt: Date.now(),
      netWpm: stats.netWpm,
      grossWpm: stats.grossWpm,
      accuracy: stats.accuracy,
      totalStudySeconds,
      grade: stats.grade,
    });
  }

  return newlyEarned;
}

export function formatHoursMinutes(totalSeconds: number): string {
  const totalMins = Math.floor(totalSeconds / 60);
  const hours = Math.floor(totalMins / 60);
  const mins = totalMins % 60;
  return `${hours}:${mins.toString().padStart(2, '0')} h`;
}

export function formatTimerSeconds(seconds: number): string {
  const clamped = Math.max(0, Math.floor(seconds));
  const mins = Math.floor(clamped / 60);
  const secs = clamped % 60;
  return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
}
