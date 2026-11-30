import { useState } from "react";
import {
  Bell,
  Check,
  Gamepad2,
  HeartHandshake,
  MessageCircleHeart,
  Mic,
  Newspaper,
  Phone,
  Plus,
  Send,
  ShieldCheck,
  Trash2,
  Users,
  Volume2,
} from "lucide-react";
import { APP_IMAGES, DEMO_SCENARIOS } from "../../data/seedData";
import { ContactItem, ReminderItem, ScreenId, VoiceNote } from "../../types";

interface HomeScreenProps {
  reminders: ReminderItem[];
  onNavigate: (screen: ScreenId) => void;
  onRunVoicePhrase: (phrase: string) => void;
  onSpeakText: (text: string) => void;
}

export function HomeScreen({
  reminders,
  onNavigate,
  onRunVoicePhrase,
  onSpeakText,
}: HomeScreenProps) {
  const nextReminder = reminders.find((r) => !r.done) || reminders[0];
  const pendingCount = reminders.filter((r) => !r.done).length;

  const spaces: Array<{
    id: ScreenId;
    title: string;
    subtitle: string;
    icon: typeof Bell;
    tint: string;
  }> = [
    {
      id: "reminders",
      title: "Reminders",
      subtitle: `${pendingCount} left for today`,
      icon: Bell,
      tint: "bg-[#F8EFF2] text-[#8E3B5E]",
    },
    {
      id: "family",
      title: "Family",
      subtitle: "Calls, photos & voice notes",
      icon: HeartHandshake,
      tint: "bg-[#F3EFF8] text-[#6A5294]",
    },
    {
      id: "friends",
      title: "Friends",
      subtitle: "Rameshbhai, Sureshbhai & circle",
      icon: Users,
      tint: "bg-[#F8EFF2] text-[#8E3B5E]",
    },
    {
      id: "games",
      title: "Games",
      subtitle: "KBC Quiz & Shabd Milan",
      icon: Gamepad2,
      tint: "bg-[#F3EFF8] text-[#6A5294]",
    },
    {
      id: "news",
      title: "News",
      subtitle: "Calm morning audio briefing",
      icon: Newspaper,
      tint: "bg-[#F8EFF2] text-[#8E3B5E]",
    },
    {
      id: "companion",
      title: "Companion",
      subtitle: "Warm talk in Gujarati, Hindi & English",
      icon: MessageCircleHeart,
      tint: "bg-[#F3EFF8] text-[#6A5294]",
    },
    {
      id: "community",
      title: "Community",
      subtitle: "Laughter club, yoga & satsang",
      icon: Users,
      tint: "bg-[#F8EFF2] text-[#8E3B5E]",
    },
    {
      id: "safety",
      title: "Safety",
      subtitle: "SOS, doctor & daily check-in",
      icon: ShieldCheck,
      tint: "bg-[#F3EFF8] text-[#6A5294]",
    },
  ];

  return (
    <div className="space-y-8">
      {/* Warm Senior Hero Split */}
      <section className="rounded-3xl bg-white border border-[#E8DCE2] overflow-hidden grid grid-cols-1 md:grid-cols-12 items-stretch">
        <div className="md:col-span-7 p-6 sm:p-8 flex flex-col justify-between gap-6">
          <div>
            <p className="text-sm font-semibold text-[#8E3B5E]">
              No Touch. Just Talk. · Suprabhat, Arvindbhai
            </p>
            <h1 className="mt-2 text-3xl sm:text-4xl font-display font-semibold text-[#2A1F26] leading-tight [text-wrap:balance]">
              Your calm voice companion for everyday life.
            </h1>
            <p className="mt-3 text-lg leading-relaxed text-[#5C4D56]">
              Speak naturally in Gujarati, Hindi, or English — ask to call Rameshbhai, open
              reminders, play KBC together, or listen to morning news.
            </p>
          </div>

          {nextReminder && (
            <div className="rounded-2xl bg-[#FDF9F6] border border-[#E8DCE2] p-4 flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-xs font-medium text-[#6A5294]">
                  Up Next · {nextReminder.time} · {nextReminder.category}
                </p>
                <p className="mt-0.5 text-lg font-semibold text-[#2A1F26]">
                  {nextReminder.title}
                </p>
              </div>
              <button
                type="button"
                onClick={() =>
                  onSpeakText(`Your next reminder is ${nextReminder.title} at ${nextReminder.time}.`)
                }
                className="min-h-[44px] rounded-xl bg-white border border-[#E8DCE2] hover:border-[#8E3B5E] px-4 py-2 text-sm font-semibold text-[#2A1F26] inline-flex items-center gap-2"
              >
                <Volume2 className="h-4 w-4 text-[#8E3B5E]" />
                <span>Hear Reminder</span>
              </button>
            </div>
          )}
        </div>

        <div className="md:col-span-5 relative min-h-[240px] bg-gradient-to-br from-[#F8EFF2] to-[#F3EFF8]">
          <img
            src={APP_IMAGES.homeHero}
            alt="Smiling Indian senior couple enjoying morning tea at home"
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover"
          />
        </div>
      </section>

      {/* Quick Spaces Grid */}
      <section>
        <div className="flex items-baseline justify-between gap-4 mb-4">
          <h2 className="text-2xl font-display font-semibold text-[#2A1F26]">
            Where would you like to go?
          </h2>
          <p className="text-sm text-[#5C4D56]">Tap any card or ask Wisper by voice</p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {spaces.map((space) => {
            const Icon = space.icon;
            return (
              <button
                key={space.id}
                type="button"
                onClick={() => onNavigate(space.id)}
                className="group text-left rounded-2xl bg-white border border-[#E8DCE2] hover:border-[#8E3B5E] p-5 flex items-center gap-4 transition-colors min-h-[88px]"
              >
                <div
                  className={`h-14 w-14 shrink-0 rounded-2xl ${space.tint} flex items-center justify-center`}
                >
                  <Icon className="h-7 w-7" />
                </div>
                <div className="min-w-0">
                  <h3 className="text-xl font-display font-semibold text-[#2A1F26] group-hover:text-[#8E3B5E] transition-colors">
                    {space.title}
                  </h3>
                  <p className="mt-0.5 text-base text-[#5C4D56] truncate">{space.subtitle}</p>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Working Voice Demo Scenarios Strip */}
      <section className="rounded-3xl bg-[#F8EFF2]/70 border border-[#E8DCE2] p-6">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
          <div>
            <h2 className="text-xl font-display font-semibold text-[#2A1F26]">
              Try These Voice Phrases
            </h2>
            <p className="text-base text-[#5C4D56]">
              Speak these into the microphone, or tap any phrase to run the live voice router.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {DEMO_SCENARIOS.map((item) => (
            <button
              key={item.label}
              type="button"
              onClick={() => onRunVoicePhrase(item.phrase)}
              className="text-left rounded-2xl bg-white border border-[#E8DCE2] hover:border-[#8E3B5E] px-4 py-3.5 flex items-start gap-3 transition-colors min-h-[60px]"
            >
              <Mic className="h-5 w-5 text-[#8E3B5E] shrink-0 mt-1" />
              <div>
                <p className="text-base font-semibold text-[#2A1F26]">“{item.label}”</p>
                <p className="text-sm text-[#5C4D56]">{item.hint}</p>
              </div>
            </button>
          ))}
        </div>
      </section>
    </div>
  );
}

interface RemindersScreenProps {
  reminders: ReminderItem[];
  onToggleDone: (id: string) => void;
  onAddReminder: (title: string, time: string, category: ReminderItem["category"]) => void;
  onDeleteReminder: (id: string) => void;
  onSpeakText: (text: string) => void;
}

export function RemindersScreen({
  reminders,
  onToggleDone,
  onAddReminder,
  onDeleteReminder,
  onSpeakText,
}: RemindersScreenProps) {
  const [filter, setFilter] = useState<"all" | "pending" | "done">("all");
  const [title, setTitle] = useState("");
  const [time, setTime] = useState("6:00 PM");
  const [category, setCategory] = useState<ReminderItem["category"]>("Medicine");

  const filtered = reminders.filter((r) => {
    if (filter === "pending") return !r.done;
    if (filter === "done") return r.done;
    return true;
  });

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    onAddReminder(title.trim(), time.trim() || "Today", category);
    onSpeakText(`Added reminder: ${title.trim()} at ${time.trim() || "Today"}.`);
    setTitle("");
  };

  const readAllPending = () => {
    const pending = reminders.filter((r) => !r.done);
    if (pending.length === 0) {
      onSpeakText("You have completed all your reminders for today. Well done!");
      return;
    }
    const list = pending.map((r) => `${r.title} at ${r.time}`).join(". Next, ");
    onSpeakText(`You have ${pending.length} reminders left today. ${list}.`);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-display font-semibold text-[#2A1F26]">
            Daily Reminders
          </h1>
          <p className="mt-1 text-base text-[#5C4D56]">
            Say “Remind me to take evening medicine at 8 PM” or tap below.
          </p>
        </div>

        <button
          type="button"
          onClick={readAllPending}
          className="min-h-[48px] rounded-2xl bg-[#8E3B5E] hover:bg-[#7A304F] text-white px-5 py-3 text-base font-semibold inline-flex items-center gap-2"
        >
          <Volume2 className="h-5 w-5" />
          <span>Read Today’s Reminders</span>
        </button>
      </div>

      {/* Add Reminder Form */}
      <form
        onSubmit={handleAdd}
        className="rounded-3xl bg-white border border-[#E8DCE2] p-5 grid grid-cols-1 sm:grid-cols-12 gap-3"
      >
        <input
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Add reminder (e.g., Eye drops before sleep)"
          aria-label="Reminder description"
          className="sm:col-span-6 min-h-[48px] rounded-xl border border-[#E8DCE2] bg-[#FDF9F6] px-4 text-base text-[#2A1F26]"
        />
        <input
          type="text"
          value={time}
          onChange={(e) => setTime(e.target.value)}
          placeholder="Time (e.g. 8:00 PM)"
          aria-label="Reminder time"
          className="sm:col-span-2 min-h-[48px] rounded-xl border border-[#E8DCE2] bg-[#FDF9F6] px-3 text-base text-[#2A1F26]"
        />
        <select
          value={category}
          onChange={(e) => setCategory(e.target.value as ReminderItem["category"])}
          aria-label="Reminder category"
          className="sm:col-span-2 min-h-[48px] rounded-xl border border-[#E8DCE2] bg-[#FDF9F6] px-3 text-base text-[#2A1F26]"
        >
          <option value="Medicine">Medicine</option>
          <option value="Health">Health</option>
          <option value="Routine">Routine</option>
          <option value="Family">Family</option>
        </select>
        <button
          type="submit"
          className="sm:col-span-2 min-h-[48px] rounded-xl bg-[#6A5294] hover:bg-[#58427D] text-white font-semibold text-base inline-flex items-center justify-center gap-1.5"
        >
          <Plus className="h-5 w-5" />
          <span>Add</span>
        </button>
      </form>

      {/* Filter Tabs */}
      <div className="inline-flex items-center gap-1 p-1.5 rounded-2xl bg-[#F8EFF2]">
        {(["all", "pending", "done"] as const).map((tab) => (
          <button
            key={tab}
            type="button"
            onClick={() => setFilter(tab)}
            className={`min-h-[44px] rounded-xl px-4 py-2 text-sm font-semibold capitalize transition-colors ${
              filter === tab ? "bg-white text-[#8E3B5E] shadow-sm" : "text-[#5C4D56]"
            }`}
          >
            {tab === "all" ? "All Reminders" : tab === "pending" ? "Upcoming" : "Completed"}
          </button>
        ))}
      </div>

      {/* Reminders List */}
      <div className="rounded-3xl bg-white border border-[#E8DCE2] divide-y divide-[#F1E8ED]">
        {filtered.length === 0 ? (
          <div className="p-8 text-center text-lg text-[#5C4D56]">
            No reminders in this view right now.
          </div>
        ) : (
          filtered.map((item) => (
            <div
              key={item.id}
              className="p-5 flex items-center justify-between gap-4"
            >
              <button
                type="button"
                onClick={() => onToggleDone(item.id)}
                className="flex-1 min-w-0 flex items-center gap-4 text-left min-h-[48px]"
              >
                <span
                  className={`h-8 w-8 shrink-0 rounded-xl border-2 flex items-center justify-center transition-colors ${
                    item.done
                      ? "bg-[#8E3B5E] border-[#8E3B5E] text-white"
                      : "border-[#C7B3BE] bg-white"
                  }`}
                >
                  {item.done && <Check className="h-5 w-5" />}
                </span>
                <div className="min-w-0">
                  <p
                    className={`text-lg font-semibold ${
                      item.done ? "line-through text-[#7D6C76]" : "text-[#2A1F26]"
                    }`}
                  >
                    {item.title}
                  </p>
                  <p className="text-sm text-[#5C4D56] tabular-nums">
                    {item.time} · {item.category} · {item.done ? "Completed" : "Scheduled"}
                  </p>
                </div>
              </button>

              <button
                type="button"
                onClick={() => onDeleteReminder(item.id)}
                aria-label={`Delete ${item.title}`}
                className="min-h-[44px] min-w-[44px] rounded-xl text-[#7D6C76] hover:text-[#962D42] hover:bg-[#F8EFF2] flex items-center justify-center"
              >
                <Trash2 className="h-5 w-5" />
              </button>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

interface FamilyScreenProps {
  familyContacts: ContactItem[];
  voiceNotes: VoiceNote[];
  onCallContact: (contact: ContactItem) => void;
  onSendVoiceNote: (contact: ContactItem, message: string) => void;
}

export function FamilyScreen({
  familyContacts,
  voiceNotes,
  onCallContact,
  onSendVoiceNote,
}: FamilyScreenProps) {
  const [selectedRecipientId, setSelectedRecipientId] = useState(
    familyContacts[0]?.id || "fam-aarav"
  );
  const [noteText, setNoteText] = useState("");

  const handleSendNote = (e: React.FormEvent) => {
    e.preventDefault();
    if (!noteText.trim()) return;
    const contact =
      familyContacts.find((c) => c.id === selectedRecipientId) || familyContacts[0];
    if (!contact) return;
    onSendVoiceNote(contact, noteText.trim());
    setNoteText("");
  };

  return (
    <div className="space-y-6">
      <div className="rounded-3xl bg-white border border-[#E8DCE2] overflow-hidden grid grid-cols-1 md:grid-cols-12 items-stretch">
        <div className="md:col-span-6 p-6 sm:p-7 flex flex-col justify-center">
          <p className="text-sm font-semibold text-[#6A5294]">Family Circle · Always Close</p>
          <h1 className="mt-1 text-3xl font-display font-semibold text-[#2A1F26]">
            Your Loved Ones
          </h1>
          <p className="mt-2 text-base text-[#5C4D56]">
            Say “Call Aarav” or “Send a message to Ananya” anytime.
          </p>
        </div>
        <div className="md:col-span-6 min-h-[210px] bg-gradient-to-br from-[#F3EFF8] to-[#F8EFF2]">
          <img
            src={APP_IMAGES.familyPortrait}
            alt="Happy multi-generational Indian family together on sofa"
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {familyContacts.map((member) => (
          <div
            key={member.id}
            className="rounded-3xl bg-white border border-[#E8DCE2] p-5 flex flex-col justify-between gap-4"
          >
            <div>
              <div className="h-14 w-14 rounded-full bg-[#F3EFF8] flex items-center justify-center text-xl font-display font-semibold text-[#6A5294]">
                {member.initials}
              </div>
              <h2 className="mt-4 text-xl font-display font-semibold text-[#2A1F26]">
                {member.displayName}
              </h2>
              <p className="text-sm text-[#5C4D56]">{member.relation}</p>
              <p className="mt-2 text-sm text-[#6A5294]">{member.statusText}</p>
            </div>

            <button
              type="button"
              onClick={() => onCallContact(member)}
              className="w-full min-h-[48px] rounded-2xl bg-[#8E3B5E] hover:bg-[#7A304F] text-white font-semibold text-base flex items-center justify-center gap-2"
            >
              <Phone className="h-5 w-5" />
              <span>Call {member.name}</span>
            </button>
          </div>
        ))}
      </div>

      {/* Family Voice Notes */}
      <section className="rounded-3xl bg-white border border-[#E8DCE2] p-6 space-y-4">
        <h2 className="text-xl font-display font-semibold text-[#2A1F26]">
          Family Messages & Voice Notes
        </h2>

        <form onSubmit={handleSendNote} className="flex flex-col sm:flex-row gap-3">
          <select
            value={selectedRecipientId}
            onChange={(e) => setSelectedRecipientId(e.target.value)}
            aria-label="Choose family member"
            className="min-h-[48px] rounded-xl border border-[#E8DCE2] bg-[#FDF9F6] px-4 text-base text-[#2A1F26]"
          >
            {familyContacts.map((c) => (
              <option key={c.id} value={c.id}>
                To: {c.displayName}
              </option>
            ))}
          </select>
          <input
            type="text"
            value={noteText}
            onChange={(e) => setNoteText(e.target.value)}
            placeholder="Write or dictate a warm family note..."
            className="flex-1 min-h-[48px] rounded-xl border border-[#E8DCE2] bg-[#FDF9F6] px-4 text-base text-[#2A1F26]"
          />
          <button
            type="submit"
            className="min-h-[48px] rounded-xl bg-[#6A5294] hover:bg-[#58427D] text-white px-5 font-semibold inline-flex items-center justify-center gap-2"
          >
            <Send className="h-4 w-4" />
            <span>Send Note</span>
          </button>
        </form>

        <div className="divide-y divide-[#F1E8ED]">
          {voiceNotes.map((note) => (
            <div key={note.id} className="py-3">
              <p className="text-xs font-medium text-[#6A5294]">
                {note.contactName} · {note.timestamp}
              </p>
              <p className="mt-1 text-base text-[#2A1F26]">{note.message}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

interface FriendsScreenProps {
  friends: ContactItem[];
  activeFriendId: string | null;
  onCallContact: (contact: ContactItem) => void;
  onPlayWithFriend: (contact: ContactItem) => void;
}

export function FriendsScreen({
  friends,
  activeFriendId,
  onCallContact,
  onPlayWithFriend,
}: FriendsScreenProps) {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-display font-semibold text-[#2A1F26]">
          Friends Circle
        </h1>
        <p className="mt-1 text-base text-[#5C4D56]">
          Say “Ramesh ne call karo” or “Mare Ramesh sathe game ramvi che”.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {friends.map((friend) => {
          const isActivePartner = activeFriendId === friend.id;
          return (
            <div
              key={friend.id}
              className={`rounded-3xl bg-white border p-6 flex flex-col justify-between gap-5 ${
                isActivePartner ? "border-[#8E3B5E]" : "border-[#E8DCE2]"
              }`}
            >
              <div className="flex items-start gap-4">
                {friend.avatarUrl ? (
                  <img
                    src={friend.avatarUrl}
                    alt={friend.displayName}
                    referrerPolicy="no-referrer"
                    className="h-20 w-20 rounded-2xl object-cover shrink-0 bg-[#F8EFF2]"
                  />
                ) : (
                  <div className="h-20 w-20 rounded-2xl bg-[#F3EFF8] flex items-center justify-center text-2xl font-display font-semibold text-[#6A5294] shrink-0">
                    {friend.initials}
                  </div>
                )}
                <div className="min-w-0">
                  <h2 className="text-xl font-display font-semibold text-[#2A1F26]">
                    {friend.displayName}
                  </h2>
                  <p className="text-sm text-[#5C4D56]">{friend.relation}</p>
                  <p className="mt-2 text-sm font-medium text-[#8E3B5E]">
                    {friend.statusText}
                  </p>
                  {friend.lastSpoken && (
                    <p className="mt-1 text-xs text-[#7D6C76]">
                      Last spoken · {friend.lastSpoken}
                    </p>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => onCallContact(friend)}
                  className="min-h-[48px] rounded-2xl bg-[#8E3B5E] hover:bg-[#7A304F] text-white font-semibold text-base flex items-center justify-center gap-2"
                >
                  <Phone className="h-4 w-4" />
                  <span>Call</span>
                </button>
                <button
                  type="button"
                  onClick={() => onPlayWithFriend(friend)}
                  className="min-h-[48px] rounded-2xl bg-[#F3EFF8] hover:bg-[#EAE2F5] text-[#6A5294] font-semibold text-base flex items-center justify-center gap-2"
                >
                  <Gamepad2 className="h-4 w-4" />
                  <span>Play Game</span>
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
