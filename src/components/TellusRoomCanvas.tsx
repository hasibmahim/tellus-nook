import React, { useMemo, useState } from 'react';
import { Coffee, Sparkles, VolumeX, Users, Laptop, Plus } from 'lucide-react';
import { RoomConfig, SeatLayout, StudentPresence } from '../types';
import { AvatarSvg, KettuBotSvg } from './AvatarSvg';

interface TellusRoomCanvasProps {
  room: RoomConfig;
  occupants: StudentPresence[];
  myUid: string;
  mySeatId: string | null;
  auroraLevel: number; // 1 to 4
  auroraPercent: number; // 0 to 100
  kettuQuote: string;
  onSelectSeat: (seat: SeatLayout) => void;
}

export function formatTimer(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

const SNOW_FLAKES = Array.from({ length: 22 }, (_, i) => ({
  id: i,
  left: `${(i * 4.7 + (i % 3) * 2.1) % 98}%`,
  size: (i % 3) + 2,
  duration: `${7 + (i % 6) * 2}s`,
  delay: `${(i % 7) * -1.4}s`,
  opacity: 0.35 + (i % 4) * 0.15,
}));

export const TellusRoomCanvas: React.FC<TellusRoomCanvasProps> = ({
  room,
  occupants,
  myUid,
  mySeatId,
  auroraLevel,
  auroraPercent,
  kettuQuote,
  onSelectSeat,
}) => {
  const [hoveredSeatId, setHoveredSeatId] = useState<string | null>(null);
  const [showKettuBubble, setShowKettuBubble] = useState(true);

  const seatMap = useMemo(() => {
    const map = new Map<string, StudentPresence>();
    occupants.forEach((s) => map.set(s.seatId, s));
    return map;
  }, [occupants]);

  const auroraOpacity = 0.28 + auroraLevel * 0.17;
  const auroraLabel =
    auroraLevel >= 4
      ? 'Solar Storm · Revontulet Max'
      : auroraLevel === 3
      ? 'Dancing Revontulet'
      : auroraLevel === 2
      ? 'Glowing Arctic Arc'
      : 'Kaamos Dusk';

  return (
    <div className="relative w-full h-full min-h-[520px] rounded-3xl overflow-hidden border border-[#d8cbb8]/15 shadow-[0_24px_80px_rgba(0,0,0,0.55)] select-none flex flex-col">
      {/* =========================================================
          TOP PANORAMIC OULU WINTER WINDOW (Snow + Dynamic Aurora)
         ========================================================= */}
      <div className="relative h-[138px] shrink-0 bg-gradient-to-b from-[#07101f] via-[#0c1d33] to-[#13293d] border-b-[5px] border-[#5c4835] overflow-hidden">
        {/* Stars */}
        <div
          className="absolute inset-0 opacity-60"
          style={{
            backgroundImage:
              'radial-gradient(1.2px 1.2px at 12% 24%, #fff, transparent), radial-gradient(1px 1px at 28% 16%, #e0f2fe, transparent), radial-gradient(1.5px 1.5px at 46% 32%, #fff, transparent), radial-gradient(1px 1px at 67% 18%, #bae6fd, transparent), radial-gradient(1.3px 1.3px at 84% 28%, #fff, transparent), radial-gradient(1px 1px at 92% 14%, #e0f2fe, transparent)',
          }}
        />

        {/* Dynamic Aurora Borealis Ribbons */}
        <div
          className="absolute inset-0 transition-opacity duration-1000 pointer-events-none"
          style={{ opacity: auroraOpacity }}
        >
          <div
            className="animate-aurora-1 absolute -top-6 left-[4%] right-[8%] h-28 rounded-full blur-2xl"
            style={{
              background:
                auroraLevel >= 3
                  ? 'linear-gradient(90deg, rgba(16,185,129,0.05) 0%, rgba(52,211,153,0.75) 28%, rgba(45,212,191,0.65) 55%, rgba(167,139,250,0.65) 82%, rgba(16,185,129,0.05) 100%)'
                  : 'linear-gradient(90deg, rgba(16,185,129,0.05) 0%, rgba(52,211,153,0.6) 45%, rgba(45,212,191,0.45) 75%, rgba(16,185,129,0.05) 100%)',
            }}
          />
          <div
            className="animate-aurora-2 absolute top-2 left-[14%] right-[2%] h-24 rounded-full blur-xl"
            style={{
              background:
                auroraLevel >= 4
                  ? 'linear-gradient(90deg, transparent, rgba(56,189,248,0.65) 30%, rgba(192,132,252,0.7) 65%, transparent)'
                  : 'linear-gradient(90deg, transparent, rgba(52,211,153,0.45) 45%, rgba(56,189,248,0.35) 75%, transparent)',
            }}
          />
        </div>

        {/* Falling Oulu Snow */}
        <div className="absolute inset-0 pointer-events-none overflow-hidden">
          {SNOW_FLAKES.map((flake) => (
            <span
              key={flake.id}
              className="animate-snow absolute top-0 rounded-full bg-white"
              style={{
                left: flake.left,
                width: `${flake.size}px`,
                height: `${flake.size}px`,
                animationDuration: flake.duration,
                animationDelay: flake.delay,
                opacity: flake.opacity,
              }}
            />
          ))}
        </div>

        {/* Linnanmaa Pine & Birch Silhouette outside window */}
        <svg
          className="absolute bottom-0 left-0 right-0 w-full h-14 pointer-events-none"
          viewBox="0 0 1200 70"
          preserveAspectRatio="none"
        >
          <path
            d="M0 70 L0 48 Q120 34 240 46 T480 42 T760 48 T1020 38 L1200 46 L1200 70 Z"
            fill="#162b3d"
            opacity="0.7"
          />
          {/* Snow-dusted spruce trees */}
          <path
            d="M55 70 L70 30 L85 70 Z M92 70 L104 38 L116 70 Z M295 70 L308 35 L321 70 Z M860 70 L875 26 L890 70 Z M910 70 L922 40 L934 70 Z M1105 70 L1120 32 L1135 70 Z"
            fill="#0d1e2d"
          />
          {/* Subtle Linnanmaa Campus Snow Bank */}
          <path
            d="M0 70 L0 60 Q300 52 600 60 T1200 58 L1200 70 Z"
            fill="#cbd5e1"
            opacity="0.18"
          />
        </svg>

        {/* Window mullions (Nordic wood framing) */}
        <div className="absolute inset-0 pointer-events-none grid grid-cols-4">
          <div className="border-r-4 border-[#4d3c2c]/85" />
          <div className="border-r-4 border-[#4d3c2c]/85" />
          <div className="border-r-4 border-[#4d3c2c]/85" />
          <div />
        </div>

        {/* Top-left Room Info Pill */}
        <div className="absolute top-3 left-4 flex items-center gap-2.5 z-10">
          <div className="px-3 py-1.5 rounded-xl bg-[#141a18]/80 backdrop-blur-md border border-white/10 flex items-center gap-2">
            <span
              className="w-2 h-2 rounded-full animate-pulse"
              style={{ backgroundColor: room.accentColor }}
            />
            <span className="font-display font-semibold text-sm text-[#f8f3ea]">
              {room.name}
            </span>
            <span className="text-[11px] text-[#c7bbaa] hidden sm:inline">
              · {room.finnishTag}
            </span>
          </div>
          {room.vibe === 'silent' && (
            <div className="px-2.5 py-1 rounded-xl bg-sky-950/75 backdrop-blur-md border border-sky-400/25 text-sky-200 text-[11px] font-medium flex items-center gap-1.5">
              <VolumeX className="w-3.5 h-3.5" />
              Quiet Zone
            </div>
          )}
          {room.vibe === 'collaborative' && (
            <div className="px-2.5 py-1 rounded-xl bg-violet-950/75 backdrop-blur-md border border-violet-400/25 text-violet-200 text-[11px] font-medium flex items-center gap-1.5">
              <Users className="w-3.5 h-3.5" />
              Course Tables
            </div>
          )}
        </div>

        {/* Top-right Aurora Streak Indicator */}
        <div className="absolute top-3 right-4 z-10">
          <div className="px-3 py-1.5 rounded-xl bg-[#101c22]/80 backdrop-blur-md border border-emerald-400/20 flex items-center gap-2.5">
            <Sparkles className="w-3.5 h-3.5 text-emerald-300" />
            <div className="flex flex-col">
              <div className="flex items-center gap-2">
                <span className="text-[11px] font-medium text-emerald-200">{auroraLabel}</span>
                <span className="text-[10px] font-mono-timer text-emerald-300/80">
                  Lv.{auroraLevel}
                </span>
              </div>
              <div className="w-28 h-1.5 bg-white/10 rounded-full overflow-hidden mt-0.5">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-emerald-400 via-teal-300 to-violet-400 transition-all duration-700"
                  style={{ width: `${Math.max(12, auroraPercent)}%` }}
                />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* =========================================================
          2.5D COZY NORDIC ROOM INTERIOR
         ========================================================= */}
      <div
        className="relative flex-1 overflow-hidden"
        style={{
          backgroundColor: room.floorColor,
          backgroundImage:
            'repeating-linear-gradient(90deg, rgba(255,255,255,0.022) 0px, rgba(255,255,255,0.022) 1px, transparent 1px, transparent 54px), radial-gradient(circle at 50% 45%, rgba(255,235,200,0.08), rgba(0,0,0,0.34))',
        }}
      >
        {/* Back wall wainscot / bookshelves strip */}
        <div className="absolute top-0 left-0 right-0 h-11 bg-[#2c241c]/90 border-b-2 border-[#5c4835]/80 flex items-center justify-around px-8 pointer-events-none">
          {/* Decorative Nordic Bookshelves */}
          {[0, 1, 2, 3].map((shelf) => (
            <div
              key={shelf}
              className="hidden sm:flex items-end gap-1 h-7 px-2.5 bg-[#201913] rounded-t border-x border-t border-[#5a4532]/60"
            >
              <span className="w-1.5 h-5 bg-[#c96f53] rounded-t-sm" />
              <span className="w-2 h-6 bg-[#3d7a63] rounded-t-sm" />
              <span className="w-1.5 h-4 bg-[#d6a856] rounded-t-sm" />
              <span className="w-2 h-5 bg-[#4f6d9a] rounded-t-sm" />
              <span className="w-1.5 h-6 bg-[#9b5d73] rounded-t-sm" />
              <span className="w-2 h-4 bg-[#b08968] rounded-t-sm" />
            </div>
          ))}
        </div>

        {/* Center Cozy Rug / Zone Floor Feature */}
        {room.id === 'nest' && (
          <div
            className="absolute left-1/2 top-[53%] -translate-x-1/2 -translate-y-1/2 w-[56%] h-[68%] rounded-full border-[6px] border-[#d6c7ae]/25 shadow-inner pointer-events-none flex flex-col items-center justify-center"
            style={{
              background:
                'radial-gradient(circle, rgba(71,115,101,0.52) 0%, rgba(55,92,80,0.42) 72%, rgba(45,76,66,0.28) 100%)',
            }}
          >
            <span className="font-display text-lg sm:text-xl font-semibold text-[#f5efe6]/20 tracking-wide">
              Tellus Nest
            </span>
            <span className="text-[11px] text-[#f5efe6]/18 uppercase tracking-[0.2em] mt-0.5">
              University of Oulu
            </span>
          </div>
        )}

        {room.id === 'pegasus' && (
          <div className="absolute left-1/2 top-[53%] -translate-x-1/2 -translate-y-1/2 w-[78%] h-[72%] rounded-2xl border-4 border-[#d6c7ae]/15 bg-[#244539]/40 pointer-events-none flex items-center justify-center">
            <span className="font-display text-lg text-[#f5efe6]/15 tracking-widest uppercase">
              Pegasus Reading Hall · Silent
            </span>
          </div>
        )}

        {room.id === 'frost-club' && (
          <div className="absolute inset-0 pointer-events-none">
            {/* Two collaborative wooden group table islands */}
            <div className="absolute left-[13%] top-[24%] w-[33%] h-[58%] rounded-3xl bg-[#4c4266]/35 border-2 border-violet-300/20 flex items-center justify-center">
              <span className="px-3 py-1 rounded-full bg-[#1e1b2e]/85 border border-violet-300/25 text-[11px] font-medium text-violet-200">
                ITEE &amp; CS Table
              </span>
            </div>
            <div className="absolute right-[13%] top-[24%] w-[33%] h-[58%] rounded-3xl bg-[#4c4266]/35 border-2 border-violet-300/20 flex items-center justify-center">
              <span className="px-3 py-1 rounded-full bg-[#1e1b2e]/85 border border-violet-300/25 text-[11px] font-medium text-violet-200">
                Thesis &amp; Science Table
              </span>
            </div>
          </div>
        )}

        {room.id === 'cubes' && (
          <div className="absolute inset-0 pointer-events-none flex items-center justify-center">
            <div className="w-[84%] h-[2px] bg-sky-300/15" />
          </div>
        )}

        {/* Potted Nordic Plants along bottom corners */}
        <div className="absolute bottom-2 left-3 right-3 flex justify-between pointer-events-none opacity-85">
          {[0, 1, 2, 3, 4, 5].map((p) => (
            <div key={p} className="flex items-end gap-1">
              <div className="w-4 h-4 rounded-full bg-[#2d5a42] border border-[#4a8565]/40 -mb-1" />
              <div className="w-5 h-5 rounded-full bg-[#387053] border border-[#5ba37c]/40 -ml-2.5" />
            </div>
          ))}
        </div>

        {/* =========================================================
            KETTU · TELLUS HOST BOT (Interactive NPC)
           ========================================================= */}
        <button
          type="button"
          onClick={() => setShowKettuBubble((v) => !v)}
          className="absolute left-[49%] top-[16%] -translate-x-1/2 z-20 group flex flex-col items-center cursor-pointer"
          title="Click Kettu to toggle tip"
        >
          {showKettuBubble && (
            <div className="mb-1.5 max-w-[230px] px-3 py-1.5 rounded-2xl bg-[#1c2320]/92 backdrop-blur-md border border-emerald-400/25 text-[11px] leading-snug text-[#ecfdf5] shadow-lg text-center">
              {kettuQuote}
            </div>
          )}
          <div className="animate-bob flex flex-col items-center">
            <span className="px-2 py-0.5 rounded-full bg-[#14221d]/90 border border-emerald-400/35 text-[10px] font-medium text-emerald-300 mb-0.5">
              Kettu · Tellus bot
            </span>
            <KettuBotSvg size={44} />
          </div>
        </button>

        {/* =========================================================
            INTERACTIVE SEATS & STUDENT AVATARS
           ========================================================= */}
        {room.seats.map((seat) => {
          const occupant = seatMap.get(seat.id);
          const isMine = occupant?.uid === myUid || mySeatId === seat.id;
          const isHovered = hoveredSeatId === seat.id;
          const isOccupiedByOther = Boolean(occupant && !isMine);
          const isFocus = occupant?.status === 'focus';
          const isBreak = occupant?.status === 'break';

          return (
            <div
              key={seat.id}
              style={{ left: `${seat.x}%`, top: `${seat.y}%` }}
              className="absolute -translate-x-1/2 -translate-y-1/2 z-10"
              onMouseEnter={() => setHoveredSeatId(seat.id)}
              onMouseLeave={() => setHoveredSeatId(null)}
            >
              <button
                type="button"
                disabled={isOccupiedByOther}
                onClick={() => !isOccupiedByOther && onSelectSeat(seat)}
                className={`relative group flex flex-col items-center transition-transform duration-200 ${
                  isOccupiedByOther
                    ? 'cursor-default'
                    : 'cursor-pointer hover:scale-105 active:scale-95'
                }`}
              >
                {/* Acoustic Glass Pod Frame (Tellus Cubes) */}
                {seat.style === 'pod' && (
                  <div
                    className={`absolute -inset-3 rounded-2xl border-2 pointer-events-none transition-colors ${
                      isMine
                        ? 'border-emerald-400/70 bg-emerald-500/10 shadow-[0_0_25px_rgba(52,211,153,0.18)]'
                        : occupant
                        ? 'border-sky-300/30 bg-sky-900/20'
                        : 'border-white/15 bg-white/[0.03] group-hover:border-emerald-300/50'
                    }`}
                  />
                )}

                {/* Live Timer / Status Pill above occupied seat */}
                {occupant ? (
                  <div className="flex flex-col items-center mb-0.5 z-20">
                    <div
                      className={`px-2 py-0.5 rounded-md text-[10.5px] font-mono-timer font-semibold shadow-md flex items-center gap-1 ${
                        isBreak
                          ? 'bg-amber-950/95 text-amber-200 border border-amber-400/40'
                          : isMine
                          ? 'bg-emerald-950/95 text-emerald-200 border border-emerald-400/60'
                          : 'bg-[#171c1a]/95 text-[#f5efe6] border border-white/15'
                      }`}
                    >
                      {isBreak ? (
                        <>
                          <Coffee className="w-2.5 h-2.5 text-amber-300" />
                          <span>on a break</span>
                        </>
                      ) : (
                        <>
                          <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                          <span>{formatTimer(occupant.timerSeconds)}</span>
                        </>
                      )}
                    </div>
                    <span
                      className={`mt-0.5 px-2 py-0.2 rounded-full text-[10px] font-medium ${
                        isMine
                          ? 'bg-emerald-500 text-[#071a12] font-semibold shadow'
                          : 'bg-[#2a241d]/90 text-[#e7decb]'
                      }`}
                    >
                      {occupant.name} {isMine ? '(You)' : ''}
                    </span>
                  </div>
                ) : (
                  <div className="h-[34px] flex items-end mb-0.5">
                    <span className="opacity-0 group-hover:opacity-100 transition-opacity px-2 py-0.5 rounded-full bg-emerald-500/90 text-[#062016] text-[10px] font-semibold flex items-center gap-1 shadow">
                      <Plus className="w-2.5 h-2.5" /> Sit here
                    </span>
                  </div>
                )}

                {/* Avatar or Empty Seat Indicator */}
                <div className="relative flex items-end justify-center h-[48px] w-[62px]">
                  {occupant ? (
                    <div className={isFocus ? 'animate-bob' : ''}>
                      <AvatarSvg
                        avatar={occupant.avatar}
                        status={occupant.status}
                        size={52}
                      />
                    </div>
                  ) : (
                    <div className="w-9 h-7 rounded-t-xl border border-dashed border-[#e2d5be]/25 bg-[#2a2219]/40 group-hover:border-emerald-400/60 group-hover:bg-emerald-500/10 transition-colors" />
                  )}
                </div>

                {/* 2.5D Desk / Beanbag Surface */}
                {seat.style === 'beanbag' ? (
                  <div className="relative -mt-3 flex flex-col items-center">
                    <div
                      className={`w-[86px] h-[26px] rounded-full border-2 shadow-lg transition-all ${
                        isMine
                          ? 'bg-[#3b6e5c] border-emerald-300/70'
                          : 'bg-[#7c4d3a] border-[#a97155]/60'
                      }`}
                    />
                    <span className="text-[9.5px] text-[#e7decb]/65 mt-0.5">{seat.label}</span>
                  </div>
                ) : (
                  <div className="relative -mt-2.5 flex flex-col items-center">
                    {/* Desk Top */}
                    <div
                      className={`relative w-[96px] h-[24px] rounded-lg border shadow-[0_8px_18px_rgba(0,0,0,0.45)] flex items-center justify-between px-2.5 transition-all ${
                        isMine
                          ? 'bg-gradient-to-b from-[#a87c52] to-[#875f3b] border-emerald-300/70 ring-2 ring-emerald-400/35'
                          : 'bg-gradient-to-b from-[#9c724b] to-[#7a5636] border-[#c49a6c]/45 group-hover:border-emerald-300/60'
                      }`}
                    >
                      {/* Laptop on desk */}
                      <div className="flex items-center">
                        {occupant ? (
                          <div className="relative flex items-center justify-center w-7 h-4 rounded-sm bg-[#cbd5e1] border border-[#64748b] shadow-sm">
                            <Laptop className="w-3 h-3 text-[#334155]" />
                            {isFocus && (
                              <span className="absolute -top-0.5 -right-0.5 w-1.5 h-1.5 rounded-full bg-sky-300 shadow-[0_0_6px_#38bdf8]" />
                            )}
                          </div>
                        ) : (
                          <div className="w-6 h-3 rounded-sm bg-black/15" />
                        )}
                      </div>

                      {/* Coffee Mug when on break */}
                      {isBreak && (
                        <div className="relative flex items-center justify-center">
                          <span className="animate-steam absolute -top-2.5 text-[9px] text-amber-200/80">
                            ~
                          </span>
                          <div className="w-3 h-3 rounded-b-sm bg-[#fef3c7] border border-amber-700/40" />
                        </div>
                      )}

                      {/* Iconic Green Banker's Lamp */}
                      <div className="relative flex flex-col items-center">
                        {/* Warm Lamp Glow */}
                        {occupant && (
                          <div
                            className={`animate-lamp absolute -inset-3 rounded-full blur-md pointer-events-none ${
                              isBreak ? 'bg-amber-400/35' : 'bg-emerald-400/35'
                            }`}
                          />
                        )}
                        <div
                          className={`w-4 h-2 rounded-t-full border ${
                            occupant
                              ? isBreak
                                ? 'bg-amber-400 border-amber-200'
                                : 'bg-emerald-500 border-emerald-200'
                              : 'bg-[#2a4a3c] border-[#4b7563]'
                          }`}
                        />
                        <div className="w-1 h-2 bg-[#d4af37]" />
                      </div>
                    </div>
                    {/* Desk Legs */}
                    <div className="w-[84px] flex justify-between px-1">
                      <div className="w-1.5 h-2.5 bg-[#5a3d24] rounded-b-sm" />
                      <div className="w-1.5 h-2.5 bg-[#5a3d24] rounded-b-sm" />
                    </div>
                  </div>
                )}
              </button>

              {/* Rich Hover Tooltip Card */}
              {isHovered && occupant && (
                <div className="pointer-events-none absolute left-1/2 -top-2 -translate-x-1/2 -translate-y-full z-40 w-52 p-3 rounded-2xl bg-[#141917]/95 backdrop-blur-xl border border-white/15 shadow-2xl text-left">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-semibold text-xs text-[#f8f3ea] truncate">
                      {occupant.name}
                    </span>
                    <span
                      className={`text-[10px] px-1.5 py-0.5 rounded-full font-medium ${
                        isBreak
                          ? 'bg-amber-500/20 text-amber-300'
                          : 'bg-emerald-500/20 text-emerald-300'
                      }`}
                    >
                      {isBreak ? 'Kahvitauko' : 'Focusing'}
                    </span>
                  </div>
                  <p className="text-[11px] text-[#a9b3ae] mt-1 truncate">{occupant.faculty}</p>
                  <div className="mt-1.5 px-2 py-1 rounded-lg bg-white/5 border border-white/8 text-[10.5px] text-emerald-200 truncate">
                    📚 {occupant.courseTag}
                  </div>
                  <div className="mt-1.5 text-[10px] text-[#9aa49f]">
                    Today’s focus: <strong className="text-[#f5efe6]">{occupant.focusMinutesToday} min</strong>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};
