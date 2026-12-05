import type { Metadata, Viewport } from "next";
import { Fredoka, Geist, Geist_Mono } from "next/font/google";
import { Analytics } from "@vercel/analytics/next";
import { AuthGate } from "@/components/AuthGate";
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
  title: "Tanglaw",
  description: "Renewable energy simulations and community for Electrical Engineering students.",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#f8fafc",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" data-theme="light" className={`${geistSans.variable} ${geistMono.variable} ${profileBubble.variable} h-full w-full antialiased`}>
      <body className="min-h-full w-full min-w-0 bg-slate-50 text-slate-900">
        <ProgressProvider>
          <AppearanceProvider>
            <AuthGate>
              {children}
              <AiTutor />
              <FollowNotifications />
              <DraggableMascot />
              <DraggableMascot companion="rainbow-rider" />
            </AuthGate>
          </AppearanceProvider>
        </ProgressProvider>
        <Analytics />
      </body>
    </html>
  );
}
