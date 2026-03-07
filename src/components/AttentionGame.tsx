"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useFocus } from "@/context/FocusContext";

const COLORS = [
  { name: "Red", bg: "#ef4444", text: "#ef4444" },
  { name: "Blue", bg: "#3b82f6", text: "#3b82f6" },
  { name: "Green", bg: "#10b981", text: "#10b981" },
  { name: "Purple", bg: "#8b5cf6", text: "#8b5cf6" },
  { name: "Orange", bg: "#f97316", text: "#f97316" },
];

const ROUNDS = 15;

function getRandomItem<T>(arr: T[], exclude?: T): T {
  const filtered = exclude !== undefined ? arr.filter((i) => i !== exclude) : arr;
  return filtered[Math.floor(Math.random() * filtered.length)];
}

export default function AttentionGame() {
  const { completeExercise } = useFocus();
  const [gameState, setGameState] = useState<"idle" | "playing" | "done">("idle");
  const [round, setRound] = useState(0);
  const [score, setScore] = useState(0);
  const [currentWord, setCurrentWord] = useState(COLORS[0]);
  const [currentColor, setCurrentColor] = useState(COLORS[1]);
  const [feedback, setFeedback] = useState<"correct" | "wrong" | null>(null);
  const [startTime, setStartTime] = useState(0);
  const [totalTime, setTotalTime] = useState(0);
  const feedbackTimer = useRef<NodeJS.Timeout | null>(null);

  const generateRound = useCallback(() => {
    const word = getRandomItem(COLORS);
    const color = getRandomItem(COLORS, word);
    setCurrentWord(word);
    setCurrentColor(color);
    setFeedback(null);
  }, []);

  const startGame = () => {
    setGameState("playing");
    setRound(1);
    setScore(0);
    setStartTime(Date.now());
    generateRound();
  };

  const handleAnswer = (answeredColor: string) => {
    if (feedback) return;

    const isCorrect = answeredColor === currentColor.name;
    if (isCorrect) setScore((s) => s + 1);
    setFeedback(isCorrect ? "correct" : "wrong");

    if (feedbackTimer.current) clearTimeout(feedbackTimer.current);
    feedbackTimer.current = setTimeout(() => {
      if (round >= ROUNDS) {
        const elapsed = Math.round((Date.now() - startTime) / 1000);
        setTotalTime(elapsed);
        setGameState("done");
        completeExercise({
          type: "attention",
          durationSeconds: elapsed,
          score: isCorrect ? score + 1 : score,
        });
      } else {
        setRound((r) => r + 1);
        generateRound();
      }
    }, 600);
  };

  useEffect(() => {
    return () => {
      if (feedbackTimer.current) clearTimeout(feedbackTimer.current);
    };
  }, []);

  const accuracy = round > 0 ? Math.round((score / ROUNDS) * 100) : 0;

  return (
    <div className="flex flex-col items-center">
      <AnimatePresence mode="wait">
        {gameState === "idle" && (
          <motion.div
            key="idle"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="text-center"
          >
            <span className="text-5xl block mb-4">🎨</span>
            <h3 className="text-xl font-bold text-text-primary mb-2">Stroop Color Challenge</h3>
            <p className="text-text-primary/60 max-w-sm mb-2">
              A color word will appear in a <strong>different</strong> color. Tap the button matching the <strong>ink color</strong>, not the word!
            </p>
            <p className="text-sm text-accent-purple font-medium mb-6">
              {ROUNDS} rounds - test your focus!
            </p>
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={startGame}
              className="rounded-full bg-gradient-to-r from-accent-orange to-accent-pink px-8 py-3 text-white font-bold shadow-lg"
            >
              Play Now
            </motion.button>
          </motion.div>
        )}

        {gameState === "playing" && (
          <motion.div
            key="playing"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="flex flex-col items-center"
          >
            {/* Progress */}
            <div className="mb-6 flex items-center gap-4">
              <span className="text-sm font-bold text-accent-purple">
                Round {round}/{ROUNDS}
              </span>
              <span className="text-sm text-accent-green font-bold">
                Score: {score}
              </span>
            </div>

            {/* Word display */}
            <motion.div
              key={round}
              initial={{ opacity: 0, scale: 0.5, rotate: -10 }}
              animate={{ opacity: 1, scale: 1, rotate: 0 }}
              className={`mb-8 rounded-2xl bg-white px-10 py-6 shadow-lg border-2 ${
                feedback === "correct" ? "border-accent-green" :
                feedback === "wrong" ? "border-red-400" : "border-gray-100"
              }`}
            >
              <p
                className="text-5xl font-extrabold text-center"
                style={{ color: currentColor.text }}
              >
                {currentWord.name}
              </p>
              <p className="text-center text-xs text-text-primary/40 mt-2">
                What COLOR is this text?
              </p>
            </motion.div>

            {/* Answer buttons */}
            <div className="grid grid-cols-3 gap-3 max-w-sm">
              {COLORS.map((color) => (
                <motion.button
                  key={color.name}
                  whileHover={{ scale: 1.08 }}
                  whileTap={{ scale: 0.92 }}
                  onClick={() => handleAnswer(color.name)}
                  disabled={feedback !== null}
                  className="rounded-xl px-4 py-3 text-white font-bold shadow-md text-sm disabled:opacity-60"
                  style={{ backgroundColor: color.bg }}
                >
                  {color.name}
                </motion.button>
              ))}
            </div>

            {/* Feedback */}
            <AnimatePresence>
              {feedback && (
                <motion.p
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  className={`mt-4 text-lg font-bold ${
                    feedback === "correct" ? "text-accent-green" : "text-red-500"
                  }`}
                >
                  {feedback === "correct" ? "Correct! ✨" : "Wrong! 😅"}
                </motion.p>
              )}
            </AnimatePresence>
          </motion.div>
        )}

        {gameState === "done" && (
          <motion.div
            key="done"
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            className="text-center"
          >
            <span className="text-6xl block mb-4">
              {accuracy >= 80 ? "🏆" : accuracy >= 60 ? "👏" : "💪"}
            </span>
            <p className="text-2xl font-bold text-accent-purple mb-2">
              {accuracy >= 80 ? "Amazing Focus!" : accuracy >= 60 ? "Nice Work!" : "Keep Practicing!"}
            </p>
            <div className="mt-4 grid grid-cols-3 gap-4">
              <div className="rounded-xl bg-white p-3 shadow-md">
                <p className="text-2xl font-extrabold text-accent-green">{score}/{ROUNDS}</p>
                <p className="text-xs text-text-primary/50">Correct</p>
              </div>
              <div className="rounded-xl bg-white p-3 shadow-md">
                <p className="text-2xl font-extrabold text-accent-purple">{accuracy}%</p>
                <p className="text-xs text-text-primary/50">Accuracy</p>
              </div>
              <div className="rounded-xl bg-white p-3 shadow-md">
                <p className="text-2xl font-extrabold text-accent-orange">{totalTime}s</p>
                <p className="text-xs text-text-primary/50">Time</p>
              </div>
            </div>
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={startGame}
              className="mt-6 rounded-full bg-gradient-to-r from-accent-orange to-accent-pink px-8 py-3 text-white font-bold shadow-lg"
            >
              Play Again
            </motion.button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
