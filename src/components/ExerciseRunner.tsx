import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { BarChart2, CheckCircle2, Play, RotateCcw, X } from 'lucide-react';
import { KeyErrorStat, SessionRecord, SubLesson, UserSettings } from '../types/typing';
import { formatTimerSeconds } from '../utils/storage';
import { playKeyClick, playKeyError, playSuccessChime } from '../utils/sound';
import { getFingerInfoForChar, OnScreenKeyboard } from './OnScreenKeyboard';
import { HandGuide } from './HandGuide';

interface ExerciseRunnerProps {
  subLesson: SubLesson;
  courseId: string;
  settings: UserSettings;
  onComplete: (
    session: SessionRecord,
    keyDeltas: Record<string, KeyErrorStat>,
    markCompleted: boolean
  ) => void;
  onAdvanceNext: () => void;
  onCancel: () => void;
}

const PROGRESS_BAR_HEIGHTS = [16, 20, 24, 30, 36, 44, 52, 62, 74, 86];

export const ExerciseRunner: React.FC<ExerciseRunnerProps> = ({
  subLesson,
  courseId,
  settings,
  onComplete,
  onAdvanceNext,
  onCancel,
}) => {
  const totalDurationSeconds = Math.max(
    60,
    Math.round(subLesson.defaultMinutes * settings.durationMultiplier * 60)
  );

  // Info lesson slide index
  const [slideIdx, setSlideIdx] = useState(0);

  // Typing drill state
  const [sequencePageIdx, setSequencePageIdx] = useState(0);
  const [cursorIdx, setCursorIdx] = useState(0);
  const [totalCorrect, setTotalCorrect] = useState(0);
  const [totalErrors, setTotalErrors] = useState(0);
  const [errorKeyFlash, setErrorKeyFlash] = useState<string | null>(null);
  const [keyDeltas, setKeyDeltas] = useState<Record<string, KeyErrorStat>>({});
  const [startedAt, setStartedAt] = useState<number | null>(null);
  const [remainingSeconds, setRemainingSeconds] = useState<number>(totalDurationSeconds);
  const [isFinished, setIsFinished] = useState(false);
  const [finishedStats, setFinishedStats] = useState<SessionRecord | null>(null);

  const stageRef = useRef<HTMLDivElement>(null);

  // Reset state whenever subLesson changes
  useEffect(() => {
    setSlideIdx(0);
    setSequencePageIdx(0);
    setCursorIdx(0);
    setTotalCorrect(0);
    setTotalErrors(0);
    setErrorKeyFlash(null);
    setKeyDeltas({});
    setStartedAt(null);
    setRemainingSeconds(totalDurationSeconds);
    setIsFinished(false);
    setFinishedStats(null);
  }, [subLesson.id, totalDurationSeconds]);

  // Build flat string/tokens for word-drill & paragraph-drill
  const drillPages = useMemo<string[][]>(() => {
    if (subLesson.kind === 'new-keys' || subLesson.kind === 'key-drill') {
      return subLesson.sequenceGroups || [['a', 'a', ' ', 's', 's', ' ']];
    }
    if (subLesson.kind === 'word-drill') {
      const words = subLesson.words || ['as', 'sad', 'dad', 'fall'];
      // Group words into pages of 16 words
      const pages: string[][] = [];
      for (let i = 0; i < words.length; i += 16) {
        const chunk = words.slice(i, i + 16).join(' ');
        pages.push(chunk.split(''));
      }
      return pages;
    }
    if (subLesson.kind === 'paragraph-drill') {
      const text = subLesson.paragraph || 'a sad lad asks dad;';
      return [text.split('')];
    }
    return [];
  }, [subLesson]);

  const currentPageChars = drillPages[sequencePageIdx] || [];
  const totalCharsInExercise = useMemo(
    () => drillPages.reduce((sum, page) => sum + (page?.length || 0), 0),
    [drillPages]
  );

  const completedCharsCount = useMemo(() => {
    let before = 0;
    const limit = Math.min(sequencePageIdx, drillPages.length);
    for (let i = 0; i < limit; i++) {
      before += drillPages[i]?.length || 0;
    }
    return before + cursorIdx;
  }, [drillPages, sequencePageIdx, cursorIdx]);

  const progressRatio =
    subLesson.kind === 'info'
      ? (slideIdx + 1) / Math.max(1, subLesson.slides?.length || 1)
      : totalCharsInExercise > 0
      ? completedCharsCount / totalCharsInExercise
      : 0;

  const targetChar =
    subLesson.kind === 'info' || isFinished
      ? null
      : currentPageChars[cursorIdx] ?? null;

  const { primaryFinger, shiftFinger } = getFingerInfoForChar(
    targetChar,
    settings.keyboardLayout
  );

  const finalizeExercise = useCallback(
    (overrideCorrect?: number, overrideErrors?: number, overrideDeltas?: Record<string, KeyErrorStat>) => {
      if (isFinished) return;
      const correctCount = overrideCorrect ?? totalCorrect;
      const errCount = overrideErrors ?? totalErrors;
      const deltas = overrideDeltas ?? keyDeltas;
      const elapsedSeconds = Math.max(
        5,
        startedAt ? Math.round((Date.now() - startedAt) / 1000) : totalDurationSeconds - remainingSeconds
      );
      const minutes = Math.max(0.08, elapsedSeconds / 60);
      const grossWpm = Math.round(correctCount / 5 / minutes);
      const totalAttempts = correctCount + errCount;
      const accuracy =
        totalAttempts > 0 ? Math.round((correctCount / totalAttempts) * 100) : 100;
      const netWpm = Math.max(
        0,
        Math.round((correctCount - errCount) / 5 / minutes)
      );

      const session: SessionRecord = {
        id: `sess-${Date.now()}`,
        timestamp: Date.now(),
        courseId,
        subLessonId: subLesson.id,
        title: `${subLesson.code} ${subLesson.title}`,
        kind: subLesson.kind,
        wpm: grossWpm,
        netWpm,
        accuracy,
        durationSeconds: elapsedSeconds,
        errors: errCount,
        totalChars: correctCount,
      };

      playSuccessChime(settings.soundEnabled);
      setFinishedStats(session);
      setIsFinished(true);
      onComplete(session, deltas, true);
    },
    [
      isFinished,
      totalCorrect,
      totalErrors,
      keyDeltas,
      startedAt,
      totalDurationSeconds,
      remainingSeconds,
      courseId,
      subLesson,
      settings.soundEnabled,
      onComplete,
    ]
  );

  // Countdown timer
  useEffect(() => {
    if (!startedAt || isFinished || subLesson.kind === 'info') return;
    const interval = window.setInterval(() => {
      setRemainingSeconds((prev) => {
        if (prev <= 1) {
          window.clearInterval(interval);
          finalizeExercise();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(interval);
  }, [startedAt, isFinished, subLesson.kind, finalizeExercise]);

  // Global keyboard listener for typing drills
  useEffect(() => {
    if (subLesson.kind === 'info' || isFinished) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      // Ignore modifier-only keys & browser shortcuts
      if (
        e.key === 'Shift' ||
        e.key === 'Control' ||
        e.key === 'Alt' ||
        e.key === 'Meta' ||
        e.key === 'CapsLock' ||
        e.key === 'Tab' ||
        e.ctrlKey ||
        e.metaKey ||
        e.altKey
      ) {
        return;
      }

      if (e.key === 'Escape') {
        e.preventDefault();
        onCancel();
        return;
      }

      if (e.key === ' ' || e.key === 'Backspace' || e.key === 'Enter' || e.key.length === 1) {
        e.preventDefault();
      }

      const expected = currentPageChars[cursorIdx];
      if (!expected) return;

      if (!startedAt) {
        setStartedAt(Date.now());
      }

      const typedChar = e.key === 'Enter' ? '\n' : e.key;
      const statKey = expected === ' ' ? 'Space' : expected.toLowerCase();

      if (typedChar === expected) {
        playKeyClick(settings.soundEnabled);
        setErrorKeyFlash(null);

        const nextCorrect = totalCorrect + 1;
        setTotalCorrect(nextCorrect);

        const nextDeltas = {
          ...keyDeltas,
          [statKey]: {
            hits: (keyDeltas[statKey]?.hits || 0) + 1,
            errors: keyDeltas[statKey]?.errors || 0,
          },
        };
        setKeyDeltas(nextDeltas);

        if (cursorIdx + 1 < currentPageChars.length) {
          setCursorIdx(cursorIdx + 1);
        } else if (sequencePageIdx + 1 < drillPages.length) {
          setSequencePageIdx(sequencePageIdx + 1);
          setCursorIdx(0);
        } else {
          finalizeExercise(nextCorrect, totalErrors, nextDeltas);
        }
      } else if (typedChar.length === 1) {
        playKeyError(settings.soundEnabled);
        setErrorKeyFlash(typedChar);
        setTotalErrors((prev) => prev + 1);
        setKeyDeltas((prev) => ({
          ...prev,
          [statKey]: {
            hits: prev[statKey]?.hits || 0,
            errors: (prev[statKey]?.errors || 0) + 1,
          },
        }));
        window.setTimeout(() => {
          setErrorKeyFlash((curr) => (curr === typedChar ? null : curr));
        }, 240);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [
    subLesson.kind,
    isFinished,
    currentPageChars,
    cursorIdx,
    sequencePageIdx,
    drillPages.length,
    startedAt,
    totalCorrect,
    totalErrors,
    keyDeltas,
    settings.soundEnabled,
    finalizeExercise,
    onCancel,
  ]);

  const handleRestart = () => {
    setSlideIdx(0);
    setSequencePageIdx(0);
    setCursorIdx(0);
    setTotalCorrect(0);
    setTotalErrors(0);
    setErrorKeyFlash(null);
    setKeyDeltas({});
    setStartedAt(null);
    setRemainingSeconds(totalDurationSeconds);
    setIsFinished(false);
    setFinishedStats(null);
  };

  // Live WPM & Accuracy preview
  const elapsedLiveSec = startedAt ? Math.max(1, (Date.now() - startedAt) / 1000) : 0;
  const liveWpm = elapsedLiveSec >= 2 ? Math.round(totalCorrect / 5 / (elapsedLiveSec / 60)) : 0;
  const liveAttempts = totalCorrect + totalErrors;
  const liveAccuracy = liveAttempts > 0 ? Math.round((totalCorrect / liveAttempts) * 100) : 100;

  // Render Key Sequence Grid (Screenshot 3 style: 2 columns of grouped keycaps)
  const renderKeySequenceStage = () => {
    // Split currentPageChars into space-terminated groups
    const groups: Array<{ chars: Array<{ char: string; absIndex: number }> }> = [];
    let currentGroup: Array<{ char: string; absIndex: number }> = [];

    currentPageChars.forEach((char, idx) => {
      currentGroup.push({ char, absIndex: idx });
      if (char === ' ' || idx === currentPageChars.length - 1) {
        groups.push({ chars: currentGroup });
        currentGroup = [];
      }
    });

    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-2.5 max-w-[540px] py-2">
        {groups.map((group, gIdx) => (
          <div key={gIdx} className="flex items-end gap-1.5 flex-wrap">
            {group.chars.map(({ char, absIndex }) => {
              const isCurrent = absIndex === cursorIdx;
              const isDone = absIndex < cursorIdx;
              const isSpace = char === ' ';

              if (isSpace) {
                return (
                  <div
                    key={absIndex}
                    className={`h-[26px] px-2.5 border rounded-[2px] text-[11px] font-medium flex items-center justify-center transition-colors ${
                      isCurrent
                        ? 'bg-[#4673E8] border-[#264EC2] text-white shadow-sm'
                        : isDone
                        ? 'bg-[#EAF3EA] border-[#B4D8B4] text-[#4C8A4C]'
                        : 'bg-[#F1F4FA] border-[#9BB0DD] text-slate-600'
                    }`}
                  >
                    Space
                  </div>
                );
              }

              return (
                <div
                  key={absIndex}
                  className={`w-[36px] h-[36px] border rounded-[2px] text-[19px] font-bold flex items-center justify-center transition-all ${
                    isCurrent && errorKeyFlash
                      ? 'bg-red-500 border-red-700 text-white animate-key-shake'
                      : isCurrent
                      ? 'bg-[#4673E8] border-[#264EC2] text-white shadow-sm scale-[1.03]'
                      : isDone
                      ? 'bg-[#EAF3EA] border-[#B4D8B4] text-[#3B7D3B]'
                      : 'bg-[#F2F5FB] border-[#9BB0DD] text-slate-900'
                  }`}
                >
                  {char}
                </div>
              );
            })}
          </div>
        ))}
      </div>
    );
  };

  // Render Word or Paragraph Drill Stage
  const renderTextDrillStage = () => {
    return (
      <div className="bg-[#F7F9FD] border border-[#C7D7F2] rounded-[4px] p-4 max-w-[600px] min-h-[118px] flex items-center">
        <p className="font-mono text-[17px] leading-[1.8] tracking-wide text-slate-800 select-none break-words">
          {currentPageChars.map((ch, idx) => {
            const isCurrent = idx === cursorIdx;
            const isDone = idx < cursorIdx;

            if (isCurrent) {
              return (
                <span
                  key={idx}
                  className={`px-[2px] rounded-[2px] font-bold ${
                    errorKeyFlash
                      ? 'bg-red-500 text-white'
                      : 'bg-[#4673E8] text-white'
                  }`}
                >
                  {ch === ' ' ? '\u00A0' : ch}
                </span>
              );
            }
            if (isDone) {
              return (
                <span key={idx} className="text-[#2E7D32] opacity-85">
                  {ch}
                </span>
              );
            }
            return (
              <span key={idx} className="text-slate-700">
                {ch}
              </span>
            );
          })}
        </p>
      </div>
    );
  };

  // Render Info Slide Stage
  const renderInfoStage = () => {
    const slides = subLesson.slides || [];
    const slide = slides[slideIdx] || slides[0];
    if (!slide) return null;

    return (
      <div className="flex flex-col justify-between h-full">
        <div>
          <div className="flex items-center gap-2.5 mb-3">
            <span className="w-6 h-6 rounded-full bg-[#92C23E] text-white flex items-center justify-center shrink-0">
              <Play className="w-3 h-3 fill-current ml-0.5" />
            </span>
            <span className="text-[15px] font-medium text-[#6C9224]">
              {subLesson.code} {subLesson.title}
            </span>
          </div>

          <div className="bg-[#F6F9FE] border border-[#D4E2F8] rounded-[4px] p-5 mb-4">
            <h3 className="text-[20px] font-semibold text-slate-900 mb-2">
              {slide.heading}
            </h3>
            <p className="text-[14px] text-slate-700 leading-relaxed mb-4">
              {slide.body}
            </p>
            {slide.highlights && (
              <ul className="space-y-2">
                {slide.highlights.map((item, i) => (
                  <li
                    key={i}
                    className="flex items-start gap-2.5 text-[14px] text-slate-800"
                  >
                    <CheckCircle2 className="w-4 h-4 text-[#0B5FD4] mt-0.5 shrink-0" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>

        {/* Visual Hint Keyboard for Home Row */}
        {settings.showKeyboard && (
          <div className="mt-1">
            <OnScreenKeyboard
              targetChar={null}
              layout={settings.keyboardLayout}
              emphasizedKeys={['a', 's', 'd', 'f', 'j', 'k', 'l', ';']}
            />
          </div>
        )}
      </div>
    );
  };

  // Render Results Screen after drill completion
  const renderResultsView = () => {
    if (!finishedStats) return null;
    const problemEntries = Object.entries(keyDeltas)
      .filter(([, s]) => s.errors > 0)
      .sort((a, b) => b[1].errors - a[1].errors)
      .slice(0, 6);

    const speedValue =
      settings.speedUnit === 'CPM'
        ? finishedStats.netWpm * 5
        : finishedStats.netWpm;
    const grossValue =
      settings.speedUnit === 'CPM'
        ? finishedStats.wpm * 5
        : finishedStats.wpm;

    return (
      <div className="flex flex-col justify-center h-full max-w-[580px] mx-auto py-4">
        <div className="flex items-center gap-3 mb-4">
          <span className="w-9 h-9 rounded-full bg-[#68B030] text-white flex items-center justify-center shrink-0">
            <CheckCircle2 className="w-5 h-5" />
          </span>
          <div>
            <h2 className="text-[22px] font-semibold text-slate-900">
              Exercise Complete
            </h2>
            <p className="text-[13px] text-slate-600">{finishedStats.title}</p>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-5">
          <div className="bg-[#F4F8FE] border border-[#CFE0F9] rounded-[4px] p-3">
            <div className="text-[12px] text-slate-600">Net Speed</div>
            <div className="text-[24px] font-bold text-[#0B5FD4] tabular-nums">
              {speedValue}{' '}
              <span className="text-[12px] font-medium text-slate-600">
                {settings.speedUnit}
              </span>
            </div>
          </div>
          <div className="bg-[#F4F8FE] border border-[#CFE0F9] rounded-[4px] p-3">
            <div className="text-[12px] text-slate-600">Gross Speed</div>
            <div className="text-[24px] font-bold text-slate-900 tabular-nums">
              {grossValue}{' '}
              <span className="text-[12px] font-medium text-slate-600">
                {settings.speedUnit}
              </span>
            </div>
          </div>
          <div className="bg-[#F4F8FE] border border-[#CFE0F9] rounded-[4px] p-3">
            <div className="text-[12px] text-slate-600">Accuracy</div>
            <div
              className={`text-[24px] font-bold tabular-nums ${
                finishedStats.accuracy >= 94
                  ? 'text-[#2E7D32]'
                  : 'text-amber-600'
              }`}
            >
              {finishedStats.accuracy}%
            </div>
          </div>
          <div className="bg-[#F4F8FE] border border-[#CFE0F9] rounded-[4px] p-3">
            <div className="text-[12px] text-slate-600">Time / Errors</div>
            <div className="text-[18px] font-bold text-slate-900 tabular-nums mt-1">
              {formatTimerSeconds(finishedStats.durationSeconds)}{' '}
              <span className="text-[13px] font-normal text-red-600">
                ({finishedStats.errors} err)
              </span>
            </div>
          </div>
        </div>

        {problemEntries.length > 0 ? (
          <div className="bg-white border border-slate-200 rounded-[4px] p-4 mb-5">
            <div className="text-[13px] font-semibold text-slate-800 mb-2.5">
              Keys needing extra practice
            </div>
            <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
              {problemEntries.map(([key, stat]) => (
                <div
                  key={key}
                  className="border border-red-200 bg-red-50/70 rounded-[3px] px-2 py-1.5 text-center"
                >
                  <div className="font-mono text-[15px] font-bold text-slate-900">
                    {key}
                  </div>
                  <div className="text-[11px] text-red-700 tabular-nums">
                    {stat.errors} miss
                  </div>
                </div>
              ))}
            </div>
          </div>
        ) : (
          <div className="bg-[#F1F9F1] border border-[#BFE2BF] rounded-[4px] p-3.5 mb-5 text-[13px] text-[#2B6B2B]">
            Flawless accuracy! Zero mistyped keys recorded in this drill.
          </div>
        )}

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={handleRestart}
            className="px-4 py-2 bg-white border border-[#5C9CE6] hover:bg-[#F5F9FF] text-[#0B5FD4] rounded-[6px] text-[13px] font-medium flex items-center gap-2 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Retry Exercise</span>
          </button>
          <button
            type="button"
            onClick={onAdvanceNext}
            className="px-5 py-2 bg-[#0B5FD4] hover:bg-[#084EB2] text-white rounded-[6px] text-[13px] font-medium cursor-pointer"
          >
            Continue to Next
          </button>
        </div>
      </div>
    );
  };

  // Filled bars out of 10
  const filledBars = Math.min(10, Math.round(progressRatio * 10));

  const handleNextButton = () => {
    if (isFinished) {
      onAdvanceNext();
      return;
    }
    if (subLesson.kind === 'info') {
      const slides = subLesson.slides || [];
      if (slideIdx + 1 < slides.length) {
        setSlideIdx(slideIdx + 1);
      } else {
        const session: SessionRecord = {
          id: `sess-${Date.now()}`,
          timestamp: Date.now(),
          courseId,
          subLessonId: subLesson.id,
          title: `${subLesson.code} ${subLesson.title}`,
          kind: 'info',
          wpm: 0,
          netWpm: 0,
          accuracy: 100,
          durationSeconds: Math.max(30, subLesson.defaultMinutes * 30),
          errors: 0,
          totalChars: 0,
        };
        onComplete(session, {}, true);
        onAdvanceNext();
      }
      return;
    }
    finalizeExercise();
  };

  return (
    <div
      ref={stageRef}
      tabIndex={0}
      className="flex flex-col md:flex-row h-full w-full bg-white outline-none"
    >
      {/* Left Interactive Drill Stage (~69% width) */}
      <div className="flex-1 px-6 sm:px-8 pt-5 pb-4 flex flex-col justify-between bg-white min-w-0">
        {isFinished ? (
          renderResultsView()
        ) : subLesson.kind === 'info' ? (
          renderInfoStage()
        ) : (
          <div className="flex flex-col justify-between h-full gap-3">
            {/* Top Instruction + Key/Text Prompt */}
            <div>
              <div className="flex items-center justify-between gap-2 mb-2.5">
                <div className="flex items-center gap-2.5">
                  <span className="w-6 h-6 rounded-full bg-[#92C23E] text-white flex items-center justify-center shrink-0">
                    <Play className="w-3 h-3 fill-current ml-0.5" />
                  </span>
                  <span className="text-[14px] text-[#6B9123] font-medium">
                    {subLesson.kind === 'new-keys' || subLesson.kind === 'key-drill'
                      ? 'Type the key sequences, follow the highlighted key'
                      : subLesson.kind === 'word-drill'
                      ? 'Type the words steadily, keep your eyes on the text'
                      : 'Type the paragraph smoothly, follow the highlighted character'}
                  </span>
                </div>
                {drillPages.length > 1 && (
                  <span className="text-[12px] text-slate-500 tabular-nums shrink-0">
                    Set {sequencePageIdx + 1} / {drillPages.length}
                  </span>
                )}
              </div>

              {subLesson.kind === 'new-keys' || subLesson.kind === 'key-drill'
                ? renderKeySequenceStage()
                : renderTextDrillStage()}
            </div>

            {/* Bottom Keyboard + Hands Hint Area */}
            <div>
              <div className="flex items-center gap-2.5 mb-2">
                <span className="w-6 h-6 rounded-full bg-[#92C23E] text-white flex items-center justify-center shrink-0">
                  <Play className="w-3 h-3 fill-current ml-0.5" />
                </span>
                <span className="text-[14px] text-[#6B9123] font-medium">
                  Look at the on-screen keyboard and hands for hints, when needed
                </span>
              </div>

              {settings.showKeyboard && (
                <OnScreenKeyboard
                  targetChar={targetChar}
                  errorChar={errorKeyFlash}
                  layout={settings.keyboardLayout}
                />
              )}

              {settings.showHands && (
                <HandGuide
                  primaryFinger={primaryFinger}
                  shiftFinger={shiftFinger}
                />
              )}
            </div>
          </div>
        )}
      </div>

      {/* Right Sky-Blue Progress Sidebar (~31% width, exact #DCE9FA match) */}
      <aside className="w-full md:w-[270px] shrink-0 bg-[#DCE9FA] border-t md:border-t-0 md:border-l border-[#C5DAF6] px-6 pt-3 pb-5 flex flex-col justify-between">
        <div>
          {/* Top-right Close [×] Button */}
          <div className="flex justify-end mb-2">
            <button
              type="button"
              onClick={onCancel}
              title="Close exercise"
              className="w-5 h-5 bg-[#4673E8] hover:bg-[#2F5CD1] text-white flex items-center justify-center rounded-[2px] cursor-pointer transition-colors"
            >
              <X className="w-3.5 h-3.5 stroke-[2.75]" />
            </button>
          </div>

          {/* Your Progress Section */}
          <div className="border-b border-[#B7CEF0] pb-1.5 mb-4 flex items-center gap-2">
            <span className="w-5 h-5 bg-[#6E8AE8] text-white rounded-[2px] flex items-center justify-center">
              <BarChart2 className="w-3.5 h-3.5" />
            </span>
            <span className="text-[15px] font-bold text-slate-900">
              Your Progress
            </span>
          </div>

          {/* 10-Bar Ascending Staircase Meter */}
          <div className="flex items-end justify-center gap-1.5 h-[106px] px-2 pb-3">
            {PROGRESS_BAR_HEIGHTS.map((h, idx) => {
              const isFilled = idx < filledBars;
              return (
                <div
                  key={idx}
                  style={{ height: `${h}px` }}
                  className={`w-[12px] border border-slate-800 transition-colors duration-200 ${
                    isFilled ? 'bg-[#94D14F]' : 'bg-[#EEF4D0]'
                  }`}
                />
              );
            })}
          </div>

          {/* Time Section */}
          <div className="border-b border-[#B7CEF0] pb-1 mt-4 mb-2.5">
            <span className="text-[15px] font-bold text-slate-900">Time</span>
          </div>
          <div className="text-[28px] font-bold text-slate-950 tracking-tight tabular-nums leading-none">
            {formatTimerSeconds(remainingSeconds)}
          </div>

          {/* Live Speed & Accuracy Readout when active */}
          {subLesson.kind !== 'info' && (
            <div className="mt-5 pt-3 border-t border-[#C4D7F4] grid grid-cols-2 gap-2 text-[12px]">
              <div>
                <div className="text-slate-600">Speed</div>
                <div className="text-[15px] font-bold text-slate-900 tabular-nums">
                  {settings.speedUnit === 'CPM' ? liveWpm * 5 : liveWpm}{' '}
                  {settings.speedUnit}
                </div>
              </div>
              <div>
                <div className="text-slate-600">Accuracy</div>
                <div className="text-[15px] font-bold text-slate-900 tabular-nums">
                  {liveAccuracy}%
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Bottom Action Buttons: Next & Cancel */}
        <div className="space-y-2.5 pt-6">
          <button
            type="button"
            onClick={handleNextButton}
            className="w-full py-2 px-4 bg-[#0B5FD4] hover:bg-[#084EB2] text-white rounded-[6px] text-[13px] font-medium text-center shadow-xs transition-colors cursor-pointer"
          >
            {isFinished ? (
              'Continue'
            ) : (
              <>
                <span className="underline">N</span>ext
              </>
            )}
          </button>

          <button
            type="button"
            onClick={onCancel}
            className="w-full py-2 px-4 bg-white border border-[#5C9CE6] hover:border-[#0E63D6] hover:bg-[#F5F9FF] text-[#0B5FD4] rounded-[6px] text-[13px] text-center transition-colors cursor-pointer"
          >
            <span className="underline">C</span>ancel
          </button>
        </div>
      </aside>
    </div>
  );
};
