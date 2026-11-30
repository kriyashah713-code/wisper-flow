import { useState } from "react";
import {
  ArrowLeft,
  ChevronDown,
  ChevronUp,
  HelpCircle,
  Home,
  Mic,
  RotateCcw,
  Send,
  Square,
  Volume2,
  VolumeX,
} from "lucide-react";
import {
  PendingConfirmation,
  VoiceHistoryEntry,
  VoiceLanguage,
  VoiceState,
} from "../types";

interface VoiceAssistantPanelProps {
  voiceState: VoiceState;
  language: VoiceLanguage;
  onLanguageChange: (lang: VoiceLanguage) => void;
  interimTranscript: string;
  lastTranscript: string;
  assistantReply: string;
  understoodSummary: string;
  errorMessage: string | null;
  pendingConfirmation: PendingConfirmation | null;
  history: VoiceHistoryEntry[];
  ttsMuted: boolean;
  onToggleMute: () => void;
  onMicClick: () => void;
  onStopAction: () => void;
  onSubmitText: (text: string) => void;
  onGlobalCommand: (cmd: "home" | "back" | "repeat" | "help" | "stop") => void;
  speechSupported: boolean;
}

const LANGUAGES: Array<{ code: VoiceLanguage; label: string }> = [
  { code: "en-IN", label: "English" },
  { code: "gu-IN", label: "ગુજરાતી" },
  { code: "hi-IN", label: "हिन्दी" },
];

