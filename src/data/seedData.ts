import {
  CommunityEvent,
  ContactItem,
  KbcQuestion,
  NewsArticle,
  ReminderItem,
  WordMatchRound,
} from "../types";

export const APP_IMAGES = {
  homeHero: "/src/assets/images/indian_senior_home_1796062615261.jpg",
  familyPortrait: "/src/assets/images/indian_family_portrait_1796062615426.jpg",
  rameshAvatar: "/src/assets/images/indian_friend_ramesh_1796062615875.jpg",
  sureshAvatar: "/src/assets/images/indian_friend_suresh_1796062616856.jpg",
  communityClub: "/src/assets/images/indian_community_club_1796062617949.jpg",
  morningChai: "/src/assets/images/indian_morning_chai_1796062617285.jpg",
};

export const INITIAL_REMINDERS: ReminderItem[] = [
  {
    id: "rem-1",
    title: "Morning Blood Pressure Tablet",
    time: "8:30 AM",
    category: "Medicine",
    done: true,
  },
  {
    id: "rem-2",
    title: "Warm Water & Tulsi Tea",
    time: "10:30 AM",
    category: "Health",
    done: false,
  },
  {
    id: "rem-3",
    title: "Evening Walk at Parimal Garden",
    time: "5:30 PM",
    category: "Routine",
    done: false,
  },
  {
    id: "rem-4",
    title: "Video Call with Ananya",
    time: "7:30 PM",
    category: "Family",
    done: false,
  },
  {
    id: "rem-5",
    title: "Night Diabetes Medicine after Dinner",
    time: "9:00 PM",
    category: "Medicine",
    done: false,
  },
];

export const INITIAL_CONTACTS: ContactItem[] = [
  {
    id: "fam-aarav",
    name: "Aarav",
    displayName: "Aarav (Son)",
    relation: "Son · Lives in Bengaluru",
    group: "family",
    phone: "+91 98250 11204",
    initials: "AA",
    statusText: "Available for a quick call",
    lastSpoken: "Yesterday evening",
  },
  {
    id: "fam-priya",
    name: "Priya",
    displayName: "Priya (Daughter-in-law)",
    relation: "Daughter-in-law · Family Care",
    group: "family",
    phone: "+91 98250 11209",
    initials: "PR",
    statusText: "Sent family photos this morning",
    lastSpoken: "This morning",
  },
  {
    id: "fam-ananya",
    name: "Ananya",
    displayName: "Ananya (Granddaughter)",
    relation: "Granddaughter · Class 6",
    group: "family",
    phone: "+91 98250 11215",
    initials: "AN",
    statusText: "Wants to hear a bedtime story",
    lastSpoken: "2 days ago",
  },
  {
    id: "fr-ramesh",
    name: "Ramesh",
    displayName: "Rameshbhai Patel",
    relation: "Childhood Friend · Navrangpura",
    group: "friends",
    phone: "+91 98791 44512",
    avatarUrl: APP_IMAGES.rameshAvatar,
    initials: "RP",
    statusText: "Free now · Loves KBC Trivia",
    favoriteGame: "KBC Quiz",
    lastSpoken: "Today at 9:15 AM",
  },
  {
    id: "fr-suresh",
    name: "Suresh",
    displayName: "Sureshbhai Mehta",
    relation: "Morning Walk Friend · Satellite",
    group: "friends",
    phone: "+91 98791 44588",
    avatarUrl: APP_IMAGES.sureshAvatar,
    initials: "SM",
    statusText: "In the park · Plays Word Match",
    favoriteGame: "Shabd Milan",
    lastSpoken: "Yesterday",
  },
  {
    id: "fr-meena",
    name: "Meena",
    displayName: "Meenaben Desai",
    relation: "Bhajan Group Coordinator",
    group: "friends",
    phone: "+91 98240 66210",
    initials: "MD",
    statusText: "Hosting Thursday Satsang",
    favoriteGame: "KBC Quiz",
    lastSpoken: "3 days ago",
  },
];

export const NEWS_ARTICLES: NewsArticle[] = [
  {
    id: "news-1",
    category: "Wellness",
    title: "Morning Sunlight & 20-Minute Walks Boost Senior Heart Health",
    summary:
      "Doctors in Ahmedabad recommend gentle morning walks before 9 AM along with warm hydration to keep joints flexible and energy steady.",
    readTime: "2 min listen",
    dateLabel: "Today · Morning Edition",
  },
  {
    id: "news-2",
    category: "Local Community",
    title: "Parimal Garden Opens New Shaded Senior Seating & Tea Pavilion",
    summary:
      "The municipal park added cushioned wooden benches, drinking water stations, and an audio-story corner for morning walkers.",
    readTime: "2 min listen",
    dateLabel: "Today · City Desk",
  },
  {
    id: "news-3",
    category: "Weather",
    title: "Pleasant 24°C Morning Breeze Expected Through the Week",
    summary:
      "Clear skies and comfortable winter-onset air make evenings ideal for terrace tea and neighborhood strolls.",
    readTime: "1 min listen",
    dateLabel: "Today · Weather",
  },
  {
    id: "news-4",
    category: "Culture",
    title: "Gujarati Folk Literature Audio Archive Reaches 5,000 Classics",
    summary:
      "Listeners can now enjoy classic poems by Zaverchand Meghani and timeless bhajans in clear voice narration.",
    readTime: "2 min listen",
    dateLabel: "Today · Heritage",
  },
];

