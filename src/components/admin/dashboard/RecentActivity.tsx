
"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import {
  Activity,
  ArrowRight,
  Bell,
  CheckCircle2,
  FileUp,
  FolderPlus,
  MessageSquare,
  RefreshCw,
  ListTodo,
  CircleAlert,
  Clock3,
} from "lucide-react";

type ActivityItem = {
  id: string;
  title: string;
  detail: string;
  createdAt: string;
  href: string;
  kind: "project" | "task" | "message" | "file" | "notification";
};

type RecordData = Record<string, unknown>;

type ApiResult = {
  success?: boolean;
  error?: string;
  projects?: RecordData[];
  tasks?: RecordData[];
  messages?: RecordData[];
  files?: RecordData[];
  notifications?: RecordData[];
  data?: unknown;
};

function asRecord(value: unknown): RecordData | null {
  return value !== null && typeof value === "object"
    ? (value as RecordData)
    : null;
}

function stringValue(value: unknown, fallback = ""): string {
  return typeof value === "string" ? value : fallback;
}

function idOf(value: unknown): string {
  if (typeof value === "string") return value;

  const record = asRecord(value);
  if (!record) return "";

  const id = record._id ?? record.id;
  return typeof id === "string" ? id : "";
}

function dateOf(record: RecordData): string {
  const value = record.createdAt ?? record.updatedAt;
  return typeof value === "string" ? value : "";
}

function getArray(
  result: ApiResult | null,
  keys: (keyof ApiResult)[]
): RecordData[] {
  if (!result) return [];

  for (const key of keys) {
    const value = result[key];

    if (Array.isArray(value)) {
      return value.filter(
        (item): item is RecordData => asRecord(item) !== null
      );
    }
  }

  const data = asRecord(result.data);

  if (data) {
    for (const key of keys) {
      const value = data[key];

      if (Array.isArray(value)) {
        return value.filter(
          (item): item is RecordData => asRecord(item) !== null
        );
      }
    }
  }

  if (Array.isArray(result.data)) {
    return result.data.filter(
      (item): item is RecordData => asRecord(item) !== null
    );
  }

  return [];
}

async function fetchOptional(
  url: string,
  signal: AbortSignal
): Promise<ApiResult | null> {
  try {
    const response = await fetch(url, {
      credentials: "include",
      cache: "no-store",
      signal,
    });

    if (!response.ok) return null;

    return (await response.json()) as ApiResult;
  } catch (error) {
    if (error instanceof Error && error.name === "AbortError") {
      throw error;
    }

    return null;
  }
}

function relativeTime(value: string) {
  const timestamp = new Date(value).getTime();

  if (!Number.isFinite(timestamp)) return "Recently";

  const seconds = Math.max(
    0,
    Math.floor((Date.now() - timestamp) / 1000)
  );

  if (seconds < 60) return "Just now";
  if (seconds < 3600) return `${Math.floor(seconds / 60)}m ago`;
  if (seconds < 86400) return `${Math.floor(seconds / 3600)}h ago`;
  if (seconds < 604800) return `${Math.floor(seconds / 86400)}d ago`;

  return new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "short",
  }).format(new Date(value));
}

function projectTitle(value: unknown) {
  const project = asRecord(value);

  if (project) {
    return stringValue(project.title, "a project");
  }

  return "a project";
}

function activityIcon(kind: ActivityItem["kind"]) {
  const className = "h-[17px] w-[17px]";

  switch (kind) {
    case "project":
      return <FolderPlus className={className} />;

    case "task":
      return <ListTodo className={className} />;

    case "message":
      return <MessageSquare className={className} />;

    case "file":
      return <FileUp className={className} />;

    default:
      return <Bell className={className} />;
  }
}

function activityStyle(kind: ActivityItem["kind"]) {
  switch (kind) {
    case "project":
      return "border-[#D6E7DC] bg-[#EDF5F0] text-[#397B62]";

    case "task":
      return "border-[#D6E5EC] bg-[#EEF3F6] text-[#587F9B]";

    case "message":
      return "border-[#E5DFED] bg-[#F2EFF6] text-[#78658D]";

    case "file":
      return "border-[#E9DEC7] bg-[#F8F2E7] text-[#A77B32]";

    default:
      return "border-[#E9E6E0] bg-[#F4F2EE] text-[#667085]";
  }
}

