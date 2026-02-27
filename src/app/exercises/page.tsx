"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import BreathingExercise from "@/components/BreathingExercise";
import MeditationTimer from "@/components/MeditationTimer";
import AttentionGame from "@/components/AttentionGame";

const exercises = [
  {
    id: "breathing",
    name: "Box Breathing",
    icon: "🌬️",
    description: "4-phase breathing to calm your nervous system and sharpen focus",
    gradient: "from-accent-blue to-accent-purple",
    component: BreathingExercise,
  },
  {
    id: "meditation",
    name: "Meditation Timer",
    icon: "🧘",
    description: "Timed meditation with a gentle visual guide to stay present",
    gradient: "from-accent-purple to-accent-green",
    component: MeditationTimer,
  },
  {
    id: "attention",
    name: "Stroop Challenge",
    icon: "🎨",
    description: "A color-word game that tests and trains your selective attention",
    gradient: "from-accent-orange to-accent-pink",
    component: AttentionGame,
  },
];

export default function ExercisesPage() {
  const [selected, setSelected] = useState<string | null>(null);

  const activeExercise = exercises.find((e) => e.id === selected);

  return (
    <div className="mx-auto max-w-4xl px-4">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="mt-4"
      >
        <h1 className="text-3xl font-extrabold bg-gradient-to-r from-accent-purple to-accent-pink bg-clip-text text-transparent">
          Focus Exercises
        </h1>
        <p className="mt-1 text-text-primary/60">
          Choose an exercise to train your attention
        </p>
      </motion.div>

      <AnimatePresence mode="wait">
        {selected ? (
          <motion.div
            key={selected}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="mt-6"
          >
            <button
              onClick={() => setSelected(null)}
              className="mb-4 flex items-center gap-2 text-accent-purple font-medium hover:underline"
            >
              <span>&larr;</span> Back to exercises
            </button>
            <div className="rounded-2xl bg-white p-8 shadow-lg border-2 border-accent-purple/10">
              <div className="mb-6 text-center">
                <span className="text-4xl">{activeExercise?.icon}</span>
                <h2 className={`text-2xl font-bold mt-2 bg-gradient-to-r ${activeExercise?.gradient} bg-clip-text text-transparent`}>
                  {activeExercise?.name}
                </h2>
                <p className="text-sm text-text-primary/60 mt-1">{activeExercise?.description}</p>
              </div>
              {activeExercise && <activeExercise.component />}
            </div>
          </motion.div>
        ) : (
          <motion.div
            key="list"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="mt-6 grid gap-4"
          >
            {exercises.map((exercise, i) => (
              <motion.button
                key={exercise.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.1 }}
                whileHover={{ scale: 1.02, x: 4 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => setSelected(exercise.id)}
                className="flex items-center gap-5 rounded-2xl bg-white p-6 shadow-md border-2 border-transparent hover:border-accent-purple/20 text-left transition-all"
              >
                <span className="text-5xl">{exercise.icon}</span>
                <div className="flex-1">
                  <h3 className={`text-xl font-bold bg-gradient-to-r ${exercise.gradient} bg-clip-text text-transparent`}>
                    {exercise.name}
                  </h3>
                  <p className="text-sm text-text-primary/60 mt-1">{exercise.description}</p>
                </div>
                <span className="text-accent-purple text-2xl">&rarr;</span>
              </motion.button>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
