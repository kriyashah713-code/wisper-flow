import { VoiceLanguage } from "../types";

interface SpeechRecognitionAlternativeLike {
  transcript: string;
  confidence: number;
}

interface SpeechRecognitionResultLike {
  isFinal: boolean;
  0: SpeechRecognitionAlternativeLike;
}

interface SpeechRecognitionEventLike {
  resultIndex: number;
  results: ArrayLike<SpeechRecognitionResultLike>;
}

interface SpeechRecognitionErrorEventLike {
  error: string;
}

interface SpeechRecognitionLike {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  maxAlternatives: number;
  onstart: (() => void) | null;
  onresult: ((event: SpeechRecognitionEventLike) => void) | null;
  onerror: ((event: SpeechRecognitionErrorEventLike) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
  abort: () => void;
}

declare global {
  interface Window {
    SpeechRecognition?: new () => SpeechRecognitionLike;
    webkitSpeechRecognition?: new () => SpeechRecognitionLike;
  }
}

export function isSpeechRecognitionSupported(): boolean {
  if (typeof window === "undefined") return false;
  return Boolean(window.SpeechRecognition || window.webkitSpeechRecognition);
}

export function isSpeechSynthesisSupported(): boolean {
  if (typeof window === "undefined") return false;
  return "speechSynthesis" in window;
}

export interface RecognitionHandle {
  stop: () => void;
  abort: () => void;
}

export function startListening(
  language: VoiceLanguage,
  callbacks: {
    onStart?: () => void;
    onInterim?: (text: string) => void;
    onFinal: (text: string) => void;
    onError: (reason: string) => void;
    onEnd?: () => void;
  }
): RecognitionHandle | null {
  const Ctor = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!Ctor) {
    callbacks.onError("Voice recognition is not supported in this browser. You can type or tap a voice phrase below.");
    return null;
  }

  const recognition = new Ctor();
  recognition.lang = language;
  recognition.continuous = false;
  recognition.interimResults = true;
  recognition.maxAlternatives = 1;

  let finalTranscript = "";
  let settled = false;

  recognition.onstart = () => {
    callbacks.onStart?.();
  };

  recognition.onresult = (event: SpeechRecognitionEventLike) => {
    let interim = "";
    for (let i = event.resultIndex; i < event.results.length; i++) {
      const result = event.results[i];
      const text = result[0]?.transcript ?? "";
      if (result.isFinal) {
        finalTranscript += (finalTranscript ? " " : "") + text;
      } else {
        interim += text;
      }
    }
    if (interim.trim()) {
      callbacks.onInterim?.(interim.trim());
    }
    if (finalTranscript.trim()) {
      callbacks.onInterim?.(finalTranscript.trim());
    }
  };

  recognition.onerror = (event: SpeechRecognitionErrorEventLike) => {
    if (settled) return;
    settled = true;
    if (event.error === "no-speech") {
      callbacks.onError("I didn't hear anything just now. Tap the microphone and speak gently.");
    } else if (event.error === "not-allowed" || event.error === "service-not-allowed") {
      callbacks.onError("Microphone permission is blocked. Allow microphone access or type your message below.");
    } else if (event.error === "aborted") {
      callbacks.onEnd?.();
    } else {
      callbacks.onError(`Could not listen right now (${event.error}). Try again or type below.`);
    }
  };

  recognition.onend = () => {
    if (!settled && finalTranscript.trim()) {
      settled = true;
      callbacks.onFinal(finalTranscript.trim());
    }
    callbacks.onEnd?.();
  };

  try {
    recognition.start();
  } catch (err) {
    callbacks.onError(
      err instanceof Error ? err.message : "Could not start the microphone right now."
    );
    return null;
  }

  return {
    stop: () => {
      try {
        recognition.stop();
      } catch {
        // ignore
      }
    },
    abort: () => {
      settled = true;
      try {
        recognition.abort();
      } catch {
        // ignore
      }
    },
  };
}

let activeFallbackTimer: number | null = null;

export function stopSpeaking(): void {
  if (activeFallbackTimer !== null) {
    window.clearTimeout(activeFallbackTimer);
    activeFallbackTimer = null;
  }
  if (isSpeechSynthesisSupported()) {
    try {
      window.speechSynthesis.cancel();
    } catch {
      // ignore
    }
  }
}

export function speakResponse(
  text: string,
  language: VoiceLanguage,
  options: {
    muted?: boolean;
    onStart?: () => void;
    onEnd?: () => void;
  } = {}
): void {
  stopSpeaking();

  if (options.muted || !text.trim()) {
    options.onEnd?.();
    return;
  }

  if (!isSpeechSynthesisSupported()) {
    options.onStart?.();
    const duration = Math.min(4500, Math.max(1500, text.length * 45));
    activeFallbackTimer = window.setTimeout(() => {
      activeFallbackTimer = null;
      options.onEnd?.();
    }, duration);
    return;
  }

  const synth = window.speechSynthesis;
  const utterance = new SpeechSynthesisUtterance(text);

  const voices = synth.getVoices();
  const langPrefix = language.split("-")[0].toLowerCase();

  // Detect if text is purely ASCII/English even if language is gu-IN or hi-IN
  const hasNonAscii = /[^\u0000-\u007F]/.test(text);
  const desiredPrefix = hasNonAscii ? langPrefix : "en";

  const matchedVoice =
    voices.find((v) => v.lang.toLowerCase() === (hasNonAscii ? language.toLowerCase() : "en-in")) ||
    voices.find((v) => v.lang.toLowerCase().startsWith(desiredPrefix)) ||
    voices.find((v) => v.lang.toLowerCase().startsWith("en"));

  if (matchedVoice) {
    utterance.voice = matchedVoice;
    utterance.lang = matchedVoice.lang;
  } else {
    utterance.lang = hasNonAscii ? language : "en-IN";
  }

  utterance.rate = 0.94;
  utterance.pitch = 1.0;
  utterance.volume = 1.0;

  let finished = false;
  const finish = () => {
    if (finished) return;
    finished = true;
    if (activeFallbackTimer !== null) {
      window.clearTimeout(activeFallbackTimer);
      activeFallbackTimer = null;
    }
    options.onEnd?.();
  };

  utterance.onstart = () => {
    options.onStart?.();
  };
  utterance.onend = finish;
  utterance.onerror = finish;

  // Safety timeout in case headless browsers never fire speechSynthesis.onend
  const safetyMs = Math.min(12000, Math.max(2500, text.length * 85));
  activeFallbackTimer = window.setTimeout(finish, safetyMs);

  options.onStart?.();
  try {
    synth.speak(utterance);
  } catch {
    finish();
  }
}
