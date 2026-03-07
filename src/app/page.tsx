"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { useFocus } from "@/context/FocusContext";
import { XP_PER_LEVEL } from "@/lib/storage";
import ProgressBar from "@/components/ProgressBar";

export default function Home() {
  const { stats } = useFocus();

  return (
    <div className="mx-auto max-w-4xl px-4">
      {/* Hero */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="mt-8 text-center"
      >
        <motion.div
          animate={{ y: [0, -10, 0] }}
          transition={{ duration: 3, repeat: Infinity }}
          className="text-7xl mb-4"
        >
          🎯
        </motion.div>
        <h1 className="text-4xl font-extrabold bg-gradient-to-r from-accent-purple via-accent-pink to-accent-orange bg-clip-text text-transparent">
          FocusQuest
        </h1>
        <p className="mt-2 text-lg text-text-primary/70">
          Level up your attention, one session at a time
        </p>
      </motion.div>

      {/* Level & XP */}
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ delay: 0.2 }}
        className="mt-8 rounded-2xl bg-gradient-to-br from-accent-purple/10 to-accent-pink/10 p-6 border-2 border-accent-purple/20"
      >
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-3">
            <span className="text-4xl">
              {stats.level >= 10 ? "👑" : stats.level >= 5 ? "⭐" : "🌱"}
            </span>
            <div>
              <p className="text-sm font-medium text-text-primary/60">Current Level</p>
              <p className="text-3xl font-extrabold text-accent-purple">
                Level {stats.level}
              </p>
            </div>
          </div>
          <div className="text-right">
            <p className="text-sm font-medium text-text-primary/60">Streak</p>
            <p className="text-2xl font-bold text-accent-orange">
              {stats.currentStreak} day{stats.currentStreak !== 1 ? "s" : ""} 🔥
            </p>
          </div>
        </div>
        <ProgressBar
          value={stats.xp}
          max={XP_PER_LEVEL}
          label="XP to next level"
          colorFrom="#8b5cf6"
          colorTo="#ec4899"
        />
      </motion.div>

      {/* Quick Stats */}
      <div className="mt-6 grid grid-cols-3 gap-3">
        {[
          { label: "Sessions", value: stats.totalSessions, icon: "🧘", color: "from-accent-blue to-accent-purple" },
          { label: "Minutes", value: stats.totalMinutes, icon: "⏱️", color: "from-accent-green to-accent-blue" },
          { label: "Achievements", value: stats.achievements.length, icon: "🏆", color: "from-accent-orange to-accent-yellow" },
        ].map((stat) => (
          <motion.div
            key={stat.label}
            whileHover={{ scale: 1.05, y: -2 }}
            className="rounded-xl bg-white p-4 text-center shadow-md border border-gray-100"
          >
            <span className="text-2xl">{stat.icon}</span>
            <p className="mt-1 text-2xl font-extrabold bg-gradient-to-r bg-clip-text text-transparent" style={{
              backgroundImage: `linear-gradient(to right, var(--accent-purple), var(--accent-pink))`
            }}>
              {stat.value}
            </p>
            <p className="text-xs text-text-primary/60 font-medium">{stat.label}</p>
          </motion.div>
        ))}
      </div>

      {/* Quick Actions */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4 }}
        className="mt-8"
      >
        <h2 className="text-xl font-bold text-text-primary mb-4">Quick Start</h2>
        <div className="grid gap-4 md:grid-cols-3">
          {[
            {
              href: "/exercises",
              title: "Focus Exercises",
              description: "Breathing, meditation & attention games",
              icon: "🧘",
              gradient: "from-accent-purple to-accent-blue",
            },
            {
              href: "/journal",
              title: "Focus Journal",
              description: "Log your focus & track distractions",
              icon: "📝",
              gradient: "from-accent-pink to-accent-orange",
            },
            {
              href: "/dashboard",
              title: "Dashboard",
              description: "View your stats & achievements",
              icon: "📊",
              gradient: "from-accent-green to-accent-blue",
            },
          ].map((card, i) => (
            <Link key={card.href} href={card.href}>
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.5 + i * 0.1 }}
                whileHover={{ scale: 1.03, y: -4 }}
                whileTap={{ scale: 0.98 }}
                className="group rounded-2xl bg-white p-6 shadow-md border-2 border-transparent hover:border-accent-purple/30 transition-all cursor-pointer"
              >
                <span className="text-4xl block mb-3 group-hover:scale-110 transition-transform">{card.icon}</span>
                <h3 className={`text-lg font-bold bg-gradient-to-r ${card.gradient} bg-clip-text text-transparent`}>
                  {card.title}
                </h3>
                <p className="mt-1 text-sm text-text-primary/60">{card.description}</p>
              </motion.div>
            </Link>
          ))}
        </div>
      </motion.div>

      {/* Motivational footer */}
      <motion.p
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.8 }}
        className="mt-10 mb-4 text-center text-sm text-text-primary/40 font-medium"
      >
        {stats.totalSessions === 0
          ? "Start your first exercise to begin your journey! ✨"
          : `You've completed ${stats.totalSessions} session${stats.totalSessions !== 1 ? "s" : ""}. Keep it up! 🚀`}
      </motion.p>
    </div>
  );
}
