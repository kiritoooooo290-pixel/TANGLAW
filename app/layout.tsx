import type { Metadata } from "next";
import { Fredoka, Geist, Geist_Mono } from "next/font/google";
import { Analytics } from "@vercel/analytics/next";
import { AiTutor } from "@/components/AiTutor";
import { AppearanceProvider } from "@/components/AppearanceProvider";
import { DraggableMascot } from "@/components/DraggableMascot";
import { FollowNotifications } from "@/components/FollowNotifications";
import { ProgressProvider } from "@/components/ProgressProvider";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const profileBubble = Fredoka({
  variable: "--font-profile-bubble",
  subsets: ["latin"],
  weight: "variable",
});

export const metadata: Metadata = {
  title: "dEEvelop Learning",
  description: "A modern learning platform for Electrical Engineering students.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" data-theme="light" className={`${geistSans.variable} ${geistMono.variable} ${profileBubble.variable} h-full antialiased`}>
      <body className="min-h-full bg-slate-50 text-slate-900">
        <ProgressProvider>
          <AppearanceProvider>
            {children}
            <AiTutor />
            <FollowNotifications />
            <DraggableMascot />
            <DraggableMascot companion="rainbow-rider" />
          </AppearanceProvider>
        </ProgressProvider>
        <Analytics />
      </body>
    </html>
  );
}
