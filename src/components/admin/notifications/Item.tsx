"use client";
import {
  Bell,
  Check,
  CheckCheck,
  CircleCheck,
  FileText,
  FolderKanban,
  MessageSquare,
  Milestone,
  MoreHorizontal,
  Settings2,
  Trash2,
  type LucideIcon,
} from "lucide-react";

export interface AdminNotification {
  _id: string;
  type:
    | "task"
    | "message"
    | "file"
    | "project"
    | "deliverable"
    | "milestone"
    | "system";
  action: string;
  title: string;
  description?: string;
  href?: string | null;
  read: boolean;
  readAt?: string | null;
  createdAt: string;
  project?: {
    _id: string;
    title: string;
  } | string | null;
  task?: {
    _id: string;
    title: string;
    status?: string;
  } | string | null;
  actor?: {
    _id: string;
    fname?: string;
    lname?: string;
    image?: string | null;
    role?: string;
  } | string | null;
}

interface NotificationItemProps {
  notification: AdminNotification;
  onOpen: (notification: AdminNotification) => void;
  onToggleRead: (notification: AdminNotification) => void;
  onDelete: (notification: AdminNotification) => void;
}

const typeIcons: Record<string, LucideIcon> = {
  task: CircleCheck,
  message: MessageSquare,
  file: FileText,
  project: FolderKanban,
  deliverable: CheckCheck,
  milestone: Milestone,
  system: Settings2,
};

const typeLabels: Record<string, string> = {
  task: "Task",
  message: "Message",
  file: "File",
  project: "Project",
  deliverable: "Deliverable",
  milestone: "Milestone",
  system: "System",
};

function formatRelativeTime(dateString: string) {
  const date = new Date(dateString);

  if (Number.isNaN(date.getTime())) return "";

  const seconds = Math.max(
    0,
    Math.floor((Date.now() - date.getTime()) / 1000)
  );

  if (seconds < 60) return "Just now";

  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes}m ago`;

  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;

  const days = Math.floor(hours / 24);
  if (days < 7) return `${days}d ago`;

  return date.toLocaleDateString(undefined, {
    day: "numeric",
    month: "short",
    year:
      date.getFullYear() !== new Date().getFullYear()
        ? "numeric"
        : undefined,
  });
}

function getActorName(
  actor: AdminNotification["actor"]
): string | null {
  if (!actor || typeof actor === "string") return null;

  return `${actor.fname ?? ""} ${actor.lname ?? ""}`.trim() || null;
}

export const NotificationItem = ({
  notification,
  onOpen,
  onToggleRead,
  onDelete,
}: NotificationItemProps) => {
  const Icon = typeIcons[notification.type] ?? Bell;
  const actorName = getActorName(notification.actor);

  return (
    <article
      className={`group relative flex items-start gap-3.5 border-b border-[#F0EEEA] px-4 py-4 transition-colors last:border-b-0 sm:px-5 ${
        notification.read
          ? "bg-white hover:bg-[#FAF9F7]"
          : "bg-[#F4F8F6] hover:bg-[#EDF5F1]"
      }`}
    >
      {!notification.read && (
        <span
          aria-hidden="true"
          className="absolute bottom-3 left-0 top-3 w-[3px] rounded-r-full bg-[#5FB3A2]"
        />
      )}

      <button
        type="button"
        onClick={() => onOpen(notification)}
        aria-label={`Open notification: ${notification.title}`}
        className="flex min-w-0 flex-1 items-start gap-3.5 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#5FB3A2]"
      >
        <span
          className={`mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border ${
            notification.read
              ? "border-[#E9E6E0] bg-white text-[#667085]"
              : "border-[#D5EAE5] bg-[#EAF4F1] text-[#397F70]"
          }`}
        >
          <Icon size={17} strokeWidth={1.8} />
        </span>

        <span className="min-w-0 flex-1">
          <span className="flex flex-wrap items-center gap-2">
            <span
              className={`text-[13px] leading-5 ${
                notification.read
                  ? "font-medium text-[#475467]"
                  : "font-semibold text-[#0F172A]"
              }`}
            >
              {notification.title}
            </span>

            {!notification.read && (
              <span
                aria-label="Unread"
                className="h-2 w-2 shrink-0 rounded-full bg-[#5FB3A2]"
              />
            )}
          </span>

          {notification.description && (
            <span className="mt-1 block text-xs leading-[1.65] text-[#667085]">
              {notification.description}
            </span>
          )}

          <span className="mt-2 flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center rounded-md border border-[#E9E6E0] bg-white px-2 py-0.5 text-[10px] font-medium text-[#667085]">
              {typeLabels[notification.type] ?? "Notification"}
            </span>

            {actorName && (
              <span className="text-[11px] text-[#98A2B3]">
                From {actorName}
              </span>
            )}
          </span>
        </span>
      </button>

      <div className="flex shrink-0 flex-col items-end gap-2 pt-0.5 sm:flex-row sm:items-center sm:gap-3">
        <time
          dateTime={notification.createdAt}
          title={new Date(notification.createdAt).toLocaleString()}
          className="whitespace-nowrap text-[10px] font-medium text-[#98A2B3]"
        >
          {formatRelativeTime(notification.createdAt)}
        </time>

        <div className="flex items-center gap-1 opacity-100 transition-opacity sm:opacity-0 sm:group-hover:opacity-100 sm:group-focus-within:opacity-100">
          <button
            type="button"
            onClick={() => onToggleRead(notification)}
            title={notification.read ? "Mark as unread" : "Mark as read"}
            aria-label={
              notification.read ? "Mark as unread" : "Mark as read"
            }
            className="flex h-8 w-8 items-center justify-center rounded-lg text-[#98A2B3] transition-colors hover:bg-[#EAF4F1] hover:text-[#397F70] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#5FB3A2]"
          >
            {notification.read ? (
              <MoreHorizontal size={16} />
            ) : (
              <Check size={16} />
            )}
          </button>

          <button
            type="button"
            onClick={() => onDelete(notification)}
            title="Delete notification"
            aria-label="Delete notification"
            className="flex h-8 w-8 items-center justify-center rounded-lg text-[#98A2B3] transition-colors hover:bg-[#F8EEEE] hover:text-[#B65B58] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B65B58]"
          >
            <Trash2 size={15} />
          </button>
        </div>
      </div>
    </article>
  );
};