import { initializeApp, FirebaseApp } from 'firebase/app';
import {
  getAuth,
  Auth,
  sendSignInLinkToEmail,
  isSignInWithEmailLink,
  signInWithEmailLink,
  signOut,
  onAuthStateChanged,
  User,
} from 'firebase/auth';
import {
  getDatabase,
  Database,
  ref,
  set,
  remove,
  onValue,
  onDisconnect,
  push,
  query,
  limitToLast,
} from 'firebase/database';
import { ChatMessage, PulseLevel, RoomId, StudentPresence, TellusPulseReport } from '../types';

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  databaseURL: import.meta.env.VITE_FIREBASE_DATABASE_URL,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
};

export const isFirebaseConfigured = Boolean(
  firebaseConfig.apiKey &&
    firebaseConfig.authDomain &&
    firebaseConfig.databaseURL &&
    firebaseConfig.projectId
);

let app: FirebaseApp | null = null;
let auth: Auth | null = null;
let db: Database | null = null;

if (isFirebaseConfigured) {
  app = initializeApp(firebaseConfig);
  auth = getAuth(app);
  db = getDatabase(app);
}

export const OULU_EMAIL_REGEX = /^[^\s@]+@(student\.)?oulu\.fi$/i;

export function isValidOuluEmail(email: string): boolean {
  return OULU_EMAIL_REGEX.test(email.trim());
}

export async function sendOuluMagicLink(email: string): Promise<void> {
  if (!auth) throw new Error('Firebase is not configured. Running in Demo Mode.');
  const trimmed = email.trim().toLowerCase();
  if (!isValidOuluEmail(trimmed)) {
    throw new Error('Please use your University of Oulu email (@student.oulu.fi or @oulu.fi).');
  }
  const actionCodeSettings = {
    url: window.location.origin,
    handleCodeInApp: true,
  };
  await sendSignInLinkToEmail(auth, trimmed, actionCodeSettings);
  window.localStorage.setItem('tellus_nook_pending_email', trimmed);
}

export async function completeOuluMagicLinkIfPresent(): Promise<User | null> {
  if (!auth) return null;
  if (!isSignInWithEmailLink(auth, window.location.href)) return null;
  let email = window.localStorage.getItem('tellus_nook_pending_email');
  if (!email) {
    email = window.prompt('Confirm your @student.oulu.fi email to finish signing in:') || '';
  }
  if (!email) return null;
  const result = await signInWithEmailLink(auth, email, window.location.href);
  window.localStorage.removeItem('tellus_nook_pending_email');
  window.history.replaceState({}, document.title, window.location.pathname);
  return result.user;
}

export function subscribeAuth(cb: (user: User | null) => void): () => void {
  if (!auth) return () => {};
  return onAuthStateChanged(auth, cb);
}

export async function signOutFirebase(): Promise<void> {
  if (!auth) return;
  await signOut(auth);
}

export function subscribeFirebaseSeats(
  cb: (seats: StudentPresence[]) => void
): () => void {
  if (!db) return () => {};
  const roomsRef = ref(db, 'rooms');
  return onValue(roomsRef, (snapshot) => {
    const data = snapshot.val() as Record<string, { seats?: Record<string, StudentPresence> }> | null;
    if (!data) {
      cb([]);
      return;
    }
    const list: StudentPresence[] = [];
    for (const roomObj of Object.values(data)) {
      if (roomObj?.seats) {
        for (const seat of Object.values(roomObj.seats)) {
          if (seat && seat.uid) list.push(seat);
        }
      }
    }
    cb(list);
  });
}

export async function claimFirebaseSeat(
  presence: StudentPresence,
  previousSeat?: { roomId: RoomId; seatId: string } | null
): Promise<void> {
  if (!db) return;
  if (previousSeat && (previousSeat.roomId !== presence.roomId || previousSeat.seatId !== presence.seatId)) {
    await remove(ref(db, `rooms/${previousSeat.roomId}/seats/${previousSeat.seatId}`));
  }
  const seatRef = ref(db, `rooms/${presence.roomId}/seats/${presence.seatId}`);
  await set(seatRef, { ...presence, isMe: false, lastUpdated: Date.now() });
  await onDisconnect(seatRef).remove();
}

export async function releaseFirebaseSeat(roomId: RoomId, seatId: string): Promise<void> {
  if (!db) return;
  await remove(ref(db, `rooms/${roomId}/seats/${seatId}`));
}

export function subscribeFirebaseMessages(
  roomId: RoomId,
  cb: (msgs: ChatMessage[]) => void
): () => void {
  if (!db) return () => {};
  const msgsRef = query(ref(db, `rooms/${roomId}/messages`), limitToLast(60));
  return onValue(msgsRef, (snapshot) => {
    const val = snapshot.val() as Record<string, ChatMessage> | null;
    if (!val) {
      cb([]);
      return;
    }
    const list = Object.entries(val)
      .map(([id, msg]) => ({ ...msg, id }))
      .sort((a, b) => a.timestamp - b.timestamp);
    cb(list);
  });
}

export async function sendFirebaseMessage(msg: Omit<ChatMessage, 'id'>): Promise<void> {
  if (!db) return;
  const msgsRef = ref(db, `rooms/${msg.roomId}/messages`);
  await push(msgsRef, msg);
}

export function subscribeFirebasePulse(
  cb: (pulse: TellusPulseReport) => void
): () => void {
  if (!db) return () => {};
  const pulseRef = ref(db, 'campus/tellusPulse');
  return onValue(pulseRef, (snapshot) => {
    const val = snapshot.val() as TellusPulseReport | null;
    if (val) cb(val);
  });
}

export async function reportFirebasePulse(
  level: PulseLevel,
  reporterName: string,
  current: TellusPulseReport
): Promise<void> {
  if (!db) return;
  const nextVotes = { ...current.votes, [level]: (current.votes[level] || 0) + 1 };
  await set(ref(db, 'campus/tellusPulse'), {
    level,
    updatedAt: Date.now(),
    updatedBy: reporterName,
    votes: nextVotes,
  });
}
