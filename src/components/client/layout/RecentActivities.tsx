"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  Activity,
  ArrowUpRight,
  Bell,
  ClipboardList,
  FileText,
  FolderKanban,
  MessageSquare,
  RefreshCw,
  Sparkles,
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";

type ActivityKind =
  | "task"
  | "file"
  | "message"
  | "project"
  | "request";

interface ActivityItem {
  id: string;
  kind: ActivityKind;
  title: string;
  description: string;
  date: string;
  href: string;
}

interface ApiResponse<T> {
  success?: boolean;
  error?: string;
  data?: T;
  tasks?: T;
  files?: T;
  messages?: T;
  projects?: T;
  requests?: T;
}

type AnyRecord = Record<string, unknown>;

const asRecord = (value: unknown): AnyRecord | null =>
  value && typeof value === "object"
    ? (value as AnyRecord)
    : null;

const asArray = (value: unknown): AnyRecord[] =>
  Array.isArray(value)
    ? value.filter(
        (item): item is AnyRecord =>
          !!item && typeof item === "object"
      )
    : [];

const getId = (value: unknown): string => {
  if (typeof value === "string") return value;

  const record = asRecord(value);
  if (!record) return "";

  if (typeof record._id === "string") return record._id;

  return "";
};

const getText = (value: unknown, fallback = ""): string =>
  typeof value === "string" && value.trim()
    ? value.trim()
    : fallback;

const getName = (value: unknown): string => {
  const record = asRecord(value);
  if (!record) return "Someone";

  const name = [
    getText(record.fname),
    getText(record.lname),
  ].filter(Boolean).join(" ");

  return name || "Someone";
};

const getProjectTitle = (value: unknown): string => {
  const project = asRecord(value);
  return getText(project?.title, "a project");
};

const getTimestamp = (value: unknown): string => {
  if (typeof value !== "string" && !(value instanceof Date)) {
    return new Date(0).toISOString();
  }

  const date = new Date(value);

  return Number.isNaN(date.getTime())
    ? new Date(0).toISOString()
    : date.toISOString();
};

const isUpdated = (record: AnyRecord): boolean => {
  const created = new Date(String(record.createdAt ?? "")).getTime();
  const updated = new Date(String(record.updatedAt ?? "")).getTime();

  return (
    Number.isFinite(created) &&
    Number.isFinite(updated) &&
    updated - created > 60_000
  );
};

const relativeTime = (value: string): string => {
  const timestamp = new Date(value).getTime();

  if (!Number.isFinite(timestamp) || timestamp === 0) {
    return "Date unavailable";
  }

  const diff = Math.max(0, Date.now() - timestamp);
  const minutes = Math.floor(diff / 60_000);

  if (minutes < 1) return "Just now";
  if (minutes < 60) return `${minutes}m ago`;

  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;

  const days = Math.floor(hours / 24);
  if (days < 7) return `${days}d ago`;

  return new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "short",
    year:
      new Date(value).getFullYear() !== new Date().getFullYear()
        ? "numeric"
        : undefined,
  }).format(new Date(value));
};

const activityConfig: Record<
  ActivityKind,
  {
    icon: typeof Activity;
    iconClass: string;
    markerClass: string;
  }
> = {
  task: {
    icon: ClipboardList,
    iconClass: "bg-[#F8F2E9] text-[#A47736]",
    markerClass: "bg-[#C18C43]",
  },
  file: {
    icon: FileText,
    iconClass: "bg-[#F1EFF8] text-[#8171A6]",
    markerClass: "bg-[#9181B6]",
  },
  message: {
    icon: MessageSquare,
    iconClass: "bg-[#EEF2F8] text-[#637895]",
    markerClass: "bg-[#7187A8]",
  },
  project: {
    icon: FolderKanban,
    iconClass: "bg-[#EDF5F1] text-[#568F83]",
    markerClass: "bg-[#568F83]",
  },
  request: {
    icon: Sparkles,
    iconClass: "bg-[#F9EEEE] text-[#AC6262]",
    markerClass: "bg-[#BD7373]",
  },
};

async function fetchJson<T>(
  url: string,
  signal?: AbortSignal
): Promise<T> {
  const response = await fetch(url, {
    method: "GET",
    credentials: "include",
    cache: "no-store",
    signal,
  });

  if (!response.ok) {
    throw new Error(`Request failed: ${response.status}`);
  }

  return (await response.json()) as T;
}

function extractArray(
  response: unknown,
  keys: string[]
): AnyRecord[] {
  const record = asRecord(response);
  if (!record) return [];

  for (const key of keys) {
    if (Array.isArray(record[key])) {
      return asArray(record[key]);
    }
  }

  return [];
}

function buildTaskActivities(records: AnyRecord[]): ActivityItem[] {
  return records
    .filter((task) => getId(task))
    .map((task) => {
      const updated = isUpdated(task);
      const title = getText(task.title, "Untitled task");

      return {
        id: `task-${getId(task)}`,
        kind: "task",
        title: updated ? "Task updated" : "Task created",
        description: `${title} · ${getProjectTitle(task.project)}`,
        date: getTimestamp(updated ? task.updatedAt : task.createdAt),
        href: "/client/tasks",
      };
    });
}

