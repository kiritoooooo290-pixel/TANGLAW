"use client";

import Link from "next/link";
import { useState } from "react";
import {
  ArrowUpRight,
  Award,
  BookOpen,
  Camera,
  ChartNoAxesCombined,
  FileText,
  Images,
  LockKeyhole,
  Settings2,
  Sparkles,
  UserRound,
  UsersRound,
} from "lucide-react";
import { Footer } from "@/components/Footer";
import { Navbar } from "@/components/Navbar";
import { ProfileAvatar } from "@/components/ProfileAvatar";
import { ProfileCover } from "@/components/ProfileCover";
import { SavedCommunityPosts } from "@/components/SavedCommunityPosts";
import { ProfileSettings } from "@/components/ProfileSettings";
import { MyCommunityPosts } from "@/components/MyCommunityPosts";
import { PrivatePhotoGallery } from "@/components/PrivatePhotoGallery";
import { FollowCounts } from "@/components/FollowCounts";
import { useProgress } from "@/components/ProgressProvider";
import { circuitLessons, getWeakestQuizTopic, quizTopicLabels } from "@/lib/mockData";

const profileTabs = [
  { id: "overview", label: "Overview", icon: Sparkles },
  { id: "posts", label: "Posts", icon: FileText },
  { id: "photos", label: "Photos", icon: Images },
  { id: "saved", label: "Saved", icon: LockKeyhole },
  { id: "learning", label: "Learning", icon: BookOpen },
  { id: "settings", label: "Settings", icon: Settings2 },
] as const;

type ProfileTab = (typeof profileTabs)[number]["id"];

type ProfilePreferences = {
  compactLayout?: boolean;
  reduceMotion?: boolean;
  showLearningStats?: boolean;
  discoverableProfile?: boolean;
};

function metadataValue(value: unknown, fallback: string) {
  return typeof value === "string" && value.trim() ? value : fallback;
}

function getProfilePreferences(value: unknown): ProfilePreferences {
  if (typeof value !== "object" || value === null) return {};
  return value as ProfilePreferences;
}

