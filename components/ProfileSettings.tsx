"use client";

import Image from "next/image";
import { useEffect, useState, type FormEvent } from "react";
import { ArrowUpRight, Check, ImagePlus, LayoutPanelTop, Moon, Sparkles, Sun, Type, UsersRound } from "lucide-react";
import { useAppearance, type AppearanceTheme } from "@/components/AppearanceProvider";
import { useProgress } from "@/components/ProgressProvider";
import { getSupabaseClient, isSupabaseConfigured } from "@/lib/supabase";

type ProfilePreferences = {
  compactLayout: boolean;
  reduceMotion: boolean;
  showLearningStats: boolean;
  discoverableProfile: boolean;
  shareLearningProgress: boolean;
  showMascot: boolean;
  showKirby: boolean;
  theme: AppearanceTheme;
};
type TogglePreference = "compactLayout" | "reduceMotion" | "showLearningStats" | "discoverableProfile" | "shareLearningProgress" | "showMascot" | "showKirby";
type CommunityPostEligibility = {
  userId: string;
  createdAt: string | null;
  error: string | null;
};

const COMPANION_PREFERENCE_KEYS = ["showMascot", "showKirby"] as const;
const MAX_EQUIPPED_COMPANIONS = 5;

function readPreferences(value: unknown): ProfilePreferences {
  const saved = typeof value === "object" && value !== null
    ? value as Record<string, unknown>
    : {};

  return {
    compactLayout: saved.compactLayout === true,
    reduceMotion: saved.reduceMotion === true,
    showLearningStats: saved.showLearningStats !== false,
    discoverableProfile: saved.discoverableProfile !== false,
    shareLearningProgress: saved.shareLearningProgress !== false,
    showMascot: saved.showMascot !== false,
    showKirby: saved.showKirby === true,
    theme: saved.theme === "dark" ? "dark" : "light",
  };
}

function ToggleRow({
  checked,
  description,
  disabled,
  icon: Icon,
  label,
  onChange,
}: {
  checked: boolean;
  description: string;
  disabled: boolean;
  icon: typeof LayoutPanelTop;
  label: string;
  onChange: () => void;
}) {
  return (
    <div className="flex items-center justify-between gap-4 py-4">
      <div className="flex min-w-0 items-start gap-3">
        <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-white/[0.06] text-sky-200">
          <Icon className="h-4 w-4" />
        </span>
        <span>
          <span className="block text-sm font-medium text-slate-100">{label}</span>
          <span className="mt-1 block text-xs leading-5 text-slate-400">{description}</span>
        </span>
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        aria-label={label}
        onClick={onChange}
        disabled={disabled}
        className="profile-setting-switch relative h-7 w-12 shrink-0 rounded-full border disabled:cursor-wait disabled:opacity-70"
      >
        <span className="profile-setting-switch-thumb absolute h-5 w-5 rounded-full" />
      </button>
    </div>
  );
}

