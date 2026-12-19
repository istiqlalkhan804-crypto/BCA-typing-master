import React from 'react';
import { BarChart3 } from 'lucide-react';
import { UserProfile } from '../types/typing';
import { formatHoursMinutes, formatTimerSeconds } from '../utils/storage';

interface StatisticsViewProps {
  user: UserProfile;
}

export const StatisticsView: React.FC<StatisticsViewProps> = ({ user }) => {
  const scoredSessions = user.sessions.filter((s) => s.wpm > 0);
  const avgNetWpm =
    scoredSessions.length > 0
      ? Math.round(
          scoredSessions.reduce((s, r) => s + r.netWpm, 0) / scoredSessions.length
        )
      : 0;
  const bestNetWpm =
    scoredSessions.length > 0
      ? Math.max(...scoredSessions.map((r) => r.netWpm))
      : 0;
  const avgAccuracy =
    scoredSessions.length > 0
      ? Math.round(
          scoredSessions.reduce((s, r) => s + r.accuracy, 0) /
            scoredSessions.length
        )
      : 100;

  const recentChart = scoredSessions.slice(-12);
  const maxChartWpm = Math.max(40, ...recentChart.map((r) => r.netWpm));

  return (
    <div className="p-7 flex flex-col h-full bg-white overflow-y-auto tm-scroll">
      <div className="border-b border-[#5B9AE6] pb-3 mb-5">
        <h1 className="text-[26px] font-normal text-slate-900">Statistics</h1>
      </div>

      {/* Top Metrics */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6">
        <div className="bg-[#F5F9FE] border border-[#CFE0F9] rounded-[4px] p-3.5">
          <div className="text-[12px] text-slate-600">Average Net Speed</div>
          <div className="text-[22px] font-bold text-[#0B5FD4] tabular-nums">
            {user.settings.speedUnit === 'CPM' ? avgNetWpm * 5 : avgNetWpm}{' '}
            <span className="text-[11px] font-medium text-slate-600">
              {user.settings.speedUnit}
            </span>
          </div>
        </div>
        <div className="bg-[#F5F9FE] border border-[#CFE0F9] rounded-[4px] p-3.5">
          <div className="text-[12px] text-slate-600">Peak Net Speed</div>
          <div className="text-[22px] font-bold text-slate-900 tabular-nums">
            {user.settings.speedUnit === 'CPM' ? bestNetWpm * 5 : bestNetWpm}{' '}
            <span className="text-[11px] font-medium text-slate-600">
              {user.settings.speedUnit}
            </span>
          </div>
        </div>
        <div className="bg-[#F5F9FE] border border-[#CFE0F9] rounded-[4px] p-3.5">
          <div className="text-[12px] text-slate-600">Average Accuracy</div>
          <div className="text-[22px] font-bold text-[#2E7D32] tabular-nums">
            {avgAccuracy}%
          </div>
        </div>
        <div className="bg-[#F5F9FE] border border-[#CFE0F9] rounded-[4px] p-3.5">
          <div className="text-[12px] text-slate-600">Total Study Time</div>
          <div className="text-[22px] font-bold text-slate-900 tabular-nums">
            {formatHoursMinutes(user.totalStudySeconds)}
          </div>
        </div>
      </div>

      {/* WPM Trend Bars */}
      <div className="bg-white border border-slate-200 rounded-[4px] p-4 mb-5">
        <div className="flex items-center gap-2 mb-3">
          <BarChart3 className="w-4 h-4 text-[#0B5FD4]" />
          <h2 className="text-[15px] font-semibold text-slate-900">
            Recent Speed Progress ({user.settings.speedUnit})
          </h2>
        </div>

        {recentChart.length === 0 ? (
          <div className="py-8 text-center text-[13px] text-slate-500">
            Complete a drill or typing test to see your speed chart here.
          </div>
        ) : (
          <div className="flex items-end gap-2.5 h-[130px] pt-4 px-2 border-b border-slate-200">
            {recentChart.map((sess, i) => {
              const heightPct = Math.max(
                10,
                Math.round((sess.netWpm / maxChartWpm) * 100)
              );
              const val =
                user.settings.speedUnit === 'CPM'
                  ? sess.netWpm * 5
                  : sess.netWpm;
              return (
                <div
                  key={sess.id || i}
                  className="flex-1 flex flex-col items-center justify-end h-full min-w-[22px]"
                  title={`${sess.title}: ${val} ${user.settings.speedUnit} (${sess.accuracy}%)`}
                >
                  <span className="text-[11px] font-semibold text-slate-700 mb-1 tabular-nums">
                    {val}
                  </span>
                  <div
                    style={{ height: `${heightPct}%` }}
                    className="w-full max-w-[34px] bg-[#2D75D8] rounded-t-[2px]"
                  />
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Session History Table */}
      <div className="bg-white border border-slate-200 rounded-[4px] overflow-hidden">
        <div className="px-4 py-2.5 bg-[#F5F8FD] border-b border-slate-200 text-[13px] font-semibold text-slate-800">
          Completed Exercises & Tests ({user.sessions.length})
        </div>
        {user.sessions.length === 0 ? (
          <div className="p-6 text-center text-[13px] text-slate-500">
            No completed sessions recorded yet for {user.name}.
          </div>
        ) : (
          <div className="max-h-[200px] overflow-y-auto tm-scroll">
            <table className="w-full text-left text-[13px]">
              <thead className="bg-slate-50 text-slate-600 border-b border-slate-200">
                <tr>
                  <th className="py-2 px-4 font-medium">Activity</th>
                  <th className="py-2 px-3 font-medium">Net Speed</th>
                  <th className="py-2 px-3 font-medium">Accuracy</th>
                  <th className="py-2 px-3 font-medium">Time</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {[...user.sessions].reverse().map((s) => (
                  <tr key={s.id} className="hover:bg-slate-50/70">
                    <td className="py-2 px-4 text-slate-900">{s.title}</td>
                    <td className="py-2 px-3 font-semibold text-[#0B5FD4] tabular-nums">
                      {s.wpm > 0
                        ? `${
                            user.settings.speedUnit === 'CPM'
                              ? s.netWpm * 5
                              : s.netWpm
                          } ${user.settings.speedUnit}`
                        : '—'}
                    </td>
                    <td className="py-2 px-3 tabular-nums">{s.accuracy}%</td>
                    <td className="py-2 px-3 text-slate-600 tabular-nums">
                      {formatTimerSeconds(s.durationSeconds)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
