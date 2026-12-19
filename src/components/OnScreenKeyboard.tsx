import React from 'react';
import { FingerId } from '../types/typing';

interface KeySpec {
  id: string;
  label: string;
  shiftLabel?: string;
  finger: FingerId;
  widthClass?: string;
  matchChars?: string[];
  isModifier?: boolean;
}

const FINGER_COLORS: Record<
  FingerId,
  { idle: string; idleBorder: string; active: string; activeText: string }
> = {
  'left-pinky': {
    idle: 'bg-[#F4F6FD]',
    idleBorder: 'border-[#B6C5F8]',
    active: 'bg-[#5478ED] border-[#2C52D1] shadow-inner',
    activeText: 'text-white',
  },
  'left-ring': {
    idle: 'bg-[#FDF5F4]',
    idleBorder: 'border-[#E6BCB7]',
    active: 'bg-[#DF6A62] border-[#B8433B] shadow-inner',
    activeText: 'text-white',
  },
  'left-middle': {
    idle: 'bg-[#F4FBF4]',
    idleBorder: 'border-[#AEDFB0]',
    active: 'bg-[#52B256] border-[#348A38] shadow-inner',
    activeText: 'text-white',
  },
  'left-index': {
    idle: 'bg-[#F8F4FD]',
    idleBorder: 'border-[#D4BFEF]',
    active: 'bg-[#8E5FE0] border-[#6A3AB8] shadow-inner',
    activeText: 'text-white',
  },
  'left-thumb': {
    idle: 'bg-[#F8F5EE]',
    idleBorder: 'border-[#D6CCB8]',
    active: 'bg-[#B5A17D] border-[#8F7C5A] shadow-inner',
    activeText: 'text-white',
  },
  'right-thumb': {
    idle: 'bg-[#F8F5EE]',
    idleBorder: 'border-[#D6CCB8]',
    active: 'bg-[#B5A17D] border-[#8F7C5A] shadow-inner',
    activeText: 'text-white',
  },
  'right-index': {
    idle: 'bg-[#FBF3FC]',
    idleBorder: 'border-[#E2BBE6]',
    active: 'bg-[#AE52C4] border-[#853199] shadow-inner',
    activeText: 'text-white',
  },
  'right-middle': {
    idle: 'bg-[#F4FBF4]',
    idleBorder: 'border-[#AEDFB0]',
    active: 'bg-[#52B256] border-[#348A38] shadow-inner',
    activeText: 'text-white',
  },
  'right-ring': {
    idle: 'bg-[#FDF6F2]',
    idleBorder: 'border-[#E8C1A8]',
    active: 'bg-[#DF8248] border-[#B85E26] shadow-inner',
    activeText: 'text-white',
  },
  'right-pinky': {
    idle: 'bg-[#F4F6FD]',
    idleBorder: 'border-[#B6C5F8]',
    active: 'bg-[#5478ED] border-[#2C52D1] shadow-inner',
    activeText: 'text-white',
  },
};