function buildFileActivities(records: AnyRecord[]): ActivityItem[] {
  return records
    .filter((file) => getId(file))
    .map((file) => {
      const name = getText(
        file.name,
        getText(file.originalName, "a file")
      );

      const category = getText(file.category);

      return {
        id: `file-${getId(file)}`,
        kind: "file",
        title:
          category === "brand-asset"
            ? "Brand asset uploaded"
            : category === "deliverable"
              ? "Deliverable uploaded"
              : "File uploaded",
        description: `${name} · ${getProjectTitle(file.project)}`,
        date: getTimestamp(file.createdAt),
        href: "/client/files",
      };
    });
}

function buildMessageActivities(
  records: AnyRecord[],
  currentUserId: string
): ActivityItem[] {
  return records
    .filter((message) => getId(message))
    .map((message) => {
      const senderId = getId(message.sender);
      const sender = getName(message.sender);
      const content = getText(message.content, "New message");

      return {
        id: `message-${getId(message)}`,
        kind: "message",
        title:
          currentUserId && senderId === currentUserId
            ? "Message sent"
            : `Message from ${sender}`,
        description: `${content.slice(0, 90)}${content.length > 90 ? "…" : ""} · ${getProjectTitle(message.project)}`,
        date: getTimestamp(message.createdAt),
        href: "/client/messages",
      };
    });
}

function buildProjectActivities(records: AnyRecord[]): ActivityItem[] {
  return records
    .filter((project) => getId(project))
    .map((project) => {
      const updated = isUpdated(project);

      return {
        id: `project-${getId(project)}-${updated ? "updated" : "created"}`,
        kind: "project",
        title: updated ? "Project updated" : "Project added",
        description: getText(project.title, "Untitled project"),
        date: getTimestamp(updated ? project.updatedAt : project.createdAt),
        href: "/client/projects",
      };
    });
}

function buildRequestActivities(records: AnyRecord[]): ActivityItem[] {
  return records
    .filter((request) => getId(request))
    .map((request) => ({
      id: `request-${getId(request)}`,
      kind: "request",
      title: "Project request received",
      description: `${getText(request.title, "New project request")} · ${getName(request.requester)}`,
      date: getTimestamp(request.createdAt),
      href: "/admin/project-requests",
    }));
}

