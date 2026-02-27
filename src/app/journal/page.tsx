"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useFocus } from "@/context/FocusContext";

const MOODS = [
  { value: "great" as const, label: "Great", icon: "😄" },
  { value: "good" as const, label: "Good", icon: "🙂" },
  { value: "okay" as const, label: "Okay", icon: "😐" },
  { value: "rough" as const, label: "Rough", icon: "😣" },
];

const COMMON_DISTRACTIONS = [
  "Phone", "Social Media", "Noise", "Hunger",
  "Fatigue", "Stress", "Email", "Daydreaming",
];

export default function JournalPage() {
  const { journal, addJournalEntry, removeJournalEntry } = useFocus();
  const [showForm, setShowForm] = useState(false);
  const [focusRating, setFocusRating] = useState(3);
  const [mood, setMood] = useState<"great" | "good" | "okay" | "rough">("good");
  const [distractions, setDistractions] = useState<string[]>([]);
  const [reflection, setReflection] = useState("");

  const toggleDistraction = (d: string) => {
    setDistractions((prev) =>
      prev.includes(d) ? prev.filter((x) => x !== d) : [...prev, d]
    );
  };

  const handleSubmit = () => {
    addJournalEntry({ focusRating, mood, distractions, reflection });
    setShowForm(false);
    setFocusRating(3);
    setMood("good");
    setDistractions([]);
    setReflection("");
  };

  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    return date.toLocaleDateString("en-US", {
      weekday: "short",
      month: "short",
      day: "numeric",
    });
  };

  return (
    <div className="mx-auto max-w-4xl px-4">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="mt-4 flex items-center justify-between"
      >
        <div>
          <h1 className="text-3xl font-extrabold bg-gradient-to-r from-accent-pink to-accent-orange bg-clip-text text-transparent">
            Focus Journal
          </h1>
          <p className="mt-1 text-text-primary/60">Track your focus and reflect</p>
        </div>
        {!showForm && (
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => setShowForm(true)}
            className="rounded-full bg-gradient-to-r from-accent-pink to-accent-orange px-5 py-2 text-white font-bold shadow-md"
          >
            + New Entry
          </motion.button>
        )}
      </motion.div>

      <AnimatePresence mode="wait">
        {showForm && (
          <motion.div
            key="form"
            initial={{ opacity: 0, y: 20, height: 0 }}
            animate={{ opacity: 1, y: 0, height: "auto" }}
            exit={{ opacity: 0, y: -20, height: 0 }}
            className="mt-6 rounded-2xl bg-white p-6 shadow-lg border-2 border-accent-pink/20"
          >
            <h2 className="text-xl font-bold text-text-primary mb-4">
              How was your focus today?
            </h2>

            {/* Focus Rating */}
            <div className="mb-6">
              <label className="text-sm font-medium text-text-primary/70 mb-2 block">
                Focus Rating
              </label>
              <div className="flex items-center gap-2">
                {[1, 2, 3, 4, 5].map((n) => (
                  <button
                    key={n}
                    onClick={() => setFocusRating(n)}
                    className={`text-3xl transition-transform ${
                      n <= focusRating ? "scale-110" : "scale-90 opacity-30"
                    }`}
                  >
                    ⭐
                  </button>
                ))}
                <span className="ml-2 text-sm text-accent-purple font-bold">
                  {focusRating}/5
                </span>
              </div>
            </div>

            {/* Mood */}
            <div className="mb-6">
              <label className="text-sm font-medium text-text-primary/70 mb-2 block">
                Overall Mood
              </label>
              <div className="flex gap-3">
                {MOODS.map((m) => (
                  <button
                    key={m.value}
                    onClick={() => setMood(m.value)}
                    className={`flex flex-col items-center rounded-xl px-4 py-2 transition-all ${
                      mood === m.value
                        ? "bg-accent-pink/10 border-2 border-accent-pink scale-105"
                        : "border-2 border-gray-100 hover:border-accent-pink/30"
                    }`}
                  >
                    <span className="text-2xl">{m.icon}</span>
                    <span className="text-xs font-medium mt-1">{m.label}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Distractions */}
            <div className="mb-6">
              <label className="text-sm font-medium text-text-primary/70 mb-2 block">
                What distracted you?
              </label>
              <div className="flex flex-wrap gap-2">
                {COMMON_DISTRACTIONS.map((d) => (
                  <button
                    key={d}
                    onClick={() => toggleDistraction(d)}
                    className={`rounded-full px-4 py-1.5 text-sm font-medium transition-all ${
                      distractions.includes(d)
                        ? "bg-accent-orange text-white"
                        : "bg-gray-100 text-text-primary/70 hover:bg-accent-orange/10"
                    }`}
                  >
                    {d}
                  </button>
                ))}
              </div>
            </div>

            {/* Reflection */}
            <div className="mb-6">
              <label className="text-sm font-medium text-text-primary/70 mb-2 block">
                Reflection (optional)
              </label>
              <textarea
                value={reflection}
                onChange={(e) => setReflection(e.target.value)}
                placeholder="What went well? What can you improve?"
                className="w-full rounded-xl border-2 border-gray-200 p-3 text-sm focus:border-accent-pink focus:outline-none resize-none"
                rows={3}
              />
            </div>

            {/* Actions */}
            <div className="flex gap-3">
              <motion.button
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.97 }}
                onClick={handleSubmit}
                className="rounded-full bg-gradient-to-r from-accent-pink to-accent-orange px-6 py-2.5 text-white font-bold shadow-md"
              >
                Save Entry
              </motion.button>
              <button
                onClick={() => setShowForm(false)}
                className="rounded-full px-6 py-2.5 text-text-primary/60 hover:bg-gray-100 font-medium"
              >
                Cancel
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Journal entries */}
      <div className="mt-6 space-y-4">
        {journal.length === 0 && !showForm && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="rounded-2xl bg-white p-10 text-center shadow-md"
          >
            <span className="text-5xl block mb-3">📝</span>
            <p className="text-lg font-bold text-text-primary/70">No entries yet</p>
            <p className="text-sm text-text-primary/50 mt-1">
              Start journaling to track your focus patterns
            </p>
          </motion.div>
        )}
        {journal.map((entry, i) => (
          <motion.div
            key={entry.id}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.05 }}
            className="rounded-2xl bg-white p-5 shadow-md border border-gray-50"
          >
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-3">
                <span className="text-2xl">
                  {MOODS.find((m) => m.value === entry.mood)?.icon}
                </span>
                <div>
                  <p className="font-bold text-text-primary">{formatDate(entry.date)}</p>
                  <div className="flex items-center gap-1">
                    {Array.from({ length: 5 }).map((_, j) => (
                      <span key={j} className={`text-sm ${j < entry.focusRating ? "" : "opacity-20"}`}>
                        ⭐
                      </span>
                    ))}
                  </div>
                </div>
              </div>
              <button
                onClick={() => removeJournalEntry(entry.id)}
                className="text-sm text-text-primary/30 hover:text-red-400 transition-colors"
              >
                &times;
              </button>
            </div>
            {entry.distractions.length > 0 && (
              <div className="mt-3 flex flex-wrap gap-1.5">
                {entry.distractions.map((d) => (
                  <span
                    key={d}
                    className="rounded-full bg-accent-orange/10 px-3 py-0.5 text-xs font-medium text-accent-orange"
                  >
                    {d}
                  </span>
                ))}
              </div>
            )}
            {entry.reflection && (
              <p className="mt-3 text-sm text-text-primary/70 italic">
                &ldquo;{entry.reflection}&rdquo;
              </p>
            )}
          </motion.div>
        ))}
      </div>
    </div>
  );
}
