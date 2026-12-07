import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Sparkles, Users, SlidersHorizontal, Wifi, FlaskConical } from 'lucide-react';
import {
  ChatMessage,
  PulseLevel,
  RoomId,
  SeatLayout,
  StudentPresence,
  StudentStatus,
  TellusPulseReport,
  TimerPresetId,
  UserProfile,
} from './types';
import { ROOM_LIST, TELLUS_ROOMS, TIMER_PRESETS } from './data/rooms';
import { INITIAL_DEMO_MESSAGES, INITIAL_DEMO_STUDENTS, KETTU_QUOTES } from './data/mockStudents';
import {
  claimFirebaseSeat,
  completeOuluMagicLinkIfPresent,
  isFirebaseConfigured,
  reportFirebasePulse,
  sendFirebaseMessage,
  subscribeAuth,
  subscribeFirebaseMessages,
  subscribeFirebasePulse,
  subscribeFirebaseSeats,
} from './services/firebase';
import { ambientAudio } from './services/ambientAudio';
import { TellusRoomCanvas } from './components/TellusRoomCanvas';
import { FocusHud } from './components/FocusHud';
import { SidePanel, SideTab } from './components/SidePanel';
import { OnboardingModal } from './components/OnboardingModal';
import { AvatarSvg } from './components/AvatarSvg';

const STORAGE_PROFILE_KEY = 'tellus_nook_profile_v1';

const DEFAULT_PULSE: TellusPulseReport = {
  level: 'full',
  updatedAt: Date.now() - 1000 * 60 * 6,
  updatedBy: 'Mikko (Linnanmaa)',
  votes: { open: 2, busy: 7, full: 14 },
};