function buildActivities(
  projects: RecordData[],
  tasks: RecordData[],
  messages: RecordData[],
  files: RecordData[],
  notifications: RecordData[]
): ActivityItem[] {
  const items: ActivityItem[] = [];

  // Notifications are already explicit activity events.
  for (const record of notifications) {
    const id = idOf(record);
    const createdAt = dateOf(record);

    if (!id || !createdAt) continue;

    const type = stringValue(record.type, "system");
    const href = stringValue(record.href, "/admin/notifications");

    items.push({
      id: `notification-${id}`,
      title: stringValue(record.title, "Workspace update"),
      detail: stringValue(
        record.description,
        "An update was recorded."
      ),
      createdAt,
      href: href.startsWith("/") ? href : "/admin/notifications",
      kind:
        type === "task" ||
        type === "message" ||
        type === "file" ||
        type === "project"
          ? type
          : "notification",
    });
  }

  // Use source records as fallback activity events, not in addition to
  // notifications for the same entity when the IDs match.
  const notifiedEntityIds = new Set(
    notifications
      .map(
        (item) =>
          idOf(item.project) ||
          idOf(item.task) ||
          idOf(item.message) ||
          idOf(item.file)
      )
      .filter(Boolean)
  );

  for (const record of projects) {
    const id = idOf(record);
    const createdAt = dateOf(record);

    if (!id || !createdAt || notifiedEntityIds.has(id)) continue;

    items.push({
      id: `project-${id}`,
      title: "Project created",
      detail: stringValue(record.title, "A new project was added"),
      createdAt,
      href: `/admin/projects/${id}`,
      kind: "project",
    });
  }

  for (const record of tasks) {
    const id = idOf(record);
    const createdAt = dateOf(record);

    if (!id || !createdAt || notifiedEntityIds.has(id)) continue;

    items.push({
      id: `task-${id}`,
      title: "Task updated",
      detail: stringValue(record.title, "A project task was updated"),
      createdAt,
      href: "/admin/tasks",
      kind: "task",
    });
  }

  for (const record of messages) {
    const id = idOf(record);
    const createdAt = dateOf(record);

    if (!id || !createdAt || notifiedEntityIds.has(id)) continue;

    const sender = asRecord(record.sender);

    const senderName = sender
      ? [sender.fname, sender.lname]
          .filter(
            (value): value is string => typeof value === "string"
          )
          .join(" ")
      : "A user";

    items.push({
      id: `message-${id}`,
      title: "New message",
      detail: `${senderName || "A user"} sent a message`,
      createdAt,
      href: "/admin/messages",
      kind: "message",
    });
  }

  for (const record of files) {
    const id = idOf(record);
    const createdAt = dateOf(record);

    if (!id || !createdAt || notifiedEntityIds.has(id)) continue;

    items.push({
      id: `file-${id}`,
      title: "File uploaded",
      detail: stringValue(
        record.name,
        "A project file was uploaded"
      ),
      createdAt,
      href: "/admin/files",
      kind: "file",
    });
  }

  return items
    .sort(
      (a, b) =>
        new Date(b.createdAt).getTime() -
        new Date(a.createdAt).getTime()
    )
    .slice(0, 6);
}

function ActivitySkeleton() {
  return (
    <div className="space-y-5 px-5 py-5">
      {Array.from({ length: 4 }).map((_, index) => (
        <div
          key={index}
          className="flex items-start gap-3"
        >
          <div className="h-10 w-10 shrink-0 animate-pulse rounded-xl bg-[#F4F2EE]" />

          <div className="min-w-0 flex-1 space-y-2 pt-1">
            <div className="h-3 w-3/4 animate-pulse rounded bg-[#F4F2EE]" />
            <div className="h-2.5 w-1/2 animate-pulse rounded bg-[#F8F7F4]" />
          </div>
        </div>
      ))}
    </div>
  );
}

