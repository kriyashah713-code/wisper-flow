import "dotenv/config";
import express from "express";
import type { Request, Response } from "express";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { GoogleGenAI, Type, ThinkingLevel } from "@google/genai";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;

interface IntentHistoryItem {
  role: "user" | "assistant";
  text: string;
  screen: string;
}

interface IntentRequestBody {
  transcript: string;
  language: "en-IN" | "gu-IN" | "hi-IN";
  currentScreen: string;
  activeFriendName?: string | null;
  pendingConfirmation?: {
    question: string;
    candidateAction: string;
    candidateTarget?: string;
    options: Array<{ label: string; command: string }>;
  } | null;
  history: IntentHistoryItem[];
  contactNames: string[];
  reminderTitles: string[];
  communityTitles: string[];
}

function getGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === "MY_GEMINI_API_KEY") {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        "User-Agent": "aistudio-build",
      },
    },
  });
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: "1mb" }));

  app.get("/api/health", (_req: Request, res: Response) => {
    res.json({ ok: true });
  });

  app.post("/api/intent", async (req: Request, res: Response) => {
    const ai = getGeminiClient();
    if (!ai) {
      res.status(503).json({
        error: "Gemini API key is not configured. Please add GEMINI_API_KEY in Settings > Secrets.",
      });
      return;
    }

    const body = req.body as IntentRequestBody;
    if (!body || typeof body.transcript !== "string" || !body.transcript.trim()) {
      res.status(400).json({ error: "Missing transcript in request body." });
      return;
    }

    const historyText = (body.history || [])
      .slice(-8)
      .map((item) => `${item.role.toUpperCase()} [on ${item.screen}]: ${item.text}`)
      .join("\n");

    const systemInstruction = `You are Wisper, the warm, respectful voice companion inside "Wisper Flow" ("No Touch. Just Talk."), built for Indian senior citizens (elderly users).
You understand Gujarati (script and Romanized Gujlish), Hindi (script and Romanized Hinglish), and English effortlessly.

CRITICAL BEHAVIOR RULES:
1. Never say "I don't understand", "Invalid command", or sound robotic.
2. If the user's command is unclear, ambiguous, or missing a target (for example "call karo", "game khelna hai", "open that", "yaad karavo", "woh wala"), use the currentScreen, activeFriendName, and recent conversation history to ask a SIMPLE, WARM CONFIRMATION with 2-3 clear options (set intent = "CONFIRM_CLARIFICATION", clarificationNeeded = true).
3. Support corrections naturally: if there was a pendingConfirmation or recent assistant action (e.g. suggested Suresh) and user says "Nahi, Ramesh ne" / "No, call Ramesh" / "Ramesh sathe", immediately switch to Ramesh and perform the action!
4. Keep spokenReply warm, respectful (like talking to an elder with "-bhai" / "-ji" / gentle kindness), clear, and brief (1 to 2 short sentences suitable for text-to-speech).
5. Match the user's preferred language (${body.language}):
   - If language is "gu-IN", respond in natural, easy-to-read Gujarati script (e.g., "ચોક્કસ, હું રમેશભાઈને ફોન લગાવું છું.").
   - If language is "hi-IN", respond in natural, warm Hindi Devanagari script (e.g., "जी ज़रूर, मैं रमेश जी को फ़ोन लगा रही हूँ।").
   - If language is "en-IN", respond in warm simple Indian English (e.g., "Of course, calling Rameshbhai for you now.").
   - Note: if user speaks clearly in English even while gu-IN is selected, or speaks Gujlish while en-IN is selected, still honor their active language setting or match gracefully so TTS pronounces it clearly.

AVAILABLE SCREENS:
"home", "reminders", "family", "friends", "games", "news", "companion", "community", "safety"

AVAILABLE CONTACTS:
${(body.contactNames || []).join(", ")}

ACTIVE REMINDERS:
${(body.reminderTitles || []).join(", ")}

COMMUNITY EVENTS:
${(body.communityTitles || []).join(", ")}

INTENT TYPES:
- "NAVIGATE": go to targetScreen
- "CALL_CONTACT": call contactName (also navigate to friends/family or safety)
- "PLAY_GAME": open games screen, optionally with gameType ("kbc" or "shabd") and contactName if playing with someone (e.g. "Mare Ramesh sathe game ramvi che" -> targetScreen: "games", contactName: "Ramesh", clarificationNeeded: false or ask KBC vs Shabd if game not chosen)
- "ADD_REMINDER": add reminderText + reminderTime and open reminders
- "COMPLETE_REMINDER": mark reminderText done
- "READ_NEWS": navigate to news and read aloud
- "JOIN_COMMUNITY": navigate to community and join/RSVP event
- "SAFETY_CHECKIN": mark daily safety check-in complete on safety screen
- "SAFETY_SOS": open safety screen and trigger SOS alert
- "COMPANION_CHAT": warm friendly conversation, health tips, blessings, stories, bhajans, or general questions on companion screen
- "CONFIRM_CLARIFICATION": ask a simple confirmation when intent or target is ambiguous
- "GLOBAL_COMMAND": stop, cancel, back, home, repeat, help
- "KBC_ANSWER": user is answering a KBC trivia question with A, B, C, or D`;

    const prompt = `Current screen: ${body.currentScreen}
Active friend context: ${body.activeFriendName || "None"}
Pending confirmation: ${body.pendingConfirmation ? JSON.stringify(body.pendingConfirmation) : "None"}
Recent conversation history:
${historyText || "None"}

User just said (${body.language}): "${body.transcript}"

Determine the exact structured intent and a warm spokenReply.`;

    try {
      const response = await ai.models.generateContent({
        model: "gemini-4-hydrogen",
        contents: prompt,
        config: {
          systemInstruction,
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              intent: {
                type: Type.STRING,
                description:
                  "One of: NAVIGATE, CALL_CONTACT, PLAY_GAME, ADD_REMINDER, COMPLETE_REMINDER, READ_NEWS, JOIN_COMMUNITY, SAFETY_CHECKIN, SAFETY_SOS, COMPANION_CHAT, CONFIRM_CLARIFICATION, GLOBAL_COMMAND, KBC_ANSWER",
              },
              targetScreen: {
                type: Type.STRING,
                nullable: true,
                description:
                  "One of: home, reminders, family, friends, games, news, companion, community, safety, or null",
              },
              contactName: {
                type: Type.STRING,
                nullable: true,
              },
              gameType: {
                type: Type.STRING,
                nullable: true,
                description: "kbc or shabd or null",
              },
              reminderText: {
                type: Type.STRING,
                nullable: true,
              },
              reminderTime: {
                type: Type.STRING,
                nullable: true,
              },
              kbcOption: {
                type: Type.STRING,
                nullable: true,
                description: "A, B, C, D or null",
              },
              globalAction: {
                type: Type.STRING,
                nullable: true,
                description: "stop, cancel, back, home, repeat, help, or null",
              },
              clarificationNeeded: {
                type: Type.BOOLEAN,
              },
              clarificationOptions: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    label: { type: Type.STRING },
                    command: { type: Type.STRING },
                  },
                },
              },
              spokenReply: {
                type: Type.STRING,
              },
              understoodSummary: {
                type: Type.STRING,
              },
            },
            required: ["intent", "clarificationNeeded", "spokenReply", "understoodSummary"],
          },
        },
      });

      const raw = (response.text ?? "{}").trim();
      const parsed = JSON.parse(raw);
      res.json(parsed);
    } catch (err) {
      console.error("Gemini intent error:", err);
      const message =
        err instanceof Error ? err.message : "Failed to process voice request with Gemini.";
      res.status(502).json({ error: message });
    }
  });

  if (process.env.NODE_ENV !== "production") {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, "dist");
    if (fs.existsSync(distPath)) {
      app.use(express.static(distPath));
      app.get("*", (_req: Request, res: Response) => {
        res.sendFile(path.join(distPath, "index.html"));
      });
    }
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Wisper Flow server listening on http://localhost:${PORT}`);
  });
}

startServer();