function loadSavedProfile(): UserProfile | null {
  try {
    const raw = window.localStorage.getItem(STORAGE_PROFILE_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as UserProfile;
  } catch {
    return null;
  }
}

export function App() {
  const [profile, setProfile] = useState<UserProfile | null>(loadSavedProfile);
  const [showOnboarding, setShowOnboarding] = useState<boolean>(() => !loadSavedProfile());

  const [activeRoomId, setActiveRoomId] = useState<RoomId>('nest');
  const [mySeatId, setMySeatId] = useState<string | null>('nest-5');
  const [mySeatRoomId, setMySeatRoomId] = useState<RoomId>('nest');

  // Focus Timer State
  const [presetId, setPresetId] = useState<TimerPresetId>('pomodoro');
  const [status, setStatus] = useState<StudentStatus>('focus');
  const [timerSeconds, setTimerSeconds] = useState<number>(25 * 60);
  const [timerRunning, setTimerRunning] = useState<boolean>(true);
  const [focusMinutesToday, setFocusMinutesToday] = useState<number>(25);

  // Room Peers, Chat, Pulse, UI State
  const [peers, setPeers] = useState<StudentPresence[]>(() =>
    isFirebaseConfigured ? [] : INITIAL_DEMO_STUDENTS
  );
  const [messages, setMessages] = useState<ChatMessage[]>(() =>
    isFirebaseConfigured ? [] : INITIAL_DEMO_MESSAGES
  );
  const [pulse, setPulse] = useState<TellusPulseReport>(DEFAULT_PULSE);
  const [sideTab, setSideTab] = useState<SideTab>('chat');
  const [kettuQuoteIdx, setKettuQuoteIdx] = useState(0);
  const [toast, setToast] = useState<string | null>(null);

  const prevSeatRef = useRef<{ roomId: RoomId; seatId: string } | null>(null);
  const broadcastRef = useRef<BroadcastChannel | null>(null);

  const activeRoom = TELLUS_ROOMS[activeRoomId];
  const currentPreset = TIMER_PRESETS.find((p) => p.id === presetId) || TIMER_PRESETS[0];

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast((curr) => (curr === msg ? null : curr)), 3600);
  };

  // ============================================================
  // Firebase Auth & Realtime Subscriptions (when configured)
  // ============================================================
  useEffect(() => {
    if (!isFirebaseConfigured) return;

    completeOuluMagicLinkIfPresent().catch(() => {});

    const unsubAuth = subscribeAuth((user) => {
      if (user?.email) {
        setProfile((prev) => {
          const next: UserProfile = prev
            ? { ...prev, uid: user.uid, email: user.email!, authMode: 'firebase' }
            : {
                uid: user.uid,
                name: user.email!.split('@')[0].split('.')[0],
                email: user.email!,
                faculty: 'ITEE (Computer Science & EE)',
                courseTag: '521286A · Machine Learning',
                avatar: {
                  skinTone: '#f2c9a5',
                  hairColor: '#1c1917',
                  hairStyle: 'short',
                  outfitColor: '#2d6a4f',
                  glasses: false,
                  accessory: 'headphones',
                },
                authMode: 'firebase',
              };
          window.localStorage.setItem(STORAGE_PROFILE_KEY, JSON.stringify(next));
          return next;
        });
        setShowOnboarding(false);
      }
    });

    const unsubSeats = subscribeFirebaseSeats((allSeats) => {
      setPeers(allSeats);
    });

    const unsubPulse = subscribeFirebasePulse((remotePulse) => {
      setPulse(remotePulse);
    });

    return () => {
      unsubAuth();
      unsubSeats();
      unsubPulse();
    };
  }, []);

  useEffect(() => {
    if (!isFirebaseConfigured) return;
    return subscribeFirebaseMessages(activeRoomId, (roomMsgs) => {
      setMessages(roomMsgs);
    });
  }, [activeRoomId]);

  // ============================================================
  // Cross-tab BroadcastChannel sync for Demo Mode
  // ============================================================
  useEffect(() => {
    if (isFirebaseConfigured || typeof BroadcastChannel === 'undefined') return;
    const bc = new BroadcastChannel('tellus_nook_demo_sync');
    broadcastRef.current = bc;
    bc.onmessage = (ev) => {
      const payload = ev.data as
        | { type: 'chat'; msg: ChatMessage }
        | { type: 'pulse'; pulse: TellusPulseReport };
      if (payload?.type === 'chat') {
        setMessages((prev) =>
          prev.some((m) => m.id === payload.msg.id) ? prev : [...prev, payload.msg]
        );
      } else if (payload?.type === 'pulse') {
        setPulse(payload.pulse);
      }
    };
    return () => bc.close();
  }, []);

  // ============================================================
  // Kettu Bot rotating tips
  // ============================================================
  useEffect(() => {
    const id = window.setInterval(() => {
      setKettuQuoteIdx((i) => (i + 1) % KETTU_QUOTES.length);
    }, 14000);
    return () => window.clearInterval(id);
  }, []);

  // ============================================================
  // 1-second Ticker: Own Timer + Simulated Demo Peers
  // ============================================================
  useEffect(() => {
    const id = window.setInterval(() => {
      // Tick own timer
      if (profile && mySeatId && timerRunning) {
        setTimerSeconds((prev) => {
          if (currentPreset.mode === 'stopwatch' && status === 'focus') {
            if ((prev + 1) % 60 === 0) {
              setFocusMinutesToday((m) => m + 1);
            }
            return prev + 1;
          }

          if (prev <= 1) {
            // Session finished!
            ambientAudio.playChime();
            if (status === 'focus') {
              const earned = currentPreset.focusMin || 25;
              setFocusMinutesToday((m) => m + earned);
              setStatus('break');
              showToast(`🎉 Focus sprint complete! +${earned}m added to Oulu Aurora. Time for Kahvitauko!`);
              setMessages((prevMsgs) => [
                ...prevMsgs,
                {
                  id: `bot-${Date.now()}`,
                  roomId: mySeatRoomId,
                  uid: 'kettu-bot',
                  senderName: 'Kettu · Tellus Host',
                  text: `✨ ${profile.name} just completed a ${earned}-minute focus block! The Aurora grew brighter!`,
                  timestamp: Date.now(),
                  isBot: true,
                  type: 'milestone',
                },
              ]);
              return currentPreset.breakMin * 60;
            } else {
              setStatus('focus');
              showToast('☕ Kahvitauko complete! Ready for the next focus sprint.');
              return (currentPreset.focusMin || 25) * 60;
            }
          }
          return prev - 1;
        });
      }

      // Tick demo peers realistically
      if (!isFirebaseConfigured) {
        setPeers((prev) =>
          prev.map((p) => {
            if (!p.timerRunning) return p;
            if (p.timerSeconds <= 1) {
              const nextStatus: StudentStatus = p.status === 'focus' ? 'break' : 'focus';
              return {
                ...p,
                status: nextStatus,
                timerSeconds: nextStatus === 'break' ? 5 * 60 : 25 * 60,
                focusMinutesToday:
                  p.status === 'focus' ? p.focusMinutesToday + 25 : p.focusMinutesToday,
              };
            }
            return { ...p, timerSeconds: p.timerSeconds - 1 };
          })
        );
      }
    }, 1000);

    return () => window.clearInterval(id);
  }, [profile, mySeatId, timerRunning, status, currentPreset, mySeatRoomId]);

  // ============================================================
  // Build My Presence Object & Sync to Firebase when configured
  // ============================================================
  const myPresence: StudentPresence | null = useMemo(() => {
    if (!profile || !mySeatId) return null;
    return {
      uid: profile.uid,
      name: profile.name,
      email: profile.email,
      faculty: profile.faculty,
      courseTag: profile.courseTag,
      seatId: mySeatId,
      roomId: mySeatRoomId,
      status,
      timerSeconds,
      timerMode: currentPreset.mode,
      timerRunning,
      focusMinutesToday,
      avatar: profile.avatar,
      isMe: true,
      lastUpdated: Date.now(),
    };
  }, [
    profile,
    mySeatId,
    mySeatRoomId,
    status,
    timerSeconds,
    currentPreset.mode,
    timerRunning,
    focusMinutesToday,
  ]);

  // Sync seat updates to Firebase every time seat/status/course changes (and every 15s)
  useEffect(() => {
    if (!isFirebaseConfigured || !myPresence) return;
    claimFirebaseSeat(myPresence, prevSeatRef.current).catch(() => {});
    prevSeatRef.current = { roomId: myPresence.roomId, seatId: myPresence.seatId };
  }, [
    myPresence?.roomId,
    myPresence?.seatId,
    myPresence?.status,
    myPresence?.courseTag,
    myPresence?.timerRunning,
    myPresence?.focusMinutesToday,
  ]);

  // Combined occupants across all rooms
  const allOccupants = useMemo(() => {
    const filteredPeers = peers.filter((p) => p.uid !== profile?.uid);
    return myPresence ? [...filteredPeers, myPresence] : filteredPeers;
  }, [peers, myPresence, profile?.uid]);

  const activeRoomOccupants = useMemo(
    () => allOccupants.filter((o) => o.roomId === activeRoomId),
    [allOccupants, activeRoomId]
  );

  // Collective Aurora Level (driven by total focus minutes in active room)
  const roomFocusTotal = useMemo(
    () => activeRoomOccupants.reduce((acc, o) => acc + o.focusMinutesToday, 0),
    [activeRoomOccupants]
  );
  const auroraLevel =
    roomFocusTotal >= 520 ? 4 : roomFocusTotal >= 340 ? 3 : roomFocusTotal >= 180 ? 2 : 1;
  const auroraPercent = Math.min(100, Math.round((roomFocusTotal / 560) * 100));

  const activeRoomMessages = useMemo(
    () => messages.filter((m) => m.roomId === activeRoomId),
    [messages, activeRoomId]
  );

  const mySeatLabel = useMemo(() => {
    if (!mySeatId) return null;
    const roomCfg = TELLUS_ROOMS[mySeatRoomId];
    const seat = roomCfg.seats.find((s) => s.id === mySeatId);
    return seat ? `${roomCfg.name} · ${seat.label}` : null;
  }, [mySeatId, mySeatRoomId]);

  // ============================================================
  // Handlers
  // ============================================================
  const handleSelectSeat = (seat: SeatLayout) => {
    setMySeatRoomId(activeRoomId);
    setMySeatId(seat.id);
    showToast(`Seated at ${activeRoom.name} · ${seat.label}`);
  };

  const handleSelectPreset = (id: TimerPresetId) => {
    const next = TIMER_PRESETS.find((p) => p.id === id);
    if (!next) return;
    setPresetId(id);
    setStatus('focus');
    setTimerSeconds(next.mode === 'stopwatch' ? 0 : next.focusMin * 60);
    setTimerRunning(true);
  };

  const handleToggleBreak = () => {
    if (status === 'break') {
      setStatus('focus');
      setTimerSeconds(currentPreset.mode === 'stopwatch' ? 0 : currentPreset.focusMin * 60);
      setTimerRunning(true);
    } else {
      setStatus('break');
      setTimerSeconds(currentPreset.breakMin * 60);
      setTimerRunning(true);
      showToast('☕ Kahvitauko started! Chat or play a quick break game.');
    }
  };

  const handleSendMessage = (text: string) => {
    if (!profile) return;
    const newMsg: ChatMessage = {
      id: `msg-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      roomId: activeRoomId,
      uid: profile.uid,
      senderName: profile.name,
      text,
      timestamp: Date.now(),
      type: 'chat',
    };
    if (isFirebaseConfigured) {
      sendFirebaseMessage(newMsg).catch(() => {});
    } else {
      setMessages((prev) => [...prev, newMsg]);
      broadcastRef.current?.postMessage({ type: 'chat', msg: newMsg });
    }
  };

  const handleReportPulse = (level: PulseLevel) => {
    const reporter = profile?.name || 'Oulu Student';
    const nextPulse: TellusPulseReport = {
      level,
      updatedAt: Date.now(),
      updatedBy: reporter,
      votes: { ...pulse.votes, [level]: (pulse.votes[level] || 0) + 1 },
    };
    setPulse(nextPulse);
    showToast('Thanks for updating live Tellus Linnanmaa seat status!');
    if (isFirebaseConfigured) {
      reportFirebasePulse(level, reporter, pulse).catch(() => {});
    } else {
      broadcastRef.current?.postMessage({ type: 'pulse', pulse: nextPulse });
    }
  };

  const handleSaveProfile = (nextProfile: UserProfile) => {
    setProfile(nextProfile);
    window.localStorage.setItem(STORAGE_PROFILE_KEY, JSON.stringify(nextProfile));
    setShowOnboarding(false);
    showToast(`Tervetuloa, ${nextProfile.name}! Pick any desk or start focusing.`);
  };

  const handleChangeCourseTag = (tag: string) => {
    if (!profile) return;
    const updated = { ...profile, courseTag: tag };
    setProfile(updated);
    window.localStorage.setItem(STORAGE_PROFILE_KEY, JSON.stringify(updated));
  };

  return (
    <div className="min-h-screen bg-[#151a18] text-[#f5f0e6] flex flex-col">
      {/* =========================================================
          TOP NAVIGATION BAR
         ========================================================= */}
      <header className="sticky top-0 z-30 border-b border-white/10 bg-[#141917]/90 backdrop-blur-xl px-4 lg:px-6 py-2.5">
        <div className="max-w-[1440px] mx-auto flex flex-wrap items-center justify-between gap-3">
          {/* Brand */}
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-emerald-400 to-teal-600 flex items-center justify-center shadow-lg shadow-emerald-950/50 text-[#041f14]">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="font-display text-lg font-semibold leading-none tracking-tight text-[#f8f3ea]">
                  Tellus Nook
                </h1>
                <span className="text-[10px] font-medium px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-300 border border-emerald-400/25">
                  University of Oulu
                </span>
              </div>
              <p className="text-[11px] text-[#95a39c] mt-0.5">
                Virtual Tellus Innovation Arena · {allOccupants.length} students studying now
              </p>
            </div>
          </div>

          {/* 4 Authentic Tellus Rooms Switcher */}
          <nav className="flex items-center gap-1.5 overflow-x-auto py-0.5">
            {ROOM_LIST.map((r) => {
              const count = allOccupants.filter((o) => o.roomId === r.id).length;
              const isSelected = r.id === activeRoomId;
              return (
                <button
                  key={r.id}
                  type="button"
                  onClick={() => setActiveRoomId(r.id)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-medium flex items-center gap-2 transition-all shrink-0 cursor-pointer border ${
                    isSelected
                      ? 'bg-emerald-500/20 text-emerald-100 border-emerald-400/45 shadow-sm'
                      : 'bg-white/5 text-[#b5c2bc] border-white/8 hover:bg-white/10 hover:text-white'
                  }`}
                >
                  <span>{r.name}</span>
                  <span
                    className={`text-[10px] font-mono-timer px-1.5 py-0.2 rounded-full ${
                      isSelected ? 'bg-emerald-400/25 text-emerald-200' : 'bg-black/30 text-[#9aa6a0]'
                    }`}
                  >
                    {count}/{r.seats.length}
                  </span>
                </button>
              );
            })}
          </nav>

          {/* Right: Mode Badge + User Profile Button */}
          <div className="flex items-center gap-2.5">
            <div
              className={`hidden md:flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] border ${
                isFirebaseConfigured
                  ? 'bg-emerald-500/12 border-emerald-400/30 text-emerald-300'
                  : 'bg-amber-500/10 border-amber-400/25 text-amber-200'
              }`}
              title={
                isFirebaseConfigured
                  ? 'Connected to live Firebase Realtime Database'
                  : 'Demo Mode with simulated Oulu students & local cross-tab sync'
              }
            >
              {isFirebaseConfigured ? (
                <>
                  <Wifi className="w-3 h-3" /> Live Firebase
                </>
              ) : (
                <>
                  <FlaskConical className="w-3 h-3" /> Demo Mode
                </>
              )}
            </div>

            {profile && (
              <button
                type="button"
                onClick={() => setShowOnboarding(true)}
                className="flex items-center gap-2 pl-1.5 pr-3 py-1 rounded-xl bg-white/6 hover:bg-white/12 border border-white/10 transition-colors cursor-pointer"
                title="Customize avatar & profile"
              >
                <div className="w-7 h-7 rounded-lg bg-[#242e2a] flex items-center justify-center overflow-hidden">
                  <AvatarSvg avatar={profile.avatar} size={28} />
                </div>
                <span className="text-xs font-medium text-[#f5efe6] max-w-[90px] truncate">
                  {profile.name}
                </span>
                <SlidersHorizontal className="w-3 h-3 text-[#9aa6a0]" />
              </button>
            )}
          </div>
        </div>
      </header>

      {/* =========================================================
          MAIN WORKSPACE: 2.5D TELLUS CANVAS + RIGHT SIDE PANEL
         ========================================================= */}
      <main className="flex-1 max-w-[1440px] w-full mx-auto p-3 sm:p-4 lg:p-5 flex flex-col gap-4">
        <div className="flex-1 flex flex-col lg:flex-row gap-4 min-h-0">
          {/* 2.5D Interactive Tellus Room */}
          <div className="flex-1 flex flex-col gap-3 min-w-0">
            <div className="flex-1 min-h-[520px]">
              <TellusRoomCanvas
                room={activeRoom}
                occupants={activeRoomOccupants}
                myUid={profile?.uid || ''}
                mySeatId={mySeatRoomId === activeRoomId ? mySeatId : null}
                auroraLevel={auroraLevel}
                auroraPercent={auroraPercent}
                kettuQuote={KETTU_QUOTES[kettuQuoteIdx]}
                onSelectSeat={handleSelectSeat}
              />
            </div>

            {/* Bottom Floating Focus Timer HUD */}
            <FocusHud
              status={status}
              presetId={presetId}
              timerSeconds={timerSeconds}
              timerRunning={timerRunning}
              focusMinutesToday={focusMinutesToday}
              courseTag={profile?.courseTag || '521286A · Machine Learning'}
              seatLabel={mySeatLabel}
              onSelectPreset={handleSelectPreset}
              onToggleRun={() => setTimerRunning((r) => !r)}
              onReset={() =>
                setTimerSeconds(
                  currentPreset.mode === 'stopwatch' ? 0 : currentPreset.focusMin * 60
                )
              }
              onToggleBreak={handleToggleBreak}
              onChangeCourseTag={handleChangeCourseTag}
              onOpenGames={() => setSideTab('games')}
            />
          </div>

          {/* Right Sidebar: Chat, Kahvitauko Games, Ambient Sound, Live Tellus Pulse */}
          <SidePanel
            activeTab={sideTab}
            onChangeTab={setSideTab}
            room={activeRoom}
            messages={activeRoomMessages}
            myUid={profile?.uid || ''}
            pulse={pulse}
            onSendMessage={handleSendMessage}
            onReportPulse={handleReportPulse}
          />
        </div>
      </main>

      {/* Subtle Toast Notification */}
      {toast && (
        <div className="fixed bottom-5 left-1/2 -translate-x-1/2 z-50 px-4 py-2.5 rounded-2xl bg-[#10241d]/95 border border-emerald-400/40 text-xs font-medium text-emerald-100 shadow-2xl backdrop-blur-md flex items-center gap-2">
          <Users className="w-3.5 h-3.5 text-emerald-300" />
          <span>{toast}</span>
        </div>
      )}

      {/* Onboarding & Avatar Customizer Modal */}
      {showOnboarding && (
        <OnboardingModal
          initialProfile={profile}
          canClose={Boolean(profile)}
          onClose={() => setShowOnboarding(false)}
          onComplete={handleSaveProfile}
        />
      )}
    </div>
  );
}

export default App;
