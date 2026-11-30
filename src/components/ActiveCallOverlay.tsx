import { useEffect, useState } from "react";
import { Mic, MicOff, PhoneOff, Volume2 } from "lucide-react";
import { ContactItem } from "../types";

interface ActiveCallOverlayProps {
  contact: ContactItem | null;
  onEndCall: () => void;
}

export function ActiveCallOverlay({ contact, onEndCall }: ActiveCallOverlayProps) {
  const [seconds, setSeconds] = useState(0);
  const [muted, setMuted] = useState(false);
  const [speaker, setSpeaker] = useState(true);

  useEffect(() => {
    if (!contact) {
      setSeconds(0);
      return;
    }
    const timer = window.setInterval(() => {
      setSeconds((prev) => prev + 1);
    }, 1000);
    return () => window.clearInterval(timer);
  }, [contact]);

  if (!contact) return null;

  const isRinging = seconds < 2;
  const mins = String(Math.floor(Math.max(0, seconds - 2) / 60)).padStart(2, "0");
  const secs = String(Math.max(0, seconds - 2) % 60).padStart(2, "0");

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`Active call with ${contact.displayName}`}
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#2A1F26]/60 backdrop-blur-sm p-4"
    >
      <div className="w-full max-w-md rounded-3xl bg-[#FDF9F6] border border-[#E8DCE2] shadow-2xl p-8 text-center">
        <p className="text-sm font-medium text-[#8E3B5E]">
          {isRinging ? "Connecting Voice Call" : "Connected · Clear Voice"}
        </p>

        <div className="mt-6 flex justify-center">
          {contact.avatarUrl ? (
            <img
              src={contact.avatarUrl}
              alt={contact.displayName}
              referrerPolicy="no-referrer"
              className="h-28 w-28 rounded-full object-cover border-4 border-[#F8EFF2] shadow-md"
            />
          ) : (
            <div className="h-28 w-28 rounded-full bg-[#F3EFF8] border-4 border-[#F8EFF2] flex items-center justify-center text-3xl font-display font-semibold text-[#6A5294]">
              {contact.initials}
            </div>
          )}
        </div>

        <h2 className="mt-5 text-3xl font-display font-semibold text-[#2A1F26]">
          {contact.displayName}
        </h2>
        <p className="mt-1 text-base text-[#5C4D56]">{contact.phone}</p>

        <p className="mt-4 text-2xl font-medium tabular-nums text-[#8E3B5E]">
          {isRinging ? "Ringing..." : `${mins}:${secs}`}
        </p>

        <div className="mt-8 grid grid-cols-2 gap-4">
          <button
            type="button"
            onClick={() => setMuted((m) => !m)}
            className={`min-h-[52px] rounded-2xl border px-4 py-3 text-base font-medium flex items-center justify-center gap-2 transition-colors ${
              muted
                ? "bg-[#8E3B5E] text-white border-[#8E3B5E]"
                : "bg-white text-[#2A1F26] border-[#E8DCE2] hover:bg-[#F8EFF2]"
            }`}
          >
            {muted ? <MicOff className="h-5 w-5" /> : <Mic className="h-5 w-5" />}
            <span>{muted ? "Muted" : "Mute"}</span>
          </button>

          <button
            type="button"
            onClick={() => setSpeaker((s) => !s)}
            className={`min-h-[52px] rounded-2xl border px-4 py-3 text-base font-medium flex items-center justify-center gap-2 transition-colors ${
              speaker
                ? "bg-[#F3EFF8] text-[#6A5294] border-[#D8CEEB]"
                : "bg-white text-[#2A1F26] border-[#E8DCE2] hover:bg-[#F8EFF2]"
            }`}
          >
            <Volume2 className="h-5 w-5" />
            <span>{speaker ? "Speaker On" : "Speaker"}</span>
          </button>
        </div>

        <button
          type="button"
          onClick={onEndCall}
          className="mt-6 w-full min-h-[56px] rounded-2xl bg-[#B33951] hover:bg-[#962D42] text-white text-lg font-semibold flex items-center justify-center gap-3 shadow-md transition-colors"
        >
          <PhoneOff className="h-5 w-5" />
          <span>End Call (or say Stop)</span>
        </button>
      </div>
    </div>
  );
}
