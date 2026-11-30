import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { INITIAL_CONTACTS, KBC_QUESTIONS, NEWS_ARTICLES } from "./data/seedData";
import { routeVoiceIntent } from "./services/intentRouter";
import {
  isSpeechRecognitionSupported,
  RecognitionHandle,
  speakResponse,
  startListening,
  stopSpeaking,
} from "./services/speechService";
import {
  loadCommunityEvents,
  loadKbcBestScore,
  loadLanguage,
  loadLastCheckIn,
  loadReminders,
  loadSavedScreen,
  loadShabdScore,
  loadVoiceHistory,
  loadVoiceNotes,
  saveActiveScreen,
  saveCommunityEvents,
  saveKbcBestScore,
  saveLanguage,
  saveLastCheckIn,
  saveReminders,
  saveShabdScore,
  saveVoiceHistory,
  saveVoiceNotes,
} from "./services/storage";
import {
  CommunityEvent,
  ContactItem,
  PendingConfirmation,
  ReminderItem,
  ScreenId,
  VoiceHistoryEntry,
  VoiceLanguage,
  VoiceNote,
  VoiceState,
} from "./types";
import { ActiveCallOverlay } from "./components/ActiveCallOverlay";
import { VoiceAssistantPanel } from "./components/VoiceAssistantPanel";
import {
  FamilyScreen,
  FriendsScreen,
  HomeScreen,
  RemindersScreen,
} from "./components/screens/CoreScreens";
import {
  CommunityScreen,
  CompanionScreen,
  GamesScreen,
  NewsScreen,
  SafetyScreen,
} from "./components/screens/LifestyleScreens";

const ALL_SCREENS: Array<{ id: ScreenId; label: string }> = [
  { id: "home", label: "Home" },
  { id: "reminders", label: "Reminders" },
  { id: "family", label: "Family" },
  { id: "friends", label: "Friends" },
  { id: "games", label: "Games" },
  { id: "news", label: "News" },
  { id: "companion", label: "Companion" },
  { id: "community", label: "Community" },
  { id: "safety", label: "Safety" },
];

const TOP_NAV_LINKS: Array<{ id: ScreenId; label: string }> = [
  { id: "home", label: "Home" },
  { id: "reminders", label: "Reminders" },
  { id: "family", label: "Family" },
  { id: "friends", label: "Friends" },
  { id: "games", label: "Games" },
];

function formatNowTime(): string {
  return new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
}

