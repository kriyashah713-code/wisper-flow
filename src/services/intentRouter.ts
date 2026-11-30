import {
  ContactItem,
  IntentResult,
  PendingConfirmation,
  ScreenId,
  VoiceHistoryEntry,
  VoiceLanguage,
} from "../types";

export interface RouterContext {
  transcript: string;
  language: VoiceLanguage;
  currentScreen: ScreenId;
  activeFriendId: string | null;
  kbcActive: boolean;
  pendingConfirmation: PendingConfirmation | null;
  history: VoiceHistoryEntry[];
  contacts: ContactItem[];
  reminderTitles: string[];
  communityTitles: string[];
}

function normalizeText(raw: string): string {
  return raw
    .toLowerCase()
    .replace(/[.,!?;:'"()]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function findContactInText(text: string, contacts: ContactItem[]): ContactItem | null {
  const norm = normalizeText(text);
  for (const contact of contacts) {
    const firstName = contact.name.toLowerCase();
    if (
      norm.includes(firstName) ||
      norm.includes(`${firstName}bhai`) ||
      norm.includes(`${firstName}ben`) ||
      norm.includes(`${firstName}ji`)
    ) {
      return contact;
    }
  }
  if (norm.includes("doctor") || norm.includes("mehta") || norm.includes("daktar")) {
    return {
      id: "doc-mehta",
      name: "Dr. Mehta",
      displayName: "Dr. Arvind Mehta (Family Physician)",
      relation: "Family Doctor",
      group: "friends",
      phone: "+91 98250 99108",
      initials: "DM",
      statusText: "Clinic Open",
    };
  }
  return null;
}

function localizedReply(
  language: VoiceLanguage,
  en: string,
  gu: string,
  hi: string
): string {
  if (language === "gu-IN") return gu;
  if (language === "hi-IN") return hi;
  return en;
}

function tryDeterministicIntent(ctx: RouterContext): IntentResult | null {
  const raw = ctx.transcript.trim();
  const norm = normalizeText(raw);

  // 1. Global Commands
  if (/^(stop|bandh karo|band karo|chup|ruko|quiet|shut up|અટકો|બંધ કરો|रोको|चुप)$/.test(norm)) {
    return {
      intent: "GLOBAL_COMMAND",
      globalAction: "stop",
      clarificationNeeded: false,
      spokenReply: localizedReply(
        ctx.language,
        "Okay, I have stopped speaking.",
        "સારું, મેં અત્યારે અટકાવ્યું છે.",
        "ठीक है, मैंने अभी रोक दिया है।"
      ),
      understoodSummary: "Stopped current voice action",
    };
  }

  if (/^(cancel|rad karo|rehne do|chhodo|never mind|રદ કરો|રહેવા દો|रद्द करो|रहने दो)$/.test(norm)) {
    return {
      intent: "GLOBAL_COMMAND",
      globalAction: "cancel",
      clarificationNeeded: false,
      spokenReply: localizedReply(
        ctx.language,
        "Cancelled. Let me know whenever you need anything.",
        "રદ કર્યું છે. જ્યારે પણ જરૂર હોય ત્યારે કહેજો.",
        "रद्द कर दिया है। जब भी ज़रूरत हो, बताइएगा।"
      ),
      understoodSummary: "Cancelled pending action",
    };
  }

  if (/^(back|go back|pachha|pachhu|pichhe|wapas|પાછા જાઓ|पीछे जाओ)$/.test(norm)) {
    return {
      intent: "GLOBAL_COMMAND",
      globalAction: "back",
      clarificationNeeded: false,
      spokenReply: localizedReply(
        ctx.language,
        "Going back to the previous screen.",
        "પાછળની સ્ક્રીન પર લઈ જાઉં છું.",
        "पिछली स्क्रीन पर वापस जा रही हूँ।"
      ),
      understoodSummary: "Navigated back",
    };
  }

  if (/^(home|go home|ghare|ghar jao|main screen|હોમ|ઘરે જાઓ|होम|घर चलो)$/.test(norm)) {
    return {
      intent: "GLOBAL_COMMAND",
      globalAction: "home",
      targetScreen: "home",
      clarificationNeeded: false,
      spokenReply: localizedReply(
        ctx.language,
        "Taking you back to Home.",
        "તમને હોમ સ્ક્રીન પર લઈ જાઉં છું.",
        "आपको होम स्क्रीन पर ले जा रही हूँ।"
      ),
      understoodSummary: "Returned to Home",
    };
  }

  if (/^(repeat|say again|fari bolo|phir se bolo|fari thi|ફરી બોલો|फिर से बोलो)$/.test(norm)) {
    return {
      intent: "GLOBAL_COMMAND",
      globalAction: "repeat",
      clarificationNeeded: false,
      spokenReply: "",
      understoodSummary: "Repeated last response",
    };
  }

  if (/^(help|madad|sahay|what can i say|મદદ|मदद)$/.test(norm)) {
    return {
      intent: "GLOBAL_COMMAND",
      globalAction: "help",
      clarificationNeeded: false,
      spokenReply: localizedReply(
        ctx.language,
        "You can say Open reminders, Ramesh ne call karo, Mare Ramesh sathe game ramvi che, Read news, or Go home.",
        "તમે બોલી શકો છો: Open reminders, રમેશને કૉલ કરો, મારે રમેશ સાથે ગેમ રમવી છે, અથવા Go home.",
        "आप कह सकते हैं: रिमाइंडर खोलो, रमेश को कॉल करो, गेम खेलना है, या होम जाओ।"
      ),
      understoodSummary: "Shared helpful voice examples",
    };
  }

  // 2. Context-aware correction ("Nahi, Ramesh ne." / "No, Suresh" / "Yes")
  const matchedContact = findContactInText(raw, ctx.contacts);
  const isNegationCorrection =
    /^(nahi|na|no|nai|naa|નહીં|નહિ|नहीं)\b/.test(norm) ||
    /\b(nahi|no)\b/.test(norm);

  if (isNegationCorrection && matchedContact) {
    const prevAction = ctx.pendingConfirmation?.candidateAction;
    const isGameContext =
      prevAction === "PLAY_GAME" ||
      ctx.currentScreen === "games" ||
      ctx.history.slice(-3).some((h) => /game|kbc|ramvi|khel/i.test(h.text));

    if (isGameContext) {
      return {
        intent: "PLAY_GAME",
        targetScreen: "games",
        contactName: matchedContact.name,
        clarificationNeeded: false,
        spokenReply: localizedReply(
          ctx.language,
          `Got it! Switching partner to ${matchedContact.displayName}. Would you like KBC Quiz or Shabd Milan?`,
          `બરાબર! હવે ${matchedContact.displayName} સાથે ગેમ ગોઠવી છે. KBC વાળી રમવી છે કે શબ્દ મિલન?`,
          `जी ठीक है! अब ${matchedContact.displayName} के साथ गेम लगा दिया है। केबीसी खेलना है या शब्द मिलन?`
        ),
        understoodSummary: `Corrected game partner to ${matchedContact.name}`,
      };
    }

    return {
      intent: "CALL_CONTACT",
      targetScreen: matchedContact.group === "family" ? "family" : "friends",
      contactName: matchedContact.name,
      clarificationNeeded: false,
      spokenReply: localizedReply(
        ctx.language,
        `Sorry about that — calling ${matchedContact.displayName} right away.`,
        `માફ કરજો, હવે ${matchedContact.displayName} ને ફોન લગાવું છું.`,
        `माफ़ कीजिए, अब ${matchedContact.displayName} को फ़ोन लगा रही हूँ।`
      ),
      understoodSummary: `Corrected contact and calling ${matchedContact.name}`,
    };
  }

  if (ctx.pendingConfirmation) {
    if (/^(yes|ha|haan|haa|ok|okay|theek che|chale|sure|હા|हाँ)$/.test(norm)) {
      const target = ctx.pendingConfirmation.candidateTarget;
      if (ctx.pendingConfirmation.candidateAction === "CALL_CONTACT" && target) {
        return {
          intent: "CALL_CONTACT",
          targetScreen: "friends",
          contactName: target,
          clarificationNeeded: false,
          spokenReply: localizedReply(
            ctx.language,
            `Calling ${target} now.`,
            `${target} ને ફોન લગાવું છું.`,
            `${target} को कॉल कर रही हूँ।`
          ),
          understoodSummary: `Confirmed call to ${target}`,
        };
      }
      if (ctx.pendingConfirmation.candidateAction === "PLAY_GAME") {
        return {
          intent: "PLAY_GAME",
          targetScreen: "games",
          contactName: target || "Ramesh",
          gameType: "kbc",
          clarificationNeeded: false,
          spokenReply: localizedReply(
            ctx.language,
            `Starting KBC Quiz with ${target || "Rameshbhai"}.`,
            `${target || "રમેશભાઈ"} સાથે KBC ક્વિઝ શરૂ કરું છું.`,
            `${target || "रमेश जी"} के साथ केबीसी क्विज़ शुरू कर रही हूँ।`
          ),
          understoodSummary: `Confirmed KBC Quiz`,
        };
      }
    }
    if (/^(nahi|na|no|નહીં|नहीं)$/.test(norm)) {
      return {
        intent: "CONFIRM_CLARIFICATION",
        clarificationNeeded: true,
        clarificationOptions: [
          { label: "Call Rameshbhai", command: "Ramesh ne call karo" },
          { label: "Call Aarav (Son)", command: "Aarav ne call karo" },
          { label: "Go Home", command: "Go home" },
        ],
        spokenReply: localizedReply(
          ctx.language,
          "Okay, I won't do that. Who or what would you prefer instead?",
          "સારું, એ નથી કરતી. તમારે બીજું કોનું નામ કે કામ કરવું છે?",
          "ठीक है, वह नहीं करती हूँ। आप किसका नाम या कौन सा काम करना चाहेंगे?"
        ),
        understoodSummary: "Cleared previous suggestion and asked preference",
      };
    }
  }

  // 3. Direct KBC option answers while on Games screen
  if (ctx.currentScreen === "games" && ctx.kbcActive) {
    const kbcMatch = norm.match(
      /^(?:option\s+|lock\s+|answer\s+)?([abcd])(?:\s+lock|\s+karo)?$/i
    );
    if (kbcMatch) {
      const letter = kbcMatch[1].toUpperCase() as "A" | "B" | "C" | "D";
      return {
        intent: "KBC_ANSWER",
        targetScreen: "games",
        kbcOption: letter,
        clarificationNeeded: false,
        spokenReply: `Checking Option ${letter}.`,
        understoodSummary: `Answered KBC Option ${letter}`,
      };
    }
  }

  // 4. Demo Scenario: "KBC wala" / KBC Quiz
  if (/\b(kbc|kaun banega|quiz|crorepati)\b/.test(norm)) {
    const partnerName =
      matchedContact?.name ||
      ctx.contacts.find((c) => c.id === ctx.activeFriendId)?.name ||
      "Ramesh";
    return {
      intent: "PLAY_GAME",
      targetScreen: "games",
      gameType: "kbc",
      contactName: partnerName,
      clarificationNeeded: false,
      spokenReply: localizedReply(
        ctx.language,
        `Opening KBC Quiz with ${partnerName}bhai! Let's read the first question.`,
        `${partnerName}ભાઈ સાથે KBC ક્વિઝ શરૂ કરું છું! ચાલો પહેલો પ્રશ્ન વાંચીએ.`,
        `${partnerName} जी के साथ केबीसी क्विज़ शुरू कर रही हूँ! आइए पहला सवाल देखते हैं।`
      ),
      understoodSummary: `Started KBC Quiz with ${partnerName}`,
    };
  }

  if (/\b(shabd|word|proverb|shabd milan)\b/.test(norm)) {
    const partnerName =
      matchedContact?.name ||
      ctx.contacts.find((c) => c.id === ctx.activeFriendId)?.name ||
      "Suresh";
    return {
      intent: "PLAY_GAME",
      targetScreen: "games",
      gameType: "shabd",
      contactName: partnerName,
      clarificationNeeded: false,
      spokenReply: localizedReply(
        ctx.language,
        `Opening Shabd Milan word game with ${partnerName}bhai.`,
        `${partnerName}ભાઈ સાથે શબ્દ મિલન ગેમ ખોલું છું.`,
        `${partnerName} जी के साथ शब्द मिलन गेम खोल रही हूँ।`
      ),
      understoodSummary: `Started Shabd Milan with ${partnerName}`,
    };
  }

  // 5. Demo Scenario: "Mare Ramesh sathe game ramvi che" / Play game with friend
  if (
    /\b(game|ramvi|ramvu|khel|khelna|play)\b/.test(norm) ||
    /ગેમ|રમવી|રમવું|खेल/.test(raw)
  ) {
    if (matchedContact) {
      return {
        intent: "PLAY_GAME",
        targetScreen: "games",
        contactName: matchedContact.name,
        clarificationNeeded: true,
        clarificationOptions: [
          { label: "Play KBC Quiz", command: "KBC wala" },
          { label: "Play Shabd Milan", command: "Shabd Milan" },
        ],
        spokenReply: localizedReply(
          ctx.language,
          `Wonderful! I've opened Games with ${matchedContact.displayName}. Should we play KBC Quiz or Shabd Milan?`,
          `બહુ સરસ! મેં ${matchedContact.displayName} સાથે ગેમ્સ ખોલી છે. KBC વાળી ગેમ રમવી છે કે શબ્દ મિલન?`,
          `बहुत बढ़िया! मैंने ${matchedContact.displayName} के साथ गेम्स खोला है। केबीसी वाला खेलना है या शब्द मिलन?`
        ),
        understoodSummary: `Opened Games with ${matchedContact.name}`,
      };
    }

    // Unclear game request -> context-based confirmation
    const recentFriend =
      ctx.contacts.find((c) => c.id === ctx.activeFriendId) ||
      ctx.contacts.find((c) => c.name === "Ramesh");
    return {
      intent: "CONFIRM_CLARIFICATION",
      targetScreen: "games",
      clarificationNeeded: true,
      clarificationOptions: [
        {
          label: `KBC with ${recentFriend?.name || "Ramesh"}`,
          command: `Mare ${recentFriend?.name || "Ramesh"} sathe KBC game ramvi che`,
        },
        {
          label: "Shabd Milan with Suresh",
          command: "Shabd Milan with Suresh",
        },
      ],
      spokenReply: localizedReply(
        ctx.language,
        "Would you like to play KBC Quiz with Rameshbhai, or Shabd Milan with Sureshbhai?",
        "તમારે રમેશભાઈ સાથે KBC ક્વિઝ રમવી છે કે સુરેશભાઈ સાથે શબ્દ મિલન?",
        "क्या आप रमेश जी के साथ केबीसी खेलना चाहेंगे या सुरेश जी के साथ शब्द मिलन?"
      ),
      understoodSummary: "Asked which game and friend to play with",
    };
  }

  // 6. Call contact or unclear call
  if (
    /\b(call|phone|dial|ring|bolavo|lagao|lagavo|baat)\b/.test(norm) ||
    /કૉલ|ફોન|કોલ|कॉल|फ़ोन/.test(raw)
  ) {
    if (matchedContact) {
      const targetScreen: ScreenId =
        matchedContact.id === "doc-mehta"
          ? "safety"
          : matchedContact.group === "family"
          ? "family"
          : "friends";
      return {
        intent: "CALL_CONTACT",
        targetScreen,
        contactName: matchedContact.name,
        clarificationNeeded: false,
        spokenReply: localizedReply(
          ctx.language,
          `Calling ${matchedContact.displayName} now.`,
          `હવે ${matchedContact.displayName} ને ફોન લગાવું છું.`,
          `अभी ${matchedContact.displayName} को कॉल कर रही हूँ।`
        ),
        understoodSummary: `Calling ${matchedContact.displayName}`,
      };
    }

    // Unclear call -> context-based confirmation using current screen & recent history
    const defaultSuggestion = ctx.currentScreen === "family" ? "Aarav" : "Suresh";
    const options =
      ctx.currentScreen === "family"
        ? [
            { label: "Call Aarav (Son)", command: "Aarav ne call karo" },
            { label: "Call Priya", command: "Priya ne call karo" },
            { label: "Call Rameshbhai", command: "Ramesh ne call karo" },
          ]
        : [
            { label: "Call Rameshbhai", command: "Ramesh ne call karo" },
            { label: "Call Sureshbhai", command: "Suresh ne call karo" },
            { label: "Call Aarav (Son)", command: "Aarav ne call karo" },
          ];

    return {
      intent: "CONFIRM_CLARIFICATION",
      clarificationNeeded: true,
      contactName: defaultSuggestion,
      clarificationOptions: options,
      spokenReply:
        ctx.currentScreen === "family"
          ? localizedReply(
              ctx.language,
              "Would you like me to call Aarav or Priya?",
              "શું હું આરવને ફોન લગાવું કે પ્રિયાને?",
              "क्या मैं आरव को कॉल करूँ या प्रिया को?"
            )
          : localizedReply(
              ctx.language,
              "Should I call Sureshbhai, or did you mean Rameshbhai?",
              "શું હું સુરેશભાઈને ફોન લગાવું, કે રમેશભાઈને?",
              "क्या मैं सुरेश जी को फ़ोन लगाऊँ, या रमेश जी को?"
            ),
      understoodSummary: "Asked simple confirmation for who to call",
    };
  }

  // 7. Reminders navigation & adding
  if (/^(open |show |go to )?reminders?$/.test(norm) || /^(yaad|dawai|રિમાઇન્ડર|દવા)$/.test(norm)) {
    return {
      intent: "NAVIGATE",
      targetScreen: "reminders",
      clarificationNeeded: false,
      spokenReply: localizedReply(
        ctx.language,
        "Opening your reminders for today.",
        "આજના તમારા રિમાઇન્ડર્સ ખોલું છું.",
        "आज के आपके रिमाइंडर खोल रही हूँ।"
      ),
      understoodSummary: "Opened Reminders",
    };
  }

  // Direct navigation keywords
  const screenKeywords: Array<{ pattern: RegExp; screen: ScreenId; label: string }> = [
    { pattern: /^(open |show |go to )?(family|parivar|પરિવાર|परिवार)$/, screen: "family", label: "Family" },
    { pattern: /^(open |show |go to )?(friends|mitro|dost|મિત્રો|दोस्त)$/, screen: "friends", label: "Friends" },
    { pattern: /^(open |show |go to )?(news|samachar|સમાચાર|समाचार)$/, screen: "news", label: "News" },
    { pattern: /^(read news|samachar sunavo|news sunavo|સમાચાર સંભળાવો)$/, screen: "news", label: "News" },
    { pattern: /^(open |show |go to )?(companion|chat|vaat|વાત|साथी)$/, screen: "companion", label: "Companion" },
    { pattern: /^(open |show |go to )?(community|club|satsang|samaj|કોમ્યુનિટી)$/, screen: "community", label: "Community" },
    { pattern: /^(open |show |go to )?(safety|sos|emergency|suraksha|સુરક્ષા|सुरक्षा)$/, screen: "safety", label: "Safety" },
  ];

  for (const item of screenKeywords) {
    if (item.pattern.test(norm)) {
      if (item.screen === "news" && /read|sunavo|સંભળાવો/.test(norm)) {
        return {
          intent: "READ_NEWS",
          targetScreen: "news",
          clarificationNeeded: false,
          spokenReply: localizedReply(
            ctx.language,
            "Opening Morning News and reading today's top story.",
            "આજના સમાચાર ખોલીને મુખ્ય સમાચાર વાંચું છું.",
            "सुबह की खबरें खोलकर मुख्य समाचार पढ़ रही हूँ।"
          ),
          understoodSummary: "Opened News and started audio briefing",
        };
      }
      return {
        intent: "NAVIGATE",
        targetScreen: item.screen,
        clarificationNeeded: false,
        spokenReply: localizedReply(
          ctx.language,
          `Opening ${item.label} for you.`,
          `તમારા માટે ${item.label} ખોલું છું.`,
          `आपके लिए ${item.label} खोल रही हूँ।`
        ),
        understoodSummary: `Opened ${item.label}`,
      };
    }
  }

  // Very short / vague utterances -> context-based confirmation rather than "I don't understand"
  if (
    /^(open|kholo|start|chalu karo|karo|that|this|woh|aa|te|hmm|hello|ji|હમ્મ|ખોલો)$/.test(
      norm
    )
  ) {
    const contextOptions =
      ctx.currentScreen === "reminders"
        ? [
            { label: "Read today's reminders", command: "Open reminders" },
            { label: "Go Home", command: "Go home" },
          ]
        : ctx.currentScreen === "news"
        ? [
            { label: "Read today's news aloud", command: "Read news" },
            { label: "Open Community", command: "Open community" },
          ]
        : [
            { label: "Open Reminders", command: "Open reminders" },
            { label: "Call Rameshbhai", command: "Ramesh ne call karo" },
            { label: "Play KBC Quiz", command: "KBC wala" },
          ];

    return {
      intent: "CONFIRM_CLARIFICATION",
      clarificationNeeded: true,
      clarificationOptions: contextOptions,
      spokenReply: localizedReply(
        ctx.language,
        "I want to make sure I help with the right thing. Would you like one of these?",
        "હું સાચી મદદ કરી શકું તે માટે પૂછું છું — આમાંથી શું કરવું છે?",
        "मैं सही मदद कर सकूँ इसलिए पूछ रही हूँ — इनमें से क्या करना चाहेंगे?"
      ),
      understoodSummary: "Asked gentle context-based confirmation",
    };
  }

  return null;
}

export async function routeVoiceIntent(ctx: RouterContext): Promise<IntentResult> {
  // Tier 1: Deterministic fast router for global commands, corrections, and core voice flows
  const instant = tryDeterministicIntent(ctx);
  if (instant) {
    return instant;
  }

  // Tier 2: Gemini 4 Hydrogen central AI intent router for natural language, reminders, companion chat & nuance
  const activeFriend = ctx.contacts.find((c) => c.id === ctx.activeFriendId);
  const response = await fetch("/api/intent", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      transcript: ctx.transcript,
      language: ctx.language,
      currentScreen: ctx.currentScreen,
      activeFriendName: activeFriend?.displayName || null,
      pendingConfirmation: ctx.pendingConfirmation,
      history: ctx.history.slice(-8).map((h) => ({
        role: h.role,
        text: h.text,
        screen: h.screen,
      })),
      contactNames: [...ctx.contacts.map((c) => c.displayName), "Dr. Mehta"],
      reminderTitles: ctx.reminderTitles,
      communityTitles: ctx.communityTitles,
    }),
  });

  if (!response.ok) {
    let errorMessage = "Unable to reach the AI companion service.";
    try {
      const errData = (await response.json()) as { error?: string };
      if (errData?.error) errorMessage = errData.error;
    } catch {
      // ignore json parse error
    }
    throw new Error(errorMessage);
  }

  const result = (await response.json()) as IntentResult;
  return result;
}
