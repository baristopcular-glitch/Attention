"use client";

import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useFocus } from "@/context/FocusContext";

const DURATIONS = [
  { label: "2 min", seconds: 120 },
  { label: "5 min", seconds: 300 },
  { label: "10 min", seconds: 600 },
];

export default function MeditationTimer() {
  const { completeExercise } = useFocus();
  const [selectedDuration, setSelectedDuration] = useState(DURATIONS[0].seconds);
  const [remaining, setRemaining] = useState(selectedDuration);
  const [isActive, setIsActive] = useState(false);
  const [done, setDone] = useState(false);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);
  const completedRef = useRef(false);

  const handleDurationChange = (seconds: number) => {
    setSelectedDuration(seconds);
    setRemaining(seconds);
  };

  useEffect(() => {
    if (isActive && remaining > 0) {
      intervalRef.current = setInterval(() => {
        setRemaining((prev) => {
          if (prev <= 1) {
            setIsActive(false);
            setDone(true);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [isActive, remaining]);

  useEffect(() => {
    if (done && !completedRef.current) {
      completedRef.current = true;
      completeExercise({ type: "meditation", durationSeconds: selectedDuration });
    }
  }, [done, completeExercise, selectedDuration]);

  const minutes = Math.floor(remaining / 60);
  const seconds = remaining % 60;
  const progress = 1 - remaining / selectedDuration;

  const reset = () => {
    setRemaining(selectedDuration);
    setIsActive(false);
    setDone(false);
    completedRef.current = false;
  };

  return (
    <div className="flex flex-col items-center">
      <AnimatePresence mode="wait">
        {done ? (
          <motion.div
            key="done"
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            className="text-center"
          >
            <span className="text-6xl block mb-4">🧘</span>
            <p className="text-2xl font-bold text-accent-green mb-2">Session Complete!</p>
            <p className="text-text-primary/60">
              {Math.round(selectedDuration / 60)} minutes of calm focus
            </p>
            <button
              onClick={reset}
              className="mt-4 rounded-full bg-gradient-to-r from-accent-purple to-accent-pink px-6 py-2 text-white font-bold"
            >
              Meditate Again
            </button>
          </motion.div>
        ) : (
          <motion.div key="timer" className="flex flex-col items-center">
            {/* Timer ring */}
            <div className="relative flex items-center justify-center" style={{ width: 200, height: 200 }}>
              <svg width="200" height="200" className="absolute">
                <circle cx="100" cy="100" r="88" fill="none" stroke="#e5e7eb" strokeWidth="6" />
                <motion.circle
                  cx="100"
                  cy="100"
                  r="88"
                  fill="none"
                  stroke="url(#medGradient)"
                  strokeWidth="6"
                  strokeLinecap="round"
                  strokeDasharray={553}
                  strokeDashoffset={553 * (1 - progress)}
                  transform="rotate(-90 100 100)"
                />
                <defs>
                  <linearGradient id="medGradient">
                    <stop offset="0%" stopColor="#8b5cf6" />
                    <stop offset="100%" stopColor="#10b981" />
                  </linearGradient>
                </defs>
              </svg>
              <div className="relative z-10 text-center">
                <p className="text-4xl font-extrabold text-text-primary tabular-nums">
                  {minutes}:{seconds.toString().padStart(2, "0")}
                </p>
                {isActive && (
                  <p className="text-sm text-accent-purple font-medium mt-1">Focus on your breath</p>
                )}
              </div>
            </div>

            {/* Duration selector */}
            {!isActive && remaining === selectedDuration && (
              <div className="mt-6 flex gap-3">
                {DURATIONS.map((d) => (
                  <button
                    key={d.seconds}
                    onClick={() => handleDurationChange(d.seconds)}
                    className={`rounded-full px-4 py-2 text-sm font-bold transition-colors ${
                      selectedDuration === d.seconds
                        ? "bg-accent-purple text-white"
                        : "bg-gray-100 text-text-primary hover:bg-accent-purple/10"
                    }`}
                  >
                    {d.label}
                  </button>
                ))}
              </div>
            )}

            {/* Controls */}
            <div className="mt-6 flex gap-3">
              {!isActive ? (
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => setIsActive(true)}
                  className="rounded-full bg-gradient-to-r from-accent-purple to-accent-green px-8 py-3 text-white font-bold shadow-lg"
                >
                  {remaining < selectedDuration ? "Resume" : "Begin"}
                </motion.button>
              ) : (
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => setIsActive(false)}
                  className="rounded-full bg-white px-8 py-3 font-bold text-accent-purple border-2 border-accent-purple shadow-lg"
                >
                  Pause
                </motion.button>
              )}
              {remaining < selectedDuration && !isActive && (
                <button onClick={reset} className="rounded-full px-6 py-3 text-text-primary/60 hover:bg-gray-100">
                  Reset
                </button>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