export default function App() {
  const [screen, setScreen] = useState<ScreenId>(() => loadSavedScreen());
  const [screenHistory, setScreenHistory] = useState<ScreenId[]>([]);
  const [language, setLanguage] = useState<VoiceLanguage>(() => loadLanguage());

  const [reminders, setReminders] = useState<ReminderItem[]>(() => loadReminders());
  const [communityEvents, setCommunityEvents] = useState<CommunityEvent[]>(() =>
    loadCommunityEvents()
  );
  const [voiceNotes, setVoiceNotes] = useState<VoiceNote[]>(() => loadVoiceNotes());
  const [history, setHistory] = useState<VoiceHistoryEntry[]>(() => loadVoiceHistory());

  const [activeFriendId, setActiveFriendId] = useState<string | null>(null);
  const [activeGame, setActiveGame] = useState<"kbc" | "shabd">("kbc");
  const [kbcIndex, setKbcIndex] = useState(0);
  const [kbcScore, setKbcScore] = useState(0);
  const [kbcBestScore, setKbcBestScore] = useState(() => loadKbcBestScore());
  const [kbcFeedback, setKbcFeedback] = useState<string | null>(null);
  const [kbcEliminated, setKbcEliminated] = useState<Array<"A" | "B" | "C" | "D">>([]);
  const [kbcHintText, setKbcHintText] = useState<string | null>(null);
  const [shabdScore, setShabdScore] = useState(() => loadShabdScore());

  const [activeCall, setActiveCall] = useState<ContactItem | null>(null);
  const [lastCheckIn, setLastCheckIn] = useState<string | null>(() => loadLastCheckIn());
  const [sosCountdown, setSosCountdown] = useState<number | null>(null);
  const [sosSent, setSosSent] = useState(false);

  const [voiceState, setVoiceState] = useState<VoiceState>("idle");
  const [interimTranscript, setInterimTranscript] = useState("");
  const [lastTranscript, setLastTranscript] = useState("");
  const [assistantReply, setAssistantReply] = useState(
    "Namaste! Tap the microphone and speak whenever you need me."
  );
  const [understoodSummary, setUnderstoodSummary] = useState("");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [pendingConfirmation, setPendingConfirmation] =
    useState<PendingConfirmation | null>(null);
  const [ttsMuted, setTtsMuted] = useState(false);

  const recognitionRef = useRef<RecognitionHandle | null>(null);
  const speechSupported = useMemo(() => isSpeechRecognitionSupported(), []);

  // Persist key state changes
  useEffect(() => {
    saveActiveScreen(screen);
  }, [screen]);

  useEffect(() => {
    saveLanguage(language);
  }, [language]);

  useEffect(() => {
    saveReminders(reminders);
  }, [reminders]);

  useEffect(() => {
    saveCommunityEvents(communityEvents);
  }, [communityEvents]);

  useEffect(() => {
    saveVoiceNotes(voiceNotes);
  }, [voiceNotes]);

  useEffect(() => {
    saveVoiceHistory(history);
  }, [history]);

  // SOS Countdown timer
  useEffect(() => {
    if (sosCountdown === null) return;
    if (sosCountdown <= 0) {
      setSosCountdown(null);
      setSosSent(true);
      return;
    }
    const timer = window.setTimeout(() => {
      setSosCountdown((prev) => (prev !== null ? prev - 1 : null));
    }, 1000);
    return () => window.clearTimeout(timer);
  }, [sosCountdown]);

  const navigateTo = useCallback(
    (next: ScreenId) => {
      setScreen((current) => {
        if (current !== next) {
          setScreenHistory((prev) => [...prev.slice(-8), current]);
        }
        return next;
      });
    },
    []
  );

  const speak = useCallback(
    (text: string, langOverride?: VoiceLanguage) => {
      if (!text.trim()) return;
      speakResponse(text, langOverride || language, {
        muted: ttsMuted,
        onStart: () => setVoiceState("speaking"),
        onEnd: () => setVoiceState((prev) => (prev === "speaking" ? "idle" : prev)),
      });
    },
    [language, ttsMuted]
  );

  const appendHistory = useCallback(
    (role: "user" | "assistant", text: string, targetScreen: ScreenId, summary?: string) => {
      const entry: VoiceHistoryEntry = {
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        role,
        text,
        screen: targetScreen,
        timestamp: formatNowTime(),
        language,
        understoodSummary: summary,
      };
      setHistory((prev) => [...prev.slice(-9), entry]);
    },
    [language]
  );

  const findContactByName = useCallback((name?: string | null): ContactItem | null => {
    if (!name) return null;
    const lower = name.toLowerCase();
    const found = INITIAL_CONTACTS.find(
      (c) =>
        c.name.toLowerCase() === lower ||
        c.displayName.toLowerCase().includes(lower) ||
        lower.includes(c.name.toLowerCase())
    );
    if (found) return found;
    if (lower.includes("mehta") || lower.includes("doctor")) {
      return {
        id: "doc-mehta",
        name: "Dr. Mehta",
        displayName: "Dr. Arvind Mehta (Family Doctor)",
        relation: "Family Physician",
        group: "friends",
        phone: "+91 98250 99108",
        initials: "DM",
        statusText: "Clinic Open",
      };
    }
    return null;
  }, []);

  const handleAnswerKbc = useCallback(
    (option: "A" | "B" | "C" | "D") => {
      const q = KBC_QUESTIONS[kbcIndex % KBC_QUESTIONS.length];
      if (option === q.correct) {
        const nextScore = kbcScore + q.points;
        setKbcScore(nextScore);
        if (nextScore > kbcBestScore) {
          setKbcBestScore(nextScore);
          saveKbcBestScore(nextScore);
        }
        const msg = `Bilkul Sahi! Option ${option}, ${q.options[option]} is correct! You earned ${q.points} points.`;
        setKbcFeedback(msg);
        setAssistantReply(msg);
        speak(msg);
      } else {
        const msg = `Good try! Option ${option} is not right — the correct answer is Option ${q.correct}: ${q.options[q.correct]}.`;
        setKbcFeedback(msg);
        setAssistantReply(msg);
        speak(msg);
      }
    },
    [kbcBestScore, kbcIndex, kbcScore, speak]
  );

  const handleStopAll = useCallback(() => {
    recognitionRef.current?.abort();
    stopSpeaking();
    setVoiceState("idle");
    setActiveCall(null);
    setSosCountdown(null);
  }, []);

  const handleVoiceTranscript = useCallback(
    async (rawTranscript: string) => {
      const transcript = rawTranscript.trim();
      if (!transcript) return;

      setErrorMessage(null);
      setLastTranscript(transcript);
      setInterimTranscript("");
      setVoiceState("processing");
      appendHistory("user", transcript, screen);

      try {
        const result = await routeVoiceIntent({
          transcript,
          language,
          currentScreen: screen,
          activeFriendId,
          kbcActive: screen === "games" && activeGame === "kbc",
          pendingConfirmation,
          history,
          contacts: INITIAL_CONTACTS,
          reminderTitles: reminders.map((r) => r.title),
          communityTitles: communityEvents.map((e) => e.title),
        });

        let finalReply = result.spokenReply;
        let nextScreen = screen;

        if (result.intent === "GLOBAL_COMMAND") {
          switch (result.globalAction) {
            case "stop":
              handleStopAll();
              setPendingConfirmation(null);
              break;
            case "cancel":
              setPendingConfirmation(null);
              setSosCountdown(null);
              setActiveCall(null);
              break;
            case "back": {
              const previous = screenHistory[screenHistory.length - 1] || "home";
              setScreenHistory((prev) => prev.slice(0, -1));
              setScreen(previous);
              nextScreen = previous;
              setPendingConfirmation(null);
              break;
            }
            case "home":
              navigateTo("home");
              nextScreen = "home";
              setPendingConfirmation(null);
              break;
            case "repeat":
              finalReply = assistantReply;
              break;
            case "help":
              setPendingConfirmation(null);
              break;
          }
        } else if (result.intent === "CONFIRM_CLARIFICATION") {
          const defaultCandidate =
            result.contactName ||
            (screen === "family" ? "Aarav" : "Suresh");
          setPendingConfirmation({
            question: result.spokenReply,
            candidateAction:
              result.targetScreen === "games" ? "PLAY_GAME" : "CALL_CONTACT",
            candidateTarget: defaultCandidate,
            options: result.clarificationOptions || [],
          });
          if (result.targetScreen) {
            navigateTo(result.targetScreen);
            nextScreen = result.targetScreen;
          }
        } else {
          setPendingConfirmation(null);

          if (result.intent === "NAVIGATE" && result.targetScreen) {
            navigateTo(result.targetScreen);
            nextScreen = result.targetScreen;
          }

          if (result.intent === "CALL_CONTACT") {
            const contact = findContactByName(result.contactName);
            const target: ScreenId =
              contact?.id === "doc-mehta"
                ? "safety"
                : contact?.group === "family"
                ? "family"
                : "friends";
            navigateTo(target);
            nextScreen = target;
            if (contact) {
              setActiveCall(contact);
            }
          }

          if (result.intent === "PLAY_GAME") {
            const friend = findContactByName(result.contactName);
            if (friend) {
              setActiveFriendId(friend.id);
            }
            navigateTo("games");
            nextScreen = "games";

            if (result.gameType === "kbc" || result.gameType === "shabd") {
              setActiveGame(result.gameType);
              setKbcFeedback(null);
              setKbcHintText(null);
              if (result.gameType === "kbc") {
                const q = KBC_QUESTIONS[kbcIndex % KBC_QUESTIONS.length];
                finalReply = `${result.spokenReply} Question: ${q.prompt}`;
              }
            } else if (result.clarificationNeeded && result.clarificationOptions?.length) {
              setPendingConfirmation({
                question: result.spokenReply,
                candidateAction: "PLAY_GAME",
                candidateTarget: friend?.name || "Ramesh",
                options: result.clarificationOptions,
              });
            }
          }

          if (result.intent === "KBC_ANSWER" && result.kbcOption) {
            navigateTo("games");
            nextScreen = "games";
            setActiveGame("kbc");
            handleAnswerKbc(result.kbcOption);
            setUnderstoodSummary(result.understoodSummary);
            return;
          }

          if (result.intent === "ADD_REMINDER" && result.reminderText) {
            const newRem: ReminderItem = {
              id: `rem-${Date.now()}`,
              title: result.reminderText,
              time: result.reminderTime || "Today",
              category: /medicine|tablet|dawai|pill/i.test(result.reminderText)
                ? "Medicine"
                : "Routine",
              done: false,
            };
            setReminders((prev) => [newRem, ...prev]);
            navigateTo("reminders");
            nextScreen = "reminders";
          }

          if (result.intent === "COMPLETE_REMINDER") {
            const query = (result.reminderText || "").toLowerCase();
            setReminders((prev) =>
              prev.map((item) =>
                !item.done && (!query || item.title.toLowerCase().includes(query))
                  ? { ...item, done: true }
                  : item
              )
            );
            navigateTo("reminders");
            nextScreen = "reminders";
          }

          if (result.intent === "READ_NEWS") {
            navigateTo("news");
            nextScreen = "news";
            const topStory = NEWS_ARTICLES[0];
            finalReply = `${result.spokenReply} ${topStory.title}. ${topStory.summary}`;
          }

          if (result.intent === "JOIN_COMMUNITY") {
            navigateTo("community");
            nextScreen = "community";
            setCommunityEvents((prev) =>
              prev.map((ev, i) =>
                i === 1 && !ev.joined
                  ? { ...ev, joined: true, attendeesCount: ev.attendeesCount + 1 }
                  : ev
              )
            );
          }

          if (result.intent === "SAFETY_CHECKIN") {
            const nowLabel = `Today at ${formatNowTime()}`;
            setLastCheckIn(nowLabel);
            saveLastCheckIn(nowLabel);
            navigateTo("safety");
            nextScreen = "safety";
          }

          if (result.intent === "SAFETY_SOS") {
            navigateTo("safety");
            nextScreen = "safety";
            setSosSent(false);
            setSosCountdown(5);
          }

          if (result.intent === "COMPANION_CHAT") {
            navigateTo("companion");
            nextScreen = "companion";
          }
        }

        setUnderstoodSummary(result.understoodSummary);
        setAssistantReply(finalReply);
        appendHistory("assistant", finalReply, nextScreen, result.understoodSummary);
        if (result.globalAction !== "stop") {
          speak(finalReply);
        } else {
          setVoiceState("idle");
        }
      } catch (err) {
        const msg =
          err instanceof Error
            ? err.message
            : "Could not reach the voice assistant right now.";
        setErrorMessage(msg);
        setVoiceState("idle");
      }
    },
    [
      activeFriendId,
      activeGame,
      appendHistory,
      assistantReply,
      communityEvents,
      findContactByName,
      handleAnswerKbc,
      handleStopAll,
      history,
      kbcIndex,
      language,
      navigateTo,
      pendingConfirmation,
      reminders,
      screen,
      screenHistory,
      speak,
    ]
  );

  const handleMicClick = () => {
    if (voiceState === "listening") {
      recognitionRef.current?.stop();
      setVoiceState("idle");
      return;
    }

    stopSpeaking();
    setErrorMessage(null);
    setInterimTranscript("");

    const handle = startListening(language, {
      onStart: () => setVoiceState("listening"),
      onInterim: (text) => setInterimTranscript(text),
      onFinal: (finalText) => {
        handleVoiceTranscript(finalText);
      },
      onError: (reason) => {
        setErrorMessage(reason);
        setVoiceState("idle");
      },
      onEnd: () => {
        setVoiceState((prev) => (prev === "listening" ? "idle" : prev));
      },
    });

    if (handle) {
      recognitionRef.current = handle;
    }
  };

  const handleGlobalButton = (cmd: "home" | "back" | "repeat" | "help" | "stop") => {
    handleVoiceTranscript(cmd);
  };

  const familyContacts = useMemo(
    () => INITIAL_CONTACTS.filter((c) => c.group === "family"),
    []
  );
  const friendsContacts = useMemo(
    () => INITIAL_CONTACTS.filter((c) => c.group === "friends"),
    []
  );
  const activeFriend = useMemo(
    () => INITIAL_CONTACTS.find((c) => c.id === activeFriendId) || null,
    [activeFriendId]
  );

  return (
    <div className="min-h-screen bg-[#FDF9F6] text-[#2A1F26] pb-24 lg:pb-12">
      {/* 3-Zone Top Bar Contract */}
      <header className="lg:sticky lg:top-0 z-30 bg-[#FDF9F6]/95 backdrop-blur-md border-b border-[#E8DCE2]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Single-line Brand Wordmark */}
          <button
            type="button"
            onClick={() => navigateTo("home")}
            className="text-2xl font-display font-bold tracking-tight text-[#2A1F26] whitespace-nowrap shrink-0 hover:text-[#8E3B5E] transition-colors"
          >
            Wisper Flow
          </button>

          {/* Zone 2: 5 concise single-line nav links */}
          <nav
            aria-label="Primary navigation"
            className="hidden md:flex items-center gap-6 text-base font-medium text-[#5C4D56]"
          >
            {TOP_NAV_LINKS.map((link) => {
              const active = screen === link.id;
              return (
                <button
                  key={link.id}
                  type="button"
                  onClick={() => navigateTo(link.id)}
                  className={`whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors ${
                    active
                      ? "text-[#8E3B5E] border-[#8E3B5E] font-semibold"
                      : "border-transparent hover:text-[#2A1F26]"
                  }`}
                >
                  {link.label}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: 1 primary action */}
          <div className="shrink-0">
            <button
              type="button"
              onClick={() => navigateTo("safety")}
              className="min-h-[44px] rounded-xl bg-[#8E3B5E] hover:bg-[#7A304F] text-white px-4 py-2 text-sm font-semibold whitespace-nowrap shrink-0 transition-colors"
            >
              Safety Help
            </button>
          </div>
        </div>
      </header>

      {/* Main Responsive Workspace */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 pt-6">
        {/* Clean All-9-Screens Switcher Bar */}
        <div
          aria-label="All screens"
          className="mb-6 flex items-center gap-2 overflow-x-auto pb-2"
        >
          {ALL_SCREENS.map((item) => {
            const active = screen === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => navigateTo(item.id)}
                className={`min-h-[44px] rounded-xl px-4 py-2 text-sm font-semibold whitespace-nowrap shrink-0 border transition-colors ${
                  active
                    ? "bg-[#F8EFF2] border-[#8E3B5E] text-[#8E3B5E]"
                    : "bg-white border-[#E8DCE2] text-[#5C4D56] hover:text-[#2A1F26]"
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Active Visual Screen (Left 7 Columns on Desktop) */}
          <div className="lg:col-span-7 xl:col-span-8">
            {screen === "home" && (
              <HomeScreen
                reminders={reminders}
                onNavigate={navigateTo}
                onRunVoicePhrase={handleVoiceTranscript}
                onSpeakText={(t) => {
                  setAssistantReply(t);
                  speak(t);
                }}
              />
            )}

            {screen === "reminders" && (
              <RemindersScreen
                reminders={reminders}
                onToggleDone={(id) =>
                  setReminders((prev) =>
                    prev.map((r) => (r.id === id ? { ...r, done: !r.done } : r))
                  )
                }
                onAddReminder={(title, time, category) =>
                  setReminders((prev) => [
                    { id: `rem-${Date.now()}`, title, time, category, done: false },
                    ...prev,
                  ])
                }
                onDeleteReminder={(id) =>
                  setReminders((prev) => prev.filter((r) => r.id !== id))
                }
                onSpeakText={(t) => {
                  setAssistantReply(t);
                  speak(t);
                }}
              />
            )}

            {screen === "family" && (
              <FamilyScreen
                familyContacts={familyContacts}
                voiceNotes={voiceNotes}
                onCallContact={(c) => {
                  setActiveCall(c);
                  const msg = `Calling ${c.displayName}.`;
                  setAssistantReply(msg);
                  speak(msg);
                }}
                onSendVoiceNote={(contact, message) => {
                  setVoiceNotes((prev) => [
                    {
                      id: `vn-${Date.now()}`,
                      contactId: contact.id,
                      contactName: contact.displayName,
                      message,
                      timestamp: `Today · ${formatNowTime()}`,
                    },
                    ...prev,
                  ]);
                  const msg = `Sent your note to ${contact.name}.`;
                  setAssistantReply(msg);
                  speak(msg);
                }}
              />
            )}

            {screen === "friends" && (
              <FriendsScreen
                friends={friendsContacts}
                activeFriendId={activeFriendId}
                onCallContact={(c) => {
                  setActiveCall(c);
                  const msg = `Calling ${c.displayName}.`;
                  setAssistantReply(msg);
                  speak(msg);
                }}
                onPlayWithFriend={(friend) => {
                  setActiveFriendId(friend.id);
                  navigateTo("games");
                  const msg = `Opened Games with ${friend.displayName}. Would you like KBC Quiz or Shabd Milan?`;
                  setAssistantReply(msg);
                  speak(msg);
                }}
              />
            )}

            {screen === "games" && (
              <GamesScreen
                activeGame={activeGame}
                onSelectGame={(g) => setActiveGame(g)}
                activeFriend={activeFriend}
                kbcIndex={kbcIndex}
                kbcScore={kbcScore}
                kbcBestScore={kbcBestScore}
                kbcFeedback={kbcFeedback}
                kbcEliminated={kbcEliminated}
                kbcHintText={kbcHintText}
                onAnswerKbc={handleAnswerKbc}
                onUseFiftyFifty={() => {
                  const q = KBC_QUESTIONS[kbcIndex % KBC_QUESTIONS.length];
                  const wrong = (["A", "B", "C", "D"] as const).filter(
                    (l) => l !== q.correct
                  );
                  setKbcEliminated(wrong.slice(0, 2));
                  speak("I have removed two incorrect options for you.");
                }}
                onUseAskFriend={() => {
                  const q = KBC_QUESTIONS[kbcIndex % KBC_QUESTIONS.length];
                  setKbcHintText(q.friendHint);
                  speak(q.friendHint);
                }}
                onNextKbc={() => {
                  const next = kbcIndex + 1;
                  setKbcIndex(next);
                  setKbcFeedback(null);
                  setKbcEliminated([]);
                  setKbcHintText(null);
                  const q = KBC_QUESTIONS[next % KBC_QUESTIONS.length];
                  speak(`Next question: ${q.prompt}`);
                }}
                shabdScore={shabdScore}
                onAddShabdPoints={(pts) => {
                  const next = shabdScore + pts;
                  setShabdScore(next);
                  saveShabdScore(next);
                }}
                onSpeakText={(t) => {
                  setAssistantReply(t);
                  speak(t);
                }}
              />
            )}

            {screen === "news" && (
              <NewsScreen
                isSpeaking={voiceState === "speaking"}
                onStopSpeaking={handleStopAll}
                onSpeakText={(t) => {
                  setAssistantReply(t);
                  speak(t);
                }}
              />
            )}

            {screen === "companion" && (
              <CompanionScreen
                history={history}
                onSendMessage={handleVoiceTranscript}
                isProcessing={voiceState === "processing"}
              />
            )}

            {screen === "community" && (
              <CommunityScreen
                events={communityEvents}
                onToggleJoin={(id) => {
                  setCommunityEvents((prev) =>
                    prev.map((ev) => {
                      if (ev.id !== id) return ev;
                      const joining = !ev.joined;
                      const msg = joining
                        ? `You have joined ${ev.title}.`
                        : `Removed RSVP for ${ev.title}.`;
                      setAssistantReply(msg);
                      speak(msg);
                      return {
                        ...ev,
                        joined: joining,
                        attendeesCount: joining
                          ? ev.attendeesCount + 1
                          : Math.max(0, ev.attendeesCount - 1),
                      };
                    })
                  );
                }}
              />
            )}

            {screen === "safety" && (
              <SafetyScreen
                lastCheckIn={lastCheckIn}
                onCheckIn={() => {
                  const nowLabel = `Today at ${formatNowTime()}`;
                  setLastCheckIn(nowLabel);
                  saveLastCheckIn(nowLabel);
                  const msg = "Check-in saved. Aarav and Priya can see you are safe today.";
                  setAssistantReply(msg);
                  speak(msg);
                }}
                sosCountdown={sosCountdown}
                onStartSos={() => {
                  setSosSent(false);
                  setSosCountdown(5);
                  speak("Starting 5 second SOS alert countdown. Say Stop to cancel.");
                }}
                onCancelSos={() => {
                  setSosCountdown(null);
                  setSosSent(false);
                  speak("SOS alert cancelled.");
                }}
                sosSent={sosSent}
                onCallContact={(c) => {
                  setActiveCall(c);
                  speak(`Calling ${c.displayName}.`);
                }}
                sonContact={familyContacts[0]}
              />
            )}
          </div>

          {/* Central Voice Assistant Area (Right 5/4 Columns on Desktop, Bottom Dock on Mobile) */}
          <div className="lg:col-span-5 xl:col-span-4">
            <VoiceAssistantPanel
              voiceState={voiceState}
              language={language}
              onLanguageChange={setLanguage}
              interimTranscript={interimTranscript}
              lastTranscript={lastTranscript}
              assistantReply={assistantReply}
              understoodSummary={understoodSummary}
              errorMessage={errorMessage}
              pendingConfirmation={pendingConfirmation}
              history={history}
              ttsMuted={ttsMuted}
              onToggleMute={() => {
                if (!ttsMuted) stopSpeaking();
                setTtsMuted((m) => !m);
              }}
              onMicClick={handleMicClick}
              onStopAction={handleStopAll}
              onSubmitText={handleVoiceTranscript}
              onGlobalCommand={handleGlobalButton}
              speechSupported={speechSupported}
            />
          </div>
        </div>
      </main>

      {/* Active Call Simulation Overlay */}
      <ActiveCallOverlay
        contact={activeCall}
        onEndCall={() => {
          setActiveCall(null);
          speak("Call ended.");
        }}
      />
    </div>
  );
}
