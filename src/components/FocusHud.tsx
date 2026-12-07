import React, { useState } from 'react';
import {
  Play,
  Pause,
  RotateCcw,
  Coffee,
  BookOpen,
  Gamepad2,
  ChevronDown,
  Flame,
} from 'lucide-react';
import { StudentStatus, TimerPresetId } from '../types';
import { OULU_COURSE_SUGGESTIONS, TIMER_PRESETS } from '../data/rooms';
import { formatTimer } from './TellusRoomCanvas';

interface FocusHudProps {
  status: StudentStatus;
  presetId: TimerPresetId;
  timerSeconds: number;
  timerRunning: boolean;
  focusMinutesToday: number;
  courseTag: string;
  seatLabel: string | null;
  onSelectPreset: (id: TimerPresetId) => void;
  onToggleRun: () => void;
  onReset: () => void;
  onToggleBreak: () => void;
  onChangeCourseTag: (tag: string) => void;
  onOpenGames: () => void;
}

export const FocusHud: React.FC<FocusHudProps> = ({
  status,
  presetId,
  timerSeconds,
  timerRunning,
  focusMinutesToday,
  courseTag,
  seatLabel,
  onSelectPreset,
  onToggleRun,
  onReset,
  onToggleBreak,
  onChangeCourseTag,
  onOpenGames,
}) => {
  const [editingCourse, setEditingCourse] = useState(false);

  return (
    <div className="w-full rounded-2xl bg-[#19201d]/92 backdrop-blur-xl border border-[#d8cbb8]/15 px-4 py-3 shadow-[0_16px_48px_rgba(0,0,0,0.45)] flex flex-wrap items-center justify-between gap-3">
      {/* Left: Seat & Course Tag */}
      <div className="flex items-center gap-3 min-w-[200px]">
        <div
          className={`w-10 h-10 rounded-xl flex items-center justify-center border shrink-0 ${
            status === 'break'
              ? 'bg-amber-500/15 border-amber-400/35 text-amber-300'
              : 'bg-emerald-500/15 border-emerald-400/35 text-emerald-300'
          }`}
        >
          {status === 'break' ? <Coffee className="w-5 h-5" /> : <BookOpen className="w-5 h-5" />}
        </div>

        <div className="relative">
          <div className="flex items-center gap-2">
            <span className="text-xs font-semibold text-[#f5efe6]">
              {seatLabel ? seatLabel : 'Pick any desk above'}
            </span>
            <span className="inline-flex items-center gap-1 text-[10.5px] px-1.5 py-0.5 rounded-full bg-white/8 text-emerald-300 font-medium">
              <Flame className="w-3 h-3" /> {focusMinutesToday}m today
            </span>
          </div>

          <button
            type="button"
            onClick={() => setEditingCourse((v) => !v)}
            className="mt-0.5 text-[11.5px] text-[#b8c2bc] hover:text-emerald-300 transition-colors flex items-center gap-1 cursor-pointer"
          >
            <span className="truncate max-w-[200px]">{courseTag}</span>
            <ChevronDown className="w-3 h-3 opacity-70" />
          </button>

          {editingCourse && (
            <div className="absolute bottom-full left-0 mb-2 w-64 p-2 rounded-2xl bg-[#141917] border border-white/15 shadow-2xl z-50">
              <p className="text-[10.5px] font-medium text-[#9aa6a0] px-2 py-1">
                What are you studying?
              </p>
              <input
                type="text"
                value={courseTag}
                onChange={(e) => onChangeCourseTag(e.target.value)}
                placeholder="e.g. 521286A · Machine Learning"
                className="w-full px-2.5 py-1.5 mb-1.5 rounded-lg bg-white/8 border border-white/10 text-xs text-[#f5efe6] focus:outline-none focus:border-emerald-400"
              />
              <div className="max-h-36 overflow-y-auto space-y-0.5">
                {OULU_COURSE_SUGGESTIONS.map((course) => (
                  <button
                    key={course}
                    type="button"
                    onClick={() => {
                      onChangeCourseTag(course);
                      setEditingCourse(false);
                    }}
                    className="w-full text-left px-2 py-1 rounded-lg text-[11px] text-[#d5ddd8] hover:bg-emerald-500/15 hover:text-emerald-200 transition-colors cursor-pointer"
                  >
                    {course}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Center: Live Timer + Presets */}
      <div className="flex items-center gap-3 flex-wrap">
        <div className="flex items-center gap-1 bg-black/25 p-1 rounded-xl border border-white/8">
          {TIMER_PRESETS.map((p) => (
            <button
              key={p.id}
              type="button"
              onClick={() => onSelectPreset(p.id)}
              className={`px-2.5 py-1 rounded-lg text-[11px] font-medium transition-all cursor-pointer ${
                presetId === p.id
                  ? 'bg-emerald-500/25 text-emerald-200 border border-emerald-400/35'
                  : 'text-[#9aa6a0] hover:text-[#e6ede9]'
              }`}
            >
              {p.label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <div
            className={`px-3.5 py-1.5 rounded-xl font-mono-timer text-lg font-semibold border ${
              status === 'break'
                ? 'bg-amber-950/50 border-amber-400/30 text-amber-200'
                : 'bg-[#101614] border-white/12 text-[#f8f4ec]'
            }`}
          >
            {formatTimer(timerSeconds)}
          </div>

          <button
            type="button"
            onClick={onToggleRun}
            className={`px-3.5 py-2 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer shadow-lg ${
              timerRunning
                ? 'bg-amber-500/20 hover:bg-amber-500/30 text-amber-200 border border-amber-400/35'
                : 'bg-emerald-500 hover:bg-emerald-400 text-[#052014]'
            }`}
          >
            {timerRunning ? (
              <>
                <Pause className="w-3.5 h-3.5" /> Pause
              </>
            ) : (
              <>
                <Play className="w-3.5 h-3.5" /> Focus
              </>
            )}
          </button>

          <button
            type="button"
            onClick={onReset}
            title="Reset timer"
            className="p-2 rounded-xl bg-white/6 hover:bg-white/12 text-[#c8d0cc] border border-white/10 transition-colors cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Right: Kahvitauko Break Toggle + Games Shortcut */}
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={onToggleBreak}
          className={`px-3 py-2 rounded-xl text-xs font-medium flex items-center gap-1.5 border transition-all cursor-pointer ${
            status === 'break'
              ? 'bg-emerald-500/20 border-emerald-400/40 text-emerald-200 hover:bg-emerald-500/30'
              : 'bg-amber-500/15 border-amber-400/30 text-amber-200 hover:bg-amber-500/25'
          }`}
        >
          <Coffee className="w-3.5 h-3.5" />
          {status === 'break' ? 'Back to Focus' : 'Kahvitauko Break'}
        </button>

        {status === 'break' && (
          <button
            type="button"
            onClick={onOpenGames}
            className="px-3 py-2 rounded-xl text-xs font-semibold bg-violet-500/25 hover:bg-violet-500/35 text-violet-200 border border-violet-400/35 flex items-center gap-1.5 transition-all cursor-pointer"
          >
            <Gamepad2 className="w-3.5 h-3.5" /> Play
          </button>
        )}
      </div>
    </div>
  );
};
