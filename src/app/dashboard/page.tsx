"use client";

import { useMemo, useState } from "react";
import { motion } from "framer-motion";
import { useFocus } from "@/context/FocusContext";
import { ACHIEVEMENTS, XP_PER_LEVEL } from "@/lib/storage";
import ProgressBar from "@/components/ProgressBar";

export default function DashboardPage() {
  const { stats, sessions, journal } = useFocus();

  const [now] = useState(() => Date.now());

  const weeklyData = useMemo(() => {
    const days: { label: string; sessions: number; minutes: number }[] = [];
    for (let i = 6; i >= 0; i--) {
      const date = new Date(now - i * 86400000);
      const dateStr = date.toISOString().split("T")[0];
      const dayLabel = date.toLocaleDateString("en-US", { weekday: "short" });
      const daySessions = sessions.filter(
        (s) => s.date.split("T")[0] === dateStr
      );
      days.push({
        label: dayLabel,
        sessions: daySessions.length,
        minutes: daySessions.reduce((a, s) => a + Math.round(s.durationSeconds / 60), 0),
      });
    }
    return days;
  }, [sessions, now]);

  const maxMinutes = Math.max(...weeklyData.map((d) => d.minutes), 1);

  const recentMoods = useMemo(() => {
    return journal.slice(0, 7).map((j) => ({
      date: new Date(j.date).toLocaleDateString("en-US", { weekday: "short" }),
      mood: j.mood,
      rating: j.focusRating,
    }));
  }, [journal]);

  const exerciseBreakdown = useMemo(() => {
    const counts = { breathing: 0, meditation: 0, attention: 0 };
    sessions.forEach((s) => counts[s.type]++);
    return [
      { type: "Breathing", count: counts.breathing, icon: "🌬️", color: "#3b82f6" },
      { type: "Meditation", count: counts.meditation, icon: "🧘", color: "#8b5cf6" },
      { type: "Attention", count: counts.attention, icon: "🎨", color: "#f97316" },
    ];
  }, [sessions]);

  const totalExercises = exerciseBreakdown.reduce((a, e) => a + e.count, 0);

  return (
    <div className="mx-auto max-w-4xl px-4">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="mt-4"
      >
        <h1 className="text-3xl font-extrabold bg-gradient-to-r from-accent-green to-accent-blue bg-clip-text text-transparent">
          Dashboard
        </h1>
        <p className="mt-1 text-text-primary/60">Your focus journey at a glance</p>
      </motion.div>

      {/* Level card */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="mt-6 rounded-2xl bg-gradient-to-br from-accent-purple to-accent-pink p-6 text-white shadow-lg"
      >
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm font-medium opacity-80">Focus Level</p>
            <p className="text-5xl font-extrabold">{stats.level}</p>
          </div>
          <div className="text-right">
            <p className="text-6xl">
              {stats.level >= 10 ? "👑" : stats.level >= 5 ? "⭐" : "🌱"}
            </p>
          </div>
        </div>
        <div className="mt-4">
          <div className="flex justify-between text-sm opacity-80 mb-1">
            <span>XP Progress</span>
            <span>{stats.xp}/{XP_PER_LEVEL}</span>
          </div>
          <div className="h-3 w-full overflow-hidden rounded-full bg-white/20">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${(stats.xp / XP_PER_LEVEL) * 100}%` }}
              transition={{ duration: 0.8, ease: "easeOut" }}
              className="h-full rounded-full bg-white"
            />
          </div>
        </div>
      </motion.div>

      {/* Stats grid */}
      <div className="mt-6 grid grid-cols-2 gap-4 md:grid-cols-4">
        {[
          { label: "Total Sessions", value: stats.totalSessions, icon: "🧘" },
          { label: "Focus Minutes", value: stats.totalMinutes, icon: "⏱️" },
          { label: "Current Streak", value: `${stats.currentStreak}d`, icon: "🔥" },
          { label: "Best Streak", value: `${stats.longestStreak}d`, icon: "🏆" },
        ].map((item, i) => (
          <motion.div
            key={item.label}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 + i * 0.05 }}
            whileHover={{ scale: 1.03, y: -2 }}
            className="rounded-xl bg-white p-4 shadow-md border border-gray-50 text-center"
          >
            <span className="text-2xl">{item.icon}</span>
            <p className="text-2xl font-extrabold text-accent-purple mt-1">{item.value}</p>
            <p className="text-xs text-text-primary/50 font-medium">{item.label}</p>
          </motion.div>
        ))}
      </div>

      {/* Weekly activity */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
        className="mt-6 rounded-2xl bg-white p-6 shadow-md border border-gray-50"
      >
        <h2 className="text-lg font-bold text-text-primary mb-4">This Week&apos;s Activity</h2>
        <div className="flex items-end justify-between gap-2" style={{ height: 120 }}>
          {weeklyData.map((day, i) => (
            <div key={i} className="flex flex-1 flex-col items-center gap-1">
              <motion.div
                initial={{ height: 0 }}
                animate={{ height: `${(day.minutes / maxMinutes) * 80}px` }}
                transition={{ delay: 0.4 + i * 0.05, duration: 0.5 }}
                className="w-full max-w-[40px] rounded-t-lg"
                style={{
                  background: day.minutes > 0
                    ? "linear-gradient(to top, #8b5cf6, #ec4899)"
                    : "#e5e7eb",
                  minHeight: 4,
                }}
              />
              <span className="text-xs text-text-primary/50 font-medium">{day.label}</span>
              {day.minutes > 0 && (
                <span className="text-xs text-accent-purple font-bold">{day.minutes}m</span>
              )}
            </div>
          ))}
        </div>
      </motion.div>

      {/* Exercise breakdown */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4 }}
        className="mt-6 rounded-2xl bg-white p-6 shadow-md border border-gray-50"
      >
        <h2 className="text-lg font-bold text-text-primary mb-4">Exercise Breakdown</h2>
        <div className="space-y-3">
          {exerciseBreakdown.map((ex) => (
            <div key={ex.type} className="flex items-center gap-3">
              <span className="text-2xl">{ex.icon}</span>
              <div className="flex-1">
                <ProgressBar
                  value={ex.count}
                  max={Math.max(totalExercises, 1)}
                  label={ex.type}
                  colorFrom={ex.color}
                  colorTo={ex.color}
                />
              </div>
            </div>
          ))}
        </div>
      </motion.div>

      {/* Focus rating trend from journal */}
      {recentMoods.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
          className="mt-6 rounded-2xl bg-white p-6 shadow-md border border-gray-50"
        >
          <h2 className="text-lg font-bold text-text-primary mb-4">Recent Focus Ratings</h2>
          <div className="flex items-end justify-around gap-2" style={{ height: 100 }}>
            {recentMoods.map((m, i) => (
              <div key={i} className="flex flex-col items-center gap-1">
                <motion.div
                  initial={{ height: 0 }}
                  animate={{ height: `${(m.rating / 5) * 60}px` }}
                  transition={{ delay: 0.6 + i * 0.05, duration: 0.4 }}
                  className="w-8 rounded-t-lg"
                  style={{
                    background: `linear-gradient(to top, ${
                      m.rating >= 4 ? "#10b981" : m.rating >= 3 ? "#eab308" : "#ef4444"
                    }, ${
                      m.rating >= 4 ? "#3b82f6" : m.rating >= 3 ? "#f97316" : "#ec4899"
                    })`,
                  }}
                />
                <span className="text-lg">
                  {m.mood === "great" ? "😄" : m.mood === "good" ? "🙂" : m.mood === "okay" ? "😐" : "😣"}
                </span>
                <span className="text-xs text-text-primary/50">{m.date}</span>
              </div>
            ))}
          </div>
        </motion.div>
      )}

      {/* Achievements */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.6 }}
        className="mt-6 mb-8 rounded-2xl bg-white p-6 shadow-md border border-gray-50"
      >
        <h2 className="text-lg font-bold text-text-primary mb-4">
          Achievements ({stats.achievements.length}/{ACHIEVEMENTS.length})
        </h2>
        <div className="grid grid-cols-2 gap-3 md:grid-cols-5">
          {ACHIEVEMENTS.map((a) => {
            const unlocked = stats.achievements.includes(a.id);
            return (
              <motion.div
                key={a.id}
                whileHover={unlocked ? { scale: 1.08, y: -2 } : undefined}
                className={`flex flex-col items-center rounded-xl p-3 text-center transition-all ${
                  unlocked
                    ? "bg-gradient-to-br from-accent-yellow/10 to-accent-orange/10 border-2 border-accent-yellow/30"
                    : "bg-gray-50 border-2 border-gray-100 opacity-40"
                }`}
              >
                <span className="text-3xl">{unlocked ? a.icon : "🔒"}</span>
                <p className="text-xs font-bold mt-1 text-text-primary">{a.name}</p>
                <p className="text-[10px] text-text-primary/50 mt-0.5">{a.description}</p>
              </motion.div>
            );
          })}
        </div>
      </motion.div>
    </div>
  );
}
