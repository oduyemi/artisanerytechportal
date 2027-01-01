
"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { motion } from "framer-motion";
import { useRouter } from "next/navigation";
import {
  Bell,
  CheckCheck,
  Inbox,
  LoaderCircle,
  RefreshCw,
  Layers3,
  MessageSquare,
} from "lucide-react";

import { NotificationHeader } from "./Header";
import { NotificationList } from "./List";

export type NotificationType =
  | "task"
  | "message"
  | "file"
  | "project"
  | "deliverable"
  | "milestone"
  | "system";

export type NotificationAction =
  | "created"
  | "assigned"
  | "updated"
  | "completed"
  | "uploaded"
  | "received"
  | "approved"
  | "mentioned"
  | "status_changed"
  | "deadline_approaching"
  | "deadline_reached";

export interface ClientNotification {
  id: string;
  type: NotificationType;
  action: NotificationAction;
  title: string;
  description?: string;
  projectId?: string;
  taskId?: string;
  messageId?: string;
  fileId?: string;
  actor?: {
    id: string;
    name: string;
    image?: string;
  };
  href?: string;
  read: boolean;
  createdAt: string;
}

interface NotificationApiDocument {
  _id?: string;
  id?: string;
  type: NotificationType;
  action: NotificationAction;
  title: string;
  description?: string | null;
  href?: string | null;
  read: boolean;
  createdAt: string;
  actor?:
    | string
    | {
        _id?: string;
        id?: string;
        fname?: string;
        lname?: string;
        name?: string;
        image?: string | null;
      }
    | null;
  project?: string | { _id?: string; id?: string } | null;
  task?: string | { _id?: string; id?: string } | null;
  message?: string | { _id?: string; id?: string } | null;
  file?: string | { _id?: string; id?: string } | null;
}

interface NotificationsApiResponse {
  success: boolean;
  notifications?: NotificationApiDocument[];
  unreadCount?: number;
  pagination?: {
    page: number;
    limit: number;
    total: number;
    pages: number;
  };
  error?: string;
}

const pageEase = [0.22, 1, 0.36, 1] as const;

const getId = (
  value:
    | string
    | { _id?: string; id?: string }
    | null
    | undefined
): string | undefined => {
  if (typeof value === "string") return value;
  return value?._id ?? value?.id;
};

const normalizeNotification = (
  item: NotificationApiDocument
): ClientNotification => {
  const actor =
    typeof item.actor === "object" && item.actor !== null
      ? item.actor
      : null;

  const actorName = actor
    ? actor.name ||
      [actor.fname, actor.lname].filter(Boolean).join(" ") ||
      "Team member"
    : undefined;

  return {
    id: item._id ?? item.id ?? "",
    type: item.type,
    action: item.action,
    title: item.title,
    description: item.description || undefined,
    projectId: getId(item.project),
    taskId: getId(item.task),
    messageId: getId(item.message),
    fileId: getId(item.file),
    actor: actor
      ? {
          id: actor._id ?? actor.id ?? "",
          name: actorName ?? "Team member",
          image: actor.image ?? undefined,
        }
      : undefined,
    href: item.href || undefined,
    read: Boolean(item.read),
    createdAt: item.createdAt,
  };
};

function NotificationSkeleton() {
  return (
    <div
      aria-label="Loading notifications"
      aria-busy="true"
      className="divide-y divide-[#F0EEEA]"
    >
      {Array.from({ length: 5 }).map((_, index) => (
        <div
          key={index}
          className="flex items-start gap-4 px-4 py-5 sm:px-6"
        >
          <div className="h-11 w-11 shrink-0 animate-pulse rounded-2xl bg-[#F4F2EE]" />

          <div className="min-w-0 flex-1 space-y-3 pt-1">
            <div className="h-3 w-2/5 animate-pulse rounded-full bg-[#F0EEEA]" />
            <div className="h-3 w-4/5 animate-pulse rounded-full bg-[#F0EEEA]" />
            <div className="h-2.5 w-1/4 animate-pulse rounded-full bg-[#F8F7F4]" />
          </div>

          <div className="h-2 w-2 shrink-0 rounded-full bg-[#E9E6E0]" />
        </div>
      ))}
    </div>
  );
}

