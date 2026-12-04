"use client";

import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { useProgress } from "@/components/ProgressProvider";

export type AppearanceTheme = "light" | "dark";

type AppearanceContextValue = {
  theme: AppearanceTheme;
  setTheme: (theme: AppearanceTheme) => void;
};

const AppearanceContext = createContext<AppearanceContextValue | null>(null);

function isAppearanceTheme(value: unknown): value is AppearanceTheme {
  return value === "light" || value === "dark";
}

export function AppearanceProvider({ children }: Readonly<{ children: React.ReactNode }>) {
  const { user } = useProgress();
  const savedPreferences = user?.user_metadata.profile_preferences;
  const savedTheme = typeof savedPreferences === "object" && savedPreferences !== null
    ? (savedPreferences as Record<string, unknown>).theme
    : undefined;
  const userId = user?.id ?? null;
  const [themeOverride, setThemeOverride] = useState<{
    owner: string | null;
    theme: AppearanceTheme;
  } | null>(null);
  const hasUnpersistedOverride = themeOverride?.owner === userId && savedTheme !== themeOverride.theme;
  const theme = hasUnpersistedOverride
    ? themeOverride.theme
    : isAppearanceTheme(savedTheme) ? savedTheme : "light";

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
  }, [theme]);

  const value = useMemo<AppearanceContextValue>(() => ({
    theme,
    setTheme: (nextTheme) => setThemeOverride({ owner: userId, theme: nextTheme }),
  }), [theme, userId]);

  return <AppearanceContext.Provider value={value}>{children}</AppearanceContext.Provider>;
}

export function useAppearance() {
  const context = useContext(AppearanceContext);
  if (!context) throw new Error("useAppearance must be used within AppearanceProvider.");
  return context;
}
