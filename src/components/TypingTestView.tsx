import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Award, Clock, Play, RotateCcw } from 'lucide-react';
import { TYPING_TEST_PASSAGES } from '../data/courses';
import { KeyErrorStat, SessionRecord, UserSettings } from '../types/typing';
import { formatTimerSeconds } from '../utils/storage';
import { playKeyClick, playKeyError, playSuccessChime } from '../utils/sound';

interface TypingTestViewProps {
  settings: UserSettings;
  onSaveResult: (session: SessionRecord, keyDeltas: Record<string, KeyErrorStat>) => void;
}

export const TypingTestView: React.FC<TypingTestViewProps> = ({
  settings,
  onSaveResult,
}) => {
  const [selectedPassageId, setSelectedPassageId] = useState(TYPING_TEST_PASSAGES[0].id);
  const [durationMinutes, setDurationMinutes] = useState<1 | 2 | 5>(2);
  const [phase, setPhase] = useState<'setup' | 'running' | 'results'>('setup');

  const [typedText, setTypedText] = useState('');
  const [errors, setErrors] = useState(0);
  const [keyDeltas, setKeyDeltas] = useState<Record<string, KeyErrorStat>>({});
  const [startedAt, setStartedAt] = useState<number | null>(null);
  const [remainingSeconds, setRemainingSeconds] = useState(120);
  const [result, setResult] = useState<SessionRecord | null>(null);

  const inputRef = useRef<HTMLTextAreaElement>(null);

  const passage =
    TYPING_TEST_PASSAGES.find((p) => p.id === selectedPassageId) ||
    TYPING_TEST_PASSAGES[0];

  const finishTest = useCallback(
    (finalTyped: string, finalErrors: number, finalDeltas: Record<string, KeyErrorStat>) => {
      const elapsedSec = Math.max(
        5,
        startedAt ? Math.round((Date.now() - startedAt) / 1000) : durationMinutes * 60
      );
      const mins = Math.max(0.08, elapsedSec / 60);
      const correctChars = finalTyped
        .split('')
        .filter((ch, i) => ch === passage.text[i]).length;
      const totalTyped = finalTyped.length;
      const grossWpm = Math.round(totalTyped / 5 / mins);
      const accuracy =
        totalTyped + finalErrors > 0
          ? Math.round((correctChars / (correctChars + finalErrors)) * 100)
          : 100;
      const netWpm = Math.max(0, Math.round((correctChars - finalErrors) / 5 / mins));

      const session: SessionRecord = {
        id: `test-${Date.now()}`,
        timestamp: Date.now(),
        courseId: 'typing-test',
        subLessonId: passage.id,
        title: `Typing Test: ${passage.title}`,
        kind: 'typing-test',
        wpm: grossWpm,
        netWpm,
        accuracy,
        durationSeconds: elapsedSec,
        errors: finalErrors,
        totalChars: correctChars,
      };

      playSuccessChime(settings.soundEnabled);
      setResult(session);
      setPhase('results');
      onSaveResult(session, finalDeltas);
    },
    [startedAt, durationMinutes, passage, settings.soundEnabled, onSaveResult]
  );

  useEffect(() => {
    if (phase !== 'running' || !startedAt) return;
    const timer = window.setInterval(() => {
      setRemainingSeconds((prev) => {
        if (prev <= 1) {
          window.clearInterval(timer);
          finishTest(typedText, errors, keyDeltas);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [phase, startedAt, typedText, errors, keyDeltas, finishTest]);

  const startTest = () => {
    setTypedText('');
    setErrors(0);
    setKeyDeltas({});
    setStartedAt(null);
    setRemainingSeconds(durationMinutes * 60);
    setResult(null);
    setPhase('running');
    requestAnimationFrame(() => inputRef.current?.focus());
  };

  const handleInputChange = (val: string) => {
    if (phase !== 'running') return;
    if (!startedAt && val.length > 0) {
      setStartedAt(Date.now());
    }

    if (val.length > typedText.length) {
      const idx = val.length - 1;
      const typedChar = val[idx];
      const expectedChar = passage.text[idx];
      if (expectedChar !== undefined) {
        const statKey = expectedChar === ' ' ? 'Space' : expectedChar.toLowerCase();
        if (typedChar === expectedChar) {
          playKeyClick(settings.soundEnabled);
          setKeyDeltas((prev) => ({
            ...prev,
            [statKey]: {
              hits: (prev[statKey]?.hits || 0) + 1,
              errors: prev[statKey]?.errors || 0,
            },
          }));
        } else {
          playKeyError(settings.soundEnabled);
          setErrors((e) => e + 1);
          setKeyDeltas((prev) => ({
            ...prev,
            [statKey]: {
              hits: prev[statKey]?.hits || 0,
              errors: (prev[statKey]?.errors || 0) + 1,
            },
          }));
        }
      }
    }

    setTypedText(val);
    if (val.length >= passage.text.length) {
      finishTest(val, errors, keyDeltas);
    }
  };

  const liveElapsed = startedAt ? Math.max(1, (Date.now() - startedAt) / 1000) : 0;
  const liveWpm =
    liveElapsed >= 2 ? Math.round(typedText.length / 5 / (liveElapsed / 60)) : 0;

  return (
    <div className="p-7 flex flex-col h-full justify-between bg-white">
      <div>
        <div className="border-b border-[#5B9AE6] pb-3 mb-5 flex items-center justify-between">
          <h1 className="text-[26px] font-normal text-slate-900">Typing Test</h1>
          {phase === 'running' && (
            <div className="flex items-center gap-5 text-[14px]">
              <span className="text-slate-600">
                Speed:{' '}
                <strong className="text-[#0B5FD4] tabular-nums">
                  {settings.speedUnit === 'CPM' ? liveWpm * 5 : liveWpm}{' '}
                  {settings.speedUnit}
                </strong>
              </span>
              <span className="flex items-center gap-1.5 font-bold text-slate-900 tabular-nums text-[17px]">
                <Clock className="w-4 h-4 text-[#0B5FD4]" />
                {formatTimerSeconds(remainingSeconds)}
              </span>
            </div>
          )}
        </div>

        {phase === 'setup' && (
          <div className="space-y-6 max-w-[580px]">
            <div>
              <h2 className="text-[14px] font-semibold text-slate-800 mb-2">
                1. Choose Test Passage
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {TYPING_TEST_PASSAGES.map((p) => {
                  const active = p.id === selectedPassageId;
                  return (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => setSelectedPassageId(p.id)}
                      className={`text-left p-3 rounded-[4px] border transition-colors cursor-pointer ${
                        active
                          ? 'bg-[#EDF4FD] border-[#0B5FD4]'
                          : 'bg-white border-slate-200 hover:border-[#8DBAEF]'
                      }`}
                    >
                      <div className="text-[14px] font-semibold text-slate-900">
                        {p.title}
                      </div>
                      <div className="text-[12px] text-slate-500 mt-0.5">
                        {p.category} · {p.text.split(' ').length} words
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <h2 className="text-[14px] font-semibold text-slate-800 mb-2">
                2. Select Test Duration
              </h2>
              <div className="flex items-center gap-2.5">
                {([1, 2, 5] as const).map((mins) => {
                  const active = durationMinutes === mins;
                  return (
                    <button
                      key={mins}
                      type="button"
                      onClick={() => setDurationMinutes(mins)}
                      className={`px-4 py-2 rounded-[4px] border text-[13px] font-medium cursor-pointer transition-colors ${
                        active
                          ? 'bg-[#0B5FD4] border-[#0B5FD4] text-white'
                          : 'bg-white border-[#8DBAEF] text-[#0B5FD4] hover:bg-[#F3F8FF]'
                      }`}
                    >
                      {mins} Minute{mins > 1 ? 's' : ''}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="bg-[#F6F9FE] border border-[#D4E2F8] rounded-[4px] p-4">
              <div className="text-[12px] font-semibold text-slate-500 mb-1">
                Passage Preview
              </div>
              <p className="text-[14px] text-slate-700 leading-relaxed line-clamp-3">
                {passage.text}
              </p>
            </div>
          </div>
        )}

        {phase === 'running' && (
          <div className="space-y-4">
            <div className="text-[13px] text-slate-600">
              Start typing below — the timer begins on your first keystroke.
            </div>
            <div
              onClick={() => inputRef.current?.focus()}
              className="bg-[#F8FAFE] border border-[#C6DAF6] rounded-[4px] p-5 max-h-[220px] overflow-y-auto tm-scroll cursor-text"
            >
              <p className="font-mono text-[16px] leading-[1.85] select-none">
                {passage.text.split('').map((ch, idx) => {
                  const isCurrent = idx === typedText.length;
                  const isTyped = idx < typedText.length;
                  const isCorrect = isTyped && typedText[idx] === ch;

                  if (isCurrent) {
                    return (
                      <span
                        key={idx}
                        className="bg-[#0B5FD4] text-white px-[1px] rounded-[2px]"
                      >
                        {ch}
                      </span>
                    );
                  }
                  if (isTyped) {
                    return (
                      <span
                        key={idx}
                        className={
                          isCorrect
                            ? 'text-[#2E7D32]'
                            : 'bg-red-100 text-red-700 underline'
                        }
                      >
                        {ch}
                      </span>
                    );
                  }
                  return (
                    <span key={idx} className="text-slate-600">
                      {ch}
                    </span>
                  );
                })}
              </p>
            </div>

            <textarea
              ref={inputRef}
              value={typedText}
              onChange={(e) => handleInputChange(e.target.value)}
              placeholder="Click here and start typing..."
              rows={3}
              spellCheck={false}
              autoComplete="off"
              className="w-full font-mono text-[15px] bg-white border border-[#8DBAEF] focus:border-[#0B5FD4] focus:outline-none rounded-[4px] p-3 text-slate-900"
            />
          </div>
        )}

        {phase === 'results' && result && (
          <div className="bg-[#F6F9FE] border border-[#CFE0F9] rounded-[6px] p-6 max-w-[560px]">
            <div className="flex items-center gap-3 mb-5">
              <Award className="w-8 h-8 text-[#0B5FD4]" />
              <div>
                <h2 className="text-[20px] font-semibold text-slate-900">
                  Typing Test Certificate
                </h2>
                <p className="text-[13px] text-slate-600">{passage.title}</p>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-5">
              <div className="bg-white border border-slate-200 rounded-[4px] p-3">
                <div className="text-[12px] text-slate-500">Net Speed</div>
                <div className="text-[22px] font-bold text-[#0B5FD4] tabular-nums">
                  {settings.speedUnit === 'CPM' ? result.netWpm * 5 : result.netWpm}{' '}
                  <span className="text-[11px] font-medium">{settings.speedUnit}</span>
                </div>
              </div>
              <div className="bg-white border border-slate-200 rounded-[4px] p-3">
                <div className="text-[12px] text-slate-500">Gross Speed</div>
                <div className="text-[22px] font-bold text-slate-900 tabular-nums">
                  {settings.speedUnit === 'CPM' ? result.wpm * 5 : result.wpm}{' '}
                  <span className="text-[11px] font-medium">{settings.speedUnit}</span>
                </div>
              </div>
              <div className="bg-white border border-slate-200 rounded-[4px] p-3">
                <div className="text-[12px] text-slate-500">Accuracy</div>
                <div className="text-[22px] font-bold text-[#2E7D32] tabular-nums">
                  {result.accuracy}%
                </div>
              </div>
              <div className="bg-white border border-slate-200 rounded-[4px] p-3">
                <div className="text-[12px] text-slate-500">Errors</div>
                <div className="text-[22px] font-bold text-red-600 tabular-nums">
                  {result.errors}
                </div>
              </div>
            </div>

            <div className="text-[13px] text-slate-700">
              Your result has been saved to your Statistics log.
            </div>
          </div>
        )}
      </div>

      {/* Bottom Action Bar */}
      <div className="bg-[#E7F0FD] border-t border-[#D6E4FA] -mx-7 -mb-7 mt-6 px-7 py-4 flex items-center justify-between">
        {phase === 'setup' && (
          <>
            <span className="text-[13px] text-slate-700">
              Selected: <strong>{passage.title}</strong> ({durationMinutes} min.)
            </span>
            <button
              type="button"
              onClick={startTest}
              className="px-6 py-2 bg-[#0B5FD4] hover:bg-[#084EB2] text-white rounded-[6px] text-[13px] font-medium flex items-center gap-2 cursor-pointer"
            >
              <Play className="w-3.5 h-3.5 fill-current" />
              <span>Start Test</span>
            </button>
          </>
        )}

        {phase === 'running' && (
          <>
            <button
              type="button"
              onClick={() => setPhase('setup')}
              className="px-4 py-2 bg-white border border-[#5C9CE6] text-[#0B5FD4] rounded-[6px] text-[13px] cursor-pointer"
            >
              Cancel Test
            </button>
            <button
              type="button"
              onClick={() => finishTest(typedText, errors, keyDeltas)}
              className="px-5 py-2 bg-[#0B5FD4] hover:bg-[#084EB2] text-white rounded-[6px] text-[13px] font-medium cursor-pointer"
            >
              Finish & Score Now
            </button>
          </>
        )}

        {phase === 'results' && (
          <>
            <button
              type="button"
              onClick={() => setPhase('setup')}
              className="px-4 py-2 bg-white border border-[#5C9CE6] text-[#0B5FD4] rounded-[6px] text-[13px] cursor-pointer"
            >
              Choose Another Passage
            </button>
            <button
              type="button"
              onClick={startTest}
              className="px-5 py-2 bg-[#0B5FD4] hover:bg-[#084EB2] text-white rounded-[6px] text-[13px] font-medium flex items-center gap-2 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Retake Test</span>
            </button>
          </>
        )}
      </div>
    </div>
  );
};
