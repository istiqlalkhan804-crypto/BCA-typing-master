import React, { useState } from 'react';
import { Play, Sparkles } from 'lucide-react';
import { SubLesson, UserProfile } from '../types/typing';

interface CustomReviewViewProps {
  user: UserProfile;
  initialKeys?: string[];
  onStartCustomSubLesson: (subLesson: SubLesson) => void;
}

const DEFAULT_KEYS = ['a', 's', 'd', 'f', 'j', 'k', 'l', ';'];

export const CustomReviewView: React.FC<CustomReviewViewProps> = ({
  user,
  initialKeys,
  onStartCustomSubLesson,
}) => {
  const weakKeys = Object.entries(user.keyStats)
    .filter(([, s]) => s.errors > 0)
    .sort((a, b) => b[1].errors - a[1].errors)
    .map(([k]) => k)
    .filter((k) => k !== 'Space')
    .slice(0, 6);

  const [mode, setMode] = useState<'keys' | 'text'>('keys');
  const [selectedKeysText, setSelectedKeysText] = useState<string>(
    (initialKeys && initialKeys.length > 0
      ? initialKeys.filter((k) => k !== 'Space')
      : weakKeys.length > 0
      ? weakKeys
      : DEFAULT_KEYS
    ).join(' ')
  );
  const [customParagraph, setCustomParagraph] = useState<string>(
    'Consistent practice turns hesitant keystrokes into smooth, automatic rhythm.'
  );

  const handleStart = () => {
    if (mode === 'keys') {
      const keys = selectedKeysText
        .split(/[\s,]+/)
        .map((k) => k.trim())
        .filter((k) => k.length === 1);
      const safeKeys = keys.length > 0 ? keys : ['a', 's', 'd', 'f'];

      const groups: string[][] = [];
      for (let g = 0; g < 3; g++) {
        const line: string[] = [];
        for (let i = 0; i < 4; i++) {
          const k1 = safeKeys[(g * 4 + i) % safeKeys.length];
          const k2 = safeKeys[(g * 4 + i + 1) % safeKeys.length];
          line.push(k1, k1, k2, ' ');
        }
        groups.push(line);
      }

      onStartCustomSubLesson({
        id: `custom-keys-${Date.now()}`,
        code: 'CR',
        title: `Custom Key Drill (${safeKeys.join(', ')})`,
        durationLabel: '3 min.',
        defaultMinutes: 3,
        kind: 'key-drill',
        targetKeys: safeKeys,
        sequenceGroups: groups,
      });
    } else {
      const cleaned = customParagraph.trim() || 'Practice makes perfect.';
      onStartCustomSubLesson({
        id: `custom-text-${Date.now()}`,
        code: 'CR',
        title: 'Custom Paragraph Review',
        durationLabel: '3 min.',
        defaultMinutes: 3,
        kind: 'paragraph-drill',
        paragraph: cleaned,
      });
    }
  };

  return (
    <div className="p-7 flex flex-col h-full justify-between bg-white">
      <div>
        <div className="border-b border-[#5B9AE6] pb-3 mb-5">
          <h1 className="text-[26px] font-normal text-slate-900">Custom Review</h1>
        </div>

        <p className="text-[14px] text-slate-600 mb-5 max-w-xl">
          Create a focused drill targeting your weakest keys or paste any custom text passage to practice with the on-screen keyboard and hand hints.
        </p>

        {/* Mode Toggle */}
        <div className="flex items-center gap-2 mb-5">
          <button
            type="button"
            onClick={() => setMode('keys')}
            className={`px-4 py-2 rounded-[4px] border text-[13px] font-medium cursor-pointer ${
              mode === 'keys'
                ? 'bg-[#0B5FD4] border-[#0B5FD4] text-white'
                : 'bg-white border-[#8DBAEF] text-[#0B5FD4] hover:bg-[#F3F8FF]'
            }`}
          >
            Drill Specific Keys
          </button>
          <button
            type="button"
            onClick={() => setMode('text')}
            className={`px-4 py-2 rounded-[4px] border text-[13px] font-medium cursor-pointer ${
              mode === 'text'
                ? 'bg-[#0B5FD4] border-[#0B5FD4] text-white'
                : 'bg-white border-[#8DBAEF] text-[#0B5FD4] hover:bg-[#F3F8FF]'
            }`}
          >
            Practice Custom Text
          </button>
        </div>

        {mode === 'keys' ? (
          <div className="bg-[#F6F9FE] border border-[#D4E2F8] rounded-[4px] p-5 max-w-[540px] space-y-3">
            <label
              htmlFor="custom-keys-input"
              className="block text-[13px] font-semibold text-slate-800"
            >
              Characters to drill (separated by spaces)
            </label>
            <input
              id="custom-keys-input"
              type="text"
              value={selectedKeysText}
              onChange={(e) => setSelectedKeysText(e.target.value)}
              className="w-full font-mono text-[15px] bg-white border border-[#8DBAEF] rounded-[4px] px-3 py-2 text-slate-900 focus:outline-none focus:border-[#0B5FD4]"
            />
            {weakKeys.length > 0 && (
              <div className="flex items-center gap-2 text-[12px] text-slate-600">
                <Sparkles className="w-3.5 h-3.5 text-[#0B5FD4]" />
                <span>
                  Detected problem keys:{' '}
                  <button
                    type="button"
                    onClick={() => setSelectedKeysText(weakKeys.join(' '))}
                    className="text-[#0B5FD4] underline cursor-pointer"
                  >
                    Use {weakKeys.join(', ')}
                  </button>
                </span>
              </div>
            )}
          </div>
        ) : (
          <div className="bg-[#F6F9FE] border border-[#D4E2F8] rounded-[4px] p-5 max-w-[580px] space-y-2">
            <label
              htmlFor="custom-text-area"
              className="block text-[13px] font-semibold text-slate-800"
            >
              Enter or paste your custom practice paragraph
            </label>
            <textarea
              id="custom-text-area"
              rows={5}
              value={customParagraph}
              onChange={(e) => setCustomParagraph(e.target.value)}
              className="w-full font-mono text-[14px] bg-white border border-[#8DBAEF] rounded-[4px] p-3 text-slate-900 focus:outline-none focus:border-[#0B5FD4]"
            />
          </div>
        )}
      </div>

      <div className="bg-[#E7F0FD] border-t border-[#D6E4FA] -mx-7 -mb-7 mt-6 px-7 py-4 flex items-center justify-end">
        <button
          type="button"
          onClick={handleStart}
          className="px-6 py-2 bg-[#0B5FD4] hover:bg-[#084EB2] text-white rounded-[6px] text-[13px] font-medium flex items-center gap-2 cursor-pointer"
        >
          <Play className="w-3.5 h-3.5 fill-current" />
          <span>Start Custom Drill</span>
        </button>
      </div>
    </div>
  );
};