function NotificationError({
  message,
  onRetry,
  retrying,
}: {
  message: string;
  onRetry: () => void;
  retrying: boolean;
}) {
  return (
    <div className="mx-4 my-5 rounded-2xl border border-[#F0DCDC] bg-[#F8EEEE] p-4 sm:mx-6 sm:p-5">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white text-[#B65B58]">
            <Bell size={18} />
          </div>

          <div>
            <p className="text-sm font-semibold text-[#0F172A]">
              We couldn&apos;t load your notifications
            </p>
            <p className="mt-1 text-xs leading-5 text-[#667085]">
              {message}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={onRetry}
          disabled={retrying}
          className="inline-flex h-10 shrink-0 items-center justify-center gap-2 rounded-xl border border-[#E9D1D0] bg-white px-4 text-xs font-semibold text-[#B65B58] transition-colors hover:bg-[#FDF8F8] disabled:cursor-not-allowed disabled:opacity-60"
        >
          <RefreshCw
            size={14}
            className={retrying ? "animate-spin" : ""}
          />
          Try again
        </button>
      </div>
    </div>
  );
}

function OverviewCard({
  icon: Icon,
  label,
  value,
  detail,
  accent,
}: {
  icon: typeof Bell;
  label: string;
  value: number;
  detail: string;
  accent: "navy" | "teal";
}) {
  const styles = {
    navy: {
      strip: "bg-[#0F172A]",
      icon: "bg-[#F1F2F5] text-[#0F172A]",
    },
    teal: {
      strip: "bg-[#5FB3A2]",
      icon: "bg-[#EAF4F1] text-[#397B62]",
    },
  };

  const style = styles[accent];

  return (
    <motion.div
      whileHover={{ y: -2 }}
      transition={{ duration: 0.2 }}
      className="relative overflow-hidden rounded-2xl border border-[#E9E6E0] bg-white p-4 shadow-[0_2px_10px_rgba(15,23,42,0.025)] transition-shadow hover:shadow-[0_10px_28px_rgba(15,23,42,0.06)] sm:p-5"
    >
      <div className={`absolute inset-x-0 top-0 h-[2px] ${style.strip}`} />

      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div className={`flex h-9 w-9 items-center justify-center rounded-xl ${style.icon}`}>
            <Icon size={17} strokeWidth={1.7} />
          </div>

          <span className="text-xs font-medium text-[#667085]">
            {label}
          </span>
        </div>
      </div>

      <div className="mt-5 flex items-end justify-between gap-3">
        <p className="text-[29px] font-semibold leading-none tracking-[-0.06em] text-[#0F172A] tabular-nums sm:text-[32px]">
          {value.toLocaleString()}
        </p>

        <span className="pb-0.5 text-right text-[10px] leading-4 text-[#98A2B3]">
          {detail}
        </span>
      </div>
    </motion.div>
  );
}

export const NotificationsDashboard = () => {
  const router = useRouter();
  const hasLoaded = useRef(false);

  const [notifications, setNotifications] = useState<ClientNotification[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [totalCount, setTotalCount] = useState(0);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [markingAll, setMarkingAll] = useState(false);
  const [error, setError] = useState("");

  const fetchNotifications = useCallback(
    async (pageToLoad = 1, append = false) => {
      if (append) {
        setLoadingMore(true);
      } else if (pageToLoad === 1 && hasLoaded.current) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }

      setError("");

      try {
        const response = await fetch(
          `/api/notifications?page=${pageToLoad}&limit=20`,
          {
            method: "GET",
            credentials: "include",
            cache: "no-store",
          }
        );

        const data =
          (await response.json()) as NotificationsApiResponse;

        if (!response.ok || !data.success) {
          throw new Error(
            data.error || "Unable to load notifications."
          );
        }

        const incoming = (data.notifications ?? [])
          .map(normalizeNotification)
          .filter((item) => item.id);

        setNotifications((current) => {
          if (!append) return incoming;

          const existingIds = new Set(
            current.map((item) => item.id)
          );

          return [
            ...current,
            ...incoming.filter(
              (item) => !existingIds.has(item.id)
            ),
          ];
        });

        setUnreadCount(
          typeof data.unreadCount === "number"
            ? data.unreadCount
            : incoming.filter((item) => !item.read).length
        );

        if (typeof data.pagination?.total === "number") {
          setTotalCount(data.pagination.total);
        }

        setPage(data.pagination?.page ?? pageToLoad);
        setTotalPages(data.pagination?.pages ?? 1);
        hasLoaded.current = true;
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : "Something went wrong while loading notifications."
        );
      } finally {
        setLoading(false);
        setRefreshing(false);
        setLoadingMore(false);
      }
    },
    []
  );

  useEffect(() => {
    void fetchNotifications(1);
  }, [fetchNotifications]);

  const markAsRead = useCallback(
    async (id: string) => {
      const notification = notifications.find(
        (item) => item.id === id
      );

      if (!notification || notification.read) return;

      setNotifications((current) =>
        current.map((item) =>
          item.id === id ? { ...item, read: true } : item
        )
      );

      setUnreadCount((current) => Math.max(0, current - 1));

      try {
        const response = await fetch(
          `/api/notifications/${encodeURIComponent(id)}`,
          {
            method: "PATCH",
            credentials: "include",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ read: true }),
          }
        );

        const data = await response.json();

        if (!response.ok || !data.success) {
          throw new Error(
            data.error || "Unable to mark notification as read."
          );
        }
      } catch {
        setNotifications((current) =>
          current.map((item) =>
            item.id === id ? { ...item, read: false } : item
          )
        );

        setUnreadCount((current) => current + 1);

        throw new Error("Unable to mark this notification as read.");
      }
    },
    [notifications]
  );

  const markAllAsRead = useCallback(async () => {
    if (unreadCount === 0 || markingAll) return;

    setMarkingAll(true);
    setError("");

    try {
      const response = await fetch("/api/notifications/read-all", {
        method: "PATCH",
        credentials: "include",
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(
          data.error || "Unable to mark all notifications as read."
        );
      }

      setNotifications((current) =>
        current.map((item) => ({ ...item, read: true }))
      );

      setUnreadCount(0);

      // Refresh the first page after a successful bulk update.
      await fetchNotifications(1);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to mark all notifications as read."
      );
    } finally {
      setMarkingAll(false);
    }
  }, [fetchNotifications, markingAll, unreadCount]);

  const handleNotificationClick = useCallback(
    async (notification: ClientNotification) => {
      try {
        if (!notification.read) {
          await markAsRead(notification.id);
        }
      } catch {
        return;
      }

      if (notification.href) {
        router.push(notification.href);
      }
    },
    [markAsRead, router]
  );

  const hasMore = useMemo(
    () => page < totalPages,
    [page, totalPages]
  );

  return (
    <main className="min-h-full bg-[#F8F7F4] pb-28 text-[#0F172A] sm:pb-32">
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, ease: pageEase }}
        className="mx-auto max-w-[1440px] px-4 py-6 sm:px-6 sm:py-8 lg:px-9"
      >
        {/* Hero */}
        <section className="relative isolate overflow-hidden rounded-[24px] bg-[#0F172A] px-5 py-7 shadow-[0_12px_35px_rgba(15,23,42,0.12)] sm:px-8 sm:py-9 lg:px-10 lg:py-10">
          {/* Decorative rings */}
          <div className="pointer-events-none absolute -right-20 -top-36 -z-10 h-[420px] w-[420px] rounded-full border border-white/[0.07]" />
          <div className="pointer-events-none absolute -right-5 -top-24 -z-10 h-[310px] w-[310px] rounded-full border border-white/[0.08]" />
          <div className="pointer-events-none absolute right-16 top-5 -z-10 h-[190px] w-[190px] rounded-full border border-[#5FB3A2]/20" />
          <div className="pointer-events-none absolute -right-12 bottom-0 -z-10 h-52 w-52 rounded-full bg-[#5FB3A2]/10 blur-[75px]" />

          <div className="relative">
            <div className="mb-5 flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.06] px-3 py-1.5 text-[10px] font-medium tracking-wide text-white/65">
                <Layers3 className="h-3 w-3 text-[#76C6B3]" />
                Client workspace
              </span>

              <span className="text-gray-400">/</span>

              <span className="text-[10px] font-medium text-gray-500">
                Notifications
              </span>
            </div>

            <div className="grid gap-7 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-end">
              <div className="max-w-2xl">
                <div className="flex flex-wrap items-center gap-3">
                  <h1 className="text-[30px] font-semibold leading-tight tracking-[-0.045em] text-white sm:text-[38px] lg:text-[42px]">
                    Notifications<span className="text-[#76C6B3]">.</span>
                  </h1>

                  {!loading && (
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-[#5FB3A2]/25 bg-[#5FB3A2]/10 px-3 py-1.5 text-[10px] font-medium text-gray-400">
                      <Bell className="h-3 w-3" />
                      {unreadCount} unread
                    </span>
                  )}
                </div>

                <p className="mt-3 max-w-xl text-[13px] leading-6 text-gray-500 sm:text-sm">
                  Keep track of project updates, tasks, messages, and
                  important activity from your team.
                </p>
              </div>

              <button
                type="button"
                onClick={() => void fetchNotifications(1)}
                disabled={loading || refreshing || markingAll}
                className="inline-flex h-10 items-center justify-center gap-2 self-start rounded-xl border border-white/15 bg-white/[0.06] px-4 text-xs font-semibold text-white transition-colors hover:bg-white/[0.12] disabled:cursor-not-allowed disabled:opacity-50 lg:self-end"
              >
                <RefreshCw
                  size={14}
                  className={refreshing || loading ? "animate-spin" : ""}
                />
                Refresh
              </button>
            </div>
          </div>

          <div className="absolute bottom-0 left-0 h-[3px] w-full bg-gradient-to-r from-[#5FB3A2] via-[#5FB3A2]/40 to-transparent" />
        </section>

        {/* Summary cards */}
        <section className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4">
          <OverviewCard
            icon={Inbox}
            label="Total notifications"
            value={totalCount}
            detail="Across your activity feed"
            accent="navy"
          />

          <OverviewCard
            icon={Bell}
            label="Unread notifications"
            value={unreadCount}
            detail={
              unreadCount > 0
                ? "Updates waiting for your attention"
                : "You're all caught up"
            }
            accent="teal"
          />
        </section>

        {/* Notification workspace */}
        <section className="mt-7 overflow-hidden rounded-[18px] border border-[#E9E6E0] bg-white shadow-[0_2px_12px_rgba(15,23,42,0.025)]">
          {/* Workspace header */}
          <div className="flex flex-col gap-3 border-b border-[#E9E6E0] px-4 py-5 sm:flex-row sm:items-center sm:justify-between sm:px-6">
            <div>
              <div className="flex items-center gap-2">
                <span className="h-1.5 w-1.5 rounded-full bg-[#5FB3A2]" />
                <p className="text-[10px] font-semibold uppercase tracking-[0.15em] text-[#98A2B3]">
                  Activity centre
                </p>
              </div>

              <h2 className="mt-1.5 text-lg font-semibold tracking-tight text-[#0F172A]">
                Your notifications
              </h2>

              <p className="mt-1 text-xs text-[#667085]">
                Updates and activity from across your workspace.
              </p>
            </div>

            <div className="flex items-center gap-2 self-start sm:self-auto">
              <span
                className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[11px] font-medium ${
                  unreadCount > 0
                    ? "bg-[#EAF4F1] text-[#397B62]"
                    : "bg-[#F4F2EE] text-[#667085]"
                }`}
              >
                <span
                  className={`h-1.5 w-1.5 rounded-full ${
                    unreadCount > 0 ? "bg-[#5FB3A2]" : "bg-[#98A2B3]"
                  }`}
                />
                {unreadCount > 0
                  ? `${unreadCount} unread`
                  : "All caught up"}
              </span>
            </div>
          </div>

          {/* Error */}
          {error && (
            <NotificationError
              message={error}
              onRetry={() => void fetchNotifications(1)}
              retrying={loading || refreshing}
            />
          )}

          {/* Loading */}
          {loading ? (
            <NotificationSkeleton />
          ) : notifications.length === 0 && !error ? (
            /* Empty state */
            <div className="flex min-h-[310px] flex-col items-center justify-center px-6 py-12 text-center">
              <div className="flex h-16 w-16 items-center justify-center rounded-2xl border border-[#E9E6E0] bg-[#F9F8F6] text-[#5FB3A2]">
                <CheckCheck size={27} strokeWidth={1.6} />
              </div>

              <h3 className="mt-5 text-base font-semibold text-[#0F172A]">
                You're all caught up
              </h3>

              <p className="mt-2 max-w-sm text-xs leading-6 text-[#667085]">
                There's nothing new here right now. When your team shares
                updates or activity happens in your projects, you'll find
                it here.
              </p>

              <button
                type="button"
                onClick={() => void fetchNotifications(1)}
                className="mt-5 inline-flex h-10 items-center gap-2 rounded-xl border border-[#E9E6E0] bg-white px-4 text-xs font-semibold text-[#0F172A] transition-colors hover:bg-[#F4F2EE]"
              >
                <RefreshCw size={13} />
                Check again
              </button>
            </div>
          ) : (
            <>
              <NotificationHeader
                unreadCount={unreadCount}
                onMarkAllAsRead={markAllAsRead}
                markingAll={markingAll}
              />

              <NotificationList
                notifications={notifications}
                onNotificationClick={handleNotificationClick}
              />

              {/* Pagination */}
              {hasMore && notifications.length > 0 && (
                <div className="border-t border-[#E9E6E0] bg-[#F9F8F6] px-4 py-5 sm:px-6">
                  <div className="flex flex-col items-center justify-center gap-2">
                    <button
                      type="button"
                      disabled={loadingMore}
                      onClick={() =>
                        void fetchNotifications(page + 1, true)
                      }
                      className="inline-flex h-10 items-center justify-center gap-2 rounded-xl border border-[#E9E6E0] bg-white px-5 text-xs font-semibold text-[#0F172A] shadow-sm transition-colors hover:bg-[#F4F2EE] disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      {loadingMore ? (
                        <LoaderCircle size={14} className="animate-spin" />
                      ) : (
                        <RefreshCw size={13} />
                      )}

                      {loadingMore
                        ? "Loading older notifications..."
                        : "Load older notifications"}
                    </button>

                    <p className="text-[11px] text-[#98A2B3]">
                      Page {page} of {totalPages}
                    </p>
                  </div>
                </div>
              )}

              {!hasMore && notifications.length > 0 && (
                <div className="border-t border-[#E9E6E0] px-4 py-4 text-center sm:px-6">
                  <p className="text-xs text-[#98A2B3]">
                    You've reached the end of your notifications.
                  </p>
                </div>
              )}
            </>
          )}
        </section>
      </motion.div>
    </main>
  );
};