export const INITIAL_COMMUNITY_EVENTS: CommunityEvent[] = [
  {
    id: "ev-1",
    title: "Morning Laughter & Chai Club",
    schedule: "Tomorrow · 7:30 AM",
    location: "Parimal Garden Pavilion",
    host: "Hosted by Sureshbhai",
    joined: true,
    attendeesCount: 18,
  },
  {
    id: "ev-2",
    title: "Thursday Bhajan & Satsang Evening",
    schedule: "Thursday · 5:00 PM",
    location: "Shantiniketan Community Hall",
    host: "Hosted by Meenaben",
    joined: false,
    attendeesCount: 24,
  },
  {
    id: "ev-3",
    title: "Gentle Chair Yoga & Pranayama",
    schedule: "Saturday · 8:00 AM",
    location: "Navrangpura Senior Center",
    host: "Guided by Dr. Kavita",
    joined: false,
    attendeesCount: 14,
  },
];

export const KBC_QUESTIONS: KbcQuestion[] = [
  {
    id: "kbc-1",
    prompt: "Which river flows gracefully through the heart of Ahmedabad?",
    options: {
      A: "Narmada",
      B: "Sabarmati",
      C: "Tapi",
      D: "Mahi",
    },
    correct: "B",
    friendHint: "Ramesh says: 'Arre, Sabarmati ashram toh aapna gaam ma j che! Option B lock karo!'",
    points: 1000,
  },
  {
    id: "kbc-2",
    prompt: "Who composed the beloved Gujarati bhajan 'Vaishnava Jana To'?",
    options: {
      A: "Narsinh Mehta",
      B: "Mirabai",
      C: "Kabir",
      D: "Dayaram",
    },
    correct: "A",
    friendHint: "Ramesh says: '15th century saint from Junagadh — definitely Narsinh Mehta, Option A!'",
    points: 2000,
  },
  {
    id: "kbc-3",
    prompt: "In Indian classical spice blends, which spice is known as 'Elaichi'?",
    options: {
      A: "Clove",
      B: "Cinnamon",
      C: "Cardamom",
      D: "Nutmeg",
    },
    correct: "C",
    friendHint: "Ramesh says: 'Chai ma je khushbu aave che — Cardamom, Option C!'",
    points: 5000,
  },
  {
    id: "kbc-4",
    prompt: "Which national park in Gujarat is the famous home of the Asiatic Lion?",
    options: {
      A: "Velavadar",
      B: "Gir Forest",
      C: "Vansda",
      D: "Marine Park",
    },
    correct: "B",
    friendHint: "Ramesh says: 'Sasan Gir! Option B is 100% right.'",
    points: 10000,
  },
];

export const SHABD_ROUNDS: WordMatchRound[] = [
  {
    id: "sh-1",
    clue: "Complete the Gujarati proverb: 'Jya chah, tya ___'",
    answer: "Rah",
    meaning: "Where there is a will, there is a way.",
    options: ["Rah", "Cha", "Ghar", "Man"],
  },
  {
    id: "sh-2",
    clue: "Which warm spice makes evening masala chai soothing for the throat?",
    answer: "Adu (Ginger)",
    meaning: "Fresh ginger warms digestion and comforts the throat.",
    options: ["Adu (Ginger)", "Rai (Mustard)", "Hing", "Jeeru"],
  },
  {
    id: "sh-3",
    clue: "Complete the Hindi saying: 'Tandurusti hazar ___ hai'",
    answer: "Niyamat",
    meaning: "Good health is a thousand blessings.",
    options: ["Niyamat", "Kahani", "Dukan", "Khushi"],
  },
];

export const DEMO_SCENARIOS = [
  {
    label: "Open reminders",
    phrase: "Open reminders",
    hint: "Navigates directly to Reminders",
  },
  {
    label: "Mare Ramesh sathe game ramvi che",
    phrase: "Mare Ramesh sathe game ramvi che",
    hint: "Gujlish: sets partner Ramesh & opens Games",
  },
  {
    label: "KBC wala",
    phrase: "KBC wala",
    hint: "Launches KBC Quiz with Ramesh",
  },
  {
    label: "Ramesh ne call karo",
    phrase: "Ramesh ne call karo",
    hint: "Places call to Rameshbhai",
  },
  {
    label: "Call karo (unclear)",
    phrase: "Call karo",
    hint: "Asks simple context confirmation",
  },
  {
    label: "Nahi, Ramesh ne.",
    phrase: "Nahi, Ramesh ne.",
    hint: "Corrects pending suggestion to Ramesh",
  },
  {
    label: "Go home",
    phrase: "Go home",
    hint: "Global navigation back to Home",
  },
];
