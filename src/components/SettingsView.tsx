import React, { useState } from 'react';
import { RotateCcw } from 'lucide-react';
import { UserProfile, UserSettings } from '../types/typing';

interface SettingsViewProps {
  user: UserProfile;
  onUpdateSettings: (next: Partial<UserSettings>) => void;
  onResetProgress: () => void;
}

export const SettingsView: React.FC<SettingsViewProps> = ({
  user,
  onUpdateSettings,
  onResetProgress,
}) => {
  const [confirmReset, setConfirmReset] = useState(false);

  return (
    <div className="p-7 flex flex-col h-full bg-white overflow-y-auto tm-scroll">
      <div className="border-b border-[#5B9AE6] pb-3 mb-5">
        <h1 className="text-[26px] font-normal text-slate-900">Settings</h1>
      </div>

      <div className="max-w-[540px] space-y-5">
        {/* Visual & Audio Aids */}
        <div className="bg-[#F6F9FE] border border-[#D4E2F8] rounded-[4px] p-4 space-y-3">
          <h2 className="text-[14px] font-semibold text-slate-900">
            Practice Visuals & Sound
          </h2>

          <label className="flex items-center justify-between text-[14px] text-slate-800 cursor-pointer">
            <span>Enable keystroke & completion sound effects</span>
            <input
              type="checkbox"
              checked={user.settings.soundEnabled}
              onChange={(e) =>
                onUpdateSettings({ soundEnabled: e.target.checked })
              }
              className="w-4 h-4 accent-[#0B5FD4]"
            />
          </label>

          <label className="flex items-center justify-between text-[14px] text-slate-800 cursor-pointer">
            <span>Show on-screen color-coded keyboard hints</span>
            <input
              type="checkbox"
              checked={user.settings.showKeyboard}
              onChange={(e) =>
                onUpdateSettings({ showKeyboard: e.target.checked })
              }
              className="w-4 h-4 accent-[#0B5FD4]"
            />
          </label>

          <label className="flex items-center justify-between text-[14px] text-slate-800 cursor-pointer">
            <span>Show hand & finger placement guide</span>
            <input
              type="checkbox"
              checked={user.settings.showHands}
              onChange={(e) =>
                onUpdateSettings({ showHands: e.target.checked })
              }
              className="w-4 h-4 accent-[#0B5FD4]"
            />
          </label>
        </div>

        {/* Keyboard Layout & Units */}
        <div className="bg-[#F6F9FE] border border-[#D4E2F8] rounded-[4px] p-4 space-y-4">
          <h2 className="text-[14px] font-semibold text-slate-900">
            Keyboard Layout & Speed Display
          </h2>

          <div>
            <div className="text-[13px] text-slate-700 mb-1.5">Keyboard Layout</div>
            <div className="flex gap-2">
              {(['QWERTY', 'QWERTZ', 'AZERTY'] as const).map((layout) => (
                <button
                  key={layout}
                  type="button"
                  onClick={() => onUpdateSettings({ keyboardLayout: layout })}
                  className={`px-3.5 py-1.5 rounded-[4px] border text-[13px] font-medium cursor-pointer ${
                    user.settings.keyboardLayout === layout
                      ? 'bg-[#0B5FD4] border-[#0B5FD4] text-white'
                      : 'bg-white border-[#8DBAEF] text-[#0B5FD4]'
                  }`}
                >
                  {layout}
                </button>
              ))}
            </div>
          </div>

          <div>
            <div className="text-[13px] text-slate-700 mb-1.5">Speed Unit</div>
            <div className="flex gap-2">
              {[
                { label: 'WPM (Words per minute)', value: 'WPM' as const },
                { label: 'CPM (Characters per minute)', value: 'CPM' as const },
              ].map((u) => (
                <button
                  key={u.value}
                  type="button"
                  onClick={() => onUpdateSettings({ speedUnit: u.value })}
                  className={`px-3.5 py-1.5 rounded-[4px] border text-[13px] font-medium cursor-pointer ${
                    user.settings.speedUnit === u.value
                      ? 'bg-[#0B5FD4] border-[#0B5FD4] text-white'
                      : 'bg-white border-[#8DBAEF] text-[#0B5FD4]'
                  }`}
                >
                  {u.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Profile Reset */}
        <div className="border border-slate-200 rounded-[4px] p-4 flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="text-[14px] font-semibold text-slate-900">
              Reset Course Progress ({user.name})
            </div>
            <div className="text-[12px] text-slate-500">
              Clear completed lessons, statistics, and keystroke records for this user.
            </div>
          </div>

          {confirmReset ? (
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  onResetProgress();
                  setConfirmReset(false);
                }}
                className="px-3.5 py-1.5 bg-red-600 hover:bg-red-700 text-white rounded-[4px] text-[12px] font-medium cursor-pointer"
              >
                Confirm Reset
              </button>
              <button
                type="button"
                onClick={() => setConfirmReset(false)}
                className="px-3 py-1.5 bg-white border border-slate-300 text-slate-700 rounded-[4px] text-[12px] cursor-pointer"
              >
                Cancel
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setConfirmReset(true)}
              className="px-3.5 py-1.5 bg-white border border-red-300 hover:bg-red-50 text-red-700 rounded-[4px] text-[13px] flex items-center gap-1.5 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset Progress</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
