"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion } from "framer-motion";
import { useFocus } from "@/context/FocusContext";

const navItems = [
  { href: "/", label: "Home", icon: "🏠" },
  { href: "/exercises", label: "Exercises", icon: "🧘" },
  { href: "/journal", label: "Journal", icon: "📝" },
  { href: "/dashboard", label: "Dashboard", icon: "📊" },
];

export default function Navigation() {
  const pathname = usePathname();
  const { stats } = useFocus();

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 bg-white/90 backdrop-blur-lg border-t-2 border-accent-purple/20 px-4 py-2 md:top-0 md:bottom-auto md:border-b-2 md:border-t-0">
      <div className="mx-auto max-w-4xl flex items-center justify-between">
        <div className="hidden md:flex items-center gap-2">
          <span className="text-2xl">🎯</span>
          <span className="font-bold text-lg text-accent-purple">FocusQuest</span>
          <span className="ml-2 rounded-full bg-gradient-to-r from-accent-purple to-accent-pink px-3 py-0.5 text-xs font-bold text-white">
            Lv.{stats.level}
          </span>
        </div>
        <div className="flex w-full md:w-auto items-center justify-around gap-1 md:gap-2">
          {navItems.map((item) => {
            const isActive = pathname === item.href;
            return (
              <Link key={item.href} href={item.href}>
                <motion.div
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  className={`relative flex flex-col items-center gap-0.5 rounded-xl px-4 py-2 text-sm font-medium transition-colors ${
                    isActive
                      ? "bg-gradient-to-r from-accent-purple to-accent-pink text-white"
                      : "text-text-primary hover:bg-accent-purple/10"
                  }`}
                >
                  <span className="text-lg">{item.icon}</span>
                  <span className="text-xs">{item.label}</span>
                  {isActive && (
                    <motion.div
                      layoutId="nav-indicator"
                      className="absolute -bottom-1 h-1 w-8 rounded-full bg-accent-yellow"
                    />
                  )}
                </motion.div>
              </Link>
            );
          })}
        </div>
      </div>
    </nav>
  );
}
