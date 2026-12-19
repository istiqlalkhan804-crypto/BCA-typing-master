export type SidebarSection =
  | 'studying'
  | 'typing-meter'
  | 'custom-review'
  | 'typing-test'
  | 'games'
  | 'statistics'
  | 'certificates'
  | 'settings'
  | 'about';

export type ExerciseKind =
  | 'info'
  | 'new-keys'
  | 'key-drill'
  | 'word-drill'
  | 'paragraph-drill';

export interface InfoSlide {
  heading: string;
  body: string;
  highlights?: string[];
  visualType?: 'home-row' | 'results-guide' | 'posture' | 'test-tips' | 'speed-tips';
}

export interface SubLesson {
  id: string;
  code: string;
  title: string;
  durationLabel: string;
  defaultMinutes: number;
  kind: ExerciseKind;
  targetKeys?: string[];
  sequenceGroups?: string[][];
  words?: string[];
  paragraph?: string;
  slides?: InfoSlide[];
}

export interface Lesson {
  number: number;
  title: string;
  subLessons: SubLesson[];
}

export interface Course {
  id: string;
  name: string;
  description: string;
  totalMinutes: number;
  lessons: Lesson[];
}

export interface KeyErrorStat {
  hits: number;
  errors: number;
}

export interface SessionRecord {
  id: string;
  timestamp: number;
  courseId: string;
  subLessonId: string;
  title: string;
  kind: ExerciseKind | 'typing-test' | 'custom-review';
  wpm: number;
  netWpm: number;
  accuracy: number;
  durationSeconds: number;
  errors: number;
  totalChars: number;
}

export interface CertificateRecord {
  id: string;
  certificateNumber: string;
  courseId: string;
  courseName: string;
  recipientName: string;
  issuedAt: number;
  netWpm: number;
  grossWpm: number;
  accuracy: number;
  totalStudySeconds: number;
  grade: 'Distinction' | 'Merit' | 'Pass';
}

export interface UserSettings {
  soundEnabled: boolean;
  showKeyboard: boolean;
  showHands: boolean;
  keyboardLayout: 'QWERTY' | 'QWERTZ' | 'AZERTY';
  speedUnit: 'WPM' | 'CPM';
  durationMultiplier: 0.6 | 1 | 1.4; // Short (3m), Standard (5m), Extended (7m)
}

export interface UserProfile {
  id: string;
  name: string;
  createdAt: number;
  activeCourseId: string;
  completedSubLessonIds: string[];
  totalStudySeconds: number;
  keyStats: Record<string, KeyErrorStat>;
  sessions: SessionRecord[];
  certificates?: CertificateRecord[];
  gameHighScores: {
    bubbles: number;
    wordDrop: number;
  };
  settings: UserSettings;
}

export interface TypingTestPassage {
  id: string;
  title: string;
  category: string;
  text: string;
}

export type FingerId =
  | 'left-pinky'
  | 'left-ring'
  | 'left-middle'
  | 'left-index'
  | 'left-thumb'
  | 'right-thumb'
  | 'right-index'
  | 'right-middle'
  | 'right-ring'
  | 'right-pinky';