export default function ProfilePage() {
  const { status, user, completedLessonIds, quizAttempts, quizQuestionAttempts, progressLoadError } = useProgress();
  const [selectedTab, setSelectedTab] = useState<ProfileTab>("overview");

  if (status === "loading") {
    return (
      <div className="profile-page min-h-screen">
        <Navbar />
        <main className="mx-auto max-w-5xl px-4 py-20 text-center text-slate-300 sm:px-6" role="status">
          Loading your profile...
        </main>
        <Footer />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="profile-page min-h-screen">
        <Navbar />
        <main className="mx-auto max-w-3xl px-4 py-16 sm:px-6">
          <div className="profile-glass rounded-[2rem] p-8 text-center sm:p-12">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-3xl border border-white/15 bg-white/10 text-sky-200">
              <UserRound className="h-8 w-8" />
            </div>
            <p className="mt-6 text-sm font-semibold uppercase tracking-[0.18em] text-sky-200">Your account</p>
            <h1 className="mt-3 text-3xl font-semibold tracking-tight text-white sm:text-5xl">Your corner of Tanglaw</h1>
            <p className="mx-auto mt-4 max-w-xl text-base leading-7 text-slate-300">
              Sign in to manage your profile and continue your learning journey.
            </p>
            {status === "unconfigured" ? (
              <p className="mx-auto mt-6 max-w-xl text-sm leading-6 text-amber-200">
                Supabase is not connected yet. Follow the setup instructions in the README before creating an account.
              </p>
            ) : (
              <Link href="/auth" className="mt-7 inline-flex items-center gap-2 rounded-full bg-white px-5 py-3 text-sm font-semibold text-slate-950 transition hover:bg-sky-100">
                Sign in or create an account <ArrowUpRight className="h-4 w-4" />
              </Link>
            )}
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  const displayName = metadataValue(user.user_metadata.display_name, user.email ?? "Student");
  const bio = metadataValue(user.user_metadata.bio, "");
  const role = user.user_metadata.role === "faculty" ? "faculty" : "student";
  const profilePreferences = getProfilePreferences(user.user_metadata.profile_preferences);
  const showLearningStats = profilePreferences.showLearningStats !== false;
  const isProfileDiscoverable = profilePreferences.discoverableProfile !== false;
  const completedCount = circuitLessons.filter((lesson) => completedLessonIds.includes(lesson.id)).length;
  const completedLessons = circuitLessons.filter((lesson) => completedLessonIds.includes(lesson.id));
  const weakestTopic = getWeakestQuizTopic(quizQuestionAttempts);
  const answeredTotal = quizAttempts.reduce((total, attempt) => total + attempt.total, 0);
  const correctTotal = quizAttempts.reduce((total, attempt) => total + attempt.score, 0);
  const hasProgress = !progressLoadError;
  const quizAccuracy = !hasProgress ? "Unavailable" : answeredTotal ? `${Math.round((correctTotal / answeredTotal) * 100)}%` : "—";
  const cards = [
    { label: "Lessons completed", value: hasProgress ? `${completedCount}/${circuitLessons.length}` : "—", icon: BookOpen, color: "text-cyan-200" },
    { label: "Course progress", value: hasProgress ? `${Math.round((completedCount / circuitLessons.length) * 100)}%` : "—", icon: ChartNoAxesCombined, color: "text-violet-200" },
    { label: "Quiz attempts", value: hasProgress ? String(quizAttempts.length) : "—", icon: Award, color: "text-amber-200" },
    { label: "Quiz accuracy", value: quizAccuracy, icon: Sparkles, color: "text-emerald-200" },
  ];

  const renderActivePanel = () => {
    switch (selectedTab) {
      case "posts":
        return <MyCommunityPosts key={`posts:${user.id}`} userId={user.id} profile />;
      case "photos":
        return <PrivatePhotoGallery key={`photos:${user.id}`} userId={user.id} profile />;
      case "saved":
        return <SavedCommunityPosts key={`saved:${user.id}`} userId={user.id} profile />;
      case "settings":
        return <ProfileSettings key={`settings:${user.id}`} profile />;
      case "learning":
        return (
          <section className="profile-glass rounded-[1.75rem] p-5 sm:p-7" aria-labelledby="learning-heading">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-sky-200">Your progress</p>
            <h2 id="learning-heading" className="mt-2 text-2xl font-semibold text-white">Learning snapshot</h2>
            <div className="mt-6 grid gap-3 sm:grid-cols-2">
              {cards.map(({ label, value, icon: Icon, color }) => (
                <div key={label} className="profile-glass-inset rounded-2xl p-4">
                  <Icon className={`h-5 w-5 ${color}`} />
                  <p className="mt-4 text-2xl font-semibold text-white">{value}</p>
                  <p className="mt-1 text-sm text-slate-300">{label}</p>
                </div>
              ))}
            </div>
            {progressLoadError && <p role="alert" className="mt-4 text-sm text-rose-200">{progressLoadError}</p>}
            <div className="mt-6">
              <h3 className="text-sm font-semibold text-white">Topics completed</h3>
              {completedLessons.length ? (
                <ul className="mt-3 flex flex-wrap gap-2">
                  {completedLessons.map((lesson) => (
                    <li key={lesson.id}>
                      <Link href={`/learn/circuit-analysis/${lesson.id}`} className="inline-flex rounded-full border border-white/15 bg-white/[0.06] px-3 py-1.5 text-xs text-slate-200 hover:bg-white/[0.12]">
                        {lesson.title}
                      </Link>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="mt-2 text-sm text-slate-400">Complete a lesson to add it to your study record.</p>
              )}
            </div>
            {weakestTopic && (
              <p className="mt-4 text-sm text-slate-300">
                Good next step: <Link href={`/learn/circuit-analysis/${weakestTopic.lessonId}`} className="font-medium text-sky-200 hover:underline">
                  review {quizTopicLabels[weakestTopic.topic]}
                </Link>
              </p>
            )}
            <Link href="/learn" className="mt-6 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.08] px-4 py-2.5 text-sm font-medium text-white transition hover:bg-white/[0.14]">
              Continue learning <ArrowUpRight className="h-4 w-4" />
            </Link>
          </section>
        );
      default:
        return (
          <div className="profile-overview-stack">
            {showLearningStats && <section className="profile-glass rounded-[1.75rem] p-5 sm:p-7">
              <div className="flex flex-wrap items-end justify-between gap-4">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.16em] text-sky-200">Learning snapshot</p>
                  <h2 className="mt-2 text-2xl font-semibold text-white">Your progress, at a glance</h2>
                </div>
                <button type="button" onClick={() => setSelectedTab("learning")} className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.08] px-4 py-2 text-sm font-medium text-slate-100 transition hover:bg-white/[0.14]">
                  View stats <ArrowUpRight className="h-4 w-4" />
                </button>
              </div>
              <div className="mt-5 grid grid-cols-2 gap-3 xl:grid-cols-4">
                {cards.map(({ label, value, icon: Icon, color }) => (
                  <div key={label} className="profile-glass-inset rounded-2xl p-4">
                    <Icon className={`h-5 w-5 ${color}`} />
                    <p className="mt-4 text-2xl font-semibold text-white">{value}</p>
                    <p className="mt-1 text-xs leading-5 text-slate-300">{label}</p>
                  </div>
                ))}
              </div>
              {progressLoadError && <p role="alert" className="mt-4 text-sm text-rose-200">{progressLoadError}</p>}
            </section>}

            <MyCommunityPosts key={`overview-posts:${user.id}`} userId={user.id} profile />

            <section className="profile-glass flex flex-col gap-4 rounded-[1.75rem] p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
              <div className="flex items-center gap-3">
                <span className="flex h-11 w-11 items-center justify-center rounded-2xl border border-white/15 bg-white/[0.08] text-sky-200">
                  <Camera className="h-5 w-5" />
                </span>
                <div>
                  <h2 className="font-semibold text-white">A private place for your photos</h2>
                  <p className="mt-1 text-sm text-slate-300">Only you can see your personal gallery.</p>
                </div>
              </div>
              <button type="button" onClick={() => setSelectedTab("photos")} className="shrink-0 rounded-full bg-white px-4 py-2.5 text-sm font-semibold text-slate-950 transition hover:bg-sky-100">
                Open gallery
              </button>
            </section>
          </div>
        );
    }
  };

  return (
    <div
      className="profile-page min-h-screen"
      data-compact={profilePreferences.compactLayout === true}
      data-reduced-motion={profilePreferences.reduceMotion === true}
    >
      <Navbar />

      <main className="profile-main mx-auto w-full max-w-[96rem] pb-14 pt-7">
        <section className="profile-hero profile-glass overflow-hidden rounded-[2rem]">
          <ProfileCover key={`cover:${user.id}`} userId={user.id} />
          <div className="profile-hero-content pointer-events-none relative px-5 pb-6 sm:px-2 sm:pb-8">
            <div className="profile-identity-row relative -mt-12 pointer-events-none flex flex-col gap-5 md:-mt-[5.75rem] md:flex-row md:items-start md:justify-between">
              <div className="profile-identity pointer-events-auto flex items-start gap-4 md:gap-3">
                <ProfileAvatar key={`avatar:${user.id}`} userId={user.id} displayName={displayName} />
                <div className="profile-name-block min-w-0 pb-1 md:mt-[5.75rem]">
                  <p className="text-xs font-semibold uppercase tracking-[0.16em] text-sky-200 sm:translate-y-2">{role === "faculty" ? "Faculty profile" : "Student profile"}</p>
                  <h1 className="profile-display-name mt-1 text-2xl font-semibold leading-tight tracking-tight text-white sm:text-4xl">{displayName}</h1>
                  <div className="profile-details-row mt-2 text-sm text-slate-300">
                    <span className="profile-detail-value">{user.email}</span>
                    {role === "student" && <span className="profile-detail-value">{metadataValue(user.user_metadata.year_level, "Year level not set")}</span>}
                    <span className="profile-detail-value inline-flex items-center gap-1.5 text-sky-100"><UsersRound className="h-3.5 w-3.5 shrink-0" /> {isProfileDiscoverable ? "Discoverable profile" : "Private profile"}</span>
                  </div>
                  <div className="mt-2">
                    <FollowCounts userId={user.id} />
                  </div>
                  {bio && <p className="mt-3 max-w-3xl text-sm leading-6 text-slate-300">{bio}</p>}
                </div>
              </div>
            </div>

            {showLearningStats && (
              <div className="profile-hero-stats pointer-events-auto mt-6">
                <div className="profile-glass-inset rounded-2xl px-4 py-3">
                  <p className="text-lg font-semibold text-white">{hasProgress ? completedCount : "—"}</p>
                  <p className="text-xs text-slate-400">Lessons</p>
                </div>
                <div className="profile-glass-inset rounded-2xl px-4 py-3">
                  <p className="text-lg font-semibold text-white">{hasProgress ? quizAttempts.length : "—"}</p>
                  <p className="text-xs text-slate-400">Quiz attempts</p>
                </div>
                <div className="profile-glass-inset rounded-2xl px-4 py-3">
                  <p className="text-lg font-semibold text-white">{user.created_at ? new Date(user.created_at).toLocaleDateString(undefined, { month: "short", year: "numeric" }) : "—"}</p>
                  <p className="text-xs text-slate-400">Member since</p>
                </div>
              </div>
            )}

            <button
              type="button"
              onClick={() => setSelectedTab("settings")}
              aria-label="Profile settings"
              title="Profile settings"
              className="profile-mobile-settings-button pointer-events-auto mt-5 hidden h-10 w-10 items-center justify-center rounded-full border border-white/20 bg-white/[0.09] text-slate-100 shadow-lg backdrop-blur-xl transition hover:bg-white/[0.16] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-200"
            >
              <Settings2 className="h-4 w-4" />
            </button>
          </div>
        </section>

        <div className="profile-layout mt-6">
          <div className="min-w-0">
            <nav aria-label="Profile sections" className="profile-tabs mb-5 flex gap-1 overflow-x-auto rounded-2xl p-1.5">
              {profileTabs.map(({ id, label, icon: Icon }) => (
                <button
                  key={id}
                  type="button"
                  aria-current={selectedTab === id ? "page" : undefined}
                  onClick={() => setSelectedTab(id)}
                  data-profile-tab={id}
                  className={`profile-tab-button inline-flex shrink-0 items-center gap-2 rounded-xl px-3.5 py-2.5 text-sm font-medium sm:px-4 ${selectedTab === id ? "profile-tab-button-active" : ""}`}
                >
                  <Icon className="h-4 w-4" /> {label}
                </button>
              ))}
            </nav>
            {renderActivePanel()}
          </div>

          <aside className="profile-glass flex h-full flex-col rounded-[1.75rem] p-5 sm:p-6">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-sky-200">Your account</p>
            <h2 className="profile-display-name mt-2 break-all text-xl font-semibold text-white">{displayName}</h2>
            <p className="mt-1 break-all text-sm text-slate-400">{user.email}</p>

            {showLearningStats && <div className="mt-6 grid grid-cols-2 gap-3">
              <div className="profile-glass-inset rounded-2xl p-4">
                <p className="text-xl font-semibold text-white">{hasProgress ? completedCount : "—"}</p>
                <p className="mt-1 text-xs text-slate-400">Lessons done</p>
              </div>
              <div className="profile-glass-inset rounded-2xl p-4">
                <p className="text-xl font-semibold text-white">{hasProgress ? quizAccuracy : "—"}</p>
                <p className="mt-1 text-xs text-slate-400">Quiz accuracy</p>
              </div>
            </div>}

            {showLearningStats && <div className="profile-glass-inset mt-3 rounded-2xl p-4">
              <div className="flex items-center justify-between gap-3">
                <p className="text-sm font-medium text-slate-200">Course progress</p>
                <p className="text-xs font-semibold text-sky-100">{hasProgress ? `${Math.round((completedCount / circuitLessons.length) * 100)}%` : "—"}</p>
              </div>
              <div
                role="progressbar"
                aria-label="Course progress"
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={hasProgress ? Math.round((completedCount / circuitLessons.length) * 100) : undefined}
                className="profile-progress-track mt-3"
              >
                <span style={{ width: hasProgress ? `${Math.round((completedCount / circuitLessons.length) * 100)}%` : "0%" }} />
              </div>
              <button type="button" onClick={() => setSelectedTab("learning")} className="mt-3 inline-flex items-center gap-1.5 text-xs font-medium text-sky-200 transition hover:text-white">
                See learning details <ArrowUpRight className="h-3.5 w-3.5" />
              </button>
            </div>}

            <div className="mt-7 border-t border-white/10 pt-5">
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-slate-400">Quick access</p>
              <div className="mt-3 space-y-1">
                {[
                  { label: "My community posts", tab: "posts" as const, icon: FileText },
                  { label: "Private photo gallery", tab: "photos" as const, icon: Images },
                  { label: "Account settings", tab: "settings" as const, icon: Settings2 },
                ].map(({ label, tab, icon: Icon }) => (
                  <button key={tab} type="button" onClick={() => setSelectedTab(tab)} className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm text-slate-300 transition hover:bg-white/[0.08] hover:text-white">
                    <Icon className="h-4 w-4 text-sky-200" />
                    <span className="flex-1">{label}</span>
                    <ArrowUpRight className="h-3.5 w-3.5 text-slate-500" />
                  </button>
                ))}
              </div>
            </div>
            <div className="mt-auto rounded-2xl border border-sky-200/10 bg-sky-300/[0.07] p-4 lg:mt-8">
              <p className="flex items-center gap-2 text-sm font-medium text-sky-100"><LockKeyhole className="h-4 w-4" /> Your space, your control</p>
              <p className="mt-2 text-xs leading-5 text-slate-400">Personal photos and account settings are only available when you are signed in.</p>
            </div>
          </aside>
        </div>
      </main>
      <Footer />
    </div>
  );
}