export function RecentActivity() {
  const { user } = useAuth();
  const [activities, setActivities] = useState<ActivityItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");
  const requestRef = useRef<AbortController | null>(null);
  const userId = user?._id ? String(user._id) : "";
  const role = user?.role;

  const fetchActivities = useCallback(
    async (silent = false) => {
      requestRef.current?.abort();
      const controller = new AbortController();
      requestRef.current = controller;

      if (silent) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }

      setError("");

      try {
        const endpoints = [
          "/api/tasks?limit=30",
          "/api/files?limit=30",
          "/api/messages?limit=30",
          "/api/projects",
          ...(role === "admin" ? ["/api/project-request"] : []),
        ];

        const results = await Promise.allSettled(
          endpoints.map((url) =>
            fetchJson<ApiResponse<unknown>>(url, controller.signal)
          )
        );

        if (controller.signal.aborted) return;

        const rejectedCount = results.filter(
          (result) => result.status === "rejected"
        ).length;

        const getResult = (index: number): unknown => {
          const result = results[index];

          return result?.status === "fulfilled"
            ? result.value
            : null;
        };

        const taskResponse = getResult(0);
        const fileResponse = getResult(1);
        const messageResponse = getResult(2);
        const projectResponse = getResult(3);
        const requestResponse =
          role === "admin" ? getResult(4) : null;

        const tasks = extractArray(taskResponse, ["tasks", "data"]);
        const files = extractArray(fileResponse, ["files", "data"]);
        const messages = extractArray(messageResponse, ["messages", "data"]);
        const projects = extractArray(projectResponse, ["projects", "data"]);
        const requests = extractArray(requestResponse, ["requests", "data"]);

        const merged = [
          ...buildTaskActivities(tasks),
          ...buildFileActivities(files),
          ...buildMessageActivities(messages, userId),
          ...buildProjectActivities(projects),
          ...buildRequestActivities(requests),
        ]
          .sort(
            (a, b) =>
              new Date(b.date).getTime() -
              new Date(a.date).getTime()
          )
          .slice(0, 8);

        setActivities(merged);

        if (rejectedCount === results.length) {
          throw new Error("Unable to load recent activity.");
        }

        if (rejectedCount > 0) {
          setError(
            "Some activity sources could not be loaded. The available updates are shown below."
          );
        }
      } catch (fetchError) {
        if (
          fetchError instanceof Error &&
          fetchError.name === "AbortError"
        ) return;

        console.error("FETCH RECENT ACTIVITY ERROR:", fetchError);

        if (!controller.signal.aborted) {
          setError(
            fetchError instanceof Error
              ? fetchError.message
              : "We couldn't refresh recent activity."
          );
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
          setRefreshing(false);
        }
      }
    },
    [role, userId]
  );

  useEffect(() => {
    void fetchActivities();

    const onFocus = () => {
      if (document.visibilityState === "visible") {
        void fetchActivities(true);
      }
    };

    const onVisibilityChange = () => {
      if (document.visibilityState === "visible") {
        void fetchActivities(true);
      }
    };

    window.addEventListener("focus", onFocus);
    document.addEventListener("visibilitychange", onVisibilityChange);

    return () => {
      requestRef.current?.abort();
      window.removeEventListener("focus", onFocus);
      document.removeEventListener(
        "visibilitychange",
        onVisibilityChange
      );
    };
  }, [fetchActivities]);

  return (
    <section aria-labelledby="recent-activity-title">
      <div className="mb-5 flex items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#F0F5F2] text-[#568F83]">
              <Activity size={16} strokeWidth={1.7} />
            </div>

            <h2
              id="recent-activity-title"
              className="text-[13px] font-semibold tracking-[-0.02em] text-[#202B3D]"
            >
              Recent activity
            </h2>
          </div>

          <p className="mt-2 pl-10 text-[10px] text-[#9299A2]">
            The latest updates across your workspace.
          </p>
        </div>

        <button
          type="button"
          onClick={() => void fetchActivities(true)}
          disabled={loading || refreshing}
          aria-label="Refresh recent activity"
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[#EAE9E5] text-[#87918D] transition hover:border-[#D7E5DE] hover:bg-[#F5F8F5] hover:text-[#568F83] disabled:cursor-not-allowed disabled:opacity-50"
        >
          <RefreshCw
            size={14}
            className={refreshing ? "animate-spin" : ""}
          />
        </button>
      </div>

      {loading ? (
        <div className="flex min-h-48 flex-col justify-center gap-5">
          {[1, 2, 3].map((item) => (
            <div key={item} className="flex items-center gap-3">
              <div className="h-9 w-9 animate-pulse rounded-xl bg-[#F0EFEC]" />

              <div className="flex-1">
                <div className="h-2.5 w-2/5 animate-pulse rounded bg-[#F0EFEC]" />
                <div className="mt-2 h-2 w-3/5 animate-pulse rounded bg-[#F5F4F1]" />
              </div>
            </div>
          ))}
        </div>
      ) : activities.length === 0 ? (
        <div className="flex min-h-48 flex-col items-center justify-center rounded-xl border border-dashed border-[#E7E6E1] px-5 text-center">
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#F0F5F2] text-[#568F83]">
            <Bell size={19} strokeWidth={1.6} />
          </div>

          <p className="mt-3 text-[12px] font-semibold text-[#28364A]">
            No activity yet
          </p>

          <p className="mt-1 max-w-xs text-[10px] leading-5 text-[#9299A2]">
            Project updates, tasks, messages, and uploaded files will appear here.
          </p>

          {error && (
            <button
              type="button"
              onClick={() => void fetchActivities()}
              className="mt-3 text-[10px] font-semibold text-[#568F83] hover:underline"
            >
              Try again
            </button>
          )}
        </div>
      ) : (
        <>
          {error && (
            <p className="mb-3 rounded-lg bg-[#FAF3E8] px-3 py-2 text-[10px] leading-5 text-[#96713E]">
              {error}
            </p>
          )}

          <div className="divide-y divide-[#F0EFEC]">
            {activities.map((item) => {
              const config = activityConfig[item.kind];
              const Icon = config.icon;

              return (
                <Link
                  key={item.id}
                  href={item.href}
                  className="group flex gap-3 py-4 first:pt-0 last:pb-0"
                >
                  <div
                    className={`mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${config.iconClass}`}
                  >
                    <Icon size={15} strokeWidth={1.7} />
                  </div>

                  <div className="min-w-0 flex-1">
                    <div className="flex items-start justify-between gap-3">
                      <p className="text-[11px] font-semibold leading-5 text-[#28364A] transition-colors group-hover:text-[#568F83]">
                        {item.title}
                      </p>

                      <span className="shrink-0 pt-0.5 text-[9px] tabular-nums text-[#A0A7AE]">
                        {relativeTime(item.date)}
                      </span>
                    </div>

                    <p className="mt-1 line-clamp-2 break-words text-[10px] leading-[1.7] text-[#89919D]">
                      {item.description}
                    </p>
                  </div>

                  <ArrowUpRight
                    size={14}
                    className="mt-1 shrink-0 text-[#B1B8B5] opacity-0 transition-all group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-[#568F83] group-hover:opacity-100"
                  />
                </Link>
              );
            })}
          </div>
        </>
      )}

      {!loading && activities.length > 0 && (
        <div className="mt-5 border-t border-[#F0EFEC] pt-4">
          <Link
            href="/client/notifications"
            className="inline-flex items-center gap-1.5 text-[10px] font-semibold text-[#568F83] transition hover:text-[#3F7569]"
          >
            View all updates
            <ArrowUpRight size={13} />
          </Link>
        </div>
      )}
    </section>
  );
}
