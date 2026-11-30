import {
  INITIAL_COMMUNITY_EVENTS,
  INITIAL_REMINDERS,
} from "../data/seedData";
import {
  CommunityEvent,
  ReminderItem,
  ScreenId,
  VoiceHistoryEntry,
  VoiceLanguage,
  VoiceNote,
} from "../types";

const KEYS = {
  reminders: "wisper_flow_reminders_v1",
  community: "wisper_flow_community_v1",
  voiceNotes: "wisper_flow_voice_notes_v1",
  history: "wisper_flow_history_v1",
  language: "wisper_flow_language_v1",
  kbcScore: "wisper_flow_kbc_score_v1",
  shabdScore: "wisper_flow_shabd_score_v1",
  lastCheckIn: "wisper_flow_safety_checkin_v1",
  screen: "wisper_flow_active_screen_v1",
};

function safeRead<T>(key: string, fallback: T): T {
  if (typeof window === "undefined") return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function safeWrite<T>(key: string, value: T): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // ignore quota errors
  }
}

export function loadReminders(): ReminderItem[] {
  return safeRead<ReminderItem[]>(KEYS.reminders, INITIAL_REMINDERS);
}
export function saveReminders(items: ReminderItem[]): void {
  safeWrite(KEYS.reminders, items);
}

export function loadCommunityEvents(): CommunityEvent[] {
  return safeRead<CommunityEvent[]>(KEYS.community, INITIAL_COMMUNITY_EVENTS);
}
export function saveCommunityEvents(events: CommunityEvent[]): void {
  safeWrite(KEYS.community, events);
}

export function loadVoiceNotes(): VoiceNote[] {
  return safeRead<VoiceNote[]>(KEYS.voiceNotes, [
    {
      id: "vn-1",
      contactId: "fam-ananya",
      contactName: "Ananya",
      message: "Dada, please tell me the Birbal story tonight at 7:30!",
      timestamp: "Today · 8:45 AM",
    },
  ]);
}
export function saveVoiceNotes(notes: VoiceNote[]): void {
  safeWrite(KEYS.voiceNotes, notes);
}

export function loadVoiceHistory(): VoiceHistoryEntry[] {
  return safeRead<VoiceHistoryEntry[]>(KEYS.history, []);
}
export function saveVoiceHistory(history: VoiceHistoryEntry[]): void {
  safeWrite(KEYS.history, history.slice(-10));
}

export function loadLanguage(): VoiceLanguage {
  return safeRead<VoiceLanguage>(KEYS.language, "en-IN");
}
export function saveLanguage(lang: VoiceLanguage): void {
  safeWrite(KEYS.language, lang);
}

export function loadKbcBestScore(): number {
  return safeRead<number>(KEYS.kbcScore, 1000);
}
export function saveKbcBestScore(score: number): void {
  safeWrite(KEYS.kbcScore, score);
}

export function loadShabdScore(): number {
  return safeRead<number>(KEYS.shabdScore, 200);
}
export function saveShabdScore(score: number): void {
  safeWrite(KEYS.shabdScore, score);
}

export function loadLastCheckIn(): string | null {
  return safeRead<string | null>(KEYS.lastCheckIn, null);
}
export function saveLastCheckIn(timestamp: string): void {
  safeWrite(KEYS.lastCheckIn, timestamp);
}

export function loadSavedScreen(): ScreenId {
  return safeRead<ScreenId>(KEYS.screen, "home");
}
export function saveActiveScreen(screen: ScreenId): void {
  safeWrite(KEYS.screen, screen);
}
