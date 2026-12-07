# Tellus Nook — Virtual Study Arena for University of Oulu

A cozy 2.5D virtual study library inspired by **Tellus Innovation Arena** (Linnanmaa campus, University of Oulu). Pick a desk, run a focus timer, study alongside classmates under the Oulu Aurora Borealis, and take *Kahvitauko* breaks with chat and mini-games.

## Features
- **4 Authentic Oulu Study Zones**:
  - **Tellus Nest** (*Kengät pois · Cozy Zone*) — birchwood desks, sage rug, and Fatboy beanbag pods
  - **Tellus Cubes** (*Hiljainen · Acoustic Pods*) — glass-walled solo deep-work pods
  - **Frost Club** (*Ryhmätyö · Group Tables*) — collaborative course tables (`ITEE & CS`, `Thesis & Science`)
  - **Pegasus Library** (*Tenttiviikko · Silent Hall*) — exam-week reading hall with green banker's lamps
- **Dynamic Oulu Aurora Streak**: Panoramic winter window with falling snow and Aurora Borealis (*Revontulet*) that grows brighter as the room accumulates focus minutes.
- **Focus Timer & Kahvitauko Break Mode**: Pomodoro (`25/5`), Deep Work (`50/10`), Exam Sprint (`90/15`), and Open Flow stopwatch synced live above your avatar.
- **Break Mini-Games & Room Chat**: *Oulu 5-Letter Wordle*, *Tellus Memory Match*, and *Kettu's Oulu & Science Trivia*, plus quick study reactions.
- **Synthesized Nordic Soundscape**: Built-in Web Audio API mixer (Oulu Winter Wind, Tellus Cafe Murmur, Nordic Focus Pad).
- **Physical Tellus Seat Pulse**: Crowdsourced live seat availability indicator for Tellus Linnanmaa.
- **Firebase Live Mode + Out-of-the-Box Demo Mode**: Works immediately locally; drop Firebase credentials into `.env` to enable `@student.oulu.fi` / `@oulu.fi` passwordless email-link authentication and Realtime Database presence.

## Quick Start
```bash
bun install
bun run dev
```

## Production Firebase Setup
See [SETUP_FIREBASE.md](./SETUP_FIREBASE.md) for configuring Firebase Auth (`@student.oulu.fi`), Realtime Database security rules (`database.rules.json`), and Firebase Hosting.

## Software Project Specification & v2 Component Roadmap
See [docs/SOFTWARE_PROJECT_SPEC.md](./docs/SOFTWARE_PROJECT_SPEC.md) for the full architecture, planned v2 components (responsive mobile polish, multiplayer *Kahvitauko* games, Oulu course-code matching, private group tables, live Oulu weather/Aurora bridge, and personal focus badges), Firebase v2 schema, and phased implementation plan.
