import React, { useState } from 'react';

interface TypingLogoProps {
  size?: 'lg' | 'sm';
  showVersion?: boolean;
}

const LOGO_SRC = './assets/aistudio/BCA_Typing_Master_Logo_Banner_c367bc0b.png';

export const TypingLogo: React.FC<TypingLogoProps> = ({ size = 'lg' }) => {
  const [imgError, setImgError] = useState(false);

  if (imgError) {
    return (
      <div className="inline-flex items-center select-none">
        <span
          className={`font-bold tracking-tight text-[#1268D8] ${
            size === 'lg' ? 'text-[28px]' : 'text-[15px]'
          }`}
        >
          BCA Typing Master
        </span>
      </div>
    );
  }

  return (
    <div className="inline-flex flex-col items-center select-none">
      <img
        src={LOGO_SRC}
        alt="BCA Typing Master"
        referrerPolicy="no-referrer"
        onError={() => setImgError(true)}
        className={
          size === 'lg'
            ? 'h-[108px] sm:h-[120px] w-auto object-contain'
            : 'h-[72px] w-auto object-contain'
        }
      />
    </div>
  );
};
