import { useEffect, useState } from "react";
import {
  AlertTriangle,
  CalendarCheck,
  CheckCircle2,
  Lightbulb,
  Phone,
  PhoneCall,
  Play,
  Send,
  ShieldCheck,
  Square,
  Trophy,
  Volume2,
} from "lucide-react";
import {
  APP_IMAGES,
  KBC_QUESTIONS,
  NEWS_ARTICLES,
  SHABD_ROUNDS,
} from "../../data/seedData";
import {
  CommunityEvent,
  ContactItem,
  VoiceHistoryEntry,
} from "../../types";

interface GamesScreenProps {
  activeGame: "kbc" | "shabd";
  onSelectGame: (game: "kbc" | "shabd") => void;
  activeFriend: ContactItem | null;
  kbcIndex: number;
  kbcScore: number;
  kbcBestScore: number;
  kbcFeedback: string | null;
  kbcEliminated: Array<"A" | "B" | "C" | "D">;
  kbcHintText: string | null;
  onAnswerKbc: (option: "A" | "B" | "C" | "D") => void;
  onUseFiftyFifty: () => void;
  onUseAskFriend: () => void;
  onNextKbc: () => void;
  shabdScore: number;
  onAddShabdPoints: (pts: number) => void;
  onSpeakText: (text: string) => void;
}

