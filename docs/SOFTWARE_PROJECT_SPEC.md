# Tellus Nook — Software Project Specification & Component Architecture (v2 Roadmap)

> **Project**: Tellus Nook — Virtual Tellus Innovation Arena & Study Library for University of Oulu  
> **Repository**: `https://github.com/hasibmahim/tellus-nook`  
> **Status**: v1 Shipped (Core 2.5D Tellus rooms, Pomodoro + Aurora streak, Demo + Firebase layer, Solo Kahvitauko games) · **v2 Features Locked Below for Phased Implementation**

---

## 1. Product Vision & Design Principles
Tellus Nook solves the recurring exam-week seat shortage at **Tellus Innovation Arena** and **Pegasus Library** (Linnanmaa, University of Oulu) by turning solo studying into warm, low-friction **body doubling** built specifically for Oulu student culture.

**Core Engineering Principles:**
1. **Zero-Friction Entry**: Always works out of the box in Demo Mode; seamlessly upgrades to live multi-user Firebase when `.env` credentials are present.
2. **Respect Focus First**: Never interrupt an active focus timer with noisy notifications; social features (chat, games, invites) naturally bloom during *Kahvitauko* breaks.
3. **Authentic Oulu Identity**: Real Linnanmaa spaces, Finnish/English student culture, real Oulu weather/Aurora context, and `@student.oulu.fi` / `@oulu.fi` trust boundaries.
4. **Low-Latency, Free-Tier Friendly**: Firebase Realtime Database with ephemeral presence (`onDisconnect().remove()`), minimal payload sizes, and client-side Web Audio synthesis.

---

## 2. Current v1 Baseline (Implemented)
| Layer | File | Responsibility |
| :--- | :--- | :--- |
| Room Canvas | `src/components/TellusRoomCanvas.tsx` | 2.5D interactive rooms (Nest, Cubes, Frost Club, Pegasus), dynamic Aurora window, Kettu bot, clickable desks |
| Avatars | `src/components/AvatarSvg.tsx` | Customizable student SVG avatars + Kettu Arctic Fox bot |
| Focus HUD | `src/components/FocusHud.tsx` | Pomodoro / Deep Work / Exam Sprint / Stopwatch + Kahvitauko toggle + course tag |
| Side Panel | `src/components/SidePanel.tsx` | Room Chat, Break Games tab, Ambient Sound mixer, Physical Tellus Pulse |
| Break Games | `src/components/BreakGames.tsx` | Solo Oulu 5-Letter Wordle, Tellus Memory Match, Kettu's Oulu Trivia |
| Auth / Profile | `src/components/OnboardingModal.tsx` | `@student.oulu.fi` validation, Firebase magic link hook, avatar customizer |
| Realtime & Audio | `src/services/firebase.ts`, `src/services/ambientAudio.ts` | Firebase Auth/RTDB bindings + Web Audio Nordic soundscapes |

---

## 3. Planned v2 Feature Modules & Component Blueprint

Below are the exact components and technical contracts we will implement in upcoming phases.

### Module A — Responsive Polish & Mobile Experience (`P0`)
*Fixes narrow-viewport QA findings and makes Tellus Nook effortless on phones between lectures.*

| Component | Target Path | Description & Props Contract |
| :--- | :--- | :--- |
| `StudentPopoverCard` | `src/components/StudentPopoverCard.tsx` | Viewport-aware popover replacing static tooltip in `TellusRoomCanvas`. Auto-flips left/right when `seat.x > 70` or `seat.x < 30` so badges never clip. |
| `MobileSeatGrid` | `src/components/MobileSeatGrid.tsx` | Clean 2-column card view for screens `< 640px` showing each desk, occupant timer, course tag, and 1-tap `Sit here` button. |
| `RoomSwitcherBar` | `src/components/RoomSwitcherBar.tsx` | Extracted horizontal scroll-snap room bar with subtle scroll fade indicators so `Pegasus Library` never clips on narrow viewports. |

---

### Module B — Real-Time Multiplayer Kahvitauko Games (`P1`)
*Turns 5-minute breaks into genuine social moments with tablemates.*

| Component | Target Path | Description & Props Contract |
| :--- | :--- | :--- |
| `MultiplayerLobby` | `src/components/games/MultiplayerLobby.tsx` | Lists peers currently `status === 'break'` in the same room and lets you send a 1-click non-intrusive game invite (`Accept` / `Decline`). |
| `OuluConnectGame` | `src/components/games/OuluConnectGame.tsx` | Real-time 2-player Tic-Tac-Toe / Mini Connect-4 synced via Firebase RTDB (`rooms/{roomId}/games/{gameId}`), with local AI bot fallback (play against Kettu in Demo Mode). |
| `DailyOuluWordle` | `src/components/games/DailyOuluWordle.tsx` | Upgrades Wordle to a deterministic daily Oulu word keyed by `Europe/Helsinki` date (`YYYY-MM-DD`), with a spoiler-free emoji grid share button (`🟩🟨⬛`). |

---

### Module C — Oulu Course Matching & Private Study Tables (`P1`)
*Solves "who else is grinding for the same exam right now?"*

| Component | Target Path | Description & Props Contract |
| :--- | :--- | :--- |
| `CourseMatchBanner` | `src/components/course/CourseMatchBanner.tsx` | Detects peers across all 4 rooms sharing the same Oulu course code prefix (e.g., `521286A`) and offers a 1-click **"Join 3 classmates in Frost Club"** shortcut. |
| `PrivateTableModal` | `src/components/course/PrivateTableModal.tsx` | Creates a private 4-seat Frost Club / Backstage study table with a shareable URL (`?table=<code>`) and optional synchronized group Pomodoro timer (host starts/pauses for the whole table). |
| `TableSyncTimer` | `src/components/course/TableSyncTimer.tsx` | Shared countdown synced to server timestamp (`endsAtMs`) so everyone at a group table takes *Kahvitauko* at the exact same second. |

