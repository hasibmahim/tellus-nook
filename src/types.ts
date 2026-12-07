export type RoomId = 'nest' | 'cubes' | 'frost-club' | 'pegasus';

export type StudentStatus = 'focus' | 'break' | 'idle';

export type TimerPresetId = 'pomodoro' | 'deep' | 'sprint' | 'stopwatch';

export interface AvatarConfig {
  skinTone: string;
  hairColor: string;
  hairStyle: 'short' | 'long' | 'curly' | 'bun' | 'hijab' | 'beanie';
  outfitColor: string;
  glasses: boolean;
  accessory: 'none' | 'headphones' | 'scarf';
}

export interface StudentPresence {
  uid: string;
  name: string;
  email?: string;
  faculty: string;
  courseTag: string;
  seatId: string;
  roomId: RoomId;
  status: StudentStatus;
  /** Seconds remaining (countdown) or elapsed (stopwatch) */
  timerSeconds: number;
  timerMode: 'countdown' | 'stopwatch';
  timerRunning: boolean;
  focusMinutesToday: number;
  avatar: AvatarConfig;
  isBot?: boolean;
  isMe?: boolean;
  lastUpdated: number;
}

export interface SeatLayout {
  id: string;
  label: string;
  /** Percentage coordinates (0-100) inside the 2.5D room canvas */
  x: number;
  y: number;
  tableGroup?: string;
  style: 'desk' | 'beanbag' | 'pod' | 'group-table';
}

export interface RoomConfig {
  id: RoomId;
  name: string;
  finnishTag: string;
  subtitle: string;
  location: string;
  vibe: 'balanced' | 'silent' | 'collaborative';
  vibeLabel: string;
  floorColor: string;
  rugColor: string;
  accentColor: string;
  seats: SeatLayout[];
}

export interface ChatMessage {
  id: string;
  roomId: RoomId;
  uid: string;
  senderName: string;
  text: string;
  timestamp: number;
  isBot?: boolean;
  type?: 'chat' | 'milestone' | 'game';
}

export type PulseLevel = 'open' | 'busy' | 'full';

export interface TellusPulseReport {
  level: PulseLevel;
  updatedAt: number;
  updatedBy: string;
  votes: {
    open: number;
    busy: number;
    full: number;
  };
}

export interface UserProfile {
  uid: string;
  name: string;
  email: string;
  faculty: string;
  courseTag: string;
  avatar: AvatarConfig;
  authMode: 'firebase' | 'demo';
}
