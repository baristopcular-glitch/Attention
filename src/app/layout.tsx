import type { Metadata } from "next";
import "./globals.css";
import { FocusProvider } from "@/context/FocusContext";
import Navigation from "@/components/Navigation";
import AchievementToast from "@/components/AchievementToast";

export const metadata: Metadata = {
  title: "FocusQuest - Train Your Attention",
  description: "A gamified focus improvement app with exercises, journaling, and progress tracking for healthy adults.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="antialiased">
        <FocusProvider>
          <Navigation />
          <AchievementToast />
          <main className="min-h-screen pb-24 pt-4 md:pb-8 md:pt-20">
            {children}
          </main>
        </FocusProvider>
      </body>
    </html>
  );
}