export function VoiceAssistantPanel({
  voiceState,
  language,
  onLanguageChange,
  interimTranscript,
  lastTranscript,
  assistantReply,
  understoodSummary,
  errorMessage,
  pendingConfirmation,
  history,
  ttsMuted,
  onToggleMute,
  onMicClick,
  onStopAction,
  onSubmitText,
  onGlobalCommand,
  speechSupported,
}: VoiceAssistantPanelProps) {
  const [typedInput, setTypedInput] = useState("");
  const [showHistory, setShowHistory] = useState(false);
  const [mobileExpanded, setMobileExpanded] = useState(false);

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!typedInput.trim()) return;
    onSubmitText(typedInput.trim());
    setTypedInput("");
  };

  const stateLabel =
    voiceState === "listening"
      ? "Listening gently..."
      : voiceState === "processing"
      ? "Understanding..."
      : voiceState === "speaking"
      ? "Wisper is speaking..."
      : "No Touch. Just Talk.";

  const stateHint =
    voiceState === "listening"
      ? interimTranscript || "Speak naturally in Gujarati, Hindi, or English"
      : voiceState === "processing"
      ? "Routing your request..."
      : voiceState === "speaking"
      ? "Tap Stop anytime to pause voice"
      : "Tap the microphone and speak";

  return (
    <>
      {/* Desktop Sticky Right-Hand Central Voice Companion */}
      <aside
        aria-label="Central Voice Assistant"
        className="hidden lg:flex lg:flex-col lg:sticky lg:top-24 rounded-3xl bg-white border border-[#E8DCE2] shadow-sm p-6 gap-5"
      >
        <div className="flex items-center justify-between gap-3">
          <div>
            <h2 className="text-xl font-display font-semibold text-[#2A1F26]">
              Wisper Voice
            </h2>
            <p className="text-sm text-[#5C4D56]">{stateLabel}</p>
          </div>
          <button
            type="button"
            onClick={onToggleMute}
            aria-label={ttsMuted ? "Unmute assistant voice" : "Mute assistant voice"}
            className="min-h-[44px] min-w-[44px] rounded-xl border border-[#E8DCE2] bg-[#FDF9F6] hover:bg-[#F8EFF2] flex items-center justify-center text-[#5C4D56] transition-colors"
          >
            {ttsMuted ? <VolumeX className="h-5 w-5" /> : <Volume2 className="h-5 w-5" />}
          </button>
        </div>

        {/* Language Segmented Selector */}
        <div
          role="group"
          aria-label="Voice language"
          className="grid grid-cols-3 gap-1.5 p-1.5 rounded-2xl bg-[#F8EFF2]"
        >
          {LANGUAGES.map((item) => {
            const active = language === item.code;
            return (
              <button
                key={item.code}
                type="button"
                onClick={() => onLanguageChange(item.code)}
                className={`min-h-[44px] rounded-xl px-3 py-2 text-sm font-semibold whitespace-nowrap transition-colors ${
                  active
                    ? "bg-white text-[#8E3B5E] shadow-sm"
                    : "text-[#5C4D56] hover:text-[#2A1F26]"
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </div>

        {/* Large Central Microphone Area */}
        <div className="rounded-3xl bg-gradient-to-b from-[#FDF9F6] to-[#F8EFF2] border border-[#E8DCE2] px-5 py-7 flex flex-col items-center text-center">
          <div className="relative flex items-center justify-center">
            {(voiceState === "listening" || voiceState === "speaking") && (
              <>
                <span
                  aria-hidden="true"
                  className="voice-ripple absolute h-24 w-24 rounded-full bg-[#C0567E]/30"
                />
                <span
                  aria-hidden="true"
                  className="voice-ripple-delayed absolute h-24 w-24 rounded-full bg-[#8E3B5E]/20"
                />
              </>
            )}

            <button
              type="button"
              onClick={voiceState === "speaking" ? onStopAction : onMicClick}
              aria-label={
                voiceState === "listening"
                  ? "Stop listening"
                  : voiceState === "speaking"
                  ? "Stop speaking"
                  : "Start talking to Wisper"
              }
              className={`relative z-10 h-24 w-24 rounded-full flex items-center justify-center shadow-lg transition-transform active:scale-95 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#8E3B5E]/40 ${
                voiceState === "listening"
                  ? "bg-[#B33951] text-white"
                  : voiceState === "processing"
                  ? "bg-[#6A5294] text-white"
                  : voiceState === "speaking"
                  ? "bg-[#8E3B5E] text-white"
                  : "bg-[#8E3B5E] hover:bg-[#7A304F] text-white"
              }`}
            >
              {voiceState === "speaking" ? (
                <Square className="h-8 w-8 fill-current" />
              ) : (
                <Mic className="h-10 w-10" />
              )}
            </button>
          </div>

          <p className="mt-4 text-lg font-semibold text-[#2A1F26]">{stateLabel}</p>
          <p className="mt-1 text-sm text-[#5C4D56] min-h-[2.5rem] flex items-center justify-center">
            {stateHint}
          </p>

          {!speechSupported && (
            <p className="mt-2 text-xs text-[#6A5294]">
              Browser speech mic unavailable here — type or tap phrases below to hear responses.
            </p>
          )}
        </div>

        {/* Assistant Response & Context Confirmation */}
        {(assistantReply || lastTranscript || errorMessage) && (
          <div className="rounded-2xl bg-[#F3EFF8]/70 border border-[#E4DCF0] p-4 space-y-2">
            {lastTranscript && (
              <p className="text-sm text-[#5C4D56]">
                You said: <span className="font-semibold text-[#2A1F26]">“{lastTranscript}”</span>
              </p>
            )}
            {understoodSummary && (
              <p className="text-xs font-medium text-[#6A5294]">
                Action · {understoodSummary}
              </p>
            )}
            {assistantReply && (
              <p className="text-base leading-relaxed font-medium text-[#2A1F26]">
                {assistantReply}
              </p>
            )}
            {errorMessage && (
              <p className="text-sm font-medium text-[#962D42]">{errorMessage}</p>
            )}

            {pendingConfirmation && pendingConfirmation.options.length > 0 && (
              <div className="pt-2 space-y-2">
                <p className="text-xs font-semibold text-[#6A5294]">
                  Tap an option or reply by voice (e.g. “Nahi, Ramesh ne.”):
                </p>
                <div className="flex flex-wrap gap-2">
                  {pendingConfirmation.options.map((opt) => (
                    <button
                      key={opt.label}
                      type="button"
                      onClick={() => onSubmitText(opt.command)}
                      className="min-h-[44px] rounded-xl bg-white border border-[#D8CEEB] hover:border-[#8E3B5E] hover:bg-[#FDF9F6] px-4 py-2 text-sm font-semibold text-[#2A1F26] transition-colors"
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Type or Speak Fallback Bar */}
        <form onSubmit={handleFormSubmit} className="flex items-center gap-2">
          <input
            type="text"
            value={typedInput}
            onChange={(e) => setTypedInput(e.target.value)}
            placeholder="Say or type: Ramesh ne call karo..."
            aria-label="Type a voice command"
            className="flex-1 min-h-[48px] rounded-xl border border-[#E8DCE2] bg-[#FDF9F6] px-4 text-base text-[#2A1F26] placeholder:text-[#7D6C76] focus:outline-none focus:border-[#8E3B5E]"
          />
          <button
            type="submit"
            aria-label="Send voice command"
            className="min-h-[48px] min-w-[48px] rounded-xl bg-[#8E3B5E] hover:bg-[#7A304F] text-white flex items-center justify-center transition-colors"
          >
            <Send className="h-5 w-5" />
          </button>
        </form>

        {/* Global Voice Controls */}
        <div className="flex flex-wrap items-center gap-2 pt-1 border-t border-[#E8DCE2]">
          <button
            type="button"
            onClick={() => onGlobalCommand("home")}
            className="min-h-[40px] rounded-xl bg-[#FDF9F6] border border-[#E8DCE2] hover:bg-[#F8EFF2] px-3 py-1.5 text-sm font-medium text-[#2A1F26] inline-flex items-center gap-1.5"
          >
            <Home className="h-4 w-4 text-[#8E3B5E]" />
            <span>Home</span>
          </button>
          <button
            type="button"
            onClick={() => onGlobalCommand("back")}
            className="min-h-[40px] rounded-xl bg-[#FDF9F6] border border-[#E8DCE2] hover:bg-[#F8EFF2] px-3 py-1.5 text-sm font-medium text-[#2A1F26] inline-flex items-center gap-1.5"
          >
            <ArrowLeft className="h-4 w-4 text-[#8E3B5E]" />
            <span>Back</span>
          </button>
          <button
            type="button"
            onClick={() => onGlobalCommand("repeat")}
            className="min-h-[40px] rounded-xl bg-[#FDF9F6] border border-[#E8DCE2] hover:bg-[#F8EFF2] px-3 py-1.5 text-sm font-medium text-[#2A1F26] inline-flex items-center gap-1.5"
          >
            <RotateCcw className="h-4 w-4 text-[#8E3B5E]" />
            <span>Repeat</span>
          </button>
          <button
            type="button"
            onClick={() => onGlobalCommand("help")}
            className="min-h-[40px] rounded-xl bg-[#FDF9F6] border border-[#E8DCE2] hover:bg-[#F8EFF2] px-3 py-1.5 text-sm font-medium text-[#2A1F26] inline-flex items-center gap-1.5"
          >
            <HelpCircle className="h-4 w-4 text-[#8E3B5E]" />
            <span>Help</span>
          </button>
        </div>

        {/* Collapsible Voice History */}
        <div>
          <button
            type="button"
            onClick={() => setShowHistory((v) => !v)}
            className="w-full min-h-[44px] flex items-center justify-between text-sm font-semibold text-[#5C4D56] hover:text-[#2A1F26]"
          >
            <span>Recent Voice History ({history.length})</span>
            {showHistory ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
          </button>
          {showHistory && (
            <div className="mt-2 max-h-52 overflow-y-auto space-y-2.5 pr-1">
              {history.length === 0 ? (
                <p className="text-sm text-[#7D6C76]">
                  Your recent voice requests will appear here for easy context recovery.
                </p>
              ) : (
                [...history].reverse().map((entry) => (
                  <div
                    key={entry.id}
                    className="pb-2 border-b border-[#F1E8ED] last:border-b-0 text-sm"
                  >
                    <p className="text-xs text-[#7D6C76]">
                      {entry.role === "user" ? "You" : "Wisper"} · {entry.screen} · {entry.timestamp}
                    </p>
                    <p className="mt-0.5 text-[#2A1F26] font-medium">{entry.text}</p>
                  </div>
                ))
              )}
            </div>
          )}
        </div>
      </aside>

      {/* Mobile Compact Bottom Dock (68px <= 15% mobile sticky cap) + Expandable Drawer */}
      <div className="lg:hidden">
        {mobileExpanded && (
          <div className="fixed inset-0 z-40 bg-[#2A1F26]/50 backdrop-blur-sm flex items-end">
            <div className="w-full max-h-[82vh] overflow-y-auto rounded-t-3xl bg-[#FDF9F6] border-t border-[#E8DCE2] p-5 space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-lg font-display font-semibold text-[#2A1F26]">
                  Wisper Voice Companion
                </span>
                <button
                  type="button"
                  onClick={() => setMobileExpanded(false)}
                  className="min-h-[44px] px-4 rounded-xl bg-white border border-[#E8DCE2] text-sm font-semibold text-[#2A1F26]"
                >
                  Close
                </button>
              </div>

              <div className="grid grid-cols-3 gap-1.5 p-1 rounded-2xl bg-[#F8EFF2]">
                {LANGUAGES.map((item) => (
                  <button
                    key={item.code}
                    type="button"
                    onClick={() => onLanguageChange(item.code)}
                    className={`min-h-[44px] rounded-xl text-sm font-semibold ${
                      language === item.code
                        ? "bg-white text-[#8E3B5E] shadow-sm"
                        : "text-[#5C4D56]"
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>

              {(assistantReply || lastTranscript || errorMessage) && (
                <div className="rounded-2xl bg-[#F3EFF8] border border-[#E4DCF0] p-4 space-y-2">
                  {lastTranscript && (
                    <p className="text-sm text-[#5C4D56]">
                      You: <strong className="text-[#2A1F26]">“{lastTranscript}”</strong>
                    </p>
                  )}
                  {assistantReply && (
                    <p className="text-base font-medium text-[#2A1F26]">{assistantReply}</p>
                  )}
                  {errorMessage && (
                    <p className="text-sm font-medium text-[#962D42]">{errorMessage}</p>
                  )}
                  {pendingConfirmation && pendingConfirmation.options.length > 0 && (
                    <div className="flex flex-wrap gap-2 pt-2">
                      {pendingConfirmation.options.map((opt) => (
                        <button
                          key={opt.label}
                          type="button"
                          onClick={() => onSubmitText(opt.command)}
                          className="min-h-[44px] rounded-xl bg-white border border-[#D8CEEB] px-3.5 py-2 text-sm font-semibold text-[#2A1F26]"
                        >
                          {opt.label}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              )}

              <form onSubmit={handleFormSubmit} className="flex items-center gap-2">
                <input
                  type="text"
                  value={typedInput}
                  onChange={(e) => setTypedInput(e.target.value)}
                  placeholder="Type a voice command..."
                  className="flex-1 min-h-[48px] rounded-xl border border-[#E8DCE2] bg-white px-4 text-base text-[#2A1F26]"
                />
                <button
                  type="submit"
                  className="min-h-[48px] min-w-[48px] rounded-xl bg-[#8E3B5E] text-white flex items-center justify-center"
                >
                  <Send className="h-5 w-5" />
                </button>
              </form>

              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => onGlobalCommand("home")}
                  className="min-h-[44px] px-3.5 rounded-xl bg-white border border-[#E8DCE2] text-sm font-medium"
                >
                  Home
                </button>
                <button
                  type="button"
                  onClick={() => onGlobalCommand("back")}
                  className="min-h-[44px] px-3.5 rounded-xl bg-white border border-[#E8DCE2] text-sm font-medium"
                >
                  Back
                </button>
                <button
                  type="button"
                  onClick={() => onGlobalCommand("repeat")}
                  className="min-h-[44px] px-3.5 rounded-xl bg-white border border-[#E8DCE2] text-sm font-medium"
                >
                  Repeat
                </button>
                <button
                  type="button"
                  onClick={() => onGlobalCommand("help")}
                  className="min-h-[44px] px-3.5 rounded-xl bg-white border border-[#E8DCE2] text-sm font-medium"
                >
                  Help
                </button>
              </div>
            </div>
          </div>
        )}

        <div className="fixed bottom-0 left-0 right-0 z-30 h-[68px] bg-white/95 backdrop-blur-md border-t border-[#E8DCE2] px-4 flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => setMobileExpanded(true)}
            className="flex-1 min-w-0 text-left min-h-[44px] flex flex-col justify-center"
          >
            <span className="text-sm font-semibold text-[#2A1F26] truncate">
              {voiceState === "listening"
                ? interimTranscript || "Listening..."
                : assistantReply || "Tap Mic & Just Talk"}
            </span>
            <span className="text-xs text-[#5C4D56] truncate">
              {voiceState === "idle" ? "Tap here for text, history & languages" : stateLabel}
            </span>
          </button>

          <button
            type="button"
            onClick={voiceState === "speaking" ? onStopAction : onMicClick}
            aria-label={voiceState === "listening" ? "Stop listening" : "Speak to Wisper"}
            className={`h-12 w-12 shrink-0 rounded-full flex items-center justify-center shadow-md text-white transition-transform active:scale-95 ${
              voiceState === "listening"
                ? "bg-[#B33951]"
                : voiceState === "processing"
                ? "bg-[#6A5294]"
                : "bg-[#8E3B5E]"
            }`}
          >
            {voiceState === "speaking" ? (
              <Square className="h-5 w-5 fill-current" />
            ) : (
              <Mic className="h-6 w-6" />
            )}
          </button>
        </div>
      </div>
    </>
  );
}
