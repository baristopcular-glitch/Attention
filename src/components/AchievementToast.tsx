"use client";

import { useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useFocus } from "@/context/FocusContext";
import { ACHIEVEMENTS } from "@/lib/storage";

export default function AchievementToast() {
  const { newAchievements, clearNewAchievements } = useFocus();

  useEffect(() => {
    if (newAchievements.length > 0) {
      const timer = setTimeout(clearNewAchievements, 4000);
      return () => clearTimeout(timer);
    }
  }, [newAchievements, clearNewAchievements]);

  const achieved = ACHIEVEMENTS.filter((a) => newAchievements.includes(a.id));

  return (
    <AnimatePresence>
      {achieved.map((a, i) => (
        <motion.div
          key={a.id}
          initial={{ opacity: 0, y: -50, scale: 0.8 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: -30, scale: 0.8 }}
          transition={{ delay: i * 0.2 }}
          className="fixed top-4 left-1/2 z-[100] -translate-x-1/2 rounded-2xl bg-gradient-to-r from-accent-yellow via-accent-orange to-accent-pink px-6 py-4 text-white shadow-2xl"
          style={{ top: `${16 + i * 80}px` }}
        >
          <div className="flex items-center gap-3">
            <span className="text-3xl animate-confetti">{a.icon}</span>
            <div>
              <p className="text-xs font-bold uppercase tracking-wider opacity-80">Achievement Unlocked!</p>
              <p className="text-lg font-bold">{a.name}</p>
              <p className="text-sm opacity-90">{a.description}</p>
            </div>
          </div>
        </motion.div>
      ))}
    </AnimatePresence>
  );
}