export function ProfileSettings({ profile = false }: { profile?: boolean }) {
  const { user, refreshUser } = useProgress();
  const { theme, setTheme } = useAppearance();
  const metadataName = user?.user_metadata.display_name;
  const currentName = typeof metadataName === "string" && metadataName.trim()
    ? metadataName.trim()
    : user?.email?.split("@")[0] ?? "";
  const role = user?.user_metadata.role === "faculty" ? "faculty" : "student";
  const yearLevel = typeof user?.user_metadata.year_level === "string" ? user.user_metadata.year_level : "";
  const initialBio = typeof user?.user_metadata.bio === "string" ? user.user_metadata.bio : "";
  const [name, setName] = useState(currentName);
  const [bio, setBio] = useState(initialBio);
  const [preferences, setPreferences] = useState(() => readPreferences(user?.user_metadata.profile_preferences));
  const [remainingChanges, setRemainingChanges] = useState<number | null>(null);
  const [communityPostEligibility, setCommunityPostEligibility] = useState<CommunityPostEligibility | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSavingName, setIsSavingName] = useState(false);
  const [isSavingProfile, setIsSavingProfile] = useState(false);
  const [isSavingPreference, setIsSavingPreference] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const userId = user?.id;
  const isAdminAccount = user?.email?.toLowerCase() === "rzie@test.com";
  const currentCommunityPostEligibility = communityPostEligibility?.userId === userId
    ? communityPostEligibility
    : null;
  const communityPostDate = currentCommunityPostEligibility?.createdAt ?? null;
  const communityPostError = currentCommunityPostEligibility?.error ?? null;
  const isCheckingCommunityPost = Boolean(userId && !isAdminAccount && !currentCommunityPostEligibility);
  const canEquipKirby = isAdminAccount || (currentCommunityPostEligibility !== null && communityPostDate !== null);
  const kirbyAcquiredAt = isAdminAccount ? user?.created_at : communityPostDate;
  const equippedCompanionCount = COMPANION_PREFERENCE_KEYS.filter((key) => preferences[key]).length;
  const hasReachedCompanionLimit = equippedCompanionCount >= MAX_EQUIPPED_COMPANIONS;

  useEffect(() => {
    let active = true;
    const loadRemainingChanges = async () => {
      try {
        const { data, error: statusError } = await getSupabaseClient()
          .rpc("get_profile_name_changes_remaining");
        if (!active) return;
        if (statusError) {
          setError(`Unable to check today's name changes: ${statusError.message}`);
          return;
        }
        setRemainingChanges(data);
      } catch (statusError: unknown) {
        if (active) {
          setError(statusError instanceof Error ? statusError.message : "Unable to check today's name changes.");
        }
      } finally {
        if (active) setIsLoading(false);
      }
    };
    void loadRemainingChanges();
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    let active = true;
    if (!userId || isAdminAccount) return;

    const checkCommunityPost = async () => {
      await Promise.resolve();
      if (!active) return;
      if (!isSupabaseConfigured()) {
        setCommunityPostEligibility({
          userId,
          createdAt: null,
          error: "Community post eligibility is unavailable until Supabase is configured.",
        });
        return;
      }

      try {
        const { data, error: postError } = await getSupabaseClient()
          .from("community_posts")
          .select("created_at")
          .eq("user_id", userId)
          .order("created_at", { ascending: true })
          .limit(1)
          .maybeSingle();
        if (postError) throw postError;
        if (active) {
          setCommunityPostEligibility({ userId, createdAt: data?.created_at ?? null, error: null });
        }
      } catch (eligibilityError: unknown) {
        if (active) {
          setCommunityPostEligibility({
            userId,
            createdAt: null,
            error: eligibilityError instanceof Error
              ? eligibilityError.message
              : "Unable to verify your community post.",
          });
        }
      }
    };

    void checkCommunityPost();
    return () => {
      active = false;
    };
  }, [userId, isAdminAccount]);

  const handleNameSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);
    setNotice(null);
    const cleanedName = name.trim();

    if (!isSupabaseConfigured()) {
      setError("Profile settings are unavailable until Supabase is configured.");
      return;
    }
    if (cleanedName.length < 2 || cleanedName.length > 40) {
      setError("Your display name must be between 2 and 40 characters.");
      return;
    }
    if (cleanedName === currentName) {
      setNotice("Your display name is already up to date.");
      return;
    }

    setIsSavingName(true);
    try {
      const { data: remaining, error: updateError } = await getSupabaseClient()
        .rpc("update_profile_display_name", { new_display_name: cleanedName });
      if (updateError) throw updateError;

      setName(cleanedName);
      setRemainingChanges(remaining);
      setNotice("Your display name has been updated.");
      await refreshUser();
    } catch (saveError) {
      setError(saveError instanceof Error ? saveError.message : "Unable to update your display name.");
    } finally {
      setIsSavingName(false);
    }
  };

  const handleProfileSave = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);
    setNotice(null);
    if (!isSupabaseConfigured()) {
      setError("Profile settings are unavailable until Supabase is configured.");
      return;
    }

    setIsSavingProfile(true);
    try {
      const { error: saveError } = await getSupabaseClient().auth.updateUser({
        data: {
          bio: bio.trim(),
          profile_preferences: { ...preferences, theme },
        },
      });
      if (saveError) throw saveError;
      await refreshUser();
      setNotice("Your profile details have been saved.");
    } catch (saveError) {
      setError(saveError instanceof Error ? saveError.message : "Unable to save your profile settings.");
    } finally {
      setIsSavingProfile(false);
    }
  };

  const updatePreference = async (key: TogglePreference) => {
    if (isSavingPreference || isSavingProfile) return;
    setError(null);
    setNotice(null);
    if (key === "showKirby" && !canEquipKirby) {
      setError("Create at least one community post to unlock this companion.");
      return;
    }
    if (
      COMPANION_PREFERENCE_KEYS.some((companionKey) => companionKey === key)
      && !preferences[key]
      && hasReachedCompanionLimit
    ) {
      setError(`You can equip up to ${MAX_EQUIPPED_COMPANIONS} companions at a time.`);
      return;
    }
    const updatedPreferences = { ...preferences, theme, [key]: !preferences[key] };
    setPreferences(updatedPreferences);

    if (!isSupabaseConfigured()) {
      setPreferences(preferences);
      setError("Profile settings are unavailable until Supabase is configured.");
      return;
    }

    setIsSavingPreference(true);
    try {
      const { error: saveError } = await getSupabaseClient().auth.updateUser({
        data: { profile_preferences: updatedPreferences },
      });
      if (saveError) throw saveError;
      await refreshUser();
      setNotice("Preference saved.");
    } catch (saveError) {
      setPreferences(preferences);
      setError(saveError instanceof Error ? saveError.message : "Unable to save this preference.");
    } finally {
      setIsSavingPreference(false);
    }
  };

  const updateTheme = async (nextTheme: AppearanceTheme) => {
    if (isSavingPreference || isSavingProfile || nextTheme === theme) return;
    setError(null);
    setNotice(null);
    const previousTheme = theme;
    const updatedPreferences = { ...preferences, theme: nextTheme };
    setPreferences(updatedPreferences);
    setTheme(nextTheme);

    if (!isSupabaseConfigured()) {
      setPreferences(preferences);
      setTheme(previousTheme);
      setError("Profile settings are unavailable until Supabase is configured.");
      return;
    }

    setIsSavingPreference(true);
    let appearanceSaved = false;
    try {
      const { error: saveError } = await getSupabaseClient().auth.updateUser({
        data: { profile_preferences: updatedPreferences },
      });
      if (saveError) throw saveError;
      appearanceSaved = true;
      await refreshUser();
      setNotice("Appearance saved.");
    } catch (saveError) {
      if (appearanceSaved) {
        setNotice("Appearance saved.");
        setError(`Your appearance was saved, but your account could not be refreshed: ${saveError instanceof Error ? saveError.message : "Please reload the page to refresh your account."}`);
      } else {
        setPreferences(preferences);
        setTheme(previousTheme);
        setError(saveError instanceof Error ? saveError.message : "Unable to save your appearance.");
      }
    } finally {
      setIsSavingPreference(false);
    }
  };

  const containerStyle = profile
    ? "profile-glass rounded-[1.75rem] p-5 sm:p-7"
    : "mt-8 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm";

  return (
    <section className={containerStyle} aria-labelledby="profile-settings-heading">
      <div>
        <p className={`text-sm font-medium uppercase tracking-[0.14em] ${profile ? "text-sky-200" : "text-sky-700"}`}>Your space</p>
        <h2 id="profile-settings-heading" className={`mt-1 text-2xl font-semibold ${profile ? "text-white" : "text-slate-900"}`}>Profile settings</h2>
        <p className={`mt-1 text-sm leading-6 ${profile ? "text-slate-300" : "text-slate-600"}`}>Make your learning space feel like yours.</p>
      </div>

      <form onSubmit={handleProfileSave} className="mt-6 space-y-6">
        <section className="profile-settings-group" aria-labelledby="profile-about-heading">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-sky-200">Profile</p>
              <h3 id="profile-about-heading" className="mt-1 text-lg font-semibold text-white">About you</h3>
            </div>
            <a href="#profile-avatar" className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.06] px-3.5 py-2 text-xs font-medium text-slate-100 transition hover:bg-white/[0.12]">
              <ImagePlus className="h-4 w-4 text-sky-200" /> Change avatar <ArrowUpRight className="h-3.5 w-3.5" />
            </a>
          </div>
          <label htmlFor="profile-bio" className="mt-5 block text-sm font-medium text-slate-200">
            About description
            <textarea
              id="profile-bio"
              maxLength={240}
              rows={3}
              value={bio}
              onChange={(event) => setBio(event.target.value)}
              placeholder="What are you learning or building?"
              className="mt-2 w-full resize-y rounded-xl border border-white/10 bg-white/[0.045] px-3.5 py-3 text-sm leading-6 text-white outline-none transition placeholder:text-slate-500 focus:border-sky-300/50 focus:bg-white/[0.07]"
            />
          </label>
          <p className="mt-1 text-right text-xs text-slate-500">{bio.length}/240</p>
        </section>

        <section className="profile-settings-group" aria-labelledby="academic-details-heading">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-sky-200">Profile</p>
            <h3 id="academic-details-heading" className="mt-1 text-lg font-semibold text-white">Academic details</h3>
            <p className="mt-1 text-sm leading-6 text-slate-400">Set during sign-up and cannot be changed in profile settings.</p>
          </div>
          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            <div className="block min-w-0 text-sm font-medium text-slate-200">
              I am a
              <p className="mt-2 w-full min-w-0 rounded-xl border border-white/10 bg-slate-950/20 px-3.5 py-2.5 text-sm text-slate-300">
                {role === "faculty" ? "Faculty member" : "Student"}
              </p>
            </div>
            {role === "student" && (
              <div className="block min-w-0 text-sm font-medium text-slate-200">
                Year level
                <p className="mt-2 w-full min-w-0 rounded-xl border border-white/10 bg-slate-950/20 px-3.5 py-2.5 text-sm text-slate-300">
                  {yearLevel || "Not set"}
                </p>
              </div>
            )}
          </div>
        </section>

        <section className="profile-settings-group" aria-labelledby="companions-heading">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-sky-200">Collection</p>
            <h3 id="companions-heading" className="mt-1 text-lg font-semibold text-white">Your companions</h3>
            <p className="mt-1 text-sm leading-6 text-slate-400">Choose which companion appears around the website.</p>
            <p className="mt-1 text-xs text-slate-400">
              Equipped: {equippedCompanionCount} of {MAX_EQUIPPED_COMPANIONS}
            </p>
          </div>
          <div className="mt-4 flex items-center gap-4 rounded-2xl border border-white/10 bg-white/[0.04] p-4">
            <div className="flex h-20 w-28 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-slate-950/30">
              <Image
                src="/pixel-cat.gif"
                alt="Animated pixel cat"
                width={498}
                height={277}
                unoptimized
                className="h-auto w-full"
              />
            </div>
            <div className="min-w-0">
              <p className="font-medium text-slate-100">Pixel cat</p>
              <p className="mt-1 text-xs leading-5 text-slate-400">
                Acquired {user?.created_at ? new Date(user.created_at).toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" }) : "date unavailable"}
              </p>
            </div>
          </div>
          <ToggleRow
            checked={preferences.showMascot}
            description={preferences.showMascot
              ? "The pixel cat is equipped and visible."
              : hasReachedCompanionLimit
                ? `Unequip a companion first. You can equip up to ${MAX_EQUIPPED_COMPANIONS}.`
                : "Equip the pixel cat to show it around the website."}
            disabled={isSavingPreference || isSavingProfile || (!preferences.showMascot && hasReachedCompanionLimit)}
            icon={Sparkles}
            label="Equip pixel cat"
            onChange={() => void updatePreference("showMascot")}
          />
          <div className="mt-4 flex items-center gap-4 rounded-2xl border border-white/10 bg-white/[0.04] p-4">
            <div className="flex h-20 w-28 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-slate-950/30">
              <Image
                src="/rainbow-star.gif"
                alt="Pink character riding a rainbow"
                width={498}
                height={364}
                unoptimized
                className="h-auto w-[76.1%]"
              />
            </div>
            <div className="min-w-0">
              <p className="font-medium text-slate-100">Rainbow rider</p>
              <p className="mt-1 text-xs leading-5 text-slate-400">
                {communityPostError
                  ? "Unable to verify whether this companion is unlocked."
                  : canEquipKirby
                    ? `Acquired ${kirbyAcquiredAt ? new Date(kirbyAcquiredAt).toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" }) : "date unavailable"}`
                    : "Create at least one community post to unlock this companion."}
              </p>
            </div>
          </div>
          <ToggleRow
            checked={preferences.showKirby}
            description={communityPostError
              ? "Eligibility could not be verified. Try again later."
              : !canEquipKirby
                ? "Post at least once in Community to unlock this companion."
                : preferences.showKirby
                  ? "The rainbow rider is equipped and visible."
                  : hasReachedCompanionLimit
                    ? `Unequip a companion first. You can equip up to ${MAX_EQUIPPED_COMPANIONS}.`
                    : "Equip the rainbow rider to show it around the website."}
            disabled={
              isSavingPreference
              || isSavingProfile
              || isCheckingCommunityPost
              || !canEquipKirby
              || (!preferences.showKirby && hasReachedCompanionLimit)
            }
            icon={Sparkles}
            label="Equip rainbow rider"
            onChange={() => void updatePreference("showKirby")}
          />
        </section>

        <section className="profile-settings-group" aria-labelledby="preferences-heading">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-sky-200">Preferences</p>
            <h3 id="preferences-heading" className="mt-1 text-lg font-semibold text-white">Make it comfortable</h3>
          </div>
          <div className="mt-2 divide-y divide-white/[0.08]">
            <div className="flex flex-col gap-4 py-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="text-sm font-medium text-slate-100">Appearance</p>
                <p className="mt-1 text-xs leading-5 text-slate-400">Choose light or dark mode across dEEvelop Learning.</p>
              </div>
              <div role="group" aria-label="Choose appearance" className="appearance-selector inline-flex w-fit rounded-full p-1">
                <button
                  type="button"
                  data-theme-choice="light"
                  aria-pressed={theme === "light"}
                  disabled={isSavingPreference || isSavingProfile}
                  onClick={() => void updateTheme("light")}
                  className={`inline-flex items-center gap-2 rounded-full px-3.5 py-2 text-sm font-medium transition disabled:cursor-wait disabled:opacity-60 ${theme === "light" ? "bg-white/90 text-slate-900 shadow-sm" : "text-slate-300 hover:text-white"}`}
                >
                  <Sun className="h-4 w-4" /> Light
                </button>
                <button
                  type="button"
                  data-theme-choice="dark"
                  aria-pressed={theme === "dark"}
                  disabled={isSavingPreference || isSavingProfile}
                  onClick={() => void updateTheme("dark")}
                  className={`inline-flex items-center gap-2 rounded-full px-3.5 py-2 text-sm font-medium transition disabled:cursor-wait disabled:opacity-60 ${theme === "dark" ? "bg-white/15 text-white shadow-sm" : "text-slate-300 hover:text-white"}`}
                >
                  <Moon className="h-4 w-4" /> Dark
                </button>
              </div>
            </div>
            <ToggleRow
              checked={preferences.compactLayout}
              description="Tighten spacing to fit more of your profile on screen."
              disabled={isSavingPreference || isSavingProfile}
              icon={LayoutPanelTop}
              label="Compact layout"
              onChange={() => void updatePreference("compactLayout")}
            />
            <ToggleRow
              checked={preferences.reduceMotion}
              description="Reduce decorative transitions and movement."
              disabled={isSavingPreference || isSavingProfile}
              icon={Sparkles}
              label="Reduce motion"
              onChange={() => void updatePreference("reduceMotion")}
            />
            <ToggleRow
              checked={preferences.showLearningStats}
              description="Show your progress cards on the profile overview."
              disabled={isSavingPreference || isSavingProfile}
              icon={Type}
              label="Show learning stats"
              onChange={() => void updatePreference("showLearningStats")}
            />
            <ToggleRow
              checked={preferences.discoverableProfile}
              description="Let other students find and view your profile in People."
              disabled={isSavingPreference || isSavingProfile}
              icon={UsersRound}
              label="Discoverable profile"
              onChange={() => void updatePreference("discoverableProfile")}
            />
            <ToggleRow
              checked={preferences.shareLearningProgress}
              description="Show or hide your completed lessons and quiz progress on your People profile."
              disabled={isSavingPreference || isSavingProfile}
              icon={Type}
              label="Share learning progress in People"
              onChange={() => void updatePreference("shareLearningProgress")}
            />
          </div>
          <p className="mt-2 text-xs leading-5 text-slate-500" role="status">
            {isSavingPreference ? "Saving preference..." : "Preferences save automatically when changed."}
          </p>
        </section>

        <div className="flex flex-col gap-3 border-t border-white/10 pt-5 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-xs leading-5 text-slate-500">Save your profile and academic details here. Preferences save automatically.</p>
          <button
            type="submit"
            disabled={isSavingProfile || isSavingPreference}
            className="inline-flex items-center justify-center gap-2 rounded-full bg-white px-5 py-2.5 text-sm font-semibold text-slate-950 transition hover:bg-sky-100 disabled:cursor-wait disabled:opacity-60"
          >
            {isSavingProfile ? "Saving..." : <><Check className="h-4 w-4" /> Save settings</>}
          </button>
        </div>
      </form>

      <section className="profile-settings-group mt-6" aria-labelledby="profile-name-heading">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-sky-200">Account</p>
          <h3 id="profile-name-heading" className="mt-1 text-lg font-semibold text-white">Display name</h3>
          <p className="mt-1 text-sm leading-6 text-slate-400">Most accounts can change their name up to 3 times per UTC day.</p>
        </div>
        <form onSubmit={handleNameSubmit} className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-end">
          <label htmlFor="profile-display-name" className="flex-1 text-sm font-medium text-slate-200">
            Name
            <input
              id="profile-display-name"
              required
              minLength={2}
              maxLength={40}
              value={name}
              onChange={(event) => setName(event.target.value)}
              className="profile-display-name mt-2 w-full rounded-xl border border-white/10 bg-white/[0.045] px-3 py-2.5 text-white outline-none transition focus:border-sky-300/50 focus:bg-white/[0.07]"
            />
          </label>
          <button
            type="submit"
            disabled={isSavingName || isLoading || remainingChanges === 0 || !name.trim()}
            className="rounded-full border border-white/15 bg-white/[0.08] px-4 py-2.5 text-sm font-medium text-white transition hover:bg-white/[0.14] disabled:cursor-not-allowed disabled:opacity-50"
          >
            {isSavingName ? "Saving..." : "Save name"}
          </button>
        </form>
        <p className="mt-2 text-xs text-slate-500" role="status">
          {isLoading
            ? "Checking today's name changes..."
            : remainingChanges === null
              ? "Today's name-change limit is unavailable."
              : remainingChanges === -1
                ? "Unlimited name changes are enabled for this account."
              : `${remainingChanges} name changes remaining today (resets at 00:00 UTC).`}
        </p>
      </section>

      {notice && <p role="status" className={`mt-4 text-sm ${profile ? "text-emerald-200" : "text-emerald-700"}`}>{notice}</p>}
      {error && <p role="alert" className={`mt-4 text-sm ${profile ? "text-rose-200" : "text-rose-700"}`}>{error}</p>}
    </section>
  );
}
