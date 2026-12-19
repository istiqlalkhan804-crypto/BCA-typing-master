import React from 'react';
import { FingerId } from '../types/typing';

interface HandGuideProps {
  primaryFinger: FingerId | null;
  shiftFinger?: FingerId | null;
}

// Coordinates for fingertip indicator dots inside the 560x155 dual-hand SVG
const FINGER_DOT_COORDS: Record<FingerId, { x: number; y: number }> = {
  'left-pinky': { x: 46, y: 60 },
  'left-ring': { x: 84, y: 31 },
  'left-middle': { x: 121, y: 20 },
  'left-index': { x: 158, y: 35 },
  'left-thumb': { x: 204, y: 100 },
  'right-thumb': { x: 356, y: 100 },
  'right-index': { x: 402, y: 35 },
  'right-middle': { x: 439, y: 20 },
  'right-ring': { x: 476, y: 31 },
  'right-pinky': { x: 514, y: 60 },
};

export const HandGuide: React.FC<HandGuideProps> = ({
  primaryFinger,
  shiftFinger = null,
}) => {
  const renderDot = (finger: FingerId, isSecondary = false) => {
    const pos = FINGER_DOT_COORDS[finger];
    return (
      <g key={finger}>
        <circle
          cx={pos.x}
          cy={pos.y}
          r={isSecondary ? 10 : 12}
          fill={isSecondary ? '#7A92F6' : '#5E7CF4'}
          stroke="#2E4CC9"
          strokeWidth="1.5"
          opacity={0.95}
        />
        <circle
          cx={pos.x - 3}
          cy={pos.y - 3}
          r={3.5}
          fill="#FFFFFF"
          opacity={0.35}
        />
      </g>
    );
  };

  return (
    <div className="w-full max-w-[460px] mx-auto pt-1 select-none" aria-hidden="true">
      <svg
        viewBox="0 0 560 155"
        className="w-full h-auto max-h-[145px] drop-shadow-[0_2px_4px_rgba(120,90,60,0.12)]"
      >
        <defs>
          <linearGradient id="skin-left" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#F5D3B8" />
            <stop offset="55%" stopColor="#E9BA97" />
            <stop offset="100%" stopColor="#D79F7A" />
          </linearGradient>
          <linearGradient id="skin-right" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#F5D3B8" />
            <stop offset="55%" stopColor="#E9BA97" />
            <stop offset="100%" stopColor="#D79F7A" />
          </linearGradient>
          <linearGradient id="nail-grad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#FDF0E6" />
            <stop offset="100%" stopColor="#F0CBB0" />
          </linearGradient>
        </defs>

        {/* LEFT HAND */}
        <g stroke="#C68E68" strokeWidth="1.3" strokeLinejoin="round">
          {/* Palm & fingers silhouette */}
          <path
            d="
              M 62 155
              L 54 114
              L 36 74
              C 32 61, 40 50, 50 53
              C 56 55, 62 72, 68 92
              L 73 42
              C 74 26, 86 22, 93 29
              C 98 34, 96 60, 96 84
              L 109 25
              C 111 12, 125 11, 131 21
              C 135 28, 131 58, 130 84
              L 148 36
              C 152 24, 165 25, 168 36
              C 170 46, 161 76, 159 95
              L 184 85
              C 198 80, 214 88, 212 102
              C 210 113, 189 124, 174 136
              L 164 155
              Z
            "
            fill="url(#skin-left)"
          />
          {/* Subtle fingernails on Left Hand */}
          <ellipse cx="45" cy="59" rx="5.5" ry="7" transform="rotate(-14 45 59)" fill="url(#nail-grad)" stroke="#D9A886" strokeWidth="0.9" />
          <ellipse cx="83" cy="31" rx="6.2" ry="8" transform="rotate(-4 83 31)" fill="url(#nail-grad)" stroke="#D9A886" strokeWidth="0.9" />
          <ellipse cx="120" cy="21" rx="6.5" ry="8.5" fill="url(#nail-grad)" stroke="#D9A886" strokeWidth="0.9" />
          <ellipse cx="158" cy="35" rx="6.2" ry="8" transform="rotate(8 158 35)" fill="url(#nail-grad)" stroke="#D9A886" strokeWidth="0.9" />
          <ellipse cx="202" cy="94" rx="7" ry="5" transform="rotate(24 202 94)" fill="url(#nail-grad)" stroke="#D9A886" strokeWidth="0.9" />
        </g>

        {/* RIGHT HAND */}
        <g stroke="#C68E68" strokeWidth="1.3" strokeLinejoin="round">
          <path
            d="
              M 396 155
              L 386 136
              C 371 124, 350 113, 348 102
              C 346 88, 362 80, 376 85
              L 401 95
              C 399 76, 390 46, 392 36
              C 395 25, 408 24, 412 36
              L 430 84
              C 429 58, 425 28, 429 21
              C 435 11, 449 12, 451 25
              L 464 84
              C 464 60, 462 34, 467 29
              C 474 22, 486 26, 487 42
              L 492 92
              C 498 72, 504 55, 510 53
              C 520 50, 528 61, 524 74
              L 506 114
              L 498 155
              Z
            "
            fill="url(#skin-right)"
          />
          {/* Subtle fingernails on Right Hand */}
          <ellipse cx="358" cy="94" rx="7" ry="5" transform="rotate(-24 358 94)" fill="url(#nail-grad)" stroke="#D9A886" strokeWidth="0.9" />
          <ellipse cx="402" cy="35" rx="6.2" ry="8" transform="rotate(-8 402 35)" fill="url(#nail-grad)" stroke="#D9A886" strokeWidth="0.9" />
          <ellipse cx="440" cy="21" rx="6.5" ry="8.5" fill="url(#nail-grad)" stroke="#D9A886" strokeWidth="0.9" />
          <ellipse cx="477" cy="31" rx="6.2" ry="8" transform="rotate(4 477 31)" fill="url(#nail-grad)" stroke="#D9A886" strokeWidth="0.9" />
          <ellipse cx="515" cy="59" rx="5.5" ry="7" transform="rotate(14 515 59)" fill="url(#nail-grad)" stroke="#D9A886" strokeWidth="0.9" />
        </g>

        {/* Active Finger Target Dots */}
        {shiftFinger && renderDot(shiftFinger, true)}
        {primaryFinger && renderDot(primaryFinger, false)}
      </svg>
    </div>
  );
};
