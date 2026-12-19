import React, { useEffect, useRef, useState } from 'react';
import { Cloud, CircleDot, Heart, Play, RotateCcw, Trophy } from 'lucide-react';
import { GAME_WORD_POOL } from '../data/courses';
import { UserProfile } from '../types/typing';
import { playKeyClick, playKeyError, playSuccessChime } from '../utils/sound';

interface TypingGamesViewProps {
  user: UserProfile;
  onUpdateHighScore: (game: 'bubbles' | 'wordDrop', score: number) => void;
}

interface FloatingItem {
  id: number;
  text: string;
  typedCount: number;
  x: number; // percentage 8..84
  y: number; // percentage 0..100
  speed: number;
  hue: string;
}

const BUBBLE_COLORS = [
  'bg-sky-500/20 border-sky-500 text-sky-900',
  'bg-blue-500/20 border-blue-500 text-blue-900',
  'bg-emerald-500/20 border-emerald-500 text-emerald-900',
  'bg-indigo-500/20 border-indigo-500 text-indigo-900',
];

export const TypingGamesView: React.FC<TypingGamesViewProps> = ({
  user,
  onUpdateHighScore,
}) => {
  const [activeGame, setActiveGame] = useState<'bubbles' | 'wordDrop'>('bubbles');
  const [isPlaying, setIsPlaying] = useState(false);
  const [gameOver, setGameOver] = useState(false);
  const [score, setScore] = useState(0);
  const [lives, setLives] = useState(5);
  const [level, setLevel] = useState(1);
  const [items, setItems] = useState<FloatingItem[]>([]);
  const [lockedId, setLockedId] = useState<number | null>(null);

  const nextIdRef = useRef(1);
  const scoreRef = useRef(0);
  scoreRef.current = score;

  const soundEnabled = user.settings.soundEnabled;

  const startGame = (gameMode: 'bubbles' | 'wordDrop') => {
    setActiveGame(gameMode);
    setScore(0);
    setLives(5);
    setLevel(1);
    setItems([]);
    setLockedId(null);
    setGameOver(false);
    setIsPlaying(true);
  };

  // Spawn & animation loop
  useEffect(() => {
    if (!isPlaying || gameOver) return;

    const spawnIntervalMs = Math.max(850, 2100 - level * 180);

    const spawn = () => {
      const word =
        activeGame === 'bubbles' && level === 1
          ? GAME_WORD_POOL[Math.floor(Math.random() * 20)]
          : GAME_WORD_POOL[Math.floor(Math.random() * GAME_WORD_POOL.length)];

      const newItem: FloatingItem = {
        id: nextIdRef.current++,
        text: word,
        typedCount: 0,
        x: 8 + Math.random() * 72,
        y: activeGame === 'bubbles' ? 92 : 4,
        speed: 0.35 + level * 0.09 + Math.random() * 0.15,
        hue: BUBBLE_COLORS[Math.floor(Math.random() * BUBBLE_COLORS.length)],
      };
      setItems((prev) => [...prev.slice(-9), newItem]);
    };

    // Spawn first item immediately
    spawn();
    const spawner = window.setInterval(spawn, spawnIntervalMs);

    const ticker = window.setInterval(() => {
      setItems((prev) => {
        let lostLives = 0;
        const next: FloatingItem[] = [];
        for (const item of prev) {
          const newY =
            activeGame === 'bubbles' ? item.y - item.speed : item.y + item.speed;
          const escaped = activeGame === 'bubbles' ? newY < -6 : newY > 94;
          if (escaped) {
            lostLives += 1;
            if (lockedId === item.id) {
              setLockedId(null);
            }
          } else {
            next.push({ ...item, y: newY });
          }
        }
        if (lostLives > 0) {
          playKeyError(soundEnabled);
          setLives((l) => {
            const rem = Math.max(0, l - lostLives);
            if (rem === 0) {
              setGameOver(true);
              setIsPlaying(false);
              onUpdateHighScore(activeGame, scoreRef.current);
            }
            return rem;
          });
        }
        return next;
      });
    }, 50);

    return () => {
      window.clearInterval(spawner);
      window.clearInterval(ticker);
    };
  }, [isPlaying, gameOver, activeGame, level, lockedId, soundEnabled, onUpdateHighScore]);

  // Keyboard listener while game is running
  useEffect(() => {
    if (!isPlaying || gameOver) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey || e.key.length !== 1) return;
      e.preventDefault();
      const ch = e.key.toLowerCase();

      setItems((prev) => {
        let targetIdx =
          lockedId !== null ? prev.findIndex((i) => i.id === lockedId) : -1;

        if (targetIdx === -1) {
          targetIdx = prev.findIndex((i) => i.text[0].toLowerCase() === ch);
          if (targetIdx === -1) {
            playKeyError(soundEnabled);
            return prev;
          }
        }

        const target = prev[targetIdx];
        const expected = target.text[target.typedCount]?.toLowerCase();
        if (ch !== expected) {
          playKeyError(soundEnabled);
          return prev;
        }

        playKeyClick(soundEnabled);
        const nextTyped = target.typedCount + 1;

        if (nextTyped >= target.text.length) {
          playSuccessChime(false);
          setLockedId(null);
          const pts = target.text.length * 10 * level;
          setScore((s) => {
            const updated = s + pts;
            const nextLevel = Math.floor(updated / 400) + 1;
            setLevel(nextLevel);
            return updated;
          });
          return prev.filter((i) => i.id !== target.id);
        }

        setLockedId(target.id);
        return prev.map((i) =>
          i.id === target.id ? { ...i, typedCount: nextTyped } : i
        );
      });
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isPlaying, gameOver, lockedId, level, soundEnabled]);

  const bestScore =
    activeGame === 'bubbles'
      ? user.gameHighScores.bubbles
      : user.gameHighScores.wordDrop;

  return (
    <div className="p-7 flex flex-col h-full bg-white">
      <div className="border-b border-[#5B9AE6] pb-3 mb-4 flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-[26px] font-normal text-slate-900">Typing Games</h1>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => {
              setIsPlaying(false);
              setGameOver(false);
              setActiveGame('bubbles');
            }}
            className={`px-3.5 py-1.5 rounded-[4px] border text-[13px] font-medium flex items-center gap-1.5 cursor-pointer ${
              activeGame === 'bubbles'
                ? 'bg-[#0B5FD4] border-[#0B5FD4] text-white'
                : 'bg-white border-[#8DBAEF] text-[#0B5FD4] hover:bg-[#F3F8FF]'
            }`}
          >
            <CircleDot className="w-3.5 h-3.5" />
            <span>Bubbles</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setIsPlaying(false);
              setGameOver(false);
              setActiveGame('wordDrop');
            }}
            className={`px-3.5 py-1.5 rounded-[4px] border text-[13px] font-medium flex items-center gap-1.5 cursor-pointer ${
              activeGame === 'wordDrop'
                ? 'bg-[#0B5FD4] border-[#0B5FD4] text-white'
                : 'bg-white border-[#8DBAEF] text-[#0B5FD4] hover:bg-[#F3F8FF]'
            }`}
          >
            <Cloud className="w-3.5 h-3.5" />
            <span>Word Clouds</span>
          </button>
        </div>
      </div>

      {/* Score & Lives Strip */}
      <div className="flex items-center justify-between bg-[#EEF4FD] border border-[#CFE0F9] rounded-[4px] px-4 py-2 mb-3 text-[13px]">
        <div className="flex items-center gap-5">
          <span>
            Score: <strong className="text-[#0B5FD4] tabular-nums">{score}</strong>
          </span>
          <span>
            Level: <strong className="text-slate-900 tabular-nums">{level}</strong>
          </span>
          <span className="flex items-center gap-1 text-slate-700">
            <Trophy className="w-3.5 h-3.5 text-amber-500" />
            Best: <strong className="tabular-nums">{Math.max(bestScore, score)}</strong>
          </span>
        </div>

        <div className="flex items-center gap-1" aria-label={`Lives: ${lives}`}>
          {Array.from({ length: 5 }).map((_, i) => (
            <Heart
              key={i}
              className={`w-4 h-4 ${
                i < lives
                  ? 'text-red-500 fill-red-500'
                  : 'text-slate-300'
              }`}
            />
          ))}
        </div>
      </div>

      {/* Playable Arena */}
      <div className="relative flex-1 min-h-[340px] rounded-[6px] border border-[#BBD3F5] overflow-hidden bg-gradient-to-b from-[#E3F0FD] via-[#F2F7FE] to-[#DCEBFA] select-none">
        {!isPlaying && !gameOver && (
          <div className="absolute inset-0 flex flex-col items-center justify-center p-6 text-center bg-white/65">
            <h2 className="text-[22px] font-semibold text-slate-900 mb-2">
              {activeGame === 'bubbles' ? 'Bubbles' : 'Word Clouds'}
            </h2>
            <p className="text-[14px] text-slate-600 max-w-md mb-5">
              {activeGame === 'bubbles'
                ? 'Type the words inside the rising bubbles before they float past the top edge!'
                : 'Type each drifting word cloud before it reaches the ground below!'}
            </p>
            <button
              type="button"
              onClick={() => startGame(activeGame)}
              className="px-6 py-2.5 bg-[#0B5FD4] hover:bg-[#084EB2] text-white rounded-[6px] text-[14px] font-medium flex items-center gap-2 shadow-sm cursor-pointer"
            >
              <Play className="w-4 h-4 fill-current" />
              <span>Start Game</span>
            </button>
          </div>
        )}

        {gameOver && (
          <div className="absolute inset-0 flex flex-col items-center justify-center p-6 text-center bg-white/80 z-20">
            <h2 className="text-[24px] font-bold text-slate-900 mb-1">
              Game Over
            </h2>
            <p className="text-[15px] text-slate-700 mb-4 tabular-nums">
              Final Score: <strong className="text-[#0B5FD4]">{score}</strong> · Level {level}
            </p>
            <button
              type="button"
              onClick={() => startGame(activeGame)}
              className="px-5 py-2 bg-[#0B5FD4] hover:bg-[#084EB2] text-white rounded-[6px] text-[13px] font-medium flex items-center gap-2 cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              <span>Play Again</span>
            </button>
          </div>
        )}

        {items.map((item) => {
          const isLocked = item.id === lockedId;
          return (
            <div
              key={item.id}
              style={{ left: `${item.x}%`, top: `${item.y}%` }}
              className={`absolute px-3.5 py-1.5 border-2 font-mono text-[15px] font-bold shadow-sm transition-transform ${
                activeGame === 'bubbles' ? 'rounded-full' : 'rounded-[14px] bg-white'
              } ${
                isLocked
                  ? 'border-[#0B5FD4] bg-white ring-2 ring-[#0B5FD4]/30 scale-105 z-10'
                  : item.hue
              }`}
            >
              <span className="text-[#2E7D32]">
                {item.text.slice(0, item.typedCount)}
              </span>
              <span className="text-slate-900">
                {item.text.slice(item.typedCount)}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
};
