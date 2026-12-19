import React, { useEffect, useState } from 'react';
import {
  ArrowLeftCircle,
  Award,
  BarChart2,
  Calculator,
  Globe,
  Info,
  PieChart,
  Settings,
  User,
  X,
} from 'lucide-react';
import { COURSES } from './data/courses';
import {
  CertificateRecord,
  KeyErrorStat,
  SessionRecord,
  SidebarSection,
  SubLesson,
  UserProfile,
  UserSettings,
} from './types/typing';
import {
  createNewProfile,
  DEFAULT_SETTINGS,
  evaluateNewCertificates,
  loadActiveUserId,
  loadProfiles,
  saveActiveUserId,
  saveProfiles,
} from './utils/storage';
import { WelcomeScreen } from './components/WelcomeScreen';
import { CourseDashboard } from './components/CourseDashboard';
import { ExerciseRunner } from './components/ExerciseRunner';
import { TypingMeterView } from './components/TypingMeterView';
import { CustomReviewView } from './components/CustomReviewView';
import { TypingTestView } from './components/TypingTestView';
import { TypingGamesView } from './components/TypingGamesView';
import { StatisticsView } from './components/StatisticsView';
import { CertificatePanel } from './components/CertificatePanel';
import { SettingsView } from './components/SettingsView';
import { AboutView } from './components/AboutView';
import { TypingLogo } from './components/TypingLogo';

interface NavItem {
  id: SidebarSection;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}

const SIDEBAR_ITEMS: NavItem[] = [
  { id: 'studying', label: 'STUDYING', icon: ArrowLeftCircle },
  { id: 'typing-meter', label: 'TYPING METER', icon: Calculator },
  { id: 'custom-review', label: 'CUSTOM REVIEW', icon: User },
  { id: 'typing-test', label: 'TYPING TEST', icon: BarChart2 },
  { id: 'games', label: 'GAMES', icon: Globe },
  { id: 'statistics', label: 'STATISTICS', icon: PieChart },
  { id: 'certificates', label: 'CERTIFICATES', icon: Award },
  { id: 'settings', label: 'SETTINGS', icon: Settings },
  { id: 'about', label: 'ABOUT', icon: Info },
];

