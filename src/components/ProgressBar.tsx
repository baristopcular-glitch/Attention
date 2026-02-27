"use client";

import { motion } from "framer-motion";

interface ProgressBarProps {
  value: number;
  max: number;
  label?: string;
  colorFrom?: string;
  colorTo?: string;
  showText?: boolean;
}

export default function ProgressBar({
  value,
  max,
  label,
  colorFrom = "#8b5cf6",
  colorTo = "#ec4899",
  showText = true,
}: ProgressBarProps) {
  const percent = Math.min((value / max) * 100, 100);

  return (
    <div className="w-full">
      {label && (
        <div className="mb-1 flex items-center justify-between text-sm">
          <span className="font-medium text-text-primary">{label}</span>
          {showText && (
            <span className="font-bold text-accent-purple">
              {value}/{max}
            </span>
          )}
        </div>
      )}
      <div className="h-3 w-full overflow-hidden rounded-full bg-gray-200">
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `${percent}%` }}
          transition={{ duration: 0.8, ease: "easeOut" }}
          className="h-full rounded-full"
          style={{
            background: `linear-gradient(to right, ${colorFrom}, ${colorTo})`,
          }}
        />
      </div>
    </div>
  );
}
