# Tellus Nook — Firebase Production Setup Guide

Tellus Nook runs out of the box in **Demo Mode** (with simulated University of Oulu students + cross-tab local sync). When you are ready to launch live for `@student.oulu.fi` students:

## 1. Create a Firebase Project
1. Go to [Firebase Console](https://console.firebase.google.com/) and create a project (e.g., `tellus-nook-oulu`).
2. Add a **Web App** and copy the config values into a `.env` file (see `.env.example`).

## 2. Enable Authentication
1. Go to **Build → Authentication → Sign-in method**.
2. Enable **Email/Password** and turn on **Email link (passwordless sign-in)**.
3. Add your production domain under **Settings → Authorized domains**.
4. Tellus Nook enforces `@student.oulu.fi` and `@oulu.fi` on both client and database rules.

## 3. Enable Realtime Database
1. Go to **Build → Realtime Database → Create Database** (pick `europe-west1` for lowest latency in Oulu!).
2. Deploy the included `database.rules.json` (restricts read/write to verified `@student.oulu.fi` / `@oulu.fi` accounts and ensures users can only modify their own seat):
   ```bash
   firebase deploy --only database
   ```

## 4. Deploy Hosting
```bash
bun run build
firebase deploy --only hosting
```