export default function App() {
  const [profiles, setProfiles] = useState<UserProfile[]>(() => loadProfiles());
  const [activeUserId, setActiveUserId] = useState<string | null>(() =>
    loadActiveUserId()
  );

  const [activeSection, setActiveSection] = useState<SidebarSection>('studying');
  const [selectedLessonNumber, setSelectedLessonNumber] = useState<number>(1);
  const [selectedSubLessonId, setSelectedSubLessonId] = useState<string>('ft-1-1');
  const [runningSubLesson, setRunningSubLesson] = useState<SubLesson | null>(null);
  const [customReviewKeys, setCustomReviewKeys] = useState<string[] | undefined>(
    undefined
  );
  const [newlyEarnedCert, setNewlyEarnedCert] = useState<CertificateRecord | null>(
    null
  );

  useEffect(() => {
    saveProfiles(profiles);
  }, [profiles]);

  useEffect(() => {
    saveActiveUserId(activeUserId);
  }, [activeUserId]);

  const activeUser = profiles.find((p) => p.id === activeUserId) || null;

  const updateActiveUser = (updater: (u: UserProfile) => UserProfile) => {
    if (!activeUserId) return;
    setProfiles((prev) =>
      prev.map((u) => (u.id === activeUserId ? updater(u) : u))
    );
  };

  const handleEnterUser = ({
    profileId,
    newName,
  }: {
    profileId?: string;
    newName?: string;
  }) => {
    if (profileId) {
      setActiveUserId(profileId);
      setActiveSection('studying');
      setRunningSubLesson(null);
      return;
    }
    if (newName) {
      const created = createNewProfile(newName);
      setProfiles((prev) => [...prev, created]);
      setActiveUserId(created.id);
      setActiveSection('studying');
      setRunningSubLesson(null);
    }
  };

  const handleDeleteUser = (profileId: string) => {
    setProfiles((prev) => prev.filter((p) => p.id !== profileId));
    if (activeUserId === profileId) {
      setActiveUserId(null);
    }
  };

  const handleCloseToWelcome = () => {
    setRunningSubLesson(null);
    setActiveUserId(null);
  };

  if (!activeUser) {
    return (
      <WelcomeScreen
        profiles={profiles}
        initialSelectedId={profiles[0]?.id || null}
        onEnterUser={handleEnterUser}
        onDeleteUser={handleDeleteUser}
      />
    );
  }

  const activeCourse =
    COURSES.find((c) => c.id === activeUser.activeCourseId) || COURSES[0];

  const handleSelectLessonNumber = (lessonNum: number) => {
    setSelectedLessonNumber(lessonNum);
    const lesson = activeCourse.lessons.find((l) => l.number === lessonNum);
    if (lesson && lesson.subLessons[0]) {
      setSelectedSubLessonId(lesson.subLessons[0].id);
    }
  };

  const handleRecordSession = (
    session: SessionRecord,
    keyDeltas: Record<string, KeyErrorStat>,
    markCompleted = false
  ) => {
    updateActiveUser((u) => {
      const nextKeyStats = { ...u.keyStats };
      Object.entries(keyDeltas).forEach(([k, delta]) => {
        const existing = nextKeyStats[k] || { hits: 0, errors: 0 };
        nextKeyStats[k] = {
          hits: existing.hits + delta.hits,
          errors: existing.errors + delta.errors,
        };
      });

      const nextCompleted =
        markCompleted && !u.completedSubLessonIds.includes(session.subLessonId)
          ? [...u.completedSubLessonIds, session.subLessonId]
          : u.completedSubLessonIds;

      const nextStudySeconds = u.totalStudySeconds + session.durationSeconds;
      const nextSessions = [...u.sessions, session];
      const earnedNow = evaluateNewCertificates(
        u,
        nextCompleted,
        nextSessions,
        nextStudySeconds
      );
      if (earnedNow.length > 0) {
        setNewlyEarnedCert(earnedNow[earnedNow.length - 1]);
      }

      return {
        ...u,
        completedSubLessonIds: nextCompleted,
        totalStudySeconds: nextStudySeconds,
        keyStats: nextKeyStats,
        sessions: nextSessions,
        certificates: [...(u.certificates || []), ...earnedNow],
      };
    });
  };

  const handleAdvanceToNextSubLesson = () => {
    if (!runningSubLesson) return;

    // Flatten all sub-lessons in activeCourse
    const allSubs: Array<{ lessonNum: number; sub: SubLesson }> = [];
    activeCourse.lessons.forEach((l) => {
      l.subLessons.forEach((s) => allSubs.push({ lessonNum: l.number, sub: s }));
    });

    const idx = allSubs.findIndex((item) => item.sub.id === runningSubLesson.id);
    if (idx >= 0 && idx + 1 < allSubs.length) {
      const nextItem = allSubs[idx + 1];
      setSelectedLessonNumber(nextItem.lessonNum);
      setSelectedSubLessonId(nextItem.sub.id);
      setRunningSubLesson(nextItem.sub);
    } else {
      setRunningSubLesson(null);
      setActiveSection('studying');
    }
  };

  const handleChangeCourse = (courseId: string) => {
    const nextCourse = COURSES.find((c) => c.id === courseId) || COURSES[0];
    updateActiveUser((u) => ({ ...u, activeCourseId: nextCourse.id }));
    setSelectedLessonNumber(1);
    if (nextCourse.lessons[0]?.subLessons[0]) {
      setSelectedSubLessonId(nextCourse.lessons[0].subLessons[0].id);
    }
  };

  const handleUpdateSettings = (patch: Partial<UserSettings>) => {
    updateActiveUser((u) => ({
      ...u,
      settings: { ...u.settings, ...patch },
    }));
  };

  const handleResetProgress = () => {
    updateActiveUser((u) => ({
      ...u,
      completedSubLessonIds: [],
      totalStudySeconds: 0,
      keyStats: {},
      sessions: [],
      certificates: [],
      gameHighScores: { bubbles: 0, wordDrop: 0 },
      settings: { ...DEFAULT_SETTINGS, ...u.settings },
    }));
  };

  return (
    <div className="relative min-h-screen w-full overflow-hidden bg-gradient-to-br from-[#EDF1F7] via-[#F5F7FB] to-[#E4E9F2] flex items-center justify-center p-3 sm:p-6">
      {/* Top-right subtle TypingMaster blue corner swoosh */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed -top-24 -right-24 w-72 h-72 rounded-full bg-gradient-to-bl from-[#0A6CE8] to-[#084DB8] opacity-90"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none fixed -top-12 -right-12 w-52 h-52 rounded-full bg-[#EDF1F7]"
      />

      {/* Main Desktop Window Container */}
      <main className="relative w-full max-w-[960px] min-h-[590px] bg-white shadow-[0_14px_40px_rgba(15,23,42,0.16)] border border-slate-200/90 flex overflow-hidden">
        {runningSubLesson ? (
          <ExerciseRunner
            key={runningSubLesson.id}
            subLesson={runningSubLesson}
            courseId={activeCourse.id}
            settings={activeUser.settings}
            onComplete={handleRecordSession}
            onAdvanceNext={handleAdvanceToNextSubLesson}
            onCancel={() => setRunningSubLesson(null)}
          />
        ) : (
          <div className="flex flex-col md:flex-row w-full min-h-[590px]">
            {/* Left Main Panel (~73% width) */}
            <div className="flex-1 min-w-0 flex flex-col">
              {activeSection === 'studying' && (
                <CourseDashboard
                  user={activeUser}
                  course={activeCourse}
                  selectedLessonNumber={selectedLessonNumber}
                  selectedSubLessonId={selectedSubLessonId}
                  onSelectLessonNumber={handleSelectLessonNumber}
                  onSelectSubLesson={(sub) => setSelectedSubLessonId(sub.id)}
                  onStartSubLesson={(sub) => setRunningSubLesson(sub)}
                  onChangeCourse={handleChangeCourse}
                  onChangeDurationMultiplier={(mult) =>
                    handleUpdateSettings({ durationMultiplier: mult })
                  }
                  onOpenCertificates={() => setActiveSection('certificates')}
                />
              )}

              {activeSection === 'typing-meter' && (
                <TypingMeterView
                  user={activeUser}
                  onLaunchCustomDrill={(keys) => {
                    setCustomReviewKeys(keys);
                    setActiveSection('custom-review');
                  }}
                />
              )}

              {activeSection === 'custom-review' && (
                <CustomReviewView
                  user={activeUser}
                  initialKeys={customReviewKeys}
                  onStartCustomSubLesson={(sub) => setRunningSubLesson(sub)}
                />
              )}

              {activeSection === 'typing-test' && (
                <TypingTestView
                  settings={activeUser.settings}
                  onSaveResult={(session, deltas) =>
                    handleRecordSession(session, deltas, false)
                  }
                />
              )}

              {activeSection === 'games' && (
                <TypingGamesView
                  user={activeUser}
                  onUpdateHighScore={(game, score) =>
                    updateActiveUser((u) => ({
                      ...u,
                      gameHighScores: {
                        ...u.gameHighScores,
                        [game]: Math.max(u.gameHighScores[game], score),
                      },
                    }))
                  }
                />
              )}

              {activeSection === 'statistics' && (
                <StatisticsView user={activeUser} />
              )}

              {activeSection === 'certificates' && (
                <CertificatePanel
                  user={activeUser}
                  onGoToCourse={(courseId) => {
                    handleChangeCourse(courseId);
                    setActiveSection('studying');
                  }}
                />
              )}

              {activeSection === 'settings' && (
                <SettingsView
                  user={activeUser}
                  onUpdateSettings={handleUpdateSettings}
                  onResetProgress={handleResetProgress}
                />
              )}

              {activeSection === 'about' && (
                <AboutView userName={activeUser.name} />
              )}
            </div>

            {/* Right Classic Gray Sidebar (~27% width, matching screenshot 2) */}
            <aside className="w-full md:w-[235px] shrink-0 bg-[#EFEFF2] border-t md:border-t-0 md:border-l border-slate-200 flex flex-col justify-between py-4 select-none">
              <div>
                {/* Top-Right Close [×] Button */}
                <div className="flex justify-end px-4 mb-4">
                  <button
                    type="button"
                    onClick={handleCloseToWelcome}
                    className="inline-flex items-center gap-2 text-[17px] font-bold text-slate-800 hover:text-slate-950 cursor-pointer"
                    title="Return to user selection"
                  >
                    <span>Close</span>
                    <span className="w-5 h-5 bg-[#4673E8] hover:bg-[#2F5CD1] text-white rounded-[2px] flex items-center justify-center">
                      <X className="w-3.5 h-3.5 stroke-[2.75]" />
                    </span>
                  </button>
                </div>

                {/* Navigation List */}
                <nav aria-label="Main navigation" className="space-y-1">
                  {SIDEBAR_ITEMS.map((item) => {
                    const Icon = item.icon;
                    const isActive = activeSection === item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => setActiveSection(item.id)}
                        className={`relative w-full flex items-center gap-3.5 px-6 py-2.5 text-left text-[13px] tracking-wide transition-colors cursor-pointer ${
                          isActive
                            ? 'bg-gradient-to-r from-[#2D75D8]/30 via-[#2D75D8]/10 to-transparent font-semibold text-slate-700'
                            : 'text-slate-700 hover:bg-slate-200/60 font-medium'
                        }`}
                      >
                        {isActive && (
                          <span
                            aria-hidden="true"
                            className="absolute left-0 top-0 bottom-0 w-[6px] bg-[#2D75D8]"
                          />
                        )}
                        <Icon className="w-4 h-4 text-slate-600 shrink-0" />
                        <span className="whitespace-nowrap">{item.label}</span>
                      </button>
                    );
                  })}
                </nav>
              </div>

              {/* Bottom Sidebar Branding + Active User Hint */}
              <div className="px-5 pt-6 flex flex-col items-center gap-2">
                <TypingLogo size="sm" showVersion={false} />
                <div className="text-[11px] text-slate-500 truncate max-w-full">
                  User: {activeUser.name}
                </div>
              </div>
            </aside>
          </div>
        )}

        {/* Automatic Certificate Earned Celebration Modal */}
        {newlyEarnedCert && (
          <div className="fixed inset-0 z-50 bg-slate-900/45 flex items-center justify-center p-4">
            <div className="bg-white border-2 border-[#0B5FD4] rounded-[6px] shadow-xl max-w-md w-full p-6 text-center">
              <div className="w-12 h-12 rounded-full bg-amber-100 text-amber-600 flex items-center justify-center mx-auto mb-3">
                <Award className="w-7 h-7" />
              </div>
              <h2 className="text-[20px] font-bold text-slate-900 mb-1">
                Certificate Generated!
              </h2>
              <p className="text-[13px] text-slate-600 mb-4">
                Congratulations, <strong>{newlyEarnedCert.recipientName}</strong>! You completed{' '}
                <strong>{newlyEarnedCert.courseName}</strong> with{' '}
                <strong>{newlyEarnedCert.netWpm} WPM</strong> and{' '}
                <strong>{newlyEarnedCert.accuracy}% accuracy</strong>.
              </p>
              <div className="flex items-center justify-center gap-3">
                <button
                  type="button"
                  onClick={() => setNewlyEarnedCert(null)}
                  className="px-4 py-2 bg-white border border-slate-300 text-slate-700 rounded-[6px] text-[13px] cursor-pointer"
                >
                  Later
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setNewlyEarnedCert(null);
                    setRunningSubLesson(null);
                    setActiveSection('certificates');
                  }}
                  className="px-5 py-2 bg-[#0B5FD4] hover:bg-[#084EB2] text-white rounded-[6px] text-[13px] font-medium cursor-pointer"
                >
                  Open Certificate Panel
                </button>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
