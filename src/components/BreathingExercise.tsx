"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useFocus } from "@/context/FocusContext";

const PHASES = [
  { name: "Breathe In", duration: 4, color: "#3b82f6" },
  { name: "Hold", duration: 4, color: "#8b5cf6" },
  { name: "Breathe Out", duration: 4, color: "#10b981" },
  { name: "Hold", duration: 4, color: "#ec4899" },
];

const TOTAL_CYCLE = PHASES.reduce((a, p) => a + p.duration, 0);
const INHALE_HOLD_END = PHASES[0].duration + PHASES[1].duration;

export default function BreathingExercise() {
  const { completeExercise } = useFocus();
  const [isActive, setIsActive] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const [targetCycles, setTargetCycles] = useState(3);
  const [done, setDone] = useState(false);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);
  const completedRef = useRef(false);

  const totalDuration = targetCycles * TOTAL_CYCLE;

  const getCurrentPhase = useCallback(() => {
    const cycleTime = elapsed % TOTAL_CYCLE;
    let acc = 0;
    for (const phase of PHASES) {
      acc += phase.duration;
      if (cycleTime < acc) {
        const phaseElapsed = phase.duration - (acc - cycleTime);
        return { ...phase, progress: phaseElapsed / phase.duration };
      }
    }
    return { ...PHASES[0], progress: 0 };
  }, [elapsed]);

  useEffect(() => {
    if (!isActive) return;

    intervalRef.current = setInterval(() => {
      setElapsed((prev) => {
        if (prev + 1 >= totalDuration) {
          setIsActive(false);
          setDone(true);
          return totalDuration;
        }
        return prev + 1;
      });
    }, 1000);

    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [isActive, totalDuration]);

  useEffect(() => {
    if (done && !completedRef.current) {
      completedRef.current = true;
      completeExercise({ type: "breathing", durationSeconds: totalDuration });
    }
  }, [done, completeExercise, totalDuration]);

  const phase = getCurrentPhase();
  const cyclesDone = Math.floor(elapsed / TOTAL_CYCLE);
  const circleScale = phase.name === "Breathe In" ? 1 + phase.progress * 0.4
    : phase.name === "Breathe Out" ? 1.4 - phase.progress * 0.4
    : phase.name === "Hold" && elapsed % TOTAL_CYCLE < INHALE_HOLD_END ? 1.4 : 1;

  const reset = () => {
    setElapsed(0);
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
            <span className="text-6xl block mb-4">🎉</span>
            <p className="text-2xl font-bold text-accent-green mb-2">Great job!</p>
            <p className="text-text-primary/60">
              You completed {targetCycles} breathing cycles
            </p>
            <button
              onClick={reset}
              className="mt-4 rounded-full bg-gradient-to-r from-accent-purple to-accent-pink px-6 py-2 text-white font-bold"
            >
              Do Another
            </button>
          </motion.div>
        ) : (
          <motion.div key="active" className="flex flex-col items-center">
            {/* Breathing circle */}
            <div className="relative flex items-center justify-center" style={{ width: 200, height: 200 }}>
              <motion.div
                animate={{ scale: circleScale }}
                transition={{ duration: 1, ease: "easeInOut" }}
                className="absolute rounded-full"
                style={{
                  width: 150,
                  height: 150,
                  background: `radial-gradient(circle, ${phase.color}40, ${phase.color}20)`,
                  border: `3px solid ${phase.color}`,
                }}
              />
              <div className="relative z-10 text-center">
                <p className="text-lg font-bold" style={{ color: phase.color }}>{phase.name}</p>
                {isActive && (
                  <p className="text-sm text-text-primary/50">
                    Cycle {cyclesDone + 1}/{targetCycles}
                  </p>
                )}
              </div>
            </div>

            {/* Controls */}
            {!isActive && elapsed === 0 && (
              <div className="mt-6 flex flex-col items-center gap-4">
                <div className="flex items-center gap-3">
                  <span className="text-sm text-text-primary/60">Cycles:</span>
                  {[2, 3, 5].map((n) => (
                    <button
                      key={n}
                      onClick={() => setTargetCycles(n)}
                      className={`rounded-full px-4 py-1 text-sm font-bold transition-colors ${
                        targetCycles === n
                          ? "bg-accent-purple text-white"
                          : "bg-gray-100 text-text-primary hover:bg-accent-purple/10"
                      }`}
                    >
                      {n}
                    </button>
                  ))}
                </div>
                <p className="text-xs text-text-primary/40">
                  ~{Math.round((targetCycles * TOTAL_CYCLE) / 60)} min total
                </p>
              </div>
            )}

            <div className="mt-6 flex gap-3">
              {!isActive ? (
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => setIsActive(true)}
                  className="rounded-full bg-gradient-to-r from-accent-blue to-accent-purple px-8 py-3 text-white font-bold shadow-lg"
                >
                  {elapsed > 0 ? "Resume" : "Start"}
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
              {elapsed > 0 && !isActive && (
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
