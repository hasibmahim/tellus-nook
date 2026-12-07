import React, { useState } from 'react';
import { RotateCcw, Share2, Trophy, Sparkles } from 'lucide-react';

interface BreakGamesProps {
  onShareScore: (text: string) => void;
}

type GameTab = 'wordle' | 'memory' | 'trivia';

// ============================================================
// 1. OULU WORDLE (5-letter Nordic & Study Words)
// ============================================================
const WORDLE_WORDS = [
  'SAUNA',
  'FROST',
  'STUDY',
  'FOCUS',
  'SNOWY',
  'NORTH',
  'POLAR',
  'BOOKS',
  'CUBES',
  'STAGE',
  'ARENA',
  'QUIET',
  'NOTES',
  'EXAMS',
  'LATTE',
  'BRAIN',
];

const OuluWordle: React.FC<{ onShare: (t: string) => void }> = ({ onShare }) => {
  const [target, setTarget] = useState(
    () => WORDLE_WORDS[Math.floor(Math.random() * WORDLE_WORDS.length)]
  );
  const [guesses, setGuesses] = useState<string[]>([]);
  const [input, setInput] = useState('');
  const [error, setError] = useState('');

  const won = guesses.includes(target);
  const lost = !won && guesses.length >= 6;

  const submitGuess = (e: React.FormEvent) => {
    e.preventDefault();
    const word = input.trim().toUpperCase();
    if (word.length !== 5 || !/^[A-Z]{5}$/.test(word)) {
      setError('Enter a 5-letter word');
      return;
    }
    setError('');
    setGuesses((prev) => [...prev, word]);
    setInput('');
  };

  const reset = () => {
    setTarget(WORDLE_WORDS[Math.floor(Math.random() * WORDLE_WORDS.length)]);
    setGuesses([]);
    setInput('');
    setError('');
  };

  const getCellStyle = (guess: string, idx: number) => {
    const ch = guess[idx];
    if (target[idx] === ch) return 'bg-emerald-500/80 border-emerald-400 text-[#041d12]';
    if (target.includes(ch)) return 'bg-amber-500/75 border-amber-300 text-[#1f1302]';
    return 'bg-white/8 border-white/12 text-[#9ca6a1]';
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <div>
          <h4 className="text-xs font-semibold text-[#f5efe6]">Oulu 5-Letter Wordle</h4>
          <p className="text-[11px] text-[#9aa6a0]">Theme: Oulu winter, Tellus &amp; study life</p>
        </div>
        <button
          type="button"
          onClick={reset}
          className="p-1.5 rounded-lg bg-white/8 hover:bg-white/14 text-[#d1d9d4] cursor-pointer"
          title="New word"
        >
          <RotateCcw className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* 6x5 Grid */}
      <div className="space-y-1.5">
        {Array.from({ length: 6 }).map((_, rowIdx) => {
          const guess = guesses[rowIdx] || '';
          return (
            <div key={rowIdx} className="grid grid-cols-5 gap-1.5">
              {Array.from({ length: 5 }).map((__, colIdx) => (
                <div
                  key={colIdx}
                  className={`h-9 rounded-lg border flex items-center justify-center font-mono-timer font-bold text-sm transition-all ${
                    guess
                      ? getCellStyle(guess, colIdx)
                      : 'bg-black/25 border-white/10 text-white/30'
                  }`}
                >
                  {guess[colIdx] || ''}
                </div>
              ))}
            </div>
          );
        })}
      </div>

      {!won && !lost ? (
        <form onSubmit={submitGuess} className="flex gap-1.5">
          <input
            type="text"
            maxLength={5}
            value={input}
            onChange={(e) => setInput(e.target.value.toUpperCase())}
            placeholder="Type 5 letters..."
            className="flex-1 px-3 py-1.5 rounded-xl bg-black/30 border border-white/12 text-xs font-mono-timer uppercase tracking-widest text-[#f5efe6] focus:outline-none focus:border-emerald-400"
          />
          <button
            type="submit"
            className="px-3 py-1.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-[#052014] text-xs font-semibold cursor-pointer"
          >
            Guess
          </button>
        </form>
      ) : (
        <div className="p-2.5 rounded-xl bg-emerald-500/12 border border-emerald-400/25 space-y-2">
          <p className="text-xs text-emerald-200 font-medium">
            {won
              ? `🎉 Solved "${target}" in ${guesses.length}/6 tries!`
              : `❄️ Word was "${target}". Better luck next Kahvitauko!`}
          </p>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() =>
                onShare(
                  won
                    ? `🧩 Solved Oulu Wordle in ${guesses.length}/6 tries during Kahvitauko!`
                    : `❄️ Tried Oulu Wordle during Kahvitauko — next round!`
                )
              }
              className="flex-1 py-1.5 rounded-lg bg-white/10 hover:bg-white/15 text-[11px] font-medium text-[#f5efe6] flex items-center justify-center gap-1 cursor-pointer"
            >
              <Share2 className="w-3 h-3" /> Share to Chat
            </button>
            <button
              type="button"
              onClick={reset}
              className="px-3 py-1.5 rounded-lg bg-emerald-500 text-[#052014] text-[11px] font-semibold cursor-pointer"
            >
              Play Again
            </button>
          </div>
        </div>
      )}
      {error && <p className="text-[11px] text-amber-300">{error}</p>}
    </div>
  );
};

