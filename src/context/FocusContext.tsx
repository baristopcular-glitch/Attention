"use client";

import React, { createContext, useContext, useState, useEffect, useCallback } from "react";
import {
  UserStats,
  ExerciseSession,
  JournalEntry,
  defaultStats,
  getStats,
  saveStats,
  getSessions,
  saveSession,
  getJournal,
  saveJournalEntry,
  deleteJournalEntry,
  addXP,
  updateStreak,
  checkNewAchievements,
} from "@/lib/storage";

interface FocusContextType {
  stats: UserStats;
  sessions: ExerciseSession[];
  journal: JournalEntry[];
  completeExercise: (session: Omit<ExerciseSession, "id" | "date">) => void;
  addJournalEntry: (entry: Omit<JournalEntry, "id" | "date">) => void;
  removeJournalEntry: (id: string) => void;
  newAchievements: string[];
  clearNewAchievements: () => void;
}

const FocusContext = createContext<FocusContextType | null>(null);

export function FocusProvider({ children }: { children: React.ReactNode }) {
  const [stats, setStats] = useState<UserStats>(defaultStats);
  const [sessions, setSessions] = useState<ExerciseSession[]>([]);
  const [journal, setJournal] = useState<JournalEntry[]>([]);
  const [newAchievements, setNewAchievements] = useState<string[]>([]);
  const [loaded, setLoaded] = useState(false);

  // Initializing from localStorage on mount: this intentional one-time cascading
  // render is the standard hydration-safe pattern for client-side storage.
  /* eslint-disable react-hooks/set-state-in-effect */
  useEffect(() => {
    setStats(getStats());
    setSessions(getSessions());
    setJournal(getJournal());
    setLoaded(true);
  }, []);
  /* eslint-enable react-hooks/set-state-in-effect */

  const completeExercise = useCallback(
    (sessionData: Omit<ExerciseSession, "id" | "date">) => {
      const session: ExerciseSession = {
        ...sessionData,
        id: crypto.randomUUID(),
        date: new Date().toISOString(),
      };
      saveSession(session);
      setSessions((prev) => [session, ...prev]);

      setStats((prev) => {
        let updated = { ...prev };
        updated.totalSessions++;
        updated.totalMinutes += Math.round(sessionData.durationSeconds / 60);
        updated = updateStreak(updated);
        updated = addXP(updated, Math.max(10, Math.round(sessionData.durationSeconds / 6)));
        const newAch = checkNewAchievements(updated);
        if (newAch.length > 0) {
          updated.achievements = [...updated.achievements, ...newAch];
          setNewAchievements(newAch);
        }
        saveStats(updated);
        return updated;
      });
    },
    []
  );

  const addJournalEntry = useCallback((entryData: Omit<JournalEntry, "id" | "date">) => {
    const entry: JournalEntry = {
      ...entryData,
      id: crypto.randomUUID(),
      date: new Date().toISOString(),
    };
    saveJournalEntry(entry);
    setJournal((prev) => [entry, ...prev]);
  }, []);

  const removeJournalEntry = useCallback((id: string) => {
    deleteJournalEntry(id);
    setJournal((prev) => prev.filter((e) => e.id !== id));
  }, []);

  const clearNewAchievements = useCallback(() => {
    setNewAchievements([]);
  }, []);

  if (!loaded) return null;

  return (
    <FocusContext.Provider
      value={{
        stats,
        sessions,
        journal,
        completeExercise,
        addJournalEntry,
        removeJournalEntry,
        newAchievements,
        clearNewAchievements,
      }}
    >
      {children}
    </FocusContext.Provider>
  );
}

export function useFocus() {
  const context = useContext(FocusContext);
  if (!context) throw new Error("useFocus must be used within FocusProvider");
  return context;
}
