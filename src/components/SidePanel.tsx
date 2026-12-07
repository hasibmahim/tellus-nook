import React, { useEffect, useRef, useState } from 'react';
import {
  MessageSquare,
  Gamepad2,
  Volume2,
  MapPin,
  Send,
  Wind,
  Coffee,
  Music,
  VolumeX,
} from 'lucide-react';
import { ChatMessage, PulseLevel, RoomConfig, TellusPulseReport } from '../types';
import { ambientAudio, SoundChannel } from '../services/ambientAudio';
import { BreakGames } from './BreakGames';

export type SideTab = 'chat' | 'games' | 'sound' | 'pulse';

interface SidePanelProps {
  activeTab: SideTab;
  onChangeTab: (tab: SideTab) => void;
  room: RoomConfig;
  messages: ChatMessage[];
  myUid: string;
  pulse: TellusPulseReport;
  onSendMessage: (text: string) => void;
  onReportPulse: (level: PulseLevel) => void;
}

const QUICK_REACTIONS = ['👏', '☕', '🔥', '❄️', '📚'];

export const SidePanel: React.FC<SidePanelProps> = ({
  activeTab,
  onChangeTab,
  room,
  messages,
  myUid,
  pulse,
  onSendMessage,
  onReportPulse,
}) => {
  const [draft, setDraft] = useState('');
  const [volumes, setVolumes] = useState<Record<SoundChannel, number>>(() =>
    ambientAudio.getVolumes()
  );
  const chatEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages.length, activeTab]);

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = draft.trim();
    if (!trimmed) return;
    onSendMessage(trimmed);
    setDraft('');
  };

  const updateVolume = (channel: SoundChannel, value: number) => {
    ambientAudio.setChannelVolume(channel, value);
    setVolumes(ambientAudio.getVolumes());
  };

  const pulseMeta = {
    open: { label: 'Seats Open at Real Tellus', dot: 'bg-emerald-400', text: 'text-emerald-300' },
    busy: { label: 'Getting Busy at Linnanmaa', dot: 'bg-amber-400', text: 'text-amber-300' },
    full: { label: 'Real Tellus is Packed!', dot: 'bg-rose-400', text: 'text-rose-300' },
  }[pulse.level];

  return (
    <aside className="w-full lg:w-[340px] shrink-0 rounded-3xl bg-[#19201d]/90 backdrop-blur-xl border border-[#d8cbb8]/15 shadow-[0_20px_60px_rgba(0,0,0,0.45)] flex flex-col overflow-hidden h-[560px] lg:h-auto">
      {/* Tab Bar */}
      <div className="grid grid-cols-4 gap-1 p-2 border-b border-white/10 bg-black/20">
        {(
          [
            { id: 'chat', label: 'Chat', Icon: MessageSquare },
            { id: 'games', label: 'Games', Icon: Gamepad2 },
            { id: 'sound', label: 'Sound', Icon: Volume2 },
            { id: 'pulse', label: 'Tellus', Icon: MapPin },
          ] as const
        ).map(({ id, label, Icon }) => (
          <button
            key={id}
            type="button"
            onClick={() => onChangeTab(id)}
            className={`py-2 rounded-xl text-[11px] font-medium flex flex-col items-center gap-1 transition-all cursor-pointer ${
              activeTab === id
                ? 'bg-emerald-500/20 text-emerald-200 border border-emerald-400/35'
                : 'text-[#9aa6a0] hover:text-[#e6ede9] hover:bg-white/5'
            }`}
          >
            <Icon className="w-3.5 h-3.5" />
            <span>{label}</span>
          </button>
        ))}
      </div>

      {/* Tab Body */}
      <div className="flex-1 p-3.5 flex flex-col min-h-0">
        {/* ================= CHAT TAB ================= */}
        {activeTab === 'chat' && (
          <div className="flex flex-col h-full min-h-0">
            {room.vibe === 'silent' && (
              <div className="mb-2.5 px-3 py-2 rounded-xl bg-sky-950/50 border border-sky-400/20 text-[11px] text-sky-200 flex items-center gap-2">
                <VolumeX className="w-3.5 h-3.5 shrink-0" />
                <span>Silent hall etiquette — keep messages brief &amp; encouraging.</span>
              </div>
            )}

            <div className="flex-1 overflow-y-auto space-y-2.5 pr-1">
              {messages.map((msg) => {
                const isMe = msg.uid === myUid;
                return (
                  <div
                    key={msg.id}
                    className={`flex flex-col ${isMe ? 'items-end' : 'items-start'}`}
                  >
                    <span className="text-[10px] text-[#8f9b95] px-1 mb-0.5">
                      {msg.senderName}
                    </span>
                    <div
                      className={`max-w-[88%] px-3 py-2 rounded-2xl text-xs leading-relaxed ${
                        msg.isBot
                          ? 'bg-emerald-950/60 border border-emerald-400/25 text-emerald-100'
                          : isMe
                          ? 'bg-emerald-500/25 border border-emerald-400/35 text-[#f4faf6]'
                          : 'bg-white/7 border border-white/10 text-[#e4ebe7]'
                      }`}
                    >
                      {msg.text}
                    </div>
                  </div>
                );
              })}
              <div ref={chatEndRef} />
            </div>

            {/* Quick Study Reactions */}
            <div className="flex items-center gap-1.5 pt-2.5 pb-1.5">
              {QUICK_REACTIONS.map((emoji) => (
                <button
                  key={emoji}
                  type="button"
                  onClick={() => onSendMessage(emoji)}
                  className="px-2 py-1 rounded-lg bg-white/6 hover:bg-white/14 text-xs transition-transform active:scale-90 cursor-pointer"
                >
                  {emoji}
                </button>
              ))}
            </div>

            <form onSubmit={handleSend} className="flex gap-1.5 pt-1">
              <input
                type="text"
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                placeholder={`Message ${room.name}...`}
                className="flex-1 px-3 py-2 rounded-xl bg-black/30 border border-white/12 text-xs text-[#f5efe6] placeholder:text-[#7c8782] focus:outline-none focus:border-emerald-400"
              />
              <button
                type="submit"
                className="px-3 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-[#052014] transition-colors cursor-pointer"
                title="Send"
              >
                <Send className="w-3.5 h-3.5" />
              </button>
            </form>
          </div>
        )}

        {/* ================= GAMES TAB ================= */}
        {activeTab === 'games' && (
          <BreakGames
            onShareScore={(text) => {
              onSendMessage(text);
              onChangeTab('chat');
            }}
          />
        )}

        {/* ================= SOUND TAB ================= */}
        {activeTab === 'sound' && (
          <div className="space-y-3.5">
            <div>
              <h4 className="text-xs font-semibold text-[#f5efe6]">Nordic Ambient Soundscape</h4>
              <p className="text-[11px] text-[#9aa6a0] mt-0.5">
                Synthesized locally in your browser — zero lag or ads.
              </p>
            </div>

            {(
              [
                {
                  id: 'wind' as const,
                  title: 'Oulu Winter Wind',
                  desc: 'Soft snow breeze outside Linnanmaa',
                  Icon: Wind,
                },
                {
                  id: 'murmur' as const,
                  title: 'Tellus Cafe Murmur',
                  desc: 'Warm low acoustic library hum',
                  Icon: Coffee,
                },
                {
                  id: 'lofi' as const,
                  title: 'Nordic Focus Pad',
                  desc: 'Gentle Fmaj7 ambient synth drone',
                  Icon: Music,
                },
              ] as const
            ).map(({ id, title, desc, Icon }) => (
              <div
                key={id}
                className="p-3 rounded-2xl bg-black/25 border border-white/10 space-y-2"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="w-7 h-7 rounded-lg bg-emerald-500/15 text-emerald-300 flex items-center justify-center">
                      <Icon className="w-3.5 h-3.5" />
                    </div>
                    <div>
                      <p className="text-xs font-medium text-[#f5efe6]">{title}</p>
                      <p className="text-[10.5px] text-[#8f9b95]">{desc}</p>
                    </div>
                  </div>
                  <span className="text-[11px] font-mono-timer text-emerald-300">
                    {Math.round(volumes[id] * 100)}%
                  </span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={100}
                  value={Math.round(volumes[id] * 100)}
                  onChange={(e) => updateVolume(id, Number(e.target.value) / 100)}
                  className="w-full accent-emerald-400 cursor-pointer"
                />
              </div>
            ))}
          </div>
        )}

        {/* ================= LIVE TELLUS PULSE TAB ================= */}
        {activeTab === 'pulse' && (
          <div className="space-y-3.5">
            <div>
              <h4 className="text-xs font-semibold text-[#f5efe6]">
                Physical Tellus Seat Pulse
              </h4>
              <p className="text-[11px] text-[#9aa6a0] mt-0.5">
                Crowdsourced by Oulu students at Linnanmaa campus right now.
              </p>
            </div>

            <div className="p-3.5 rounded-2xl bg-black/30 border border-white/10 space-y-2">
              <div className="flex items-center gap-2">
                <span className={`w-2.5 h-2.5 rounded-full animate-pulse ${pulseMeta.dot}`} />
                <span className={`text-xs font-semibold ${pulseMeta.text}`}>
                  {pulseMeta.label}
                </span>
              </div>
              <p className="text-[11px] text-[#9aa6a0]">
                Last updated by <strong className="text-[#e6ede9]">{pulse.updatedBy}</strong> ·{' '}
                {Math.max(1, Math.round((Date.now() - pulse.updatedAt) / 60000))}m ago
              </p>

              <div className="grid grid-cols-3 gap-1.5 pt-2 text-center">
                <div className="p-2 rounded-xl bg-emerald-500/10 border border-emerald-400/20">
                  <div className="text-sm font-mono-timer font-semibold text-emerald-300">
                    {pulse.votes.open}
                  </div>
                  <div className="text-[10px] text-[#a7b5ae]">Open</div>
                </div>
                <div className="p-2 rounded-xl bg-amber-500/10 border border-amber-400/20">
                  <div className="text-sm font-mono-timer font-semibold text-amber-300">
                    {pulse.votes.busy}
                  </div>
                  <div className="text-[10px] text-[#a7b5ae]">Busy</div>
                </div>
                <div className="p-2 rounded-xl bg-rose-500/10 border border-rose-400/20">
                  <div className="text-sm font-mono-timer font-semibold text-rose-300">
                    {pulse.votes.full}
                  </div>
                  <div className="text-[10px] text-[#a7b5ae]">Full</div>
                </div>
              </div>
            </div>

            <div className="space-y-1.5">
              <p className="text-[11px] font-medium text-[#c5d0ca]">
                Are you at Tellus Linnanmaa right now? Report status:
              </p>
              <div className="grid grid-cols-3 gap-1.5">
                <button
                  type="button"
                  onClick={() => onReportPulse('open')}
                  className="py-2 rounded-xl bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-400/30 text-emerald-200 text-xs font-medium cursor-pointer"
                >
                  🟢 Open
                </button>
                <button
                  type="button"
                  onClick={() => onReportPulse('busy')}
                  className="py-2 rounded-xl bg-amber-500/15 hover:bg-amber-500/25 border border-amber-400/30 text-amber-200 text-xs font-medium cursor-pointer"
                >
                  🟡 Busy
                </button>
                <button
                  type="button"
                  onClick={() => onReportPulse('full')}
                  className="py-2 rounded-xl bg-rose-500/15 hover:bg-rose-500/25 border border-rose-400/30 text-rose-200 text-xs font-medium cursor-pointer"
                >
                  🔴 Full
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </aside>
  );
};
