import React, { useEffect, useRef, useState } from 'react';
import { Play, X } from 'lucide-react';
import { UserProfile } from '../types/typing';
import { TypingLogo } from './TypingLogo';

interface WelcomeScreenProps {
  profiles: UserProfile[];
  initialSelectedId: string | null;
  onEnterUser: (nameOrProfileId: { profileId?: string; newName?: string }) => void;
  onDeleteUser: (profileId: string) => void;
}

export const WelcomeScreen: React.FC<WelcomeScreenProps> = ({
  profiles,
  initialSelectedId,
  onEnterUser,
  onDeleteUser,
}) => {
  const defaultSelected =
    profiles.find((p) => p.id === initialSelectedId) || profiles[0] || null;

  const [selectedId, setSelectedId] = useState<string | null>(
    defaultSelected ? defaultSelected.id : null
  );
  const [nameInput, setNameInput] = useState<string>(
    defaultSelected ? defaultSelected.name : ''
  );
  const [isNewMode, setIsNewMode] = useState<boolean>(profiles.length === 0);
  const [errorMsg, setErrorMsg] = useState<string>('');
  const [confirmDelete, setConfirmDelete] = useState<boolean>(false);

  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (inputRef.current && !isNewMode && nameInput) {
      inputRef.current.focus();
      inputRef.current.select();
    }
  }, []);

  useEffect(() => {
    if (selectedId) {
      const found = profiles.find((p) => p.id === selectedId);
      if (!found) {
        const next = profiles[0] || null;
        setSelectedId(next ? next.id : null);
        setNameInput(next ? next.name : '');
      }
    }
  }, [profiles, selectedId]);

  const handleSelectProfile = (profile: UserProfile) => {
    setSelectedId(profile.id);
    setNameInput(profile.name);
    setIsNewMode(false);
    setErrorMsg('');
    setConfirmDelete(false);
    requestAnimationFrame(() => {
      if (inputRef.current) {
        inputRef.current.focus();
        inputRef.current.select();
      }
    });
  };

  const handleNewUserClick = () => {
    setSelectedId(null);
    setNameInput('');
    setIsNewMode(true);
    setErrorMsg('');
    setConfirmDelete(false);
    requestAnimationFrame(() => {
      inputRef.current?.focus();
    });
  };

  const handleSubmit = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const trimmed = nameInput.trim();
    if (!trimmed) {
      setErrorMsg('Please enter your name to begin.');
      inputRef.current?.focus();
      return;
    }

    const existing = profiles.find(
      (p) => p.name.toLowerCase() === trimmed.toLowerCase()
    );
    if (existing) {
      onEnterUser({ profileId: existing.id });
    } else {
      onEnterUser({ newName: trimmed });
    }
  };

  const handleDeleteClick = () => {
    if (!selectedId) {
      setErrorMsg('Select an existing user from the list to delete.');
      return;
    }
    if (!confirmDelete) {
      setConfirmDelete(true);
      return;
    }
    onDeleteUser(selectedId);
    setConfirmDelete(false);
    setErrorMsg('');
  };

  return (
    <div className="relative min-h-screen w-full overflow-hidden bg-gradient-to-br from-[#EDF1F7] via-[#F5F7FB] to-[#E4E9F2] flex items-center justify-center p-4 sm:p-8">
      {/* Subtle top-right royal blue TypingMaster swoosh matching screenshot */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed -top-24 -right-24 w-72 h-72 rounded-full bg-gradient-to-bl from-[#0A6CE8] to-[#084DB8] opacity-90 shadow-inner"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none fixed -top-12 -right-12 w-52 h-52 rounded-full bg-[#EDF1F7]"
      />

      {/* Main Window Card */}
      <div className="relative w-full max-w-[780px] bg-white shadow-[0_14px_38px_rgba(15,23,42,0.14)] border border-slate-200/80 p-5 sm:p-6">
        {/* Top-right window close button */}
        <button
          type="button"
          onClick={() => {
            setNameInput('');
            setSelectedId(null);
            setIsNewMode(true);
            setConfirmDelete(false);
            inputRef.current?.focus();
          }}
          title="Clear selection"
          className="absolute top-3.5 right-3.5 w-6 h-6 bg-[#3962E6] hover:bg-[#254EDB] text-white flex items-center justify-center rounded-[2px] transition-colors cursor-pointer"
        >
          <X className="w-3.5 h-3.5 stroke-[2.75]" />
        </button>

        {/* Top Logo Header */}
        <div className="flex justify-center pt-1 pb-5">
          <TypingLogo size="lg" showVersion={true} />
        </div>

        {/* Inner Soft-Ice-Blue Content Panel */}
        <form
          onSubmit={handleSubmit}
          className="bg-[#F6F8FD] border border-[#E7ECF7] px-6 sm:px-14 pt-6 pb-8"
        >
          <h1 className="text-center text-[22px] font-normal text-slate-900 mb-6">
            Welcome to BCA Typing Master
          </h1>

          {/* Center User Form Column */}
          <div className="max-w-[270px] mx-auto">
            <label
              htmlFor="tm-username-input"
              className="block text-[14px] text-slate-900 mb-1"
            >
              Enter your <span className="underline">n</span>ame
            </label>

            <input
              ref={inputRef}
              id="tm-username-input"
              type="text"
              value={nameInput}
              onChange={(e) => {
                setNameInput(e.target.value);
                setErrorMsg('');
                setConfirmDelete(false);
                const match = profiles.find(
                  (p) => p.name.toLowerCase() === e.target.value.trim().toLowerCase()
                );
                setSelectedId(match ? match.id : null);
              }}
              placeholder="Type your name..."
              className="w-full bg-white border border-[#7A7A7A] px-1.5 py-1 text-[14px] text-slate-900 focus:outline-none focus:border-[#0E63D6] selection:bg-[#0078D7] selection:text-white"
            />

            {/* Saved Users Listbox */}
            <div
              role="listbox"
              aria-label="Saved users"
              className="mt-1 h-[126px] w-full bg-white border border-[#7A7A7A] overflow-y-auto tm-scroll"
            >
              {profiles.length === 0 ? (
                <div className="px-2 py-2 text-[13px] text-slate-400 italic">
                  No saved users yet
                </div>
              ) : (
                profiles.map((profile) => {
                  const isSelected = profile.id === selectedId;
                  return (
                    <button
                      key={profile.id}
                      type="button"
                      role="option"
                      aria-selected={isSelected}
                      onClick={() => handleSelectProfile(profile)}
                      onDoubleClick={() => onEnterUser({ profileId: profile.id })}
                      className={`w-full text-left px-1.5 py-1 text-[14px] transition-colors cursor-pointer block truncate ${
                        isSelected
                          ? 'bg-[#EEF4FD] text-slate-900 font-medium'
                          : 'text-slate-800 hover:bg-slate-100'
                      }`}
                    >
                      {profile.name}
                    </button>
                  );
                })
              )}
            </div>

            {/* "I am a new user.." button */}
            <button
              type="button"
              onClick={handleNewUserClick}
              className="mt-2.5 w-full flex items-center gap-2.5 px-3 py-2 bg-white border border-[#5C9CE6] hover:border-[#0E63D6] hover:bg-[#F5F9FF] rounded-[8px] text-[13px] text-[#0E54B8] transition-colors cursor-pointer"
            >
              <span className="w-4 h-4 rounded-full bg-[#0E63D6] text-white flex items-center justify-center shrink-0">
                <Play className="w-2.5 h-2.5 fill-current ml-0.5" />
              </span>
              <span className="whitespace-nowrap">
                <span className="underline">I</span> am a new user..
              </span>
            </button>

            {errorMsg && (
              <p className="mt-2 text-xs text-red-600 text-center" role="alert">
                {errorMsg}
              </p>
            )}
          </div>

          {/* Bottom Action Row */}
          <div className="mt-16 flex flex-wrap items-center justify-center gap-8">
            {confirmDelete ? (
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleDeleteClick}
                  className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-[6px] text-[13px] font-medium transition-colors cursor-pointer whitespace-nowrap"
                >
                  Confirm Delete
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmDelete(false)}
                  className="px-3 py-2 bg-white border border-slate-300 hover:bg-slate-50 text-slate-700 rounded-[6px] text-[13px] transition-colors cursor-pointer whitespace-nowrap"
                >
                  Cancel
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={handleDeleteClick}
                disabled={!selectedId}
                className="w-[152px] py-2 px-4 bg-white border border-[#5C9CE6] hover:border-[#0E63D6] hover:bg-[#F5F9FF] disabled:opacity-45 disabled:cursor-not-allowed rounded-[6px] text-[13px] text-[#0E54B8] text-left transition-colors cursor-pointer whitespace-nowrap"
              >
                <span className="underline">D</span>elete User
              </button>
            )}

            <button
              type="submit"
              className="w-[152px] py-2 px-4 bg-[#0B5FD4] hover:bg-[#084EB2] text-white rounded-[6px] text-[13px] font-medium text-center shadow-sm transition-colors cursor-pointer whitespace-nowrap"
            >
              <span className="underline">E</span>nter
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