---

### Module D — Live Oulu Campus Atmosphere & Utility (`P2`)
*Makes the virtual window feel connected to real Linnanmaa campus life.*

| Component | Target Path | Description & Props Contract |
| :--- | :--- | :--- |
| `OuluSkyWeatherService` | `src/services/ouluWeather.ts` | Fetches live Oulu temperature, snowfall state (Open-Meteo, no API key needed), and geomagnetic Kp-index (NOAA SWPC) every 30 minutes to dynamically drive window weather + real Aurora alerts. |
| `TellusZonePulseBoard` | `src/components/campus/TellusZonePulseBoard.tsx` | Upgrades the single Tellus Pulse into per-zone physical occupancy cards (**Tellus Nest**, **Tellus Cubes**, **Pegasus 2F**, **Tellus Kontinkangas**) with 30-minute auto-decay. |
| `AmbientPresetBar` | `src/components/campus/AmbientPresetBar.tsx` | 1-click soundscape presets (*Kaamos Deep Focus*, *Linnanmaa Cafe*, *Silent Library*) on top of `ambientAudio.ts`. |

---

### Module E — Personal Focus Analytics & Nordic Badges (`P2`)
*Encourages healthy, sustainable exam-week study habits without toxic hustle metrics.*

| Component | Target Path | Description & Props Contract |
| :--- | :--- | :--- |
| `FocusStreakModal` | `src/components/stats/FocusStreakModal.tsx` | Personal 14-day focus calendar, total Tellus hours, favorite room, and completed Pomodoro count (stored in `localStorage` + synced to Firebase `users/{uid}/stats`). |
| `OuluBadgesGrid` | `src/components/stats/OuluBadgesGrid.tsx` | Unlockable milestone badges: *Kaamos Survivor* (study after 21:00), *Aurora Igniter* (reach Lv.4 Aurora), *Korvapuusti Regular* (5 healthy breaks), *Silent Scholar* (2h in Cubes/Pegasus). |
| `QuietReactionsOverlay` | `src/components/QuietReactionsOverlay.tsx` | Floating soft emoji particles (`👏`, `☕`, `✨`) rising above desks when peers celebrate a completed Pomodoro — keeps silent rooms encouraging without chat noise. |

---

### Module F — Production Hardening & Campus Launch (`P3`)
*Readiness checklist for launching to real `@student.oulu.fi` students.*

| Deliverable | Target Path | Description |
| :--- | :--- | :--- |
| Production RTDB Rules | `database.rules.json` | Add per-user message rate limiting, schema validation (`timerSeconds`, `courseTag` max length), and private table access rules. |
| CI/CD Pipeline | `.github/workflows/deploy.yml` | Automated `bun run build` typecheck + deploy to Firebase Hosting on push to `main`. |
| Code Splitting | `vite.config.ts` | Split `firebase` SDK and `BreakGames` into async chunks to keep initial bundle `< 250 KB` gzipped. |

---

## 4. Proposed Firebase Realtime Database Schema (v2)

```json
{
  "rooms": {
    "{roomId}": {
      "seats": {
        "{seatId}": {
          "uid": "string",
          "name": "string",
          "faculty": "string",
          "courseTag": "string",
          "status": "focus | break | idle",
          "endsAtMs": 1765140000000,
          "focusMinutesToday": 75,
          "avatar": { "...": "..." }
        }
      },
      "messages": {
        "{msgId}": { "uid": "string", "senderName": "string", "text": "string", "timestamp": 0 }
      },
      "games": {
        "{gameId}": {
          "type": "connect | tictactoe",
          "players": ["uid1", "uid2"],
          "board": [],
          "turn": "uid1",
          "winner": null
        }
      }
    }
  },
  "privateTables": {
    "{tableCode}": {
      "hostUid": "string",
      "courseTag": "string",
      "syncTimerEndsAtMs": 0,
      "seats": {}
    }
  },
  "campus": {
    "tellusPulse": {
      "nest": { "level": "full", "updatedAt": 0, "votes": {} },
      "cubes": { "level": "busy", "updatedAt": 0, "votes": {} },
      "pegasus": { "level": "busy", "updatedAt": 0, "votes": {} },
      "kontinkangas": { "level": "open", "updatedAt": 0, "votes": {} }
    }
  },
  "users": {
    "{uid}": {
      "profile": {},
      "stats": { "totalFocusMinutes": 0, "streakDays": 0, "badges": [] }
    }
  }
}
```

---

## 5. Phased Implementation Plan

1. **Phase 1 (Polish & Mobile)**: `StudentPopoverCard`, `RoomSwitcherBar`, `MobileSeatGrid`, Vite chunk splitting.
2. **Phase 2 (Social & Course Study)**: `CourseMatchBanner`, `PrivateTableModal` + `TableSyncTimer`, `QuietReactionsOverlay`.
3. **Phase 3 (Multiplayer Kahvitauko)**: `DailyOuluWordle`, `MultiplayerLobby`, `OuluConnectGame`.
4. **Phase 4 (Live Oulu Campus & Analytics)**: `OuluSkyWeatherService`, `TellusZonePulseBoard`, `FocusStreakModal`, `OuluBadgesGrid`.
5. **Phase 5 (Campus Launch)**: Firebase project provisioning, `@student.oulu.fi` email-link verification test, GitHub Actions auto-deploy.