// ============================================================
// 2. TELLUS MEMORY MATCH
// ============================================================
const MEMORY_ICONS = ['🌌', '☕', '🥐', '❄️', '📚', '🦊'];

interface CardItem {
  id: number;
  icon: string;
  flipped: boolean;
  matched: boolean;
}

function createShuffledDeck(): CardItem[] {
  const doubled = [...MEMORY_ICONS, ...MEMORY_ICONS];
  for (let i = doubled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [doubled[i], doubled[j]] = [doubled[j], doubled[i]];
  }
  return doubled.map((icon, id) => ({ id, icon, flipped: false, matched: false }));
}

const TellusMemory: React.FC<{ onShare: (t: string) => void }> = ({ onShare }) => {
  const [cards, setCards] = useState<CardItem[]>(createShuffledDeck);
  const [selected, setSelected] = useState<number[]>([]);
  const [moves, setMoves] = useState(0);
  const [locked, setLocked] = useState(false);

  const allMatched = cards.every((c) => c.matched);

  const flipCard = (idx: number) => {
    if (locked || cards[idx].flipped || cards[idx].matched) return;
    const next = cards.map((c, i) => (i === idx ? { ...c, flipped: true } : c));
    setCards(next);
    const nextSelected = [...selected, idx];
    setSelected(nextSelected);

    if (nextSelected.length === 2) {
      setMoves((m) => m + 1);
      setLocked(true);
      const [a, b] = nextSelected;
      if (next[a].icon === next[b].icon) {
        setTimeout(() => {
          setCards((prev) =>
            prev.map((c, i) => (i === a || i === b ? { ...c, matched: true } : c))
          );
          setSelected([]);
          setLocked(false);
        }, 320);
      } else {
        setTimeout(() => {
          setCards((prev) =>
            prev.map((c, i) => (i === a || i === b ? { ...c, flipped: false } : c))
          );
          setSelected([]);
          setLocked(false);
        }, 700);
      }
    }
  };

  const reset = () => {
    setCards(createShuffledDeck());
    setSelected([]);
    setMoves(0);
    setLocked(false);
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <div>
          <h4 className="text-xs font-semibold text-[#f5efe6]">Tellus Memory Match</h4>
          <p className="text-[11px] text-[#9aa6a0]">Moves: {moves}</p>
        </div>
        <button
          type="button"
          onClick={reset}
          className="p-1.5 rounded-lg bg-white/8 hover:bg-white/14 text-[#d1d9d4] cursor-pointer"
        >
          <RotateCcw className="w-3.5 h-3.5" />
        </button>
      </div>

      <div className="grid grid-cols-4 gap-2">
        {cards.map((card, idx) => (
          <button
            key={card.id}
            type="button"
            onClick={() => flipCard(idx)}
            className={`h-14 rounded-xl border text-xl flex items-center justify-center transition-all cursor-pointer ${
              card.matched
                ? 'bg-emerald-500/20 border-emerald-400/45 scale-95'
                : card.flipped
                ? 'bg-[#2a3430] border-amber-300/45'
                : 'bg-black/30 border-white/10 hover:border-emerald-400/40'
            }`}
          >
            {card.flipped || card.matched ? card.icon : '✦'}
          </button>
        ))}
      </div>

      {allMatched && (
        <div className="p-2.5 rounded-xl bg-emerald-500/15 border border-emerald-400/30 flex items-center justify-between gap-2">
          <span className="text-xs text-emerald-200 font-medium flex items-center gap-1">
            <Trophy className="w-3.5 h-3.5" /> Cleared in {moves} moves!
          </span>
          <button
            type="button"
            onClick={() => onShare(`🦊 Cleared Tellus Memory Match in ${moves} moves!`)}
            className="px-2.5 py-1 rounded-lg bg-emerald-500 text-[#052014] text-[11px] font-semibold cursor-pointer"
          >
            Share
          </button>
        </div>
      )}
    </div>
  );
};