function buildRows(layout: 'QWERTY' | 'QWERTZ' | 'AZERTY'): KeySpec[][] {
  const row1Keys =
    layout === 'AZERTY'
      ? ['A', 'Z', 'E', 'R', 'T', 'Y', 'U', 'I', 'O', 'P']
      : layout === 'QWERTZ'
      ? ['Q', 'W', 'E', 'R', 'T', 'Z', 'U', 'I', 'O', 'P']
      : ['Q', 'W', 'E', 'R', 'T', 'Y', 'U', 'I', 'O', 'P'];

  const row2Keys =
    layout === 'AZERTY'
      ? ['Q', 'S', 'D', 'F', 'G', 'H', 'J', 'K', 'L', 'M']
      : ['A', 'S', 'D', 'F', 'G', 'H', 'J', 'K', 'L'];

  const row3Keys =
    layout === 'AZERTY'
      ? ['W', 'X', 'C', 'V', 'B', 'N']
      : layout === 'QWERTZ'
      ? ['Y', 'X', 'C', 'V', 'B', 'N', 'M']
      : ['Z', 'X', 'C', 'V', 'B', 'N', 'M'];

  const row0: KeySpec[] = [
    { id: '`', label: '`', shiftLabel: '~', finger: 'left-pinky', matchChars: ['`', '~'] },
    { id: '1', label: '1', shiftLabel: '!', finger: 'left-pinky', matchChars: ['1', '!'] },
    { id: '2', label: '2', shiftLabel: '@', finger: 'left-ring', matchChars: ['2', '@'] },
    { id: '3', label: '3', shiftLabel: '#', finger: 'left-middle', matchChars: ['3', '#'] },
    { id: '4', label: '4', shiftLabel: '$', finger: 'left-index', matchChars: ['4', '$'] },
    { id: '5', label: '5', shiftLabel: '%', finger: 'left-index', matchChars: ['5', '%'] },
    { id: '6', label: '6', shiftLabel: '^', finger: 'right-index', matchChars: ['6', '^'] },
    { id: '7', label: '7', shiftLabel: '&', finger: 'right-index', matchChars: ['7', '&'] },
    { id: '8', label: '8', shiftLabel: '*', finger: 'right-middle', matchChars: ['8', '*'] },
    { id: '9', label: '9', shiftLabel: '(', finger: 'right-ring', matchChars: ['9', '('] },
    { id: '0', label: '0', shiftLabel: ')', finger: 'right-pinky', matchChars: ['0', ')'] },
    { id: '-', label: '-', shiftLabel: '_', finger: 'right-pinky', matchChars: ['-', '_'] },
    { id: '=', label: '=', shiftLabel: '+', finger: 'right-pinky', matchChars: ['=', '+'] },
    { id: 'Back', label: 'Back', finger: 'right-pinky', widthClass: 'flex-[1.7]', isModifier: true },
  ];

  const row1Fingers: FingerId[] = [
    'left-pinky', 'left-ring', 'left-middle', 'left-index', 'left-index',
    'right-index', 'right-index', 'right-middle', 'right-ring', 'right-pinky',
  ];

  const row1: KeySpec[] = [
    { id: 'Tab', label: 'Tab', finger: 'left-pinky', widthClass: 'flex-[1.35]', isModifier: true },
    ...row1Keys.map((k, idx) => ({
      id: k,
      label: k,
      finger: row1Fingers[idx],
      matchChars: [k.toLowerCase(), k.toUpperCase()],
    })),
    { id: '[', label: '[', shiftLabel: '{', finger: 'right-pinky', matchChars: ['[', '{'] },
    { id: ']', label: ']', shiftLabel: '}', finger: 'right-pinky', matchChars: [']', '}'] },
    { id: '\\', label: '\\', shiftLabel: '|', finger: 'right-pinky', widthClass: 'flex-[1.2]', matchChars: ['\\', '|'] },
  ];

  const row2Fingers: FingerId[] = [
    'left-pinky', 'left-ring', 'left-middle', 'left-index', 'left-index',
    'right-index', 'right-index', 'right-middle', 'right-ring', 'right-pinky',
  ];

  const row2: KeySpec[] = [
    { id: 'Caps', label: 'Caps', finger: 'left-pinky', widthClass: 'flex-[1.6]', isModifier: true },
    ...row2Keys.map((k, idx) => ({
      id: k,
      label: k,
      finger: row2Fingers[idx],
      matchChars: [k.toLowerCase(), k.toUpperCase()],
    })),
    ...(layout === 'AZERTY'
      ? [{ id: '%', label: '%', shiftLabel: 'ù', finger: 'right-pinky' as FingerId, matchChars: ['%'] }]
      : [{ id: ';', label: ';', shiftLabel: ':', finger: 'right-pinky' as FingerId, matchChars: [';', ':'] }]),
    { id: "'", label: "'", shiftLabel: '"', finger: 'right-pinky', matchChars: ["'", '"'] },
    { id: 'Enter', label: 'Enter', finger: 'right-pinky', widthClass: 'flex-[1.9]', matchChars: ['\n'], isModifier: true },
  ];

  const row3Fingers: FingerId[] =
    layout === 'AZERTY'
      ? ['left-pinky', 'left-ring', 'left-middle', 'left-index', 'left-index', 'right-index']
      : ['left-pinky', 'left-ring', 'left-middle', 'left-index', 'left-index', 'right-index', 'right-index'];

  const row3: KeySpec[] = [
    { id: 'LShift', label: 'Shift', finger: 'left-pinky', widthClass: 'flex-[2.1]', isModifier: true },
    ...row3Keys.map((k, idx) => ({
      id: k,
      label: k,
      finger: row3Fingers[idx],
      matchChars: [k.toLowerCase(), k.toUpperCase()],
    })),
    { id: ',', label: ',', shiftLabel: '<', finger: 'right-middle', matchChars: [',', '<'] },
    { id: '.', label: '.', shiftLabel: '>', finger: 'right-ring', matchChars: ['.', '>'] },
    { id: '/', label: '/', shiftLabel: '?', finger: 'right-pinky', matchChars: ['/', '?'] },
    { id: 'RShift', label: 'Shift', finger: 'right-pinky', widthClass: 'flex-[2.3]', isModifier: true },
  ];

  const row4: KeySpec[] = [
    { id: 'LCtrl', label: 'Ctrl', finger: 'left-pinky', widthClass: 'flex-[1.3]', isModifier: true },
    { id: 'LWin', label: '', finger: 'left-pinky', widthClass: 'flex-[1.1]', isModifier: true },
    { id: 'LAlt', label: '', finger: 'left-thumb', widthClass: 'flex-[1.1]', isModifier: true },
    { id: 'Space', label: 'Space', finger: 'right-thumb', widthClass: 'flex-[5.8]', matchChars: [' '] },
    { id: 'RAlt', label: '', finger: 'right-thumb', widthClass: 'flex-[1.1]', isModifier: true },
    { id: 'RWin', label: '', finger: 'right-pinky', widthClass: 'flex-[1.1]', isModifier: true },
    { id: 'RCtrl', label: 'Ctrl', finger: 'right-pinky', widthClass: 'flex-[1.3]', isModifier: true },
  ];

  return [row0, row1, row2, row3, row4];
}

