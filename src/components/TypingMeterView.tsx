import React from 'react';
import { AlertTriangle, CheckCircle2, Gauge } from 'lucide-react';
import { UserProfile } from '../types/typing';

interface TypingMeterViewProps {
  user: UserProfile;
  onLaunchCustomDrill: (problemKeys: string[]) => void;
}

export const TypingMeterView: React.FC<TypingMeterViewProps> = ({
  user,
  onLaunchCustomDrill,
}) => {
  const keyEntries = Object.entries(user.keyStats)
    .map(([key, stat]) => {
      const total = stat.hits + stat.errors;
      const acc = total > 0 ? Math.round((stat.hits / total) * 100) : 100;
      return { key, hits: stat.hits, errors: stat.errors, total, acc };
    })
    .filter((k) => k.total > 0)
    .sort((a, b) => a.acc - b.acc || b.errors - a.errors);

  const weakKeys = keyEntries.filter((k) => k.acc < 95 || k.errors > 0).slice(0, 8);

  const totalHits = keyEntries.reduce((s, k) => s + k.hits, 0);
  const totalErrors = keyEntries.reduce((s, k) => s + k.errors, 0);
  const overallAccuracy =
    totalHits + totalErrors > 0
      ? Math.round((totalHits / (totalHits + totalErrors)) * 100)
      : 100;

  return (
    <div className="p-7 flex flex-col h-full bg-white overflow-y-auto tm-scroll">
      <div className="border-b border-[#5B9AE6] pb-3 mb-5">
        <h1 className="text-[26px] font-normal text-slate-900">Typing Meter</h1>
      </div>

      <p className="text-[14px] text-slate-600 mb-5 max-w-xl">
        Typing Meter tracks your real-time keystroke accuracy across lessons and typing tests, automatically flagging keys that slow you down.
      </p>

      {/* Summary KPI Row */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
        <div className="bg-[#F5F9FE] border border-[#CFE0F9] rounded-[4px] p-4">
          <div className="text-[12px] text-slate-600 mb-1">Keystrokes Recorded</div>
          <div className="text-[24px] font-bold text-slate-900 tabular-nums">
            {(totalHits + totalErrors).toLocaleString()}
          </div>
        </div>
        <div className="bg-[#F5F9FE] border border-[#CFE0F9] rounded-[4px] p-4">
          <div className="text-[12px] text-slate-600 mb-1">Overall Key Accuracy</div>
          <div className="text-[24px] font-bold text-[#0B5FD4] tabular-nums">
            {overallAccuracy}%
          </div>
        </div>
        <div className="bg-[#F5F9FE] border border-[#CFE0F9] rounded-[4px] p-4">
          <div className="text-[12px] text-slate-600 mb-1">Keys Flagged for Review</div>
          <div className="text-[24px] font-bold text-amber-600 tabular-nums">
            {weakKeys.length}
          </div>
        </div>
      </div>

      {/* Problem Keys Section */}
      <div className="bg-white border border-slate-200 rounded-[4px] p-5 mb-5">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <div className="flex items-center gap-2">
            <Gauge className="w-5 h-5 text-[#0B5FD4]" />
            <h2 className="text-[16px] font-semibold text-slate-900">
              Key Accuracy Breakdown
            </h2>
          </div>

          {weakKeys.length > 0 && (
            <button
              type="button"
              onClick={() => onLaunchCustomDrill(weakKeys.map((w) => w.key))}
              className="px-4 py-1.5 bg-[#0B5FD4] hover:bg-[#084EB2] text-white rounded-[6px] text-[13px] font-medium cursor-pointer"
            >
              Train Flagged Keys
            </button>
          )}
        </div>

        {keyEntries.length === 0 ? (
          <div className="py-8 text-center text-[14px] text-slate-500">
            Complete any lesson drill or typing test to populate your live keystroke heatmap.
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-5 gap-2.5">
            {keyEntries.slice(0, 20).map((item) => {
              const isWeak = item.acc < 92;
              return (
                <div
                  key={item.key}
                  className={`border rounded-[4px] p-2.5 flex items-center justify-between ${
                    isWeak
                      ? 'bg-red-50/70 border-red-200'
                      : 'bg-[#F8FBFF] border-[#D7E5F9]'
                  }`}
                >
                  <div>
                    <span className="font-mono text-[16px] font-bold text-slate-900">
                      {item.key}
                    </span>
                    <div className="text-[11px] text-slate-500 tabular-nums">
                      {item.hits}/{item.total} hits
                    </div>
                  </div>
                  <div className="text-right">
                    <span
                      className={`text-[13px] font-bold tabular-nums inline-flex items-center gap-1 ${
                        isWeak ? 'text-red-700' : 'text-[#2E7D32]'
                      }`}
                    >
                      {isWeak ? (
                        <AlertTriangle className="w-3.5 h-3.5" />
                      ) : (
                        <CheckCircle2 className="w-3.5 h-3.5" />
                      )}
                      {item.acc}%
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