export function GamesScreen({
  activeGame,
  onSelectGame,
  activeFriend,
  kbcIndex,
  kbcScore,
  kbcBestScore,
  kbcFeedback,
  kbcEliminated,
  kbcHintText,
  onAnswerKbc,
  onUseFiftyFifty,
  onUseAskFriend,
  onNextKbc,
  shabdScore,
  onAddShabdPoints,
  onSpeakText,
}: GamesScreenProps) {
  const [shabdIndex, setShabdIndex] = useState(0);
  const [shabdResult, setShabdResult] = useState<string | null>(null);

  const currentQ = KBC_QUESTIONS[kbcIndex % KBC_QUESTIONS.length];
  const currentShabd = SHABD_ROUNDS[shabdIndex % SHABD_ROUNDS.length];

  const handleShabdOption = (choice: string) => {
    if (choice === currentShabd.answer) {
      onAddShabdPoints(100);
      const msg = `Shabash! "${choice}" is correct — ${currentShabd.meaning}`;
      setShabdResult(msg);
      onSpeakText(msg);
    } else {
      const msg = `Good try! The answer is "${currentShabd.answer}" — ${currentShabd.meaning}`;
      setShabdResult(msg);
      onSpeakText(msg);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-display font-semibold text-[#2A1F26]">
            Games & Mind Play
          </h1>
          <p className="mt-1 text-base text-[#5C4D56]">
            {activeFriend
              ? `Playing together with ${activeFriend.displayName}`
              : "Say “KBC wala” or “Mare Ramesh sathe game ramvi che”"}
          </p>
        </div>

        <div className="inline-flex items-center gap-1 p-1.5 rounded-2xl bg-[#F8EFF2]">
          <button
            type="button"
            onClick={() => onSelectGame("kbc")}
            className={`min-h-[44px] rounded-xl px-4 py-2 text-sm font-semibold transition-colors ${
              activeGame === "kbc" ? "bg-white text-[#8E3B5E] shadow-sm" : "text-[#5C4D56]"
            }`}
          >
            KBC Quiz
          </button>
          <button
            type="button"
            onClick={() => onSelectGame("shabd")}
            className={`min-h-[44px] rounded-xl px-4 py-2 text-sm font-semibold transition-colors ${
              activeGame === "shabd" ? "bg-white text-[#8E3B5E] shadow-sm" : "text-[#5C4D56]"
            }`}
          >
            Shabd Milan
          </button>
        </div>
      </div>

      {/* Partner Banner when Friend Selected */}
      {activeFriend && (
        <div className="rounded-2xl bg-[#F3EFF8] border border-[#DFD5EE] p-4 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            {activeFriend.avatarUrl ? (
              <img
                src={activeFriend.avatarUrl}
                alt={activeFriend.displayName}
                referrerPolicy="no-referrer"
                className="h-12 w-12 rounded-full object-cover"
              />
            ) : (
              <div className="h-12 w-12 rounded-full bg-white flex items-center justify-center font-display font-semibold text-[#6A5294]">
                {activeFriend.initials}
              </div>
            )}
            <div>
              <p className="text-base font-semibold text-[#2A1F26]">
                Partner: {activeFriend.displayName}
              </p>
              <p className="text-sm text-[#5C4D56]">
                Connected for friendly turns & Phone-a-Friend hints
              </p>
            </div>
          </div>
          <span className="text-sm font-semibold text-[#6A5294] tabular-nums">
            Best Score · {kbcBestScore}
          </span>
        </div>
      )}

      {activeGame === "kbc" ? (
        <div className="rounded-3xl bg-white border border-[#E8DCE2] p-6 sm:p-7 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3 text-sm font-medium text-[#5C4D56] tabular-nums">
              <Trophy className="h-5 w-5 text-[#8E3B5E]" />
              <span>Question {(kbcIndex % KBC_QUESTIONS.length) + 1} of {KBC_QUESTIONS.length}</span>
              <span aria-hidden="true">·</span>
              <span>Score: {kbcScore} pts</span>
              <span aria-hidden="true">·</span>
              <span>For {currentQ.points} pts</span>
            </div>

            <button
              type="button"
              onClick={() =>
                onSpeakText(
                  `${currentQ.prompt} Option A: ${currentQ.options.A}. Option B: ${currentQ.options.B}. Option C: ${currentQ.options.C}. Option D: ${currentQ.options.D}.`
                )
              }
              className="min-h-[44px] rounded-xl bg-[#FDF9F6] border border-[#E8DCE2] px-4 py-2 text-sm font-semibold text-[#2A1F26] inline-flex items-center gap-2"
            >
              <Volume2 className="h-4 w-4 text-[#8E3B5E]" />
              <span>Read Aloud</span>
            </button>
          </div>

          <h2 className="text-2xl font-display font-semibold text-[#2A1F26] leading-snug">
            {currentQ.prompt}
          </h2>

          {/* Options Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            {(["A", "B", "C", "D"] as const).map((letter) => {
              const hidden = kbcEliminated.includes(letter);
              return (
                <button
                  key={letter}
                  type="button"
                  disabled={hidden}
                  onClick={() => onAnswerKbc(letter)}
                  className={`min-h-[60px] rounded-2xl border px-5 py-4 text-left flex items-center gap-3 transition-colors ${
                    hidden
                      ? "bg-[#FDF9F6] border-[#F1E8ED] text-[#C2B3BC] cursor-not-allowed"
                      : "bg-[#FDF9F6] border-[#E8DCE2] hover:border-[#8E3B5E] hover:bg-[#F8EFF2] text-[#2A1F26]"
                  }`}
                >
                  <span className="h-9 w-9 shrink-0 rounded-xl bg-white border border-[#E8DCE2] flex items-center justify-center font-bold text-[#8E3B5E]">
                    {letter}
                  </span>
                  <span className="text-lg font-medium">
                    {hidden ? "Eliminated" : currentQ.options[letter]}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Lifelines & Feedback */}
          <div className="flex flex-wrap items-center gap-3 pt-2 border-t border-[#F1E8ED]">
            <button
              type="button"
              onClick={onUseFiftyFifty}
              className="min-h-[44px] rounded-xl bg-[#F3EFF8] hover:bg-[#E7DFF3] px-4 py-2 text-sm font-semibold text-[#6A5294]"
            >
              50-50 Lifeline
            </button>
            <button
              type="button"
              onClick={onUseAskFriend}
              className="min-h-[44px] rounded-xl bg-[#F8EFF2] hover:bg-[#F1E0E7] px-4 py-2 text-sm font-semibold text-[#8E3B5E] inline-flex items-center gap-2"
            >
              <Lightbulb className="h-4 w-4" />
              <span>Ask {activeFriend?.name || "Ramesh"}</span>
            </button>
            <button
              type="button"
              onClick={onNextKbc}
              className="ml-auto min-h-[44px] rounded-xl bg-[#8E3B5E] hover:bg-[#7A304F] text-white px-5 py-2 text-sm font-semibold"
            >
              Next Question
            </button>
          </div>

          {kbcHintText && (
            <div className="rounded-2xl bg-[#F8EFF2] border border-[#E8DCE2] p-4 text-base text-[#2A1F26]">
              {kbcHintText}
            </div>
          )}

          {kbcFeedback && (
            <div className="rounded-2xl bg-[#F3EFF8] border border-[#DFD5EE] p-4 text-lg font-medium text-[#2A1F26]">
              {kbcFeedback}
            </div>
          )}
        </div>
      ) : (
        <div className="rounded-3xl bg-white border border-[#E8DCE2] p-6 sm:p-7 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-sm font-medium text-[#6A5294] tabular-nums">
              Shabd Milan · Round {(shabdIndex % SHABD_ROUNDS.length) + 1} · Score: {shabdScore} pts
            </p>
            <button
              type="button"
              onClick={() => onSpeakText(currentShabd.clue)}
              className="min-h-[44px] rounded-xl bg-[#FDF9F6] border border-[#E8DCE2] px-4 py-2 text-sm font-semibold text-[#2A1F26] inline-flex items-center gap-2"
            >
              <Volume2 className="h-4 w-4 text-[#8E3B5E]" />
              <span>Read Clue</span>
            </button>
          </div>

          <h2 className="text-2xl font-display font-semibold text-[#2A1F26]">
            {currentShabd.clue}
          </h2>

          <div className="grid grid-cols-2 gap-3.5">
            {currentShabd.options.map((opt) => (
              <button
                key={opt}
                type="button"
                onClick={() => handleShabdOption(opt)}
                className="min-h-[56px] rounded-2xl bg-[#FDF9F6] border border-[#E8DCE2] hover:border-[#8E3B5E] hover:bg-[#F8EFF2] px-5 py-3 text-lg font-semibold text-[#2A1F26]"
              >
                {opt}
              </button>
            ))}
          </div>

          {shabdResult && (
            <div className="rounded-2xl bg-[#F3EFF8] border border-[#DFD5EE] p-4 flex flex-wrap items-center justify-between gap-3">
              <p className="text-base font-medium text-[#2A1F26]">{shabdResult}</p>
              <button
                type="button"
                onClick={() => {
                  setShabdResult(null);
                  setShabdIndex((i) => i + 1);
                }}
                className="min-h-[44px] rounded-xl bg-[#8E3B5E] text-white px-4 py-2 text-sm font-semibold"
              >
                Next Proverb
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

interface NewsScreenProps {
  onSpeakText: (text: string) => void;
  onStopSpeaking: () => void;
  isSpeaking: boolean;
}

export function NewsScreen({ onSpeakText, onStopSpeaking, isSpeaking }: NewsScreenProps) {
  const playFullBriefing = () => {
    const fullText = NEWS_ARTICLES.map(
      (a, idx) => `Story ${idx + 1}: ${a.title}. ${a.summary}`
    ).join(" ");
    onSpeakText(fullText);
  };

  return (
    <div className="space-y-6">
      <section className="rounded-3xl bg-white border border-[#E8DCE2] overflow-hidden grid grid-cols-1 md:grid-cols-12 items-stretch">
        <div className="md:col-span-7 p-6 sm:p-7 flex flex-col justify-between gap-4">
          <div>
            <p className="text-sm font-semibold text-[#8E3B5E]">
              Calm Morning Dispatch · No Stress Headlines
            </p>
            <h1 className="mt-1 text-3xl font-display font-semibold text-[#2A1F26]">
              Today’s News & Wellness
            </h1>
            <p className="mt-2 text-base text-[#5C4D56]">
              Curated local stories, health tips, and weather — ready to read aloud over morning chai.
            </p>
          </div>

          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={isSpeaking ? onStopSpeaking : playFullBriefing}
              className="min-h-[48px] rounded-2xl bg-[#8E3B5E] hover:bg-[#7A304F] text-white px-5 py-3 text-base font-semibold inline-flex items-center gap-2"
            >
              {isSpeaking ? <Square className="h-4 w-4 fill-current" /> : <Play className="h-4 w-4" />}
              <span>{isSpeaking ? "Stop Reading" : "Listen to Morning Briefing"}</span>
            </button>
          </div>
        </div>

        <div className="md:col-span-5 min-h-[200px] bg-gradient-to-br from-[#F8EFF2] to-[#FDF9F6]">
          <img
            src={APP_IMAGES.morningChai}
            alt="Steaming cup of masala chai with reading glasses and pink rose petals"
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover"
          />
        </div>
      </section>

      <div className="space-y-4">
        {NEWS_ARTICLES.map((article) => (
          <article
            key={article.id}
            className="rounded-3xl bg-white border border-[#E8DCE2] p-6 flex flex-col sm:flex-row sm:items-start justify-between gap-4"
          >
            <div className="space-y-2">
              <p className="text-xs font-medium text-[#6A5294]">
                {article.category} · {article.dateLabel} · {article.readTime}
              </p>
              <h2 className="text-xl font-display font-semibold text-[#2A1F26]">
                {article.title}
              </h2>
              <p className="text-base leading-relaxed text-[#5C4D56]">{article.summary}</p>
            </div>

            <button
              type="button"
              onClick={() => onSpeakText(`${article.title}. ${article.summary}`)}
              className="min-h-[44px] shrink-0 rounded-xl bg-[#FDF9F6] border border-[#E8DCE2] hover:border-[#8E3B5E] px-4 py-2.5 text-sm font-semibold text-[#2A1F26] inline-flex items-center gap-2"
            >
              <Volume2 className="h-4 w-4 text-[#8E3B5E]" />
              <span>Listen</span>
            </button>
          </article>
        ))}
      </div>
    </div>
  );
}

interface CompanionScreenProps {
  history: VoiceHistoryEntry[];
  onSendMessage: (text: string) => void;
  isProcessing: boolean;
}

export function CompanionScreen({
  history,
  onSendMessage,
  isProcessing,
}: CompanionScreenProps) {
  const [message, setMessage] = useState("");

  const starters = [
    "Tell me a short peaceful story for the afternoon",
    "Suggest 2 gentle knee stretches for seniors",
    "Share a warm Gujarati suvichar",
    "What is a good evening snack for digestion?",
  ];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!message.trim() || isProcessing) return;
    onSendMessage(message.trim());
    setMessage("");
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-display font-semibold text-[#2A1F26]">
          Wisper Companion
        </h1>
        <p className="mt-1 text-base text-[#5C4D56]">
          Always here for a gentle chat, health question, story, or company.
        </p>
      </div>

      {/* Quick Conversation Starters */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {starters.map((prompt) => (
          <button
            key={prompt}
            type="button"
            disabled={isProcessing}
            onClick={() => onSendMessage(prompt)}
            className="text-left min-h-[56px] rounded-2xl bg-white border border-[#E8DCE2] hover:border-[#8E3B5E] px-4 py-3 text-base font-medium text-[#2A1F26] transition-colors"
          >
            “{prompt}”
          </button>
        ))}
      </div>

      {/* Conversation Thread */}
      <div className="rounded-3xl bg-white border border-[#E8DCE2] p-6 space-y-4">
        <div className="space-y-4 max-h-[340px] overflow-y-auto pr-1">
          {history.length === 0 ? (
            <p className="text-base text-[#5C4D56]">
              Start speaking or tap any topic above — I will answer gently and read it aloud for you.
            </p>
          ) : (
            history.slice(-8).map((item) => (
              <div
                key={item.id}
                className={`rounded-2xl p-4 ${
                  item.role === "user"
                    ? "bg-[#FDF9F6] border border-[#E8DCE2] ml-6"
                    : "bg-[#F3EFF8] border border-[#E4DCF0] mr-6"
                }`}
              >
                <p className="text-xs font-medium text-[#6A5294]">
                  {item.role === "user" ? "You" : "Wisper"} · {item.timestamp}
                </p>
                <p className="mt-1 text-base leading-relaxed text-[#2A1F26]">{item.text}</p>
              </div>
            ))
          )}
        </div>

        <form onSubmit={handleSubmit} className="flex items-center gap-3 pt-2 border-t border-[#F1E8ED]">
          <input
            type="text"
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="Ask anything in Gujarati, Hindi, or English..."
            className="flex-1 min-h-[48px] rounded-xl border border-[#E8DCE2] bg-[#FDF9F6] px-4 text-base text-[#2A1F26]"
          />
          <button
            type="submit"
            disabled={isProcessing}
            className="min-h-[48px] rounded-xl bg-[#8E3B5E] hover:bg-[#7A304F] disabled:opacity-60 text-white px-5 font-semibold inline-flex items-center gap-2"
          >
            <Send className="h-4 w-4" />
            <span>{isProcessing ? "Thinking..." : "Talk"}</span>
          </button>
        </form>
      </div>
    </div>
  );
}

interface CommunityScreenProps {
  events: CommunityEvent[];
  onToggleJoin: (eventId: string) => void;
}

export function CommunityScreen({ events, onToggleJoin }: CommunityScreenProps) {
  return (
    <div className="space-y-6">
      <section className="rounded-3xl bg-white border border-[#E8DCE2] overflow-hidden grid grid-cols-1 md:grid-cols-12 items-stretch">
        <div className="md:col-span-6 p-6 sm:p-7 flex flex-col justify-center">
          <p className="text-sm font-semibold text-[#8E3B5E]">
            Neighborhood Gatherings
          </p>
          <h1 className="mt-1 text-3xl font-display font-semibold text-[#2A1F26]">
            Senior Community Clubs
          </h1>
          <p className="mt-2 text-base text-[#5C4D56]">
            Join morning laughter sessions, bhajan evenings, and gentle park walks near you.
          </p>
        </div>
        <div className="md:col-span-6 min-h-[210px] bg-gradient-to-br from-[#F8EFF2] to-[#F3EFF8]">
          <img
            src={APP_IMAGES.communityClub}
            alt="Cheerful Indian senior citizens having morning tea together in a sunlit park pavilion"
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover"
          />
        </div>
      </section>

      <div className="space-y-4">
        {events.map((ev) => (
          <div
            key={ev.id}
            className="rounded-3xl bg-white border border-[#E8DCE2] p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
          >
            <div>
              <p className="text-xs font-medium text-[#6A5294]">
                {ev.schedule} · {ev.location} · {ev.attendeesCount} seniors attending
              </p>
              <h2 className="mt-1 text-xl font-display font-semibold text-[#2A1F26]">
                {ev.title}
              </h2>
              <p className="mt-1 text-base text-[#5C4D56]">{ev.host}</p>
            </div>

            <button
              type="button"
              onClick={() => onToggleJoin(ev.id)}
              className={`min-h-[48px] shrink-0 rounded-2xl px-6 py-3 text-base font-semibold inline-flex items-center justify-center gap-2 transition-colors ${
                ev.joined
                  ? "bg-[#F3EFF8] text-[#6A5294] border border-[#D8CEEB]"
                  : "bg-[#8E3B5E] hover:bg-[#7A304F] text-white"
              }`}
            >
              <CalendarCheck className="h-5 w-5" />
              <span>{ev.joined ? "Joined · Going" : "Join Gathering"}</span>
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}

interface SafetyScreenProps {
  lastCheckIn: string | null;
  onCheckIn: () => void;
  sosCountdown: number | null;
  onStartSos: () => void;
  onCancelSos: () => void;
  sosSent: boolean;
  onCallContact: (contact: ContactItem) => void;
  sonContact: ContactItem;
}

export function SafetyScreen({
  lastCheckIn,
  onCheckIn,
  sosCountdown,
  onStartSos,
  onCancelSos,
  sosSent,
  onCallContact,
  sonContact,
}: SafetyScreenProps) {
  const doctorContact: ContactItem = {
    id: "doc-mehta",
    name: "Dr. Mehta",
    displayName: "Dr. Arvind Mehta (Family Doctor)",
    relation: "General Physician · Navrangpura Clinic",
    group: "friends",
    phone: "+91 98250 99108",
    initials: "DM",
    statusText: "Clinic Open",
  };

  const emergencyHelpline: ContactItem = {
    id: "helpline-108",
    name: "108 Emergency",
    displayName: "108 Medical & Emergency Helpline",
    relation: "24x7 Ambulance & Senior Assistance",
    group: "friends",
    phone: "108",
    initials: "108",
    statusText: "24x7 Priority Response",
  };

  // Keep subtle tick animation strictly functional
  useEffect(() => {
    // managed in parent App state so voice "Stop" / "Cancel" also cancels SOS
  }, [sosCountdown]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-display font-semibold text-[#2A1F26]">
          Safety & Care Support
        </h1>
        <p className="mt-1 text-base text-[#5C4D56]">
          Calm, one-tap help anytime. Say “Call Dr. Mehta” or “Stop” to cancel an alert.
        </p>
      </div>

      {/* Daily Check-In + Emergency SOS */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <div className="rounded-3xl bg-white border border-[#E8DCE2] p-6 flex flex-col justify-between gap-5">
          <div>
            <div className="h-12 w-12 rounded-2xl bg-[#F3EFF8] text-[#6A5294] flex items-center justify-center">
              <ShieldCheck className="h-6 w-6" />
            </div>
            <h2 className="mt-4 text-2xl font-display font-semibold text-[#2A1F26]">
              Daily Wellness Check-In
            </h2>
            <p className="mt-1 text-base text-[#5C4D56]">
              Let Aarav & Priya know you are comfortable and doing well today.
            </p>
            {lastCheckIn && (
              <p className="mt-3 text-sm font-medium text-[#6A5294] inline-flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4" />
                <span>Checked in · {lastCheckIn}</span>
              </p>
            )}
          </div>

          <button
            type="button"
            onClick={onCheckIn}
            className="w-full min-h-[54px] rounded-2xl bg-[#6A5294] hover:bg-[#58427D] text-white text-lg font-semibold"
          >
            {lastCheckIn ? "Update: I Am Safe Today" : "Tap: I Am Safe Today"}
          </button>
        </div>

        <div className="rounded-3xl bg-[#F8EFF2] border border-[#E8DCE2] p-6 flex flex-col justify-between gap-5">
          <div>
            <div className="h-12 w-12 rounded-2xl bg-white text-[#B33951] flex items-center justify-center">
              <AlertTriangle className="h-6 w-6" />
            </div>
            <h2 className="mt-4 text-2xl font-display font-semibold text-[#2A1F26]">
              Urgent Family SOS
            </h2>
            <p className="mt-1 text-base text-[#5C4D56]">
              Sends an immediate alert and location ping to Aarav and Dr. Mehta after a 5-second countdown.
            </p>
          </div>

          {sosCountdown !== null ? (
            <div className="space-y-3">
              <p className="text-lg font-bold text-[#962D42] tabular-nums">
                Sending urgent alert in {sosCountdown}s...
              </p>
              <button
                type="button"
                onClick={onCancelSos}
                className="w-full min-h-[54px] rounded-2xl bg-white border-2 border-[#B33951] text-[#962D42] text-lg font-semibold"
              >
                Cancel SOS (or say Stop)
              </button>
            </div>
          ) : sosSent ? (
            <div className="space-y-3">
              <p className="text-base font-semibold text-[#962D42]">
                SOS Alert Sent to Aarav & Dr. Mehta. Help is notified.
              </p>
              <button
                type="button"
                onClick={onCancelSos}
                className="w-full min-h-[48px] rounded-2xl bg-white border border-[#E8DCE2] text-[#2A1F26] font-semibold"
              >
                Clear Alert Status
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={onStartSos}
              className="w-full min-h-[54px] rounded-2xl bg-[#B33951] hover:bg-[#962D42] text-white text-lg font-semibold inline-flex items-center justify-center gap-2"
            >
              <PhoneCall className="h-5 w-5" />
              <span>Trigger SOS Alert</span>
            </button>
          )}
        </div>
      </div>

      {/* Priority Speed-Dial Contacts */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {[sonContact, doctorContact, emergencyHelpline].map((person) => (
          <div
            key={person.id}
            className="rounded-3xl bg-white border border-[#E8DCE2] p-5 flex flex-col justify-between gap-4"
          >
            <div>
              <h3 className="text-xl font-display font-semibold text-[#2A1F26]">
                {person.displayName}
              </h3>
              <p className="mt-1 text-sm text-[#5C4D56]">{person.relation}</p>
              <p className="mt-2 text-base font-semibold tabular-nums text-[#8E3B5E]">
                {person.phone}
              </p>
            </div>
            <button
              type="button"
              onClick={() => onCallContact(person)}
              className="w-full min-h-[48px] rounded-2xl bg-[#FDF9F6] border border-[#E8DCE2] hover:border-[#8E3B5E] text-[#2A1F26] font-semibold inline-flex items-center justify-center gap-2"
            >
              <Phone className="h-4 w-4 text-[#8E3B5E]" />
              <span>Call Now</span>
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
