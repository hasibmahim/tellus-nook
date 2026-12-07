# Contributing to Tellus Nook

Welcome! Tellus Nook is an open student project for the **University of Oulu** community.

## 1. Local Setup (2 minutes)
```bash
git clone https://github.com/hasibmahim/tellus-nook.git
cd tellus-nook
bun install
bun run dev
```
The app runs immediately in **Demo Mode** at `http://localhost:5173/` with simulated Oulu students and local cross-tab sync — no Firebase keys needed for UI/feature development.

## 2. Picking a Task / Component
All planned v2 modules, component file paths, props contracts, and Firebase schema extensions are documented in:
- [docs/SOFTWARE_PROJECT_SPEC.md](./docs/SOFTWARE_PROJECT_SPEC.md)

Pick an unclaimed phase/module (e.g., Module A responsive polish, Module B multiplayer games, Module C course matching) and create a feature branch:
```bash
git checkout -b feat/module-a-responsive
```

## 3. Code & PR Guidelines
- **TypeScript strict mode**: Run `bun run build` before opening a PR and confirm zero `tsc` errors.
- **Dual-mode safety**: Every feature that touches Firebase must degrade gracefully in Demo Mode (`isFirebaseConfigured === false`).
- **Focus-first UX**: Avoid loud popups or audio interrupts while a student's focus timer is running.
- **Keep secrets local**: Never commit `.env` files or API keys.

## 4. Firebase Live Testing (Optional)
Copy `.env.example` to `.env` and follow [SETUP_FIREBASE.md](./SETUP_FIREBASE.md).
