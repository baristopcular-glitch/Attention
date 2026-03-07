export interface JournalEntry {
  id: string;
  date: string;
  focusRating: number;
  distractions: string[];
  reflection: string;
  mood: "great" | "good" | "okay" | "rough";
}

export interface ExerciseSession {
  id: string;
  type: "breathing" | "meditation" | "attention";
  date: string;
  durationSeconds: number;
  score?: number;
}

export interface UserStats {
  totalSessions: number;
  totalMinutes: number;
  currentStreak: number;
  longestStreak: number;
  lastSessionDate: string | null;
  achievements: string[];
  level: number;
  xp: number;
}

const JOURNAL_KEY = "focus_journal";
const SESSIONS_KEY = "focus_sessions";
const STATS_KEY = "focus_stats";

function getItem<T>(key: string, fallback: T): T {
  if (typeof window === "undefined") return fallback;
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function setItem<T>(key: string, value: T): void {
  if (typeof window === "undefined") return;
  localStorage.setItem(key, JSON.stringify(value));
}

export const defaultStats: UserStats = {
  totalSessions: 0,
  totalMinutes: 0,
  currentStreak: 0,
  longestStreak: 0,
  lastSessionDate: null,
  achievements: [],
  level: 1,
  xp: 0,
};

export function getJournal(): JournalEntry[] {
  return getItem<JournalEntry[]>(JOURNAL_KEY, []);
}

export function saveJournalEntry(entry: JournalEntry): void {
  const journal = getJournal();
  journal.unshift(entry);
  setItem(JOURNAL_KEY, journal);
}

export function deleteJournalEntry(id: string): void {
  const journal = getJournal().filter((e) => e.id !== id);
  setItem(JOURNAL_KEY, journal);
}

export function getSessions(): ExerciseSession[] {
  return getItem<ExerciseSession[]>(SESSIONS_KEY, []);
}

export function saveSession(session: ExerciseSession): void {
  const sessions = getSessions();
  sessions.unshift(session);
  setItem(SESSIONS_KEY, sessions);
}

export function getStats(): UserStats {
  return getItem<UserStats>(STATS_KEY, defaultStats);
}

export function saveStats(stats: UserStats): void {
  setItem(STATS_KEY, stats);
}

export const XP_PER_LEVEL = 100;

export function addXP(stats: UserStats, amount: number): UserStats {
  let xp = stats.xp + amount;
  let level = stats.level;
  while (xp >= XP_PER_LEVEL) {
    xp -= XP_PER_LEVEL;
    level++;
  }
  return { ...stats, xp, level };
}

export function updateStreak(stats: UserStats): UserStats {
  const today = new Date().toISOString().split("T")[0];
  const yesterday = new Date(Date.now() - 86400000).toISOString().split("T")[0];

  if (stats.lastSessionDate === today) return stats;

  let currentStreak = stats.currentStreak;
  if (stats.lastSessionDate === yesterday) {
    currentStreak++;
  } else {
    currentStreak = 1;
  }

  return {
    ...stats,
    currentStreak,
    longestStreak: Math.max(stats.longestStreak, currentStreak),
    lastSessionDate: today,
  };
}

export const ACHIEVEMENTS = [
  { id: "first_session", name: "First Steps", description: "Complete your first exercise", icon: "🌟", requirement: (s: UserStats) => s.totalSessions >= 1 },
  { id: "five_sessions", name: "Getting Started", description: "Complete 5 exercises", icon: "🔥", requirement: (s: UserStats) => s.totalSessions >= 5 },
  { id: "ten_sessions", name: "Dedicated", description: "Complete 10 exercises", icon: "💪", requirement: (s: UserStats) => s.totalSessions >= 10 },
  { id: "twenty_five_sessions", name: "Focus Master", description: "Complete 25 exercises", icon: "🧠", requirement: (s: UserStats) => s.totalSessions >= 25 },
  { id: "streak_3", name: "On a Roll", description: "Reach a 3-day streak", icon: "⚡", requirement: (s: UserStats) => s.longestStreak >= 3 },
  { id: "streak_7", name: "Week Warrior", description: "Reach a 7-day streak", icon: "🏆", requirement: (s: UserStats) => s.longestStreak >= 7 },
  { id: "thirty_minutes", name: "Half Hour Hero", description: "Accumulate 30 minutes of focus", icon: "⏱️", requirement: (s: UserStats) => s.totalMinutes >= 30 },
  { id: "one_hour", name: "Hour of Power", description: "Accumulate 60 minutes of focus", icon: "🎯", requirement: (s: UserStats) => s.totalMinutes >= 60 },
  { id: "level_5", name: "Rising Star", description: "Reach level 5", icon: "⭐", requirement: (s: UserStats) => s.level >= 5 },
  { id: "level_10", name: "Focus Legend", description: "Reach level 10", icon: "👑", requirement: (s: UserStats) => s.level >= 10 },
] as const;

export function checkNewAchievements(stats: UserStats): string[] {
  const newAchievements: string[] = [];
  for (const achievement of ACHIEVEMENTS) {
    if (!stats.achievements.includes(achievement.id) && achievement.requirement(stats)) {
      newAchievements.push(achievement.id);
    }
  }
  return newAchievements;
}
