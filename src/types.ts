export type ScreenId =
  | "home"
  | "reminders"
  | "family"
  | "friends"
  | "games"
  | "news"
  | "companion"
  | "community"
  | "safety";

export type VoiceLanguage = "en-IN" | "gu-IN" | "hi-IN";

export type VoiceState = "idle" | "listening" | "processing" | "speaking";

export interface ReminderItem {
  id: string;
  title: string;
  time: string;
  category: "Medicine" | "Routine" | "Family" | "Health";
  done: boolean;
}

export interface ContactItem {
  id: string;
  name: string;
  displayName: string;
  relation: string;
  group: "family" | "friends";
  phone: string;
  avatarUrl?: string;
  initials: string;
  statusText: string;
  favoriteGame?: string;
  lastSpoken?: string;
}

export interface VoiceNote {
  id: string;
  contactId: string;
  contactName: string;
  message: string;
  timestamp: string;
}

export interface NewsArticle {
  id: string;
  category: string;
  title: string;
  summary: string;
  readTime: string;
  dateLabel: string;
}

export interface CommunityEvent {
  id: string;
  title: string;
  schedule: string;
  location: string;
  host: string;
  joined: boolean;
  attendeesCount: number;
}

export interface KbcQuestion {
  id: string;
  prompt: string;
  options: {
    A: string;
    B: string;
    C: string;
    D: string;
  };
  correct: "A" | "B" | "C" | "D";
  friendHint: string;
  points: number;
}

export interface WordMatchRound {
  id: string;
  clue: string;
  answer: string;
  meaning: string;
  options: string[];
}

export interface VoiceHistoryEntry {
  id: string;
  role: "user" | "assistant";
  text: string;
  screen: ScreenId;
  timestamp: string;
  language: VoiceLanguage;
  understoodSummary?: string;
}

export interface PendingConfirmation {
  question: string;
  candidateAction: "CALL_CONTACT" | "PLAY_GAME" | "ADD_REMINDER" | "NAVIGATE";
  candidateTarget?: string;
  options: Array<{ label: string; command: string }>;
}

export interface IntentResult {
  intent:
    | "NAVIGATE"
    | "CALL_CONTACT"
    | "PLAY_GAME"
    | "ADD_REMINDER"
    | "COMPLETE_REMINDER"
    | "READ_NEWS"
    | "JOIN_COMMUNITY"
    | "SAFETY_CHECKIN"
    | "SAFETY_SOS"
    | "COMPANION_CHAT"
    | "CONFIRM_CLARIFICATION"
    | "GLOBAL_COMMAND"
    | "KBC_ANSWER";
  targetScreen?: ScreenId | null;
  contactName?: string | null;
  gameType?: "kbc" | "shabd" | null;
  reminderText?: string | null;
  reminderTime?: string | null;
  kbcOption?: "A" | "B" | "C" | "D" | null;
  globalAction?: "stop" | "cancel" | "back" | "home" | "repeat" | "help" | null;
  clarificationNeeded: boolean;
  clarificationOptions?: Array<{ label: string; command: string }>;
  spokenReply: string;
  understoodSummary: string;
}