const SHIFTED_CHARS = new Set([
  '~', '!', '@', '#', '$', '%', '^', '&', '*', '(', ')', '_', '+',
  '{', '}', '|', ':', '"', '<', '>', '?',
  ...'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split(''),
]);

export function needsShift(char: string | null): boolean {
  if (!char) return false;
  return SHIFTED_CHARS.has(char);
}

export function getFingerInfoForChar(
  char: string | null,
  layout: 'QWERTY' | 'QWERTZ' | 'AZERTY' = 'QWERTY'
): { primaryFinger: FingerId | null; shiftFinger: FingerId | null } {
  if (!char) return { primaryFinger: null, shiftFinger: null };
  const rows = buildRows(layout);
  for (const row of rows) {
    for (const key of row) {
      if (key.matchChars && key.matchChars.includes(char)) {
        const useShift = needsShift(char);
        let shiftFinger: FingerId | null = null;
        if (useShift) {
          shiftFinger = key.finger.startsWith('left-') ? 'right-pinky' : 'left-pinky';
        }
        return { primaryFinger: key.finger, shiftFinger };
      }
    }
  }
  return { primaryFinger: null, shiftFinger: null };
}

interface OnScreenKeyboardProps {
  targetChar: string | null;
  errorChar?: string | null;
  layout?: 'QWERTY' | 'QWERTZ' | 'AZERTY';
  emphasizedKeys?: string[];
}

export const OnScreenKeyboard: React.FC<OnScreenKeyboardProps> = ({
  targetChar,
  errorChar = null,
  layout = 'QWERTY',
  emphasizedKeys,
}) => {
  const rows = buildRows(layout);
  const { primaryFinger } = getFingerInfoForChar(targetChar, layout);
  const requiresShift = needsShift(targetChar);
  const shiftTargetId = requiresShift
    ? primaryFinger?.startsWith('left-')
      ? 'RShift'
      : 'LShift'
    : null;

  return (
    <div
      aria-label="On-screen keyboard"
      className="w-full max-w-[600px] mx-auto select-none space-y-[3px]"
    >
      {rows.map((row, rIdx) => (
        <div key={rIdx} className="flex gap-[3px]">
          {row.map((key) => {
            const isTarget =
              (targetChar !== null && key.matchChars?.includes(targetChar)) ||
              (shiftTargetId !== null && key.id === shiftTargetId);

            const isEmphasized =
              emphasizedKeys &&
              key.matchChars?.some((c) => emphasizedKeys.includes(c.toLowerCase()));

            const isError =
              errorChar !== null &&
              key.matchChars?.some((c) => c.toLowerCase() === errorChar.toLowerCase());

            const colors = FINGER_COLORS[key.finger];
            const isHomeBump = key.id === 'F' || key.id === 'J';

            let bgClass = `${colors.idle} ${colors.idleBorder} text-slate-700`;
            if (isError) {
              bgClass = 'bg-red-500 border-red-700 text-white animate-key-shake';
            } else if (isTarget) {
              bgClass = `${colors.active} ${colors.activeText} ring-1 ring-offset-0 ring-[#1D4ED8]`;
            } else if (isEmphasized) {
              bgClass = `${colors.active} ${colors.activeText} opacity-85`;
            } else if (key.isModifier && key.id !== 'LShift' && key.id !== 'RShift') {
              bgClass = 'bg-[#F5F7FA] border-[#D2DCEF] text-slate-400';
            }

            return (
              <div
                key={key.id}
                className={`relative h-[34px] sm:h-[38px] ${
                  key.widthClass || 'flex-1'
                } border rounded-[2px] flex flex-col justify-center px-1.5 transition-colors duration-100 ${bgClass}`}
              >
                {key.shiftLabel ? (
                  <div className="flex flex-col leading-none items-start justify-between h-[24px]">
                    <span className="text-[9px] font-medium opacity-75">
                      {key.shiftLabel}
                    </span>
                    <span className="text-[12px] font-bold">{key.label}</span>
                  </div>
                ) : (
                  <span
                    className={`${
                      key.isModifier || key.id === 'Space'
                        ? 'text-[10px] font-semibold'
                        : 'text-[13px] font-bold'
                    } ${key.id === 'Space' ? 'text-left' : 'text-left'}`}
                  >
                    {key.label}
                  </span>
                )}

                {isHomeBump && (
                  <span
                    aria-hidden="true"
                    className={`absolute bottom-1 left-1/2 -translate-x-1/2 w-2.5 h-[2px] rounded-full ${
                      isTarget ? 'bg-white' : 'bg-slate-400'
                    }`}
                  />
                )}
              </div>
            );
          })}
        </div>
      ))}
    </div>
  );
};