export default function AdminRecentActivity() {
  const [items, setItems] = useState<ActivityItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadActivities = useCallback(async (signal: AbortSignal) => {
    setLoading(true);
    setError("");

    try {
      const results = await Promise.all([
        fetchOptional("/api/notifications?limit=30", signal),
        fetchOptional("/api/projects", signal),
        fetchOptional("/api/tasks?limit=30", signal),
        fetchOptional("/api/messages?limit=30", signal),
        fetchOptional("/api/files?limit=30", signal),
      ]);

      if (signal.aborted) return;

      const [
        notificationResult,
        projectResult,
        taskResult,
        messageResult,
        fileResult,
      ] = results;

      const nextItems = buildActivities(
        getArray(projectResult, ["projects"]),
        getArray(taskResult, ["tasks"]),
        getArray(messageResult, ["messages"]),
        getArray(fileResult, ["files"]),
        getArray(notificationResult, ["notifications"])
      );

      setItems(nextItems);

      if (results.every((result) => result === null)) {
        setError("Recent activity is temporarily unavailable.");
      }
    } catch (err) {
      if (err instanceof Error && err.name === "AbortError") {
        return;
      }

      setError("Recent activity is temporarily unavailable.");
    } finally {
      if (!signal.aborted) {
        setLoading(false);
      }
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();

    void loadActivities(controller.signal);

    return () => controller.abort();
  }, [loadActivities]);

  const refreshActivities = () => {
    const controller = new AbortController();
    void loadActivities(controller.signal);
  };

  return (
    <section className="min-w-0 overflow-hidden rounded-2xl border border-[#E9E6E0] bg-white shadow-[0_2px_12px_rgba(15,23,42,0.025)]">
      {/* Header */}
      <div className="flex items-center justify-between gap-3 border-b border-[#E9E6E0] px-5 py-5 sm:px-6">
        <div className="flex min-w-0 items-center gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#EEF3F6] text-[#587F9B]">
            <Activity size={18} />
          </div>

          <div className="min-w-0">
            <h2 className="text-sm font-semibold tracking-tight text-[#0F172A]">
              Recent activity
            </h2>

            <p className="mt-1 text-xs text-[#667085]">
              Latest workspace updates
            </p>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-1">
          <button
            type="button"
            aria-label="Refresh recent activity"
            disabled={loading}
            onClick={refreshActivities}
            className="flex h-9 w-9 items-center justify-center rounded-xl text-[#98A2B3] transition-all hover:bg-[#F4F2EE] hover:text-[#0F172A] disabled:cursor-not-allowed disabled:opacity-50"
          >
            <RefreshCw
              size={15}
              className={loading ? "animate-spin" : ""}
            />
          </button>

          <Link
            href="/admin/activity"
            className="group inline-flex items-center gap-1.5 rounded-lg px-2.5 py-2 text-xs font-semibold text-[#667085] transition-all hover:bg-[#EAF4F1] hover:text-[#397B62]"
          >
            View all
            <ArrowRight
              size={13}
              className="transition-transform group-hover:translate-x-0.5"
            />
          </Link>
        </div>
      </div>

      {/* Activity list */}
      <div className="px-5 sm:px-6">
        {loading && items.length === 0 && <ActivitySkeleton />}

        {!loading && error && (
          <div className="py-12 text-center">
            <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-xl bg-[#F8EEEE] text-[#B65B58]">
              <CircleAlert size={19} />
            </div>

            <p className="mt-3 text-sm font-semibold text-[#0F172A]">
              Activity unavailable
            </p>

            <p className="mt-1 text-xs text-[#667085]">
              {error}
            </p>

            <button
              type="button"
              onClick={refreshActivities}
              className="mt-4 rounded-lg bg-[#0F172A] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#263550]"
            >
              Try again
            </button>
          </div>
        )}

        {!loading && !error && items.length === 0 && (
          <div className="py-14 text-center">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[#EAF4F1] text-[#5FB3A2]">
              <CheckCircle2 size={21} />
            </div>

            <p className="mt-3 text-sm font-semibold text-[#0F172A]">
              Nothing new just yet
            </p>

            <p className="mt-1 text-xs text-[#667085]">
              Your recent workspace updates will appear here.
            </p>
          </div>
        )}

        {items.length > 0 && (
          <div className="relative">
            {items.map((item, index) => (
              <Link
                key={item.id}
                href={item.href}
                className="group relative flex items-start gap-3 border-b border-[#F0EEEB] py-4 transition-colors last:border-0 hover:bg-[#FCFBF9]"
              >
                {/* Timeline connector */}
                {index !== items.length - 1 && (
                  <span
                    aria-hidden="true"
                    className="absolute bottom-[-1px] left-[19px] top-[55px] w-px bg-[#E9E6E0]"
                  />
                )}

                {/* Icon */}
                <span
                  className={`relative z-10 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border transition-transform group-hover:scale-[1.04] ${activityStyle(
                    item.kind
                  )}`}
                >
                  {activityIcon(item.kind)}
                </span>

                {/* Content */}
                <span className="min-w-0 flex-1 pt-0.5">
                  <span className="flex flex-wrap items-center gap-x-2 gap-y-1">
                    <span className="truncate text-xs font-semibold text-[#0F172A] transition-colors group-hover:text-[#397B62]">
                      {item.title}
                    </span>
                  </span>

                  <span className="mt-1.5 block truncate text-[11px] leading-5 text-[#667085]">
                    {item.detail}
                  </span>

                  <span className="mt-2 inline-flex items-center gap-1.5 text-[10px] font-medium text-[#98A2B3]">
                    <Clock3 size={11} />
                    {relativeTime(item.createdAt)}
                  </span>
                </span>

                <span className="mt-2 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-[#98A2B3] opacity-0 transition-all group-hover:bg-[#EAF4F1] group-hover:text-[#397B62] group-hover:opacity-100">
                  <ArrowRight size={14} />
                </span>
              </Link>
            ))}
          </div>
        )}
      </div>

      {/* Footer */}
      {!loading && !error && items.length > 0 && (
        <div className="flex items-center justify-between gap-3 border-t border-[#E9E6E0] bg-[#FCFBF9] px-5 py-3 sm:px-6">
          <span className="text-[10px] text-[#98A2B3]">
            Showing the latest {items.length} updates
          </span>

          <Link
            href="/admin/activity"
            className="text-[10px] font-semibold text-[#397B62] transition-colors hover:text-[#0F172A]"
          >
            Activity history
          </Link>
        </div>
      )}
    </section>
  );
}