// ============================================================
// 3. KETTU'S OULU & SCIENCE TRIVIA
// ============================================================
const TRIVIA_QUESTIONS = [
  {
    q: 'What is the famous shoes-off cozy rest & quiet study zone inside Tellus Innovation Arena?',
    options: ['Tellus Stage', 'Tellus Nest', 'Tellus Galaxy', 'Tellus Horizon'],
    answer: 1,
  },
  {
    q: 'What Finnish word describes the winter polar twilight period in Northern Finland?',
    options: ['Kaamos', 'Sisu', 'Löyly', 'Ruska'],
    answer: 0,
  },
  {
    q: 'Which campus houses Tellus Innovation Arena and Pegasus Library?',
    options: ['Kontinkangas', 'Linnanmaa', 'Tuira', 'Pikisaari'],
    answer: 1,
  },
  {
    q: 'What is the time complexity of binary search on a sorted array of N elements?',
    options: ['O(N)', 'O(N log N)', 'O(log N)', 'O(1)'],
    answer: 2,
  },
  {
    q: 'Which traditional Finnish sweet bun is the classic companion to a Kahvitauko coffee break?',
    options: ['Korvapuusti', 'Mämmi', 'Kalakukko', 'Karjalanpaisti'],
    answer: 0,
  },
];

const OuluTrivia: React.FC<{ onShare: (t: string) => void }> = ({ onShare }) => {
  const [idx, setIdx] = useState(0);
  const [score, setScore] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [done, setDone] = useState(false);

  const current = TRIVIA_QUESTIONS[idx];

  const handlePick = (optIdx: number) => {
    if (picked !== null) return;
    setPicked(optIdx);
    const correct = optIdx === current.answer;
    if (correct) setScore((s) => s + 1);

    setTimeout(() => {
      if (idx + 1 >= TRIVIA_QUESTIONS.length) {
        setDone(true);
      } else {
        setIdx((i) => i + 1);
        setPicked(null);
      }
    }, 850);
  };

  const reset = () => {
    setIdx(0);
    setScore(0);
    setPicked(null);
    setDone(false);
  };

  if (done) {
    return (
      <div className="p-4 rounded-2xl bg-emerald-500/12 border border-emerald-400/25 text-center space-y-3">
        <Sparkles className="w-7 h-7 text-emerald-300 mx-auto" />
        <div>
          <h4 className="font-display font-semibold text-base text-[#f5efe6]">
            Score: {score} / {TRIVIA_QUESTIONS.length}
          </h4>
          <p className="text-xs text-[#b5c2bc] mt-0.5">
            {score >= 4 ? 'Certified Linnanmaa Legend! 🦊' : 'Great Kahvitauko warm-up! ☕'}
          </p>
        </div>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() =>
              onShare(`🎓 Scored ${score}/${TRIVIA_QUESTIONS.length} in Kettu’s Oulu Trivia!`)
            }
            className="flex-1 py-2 rounded-xl bg-white/10 hover:bg-white/15 text-xs font-medium text-[#f5efe6] cursor-pointer"
          >
            Share to Chat
          </button>
          <button
            type="button"
            onClick={reset}
            className="px-4 py-2 rounded-xl bg-emerald-500 text-[#052014] text-xs font-semibold cursor-pointer"
          >
            Replay
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between text-[11px] text-[#9aa6a0]">
        <span>
          Question {idx + 1} / {TRIVIA_QUESTIONS.length}
        </span>
        <span className="text-emerald-300 font-medium">Score: {score}</span>
      </div>
      <p className="text-xs font-medium text-[#f5efe6] leading-relaxed">{current.q}</p>
      <div className="space-y-1.5">
        {current.options.map((opt, i) => {
          let style = 'bg-black/25 border-white/10 text-[#dce3df] hover:border-emerald-400/40';
          if (picked !== null) {
            if (i === current.answer) {
              style = 'bg-emerald-500/25 border-emerald-400 text-emerald-100';
            } else if (i === picked) {
              style = 'bg-rose-500/25 border-rose-400 text-rose-100';
            }
          }
          return (
            <button
              key={opt}
              type="button"
              onClick={() => handlePick(i)}
              className={`w-full text-left px-3 py-2 rounded-xl border text-xs transition-all cursor-pointer ${style}`}
            >
              {opt}
            </button>
          );
        })}
      </div>
    </div>
  );
};

export const BreakGames: React.FC<BreakGamesProps> = ({ onShareScore }) => {
  const [tab, setTab] = useState<GameTab>('wordle');

  return (
    <div className="flex flex-col h-full">
      <div className="grid grid-cols-3 gap-1 p-1 rounded-xl bg-black/30 border border-white/8 mb-3">
        {(
          [
            { id: 'wordle', label: 'Wordle' },
            { id: 'memory', label: 'Memory' },
            { id: 'trivia', label: 'Trivia' },
          ] as const
        ).map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setTab(item.id)}
            className={`py-1.5 rounded-lg text-[11px] font-medium transition-all cursor-pointer ${
              tab === item.id
                ? 'bg-emerald-500/25 text-emerald-200 border border-emerald-400/35'
                : 'text-[#9aa6a0] hover:text-white'
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      <div className="flex-1 overflow-y-auto pr-0.5">
        {tab === 'wordle' && <OuluWordle onShare={onShareScore} />}
        {tab === 'memory' && <TellusMemory onShare={onShareScore} />}
        {tab === 'trivia' && <OuluTrivia onShare={onShareScore} />}
      </div>
    </div>
  );
};
