import React from 'react';
import { TypingLogo } from './TypingLogo';

interface AboutViewProps {
  userName: string;
}

export const AboutView: React.FC<AboutViewProps> = ({ userName }) => {
  return (
    <div className="p-7 flex flex-col h-full bg-white overflow-y-auto tm-scroll">
      <div className="border-b border-[#5B9AE6] pb-3 mb-5">
        <h1 className="text-[26px] font-normal text-slate-900">About</h1>
      </div>

      <div className="max-w-[560px] space-y-5">
        <div className="bg-[#F6F9FE] border border-[#D4E2F8] rounded-[4px] p-5">
          <TypingLogo size="lg" showVersion={true} />
          <p className="mt-4 text-[14px] text-slate-700 leading-relaxed">
            Signed in as <strong>{userName}</strong>. BCA Typing Master helps you build effortless touch typing speed and accuracy through structured visual drills, finger-mapped keyboard guides, timed typing tests, and interactive games.
          </p>
        </div>

        <div className="border border-slate-200 rounded-[4px] p-5 space-y-3">
          <h2 className="text-[15px] font-semibold text-slate-900">
            Finger Color Zone Guide
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-[13px] text-slate-700">
            <div className="flex items-center gap-2">
              <span className="w-3.5 h-3.5 rounded-[2px] bg-[#5478ED] shrink-0" />
              <span>Pinky fingers: Q, A, Z, P, ;, /, Shift</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="w-3.5 h-3.5 rounded-[2px] bg-[#DF6A62] shrink-0" />
              <span>Left ring / Right ring: W, S, X / O, L, .</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="w-3.5 h-3.5 rounded-[2px] bg-[#52B256] shrink-0" />
              <span>Middle fingers: E, D, C / I, K, ,</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="w-3.5 h-3.5 rounded-[2px] bg-[#8E5FE0] shrink-0" />
              <span>Index fingers: R, T, F, G, V, B / Y, U, H, J, N, M</span>
            </div>
          </div>
        </div>

        <div className="border border-slate-200 rounded-[4px] p-5 space-y-2 text-[13px] text-slate-700">
          <h2 className="text-[15px] font-semibold text-slate-900 mb-1">
            Quick Keyboard Controls
          </h2>
          <div>
            <strong>Esc</strong> — Exit the current drill back to the course dashboard.
          </div>
          <div>
            <strong>Enter</strong> — Sign in from the Welcome screen or advance from lesson info.
          </div>
        </div>
      </div>
    </div>
  );
};
