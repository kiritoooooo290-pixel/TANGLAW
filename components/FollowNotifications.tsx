"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { X } from "lucide-react";
import { useProgress } from "@/components/ProgressProvider";
import { getSupabaseClient } from "@/lib/supabase";

type FollowNotification = {
  notification_id: string;
  follower_id: string;
  display_name: string;
  role: string;
  year_level: string;
  created_at: string;
  is_read: boolean;
};

function formatTime(value: string) {
  return new Intl.DateTimeFormat(undefined, {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(value));
}

export function FollowNotifications() {
  const { user } = useProgress();
  const [openUserId, setOpenUserId] = useState<string | null>(null);
  const [notifications, setNotifications] = useState<FollowNotification[]>([]);
  const [notificationsUserId, setNotificationsUserId] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [deletingNotificationId, setDeletingNotificationId] = useState<string | null>(null);
  const isOpen = Boolean(user && openUserId === user.id);
  const visibleNotifications = notificationsUserId === user?.id ? notifications : [];
  const unreadCount = visibleNotifications.filter((notification) => !notification.is_read).length;

  const loadNotifications = useCallback(async () => {
    if (!user) return;
    const { data, error: loadError } = await getSupabaseClient()
      .rpc("get_follow_notifications", { page_limit: 20 });

    if (loadError) {
      setError(`Unable to load notifications: ${loadError.message}`);
      return;
    }

    setNotifications(data);
    setNotificationsUserId(user.id);
    setError(null);
  }, [user]);

  useEffect(() => {
    if (!user) return;

    const initialLoadId = window.setTimeout(() => void loadNotifications(), 0);
    const refresh = () => {
      if (!document.hidden) void loadNotifications();
    };
    const intervalId = window.setInterval(refresh, 60_000);
    window.addEventListener("focus", refresh);
    return () => {
      window.clearTimeout(initialLoadId);
      window.clearInterval(intervalId);
      window.removeEventListener("focus", refresh);
    };
  }, [loadNotifications, user]);

  const togglePanel = async () => {
    if (isOpen) {
      setOpenUserId(null);
      return;
    }

    if (!user) return;
    setOpenUserId(user.id);
    setIsLoading(true);
    setError(null);
    const { error: markError } = await getSupabaseClient()
      .rpc("mark_follow_notifications_read");
    await loadNotifications();
    if (markError) setError(`Unable to mark notifications as read: ${markError.message}`);
    setIsLoading(false);
  };

  const dismissNotification = async (notificationId: string) => {
    setDeletingNotificationId(notificationId);
    setError(null);
    try {
      const { error: deleteError } = await getSupabaseClient()
        .rpc("delete_follow_notification", { target_notification_id: notificationId });
      if (deleteError) throw deleteError;
      setNotifications((current) => current.filter((notification) => notification.notification_id !== notificationId));
    } catch (deleteError: unknown) {
      setError(deleteError instanceof Error
        ? `Unable to dismiss notification: ${deleteError.message}`
        : "Unable to dismiss notification.");
    } finally {
      setDeletingNotificationId(null);
    }
  };

  if (!user) return null;

  return (
    <div className="fixed bottom-5 left-5 z-[60]">
      <section
        id="follow-notifications-panel"
        aria-label="Follow notifications"
        aria-hidden={!isOpen}
        className={`follow-notifications-panel absolute bottom-full left-0 mb-3 flex max-h-[min(20rem,calc(100dvh-7rem))] w-[min(20rem,calc(100vw-2.5rem))] flex-col overflow-hidden rounded-2xl ${isOpen ? "follow-notifications-panel-open" : ""}`}
      >
        <header className="flex items-center justify-between border-b border-white/10 px-4 py-3">
          <div>
            <h2 className="text-sm font-semibold">Notifications</h2>
            <p className="mt-0.5 text-xs text-slate-400">People who follow you</p>
          </div>
          {unreadCount > 0 && (
            <span className="rounded-full bg-sky-500/15 px-2 py-1 text-xs font-semibold text-sky-200">
              {unreadCount} new
            </span>
          )}
        </header>

        <div className="min-h-0 overflow-y-auto p-2">
          {error && <p role="alert" className="follow-notifications-error rounded-xl bg-rose-500/10 p-3 text-xs text-rose-200">{error}</p>}
          {isLoading ? (
            <p role="status" className="px-3 py-6 text-center text-sm text-slate-400">Loading notifications...</p>
          ) : visibleNotifications.length === 0 && !error ? (
            <p className="px-3 py-6 text-center text-sm text-slate-400">No new followers yet.</p>
          ) : (
            <ul className="space-y-1">
              {visibleNotifications.map((notification) => (
                <li key={notification.notification_id} className="flex items-start">
                  <Link
                    href={`/profile/${notification.follower_id}`}
                    onClick={() => setOpenUserId(null)}
                    className="flex min-w-0 flex-1 items-start gap-3 rounded-xl p-3 transition hover:bg-white/[0.08]"
                  >
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-sky-300/10 text-sm font-semibold text-sky-100">
                      {notification.display_name.slice(0, 1).toUpperCase()}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block text-sm text-slate-100">
                        <span className="font-semibold">{notification.display_name}</span> followed you
                      </span>
                      <span className="mt-0.5 block text-xs capitalize text-slate-400">
                        {notification.role}{notification.role === "student" && notification.year_level ? ` · ${notification.year_level}` : ""}
                      </span>
                      <time className="mt-1 block text-[11px] text-slate-500" dateTime={notification.created_at}>
                        {formatTime(notification.created_at)}
                      </time>
                    </span>
                    {!notification.is_read && <span aria-label="Unread" className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-sky-400" />}
                  </Link>
                  <button
                    type="button"
                    onClick={() => void dismissNotification(notification.notification_id)}
                    disabled={deletingNotificationId !== null}
                    aria-label={`Dismiss notification from ${notification.display_name}`}
                    title="Dismiss notification"
                    className="follow-notification-dismiss mt-2 mr-2 flex h-8 w-8 shrink-0 items-center justify-center rounded-full transition disabled:cursor-wait disabled:opacity-50"
                  >
                    {deletingNotificationId === notification.notification_id ? (
                      <span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-current border-r-transparent" />
                    ) : (
                      <X className="h-4 w-4" />
                    )}
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>

      <button
        type="button"
        aria-label={isOpen ? "Close notifications" : `Open notifications${unreadCount ? `, ${unreadCount} unread` : ""}`}
        aria-expanded={isOpen}
        aria-controls="follow-notifications-panel"
        onClick={() => void togglePanel()}
        className="flex h-12 w-12 items-center justify-center rounded-full border border-white/25 bg-[#202428] text-lg font-semibold text-white shadow-lg shadow-slate-950/25 transition hover:scale-105 hover:bg-[#111416] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-400"
      >
        M
        {unreadCount > 0 && <span aria-hidden="true" className="absolute left-9 top-0 h-3 w-3 rounded-full border-2 border-slate-50 bg-sky-400" />}
      </button>
    </div>
  );
}
