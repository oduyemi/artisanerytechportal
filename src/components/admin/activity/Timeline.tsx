"use client";

import {
  Activity,
  Bell,
  BriefcaseBusiness,
  CheckCircle2,
  FileText,
  FolderOpen,
  ListTodo,
  LoaderCircle,
  MessageSquare,
  Milestone,
  Upload,
  ArrowUpRight,
  Clock3,
  Layers3,
} from "lucide-react";

export interface ActivityItem {
  _id: string;
  type: string;
  action: string;
  title: string;
  description?: string;
  href?: string | null;
  createdAt: string;
  actor?: {
    _id: string;
    fname: string;
    lname: string;
    image?: string | null;
    role?: string;
  } | null;
  project?: {
    _id: string;
    title: string;
  } | null;
  task?: {
    _id: string;
    title: string;
  } | null;
}

function getActivityStyle(activity: ActivityItem) {
  if (activity.type === "message") {
    return {
      Icon: MessageSquare,
      icon: "bg-[#EEF3F6] text-[#587F9B] border-[#DCE7ED]",
      dot: "bg-[#587F9B]",
      label: "Message",
    };
  }

  if (activity.type === "task") {
    return activity.action === "completed"
      ? {
          Icon: CheckCircle2,
          icon: "bg-[#EDF5F0] text-[#397B62] border-[#D9E9DE]",
          dot: "bg-[#397B62]",
          label: "Task completed",
        }
      : {
          Icon: ListTodo,
          icon: "bg-[#F8F2E7] text-[#A77B32] border-[#EEE3CA]",
          dot: "bg-[#A77B32]",
          label: "Task",
        };
  }

  if (activity.type === "file") {
    return {
      Icon: Upload,
      icon: "bg-[#F1EFF8] text-[#7665A2] border-[#E5E0F1]",
      dot: "bg-[#8876B3]",
      label: "File",
    };
  }

  if (activity.type === "deliverable") {
    return {
      Icon: FileText,
      icon: "bg-[#EEF3F6] text-[#587F9B] border-[#DCE7ED]",
      dot: "bg-[#587F9B]",
      label: "Deliverable",
    };
  }

  if (activity.type === "project") {
    return {
      Icon: BriefcaseBusiness,
      icon: "bg-[#EAF4F1] text-[#438F80] border-[#D7E9E2]",
      dot: "bg-[#5FB3A2]",
      label: "Project",
    };
  }

  if (activity.type === "milestone") {
    return {
      Icon: Milestone,
      icon: "bg-[#F8F2E7] text-[#A77B32] border-[#EEE3CA]",
      dot: "bg-[#A77B32]",
      label: "Milestone",
    };
  }

  if (activity.type === "system") {
    return {
      Icon: Bell,
      icon: "bg-[#F4F2EE] text-[#667085] border-[#E9E6E0]",
      dot: "bg-[#98A2B3]",
      label: "System",
    };
  }

  return {
    Icon: FolderOpen,
    icon: "bg-[#F4F2EE] text-[#667085] border-[#E9E6E0]",
    dot: "bg-[#98A2B3]",
    label: "Workspace",
  };
}

function formatTime(value: string) {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "";

  return date.toLocaleTimeString(undefined, {
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  });
}

function getDateLabel(value: string) {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "Earlier";

  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const yesterday = new Date(today);
  yesterday.setDate(yesterday.getDate() - 1);

  const eventDay = new Date(
    date.getFullYear(),
    date.getMonth(),
    date.getDate()
  );

  if (eventDay.getTime() === today.getTime()) return "Today";
  if (eventDay.getTime() === yesterday.getTime()) return "Yesterday";

  return date.toLocaleDateString(undefined, {
    weekday: "long",
    month: "short",
    day: "numeric",
    year: date.getFullYear() === now.getFullYear() ? undefined : "numeric",
  });
}

function getActorName(activity: ActivityItem) {
  if (!activity.actor) return "Workspace";

  const name = [activity.actor.fname, activity.actor.lname]
    .filter(Boolean)
    .join(" ")
    .trim();

  return name || "Workspace member";
}

function getInitials(activity: ActivityItem) {
  const actor = activity.actor;

  if (!actor) return "WS";

  const first = actor.fname?.trim().charAt(0) ?? "";
  const last = actor.lname?.trim().charAt(0) ?? "";

  return `${first}${last}`.toUpperCase() || "WS";
}

function formatDate(value: string) {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "";

  return date.toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
  });
}

function ActivityLoading() {
  return (
    <div
      role="status"
      aria-live="polite"
      className="flex min-h-64 flex-col items-center justify-center rounded-2xl border border-[#E9E6E0] bg-[#FAF9F7] px-5 py-12 text-center"
    >
      <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-[#E9E6E0] bg-white text-[#5FB3A2]">
        <LoaderCircle size={19} className="animate-spin" />
      </div>

      <p className="mt-4 text-[13px] font-semibold text-[#0F172A]">
        Loading activity
      </p>
      <p className="mt-1 text-[11px] text-[#98A2B3]">
        Gathering the latest workspace updates...
      </p>

      <div className="mt-7 w-full max-w-lg space-y-3">
        {[1, 2, 3].map((item) => (
          <div
            key={item}
            className="flex animate-pulse items-center gap-3 rounded-xl border border-[#E9E6E0] bg-white p-4"
          >
            <div className="h-9 w-9 shrink-0 rounded-xl bg-[#F1F3F1]" />
            <div className="min-w-0 flex-1 space-y-2">
              <div className="h-2.5 w-3/5 rounded-full bg-[#F1F3F1]" />
              <div className="h-2 w-2/5 rounded-full bg-[#F1F3F1]" />
            </div>
            <div className="h-2 w-10 rounded-full bg-[#F1F3F1]" />
          </div>
        ))}
      </div>
    </div>
  );
}

function ActivityEmptyState() {
  return (
    <div className="flex min-h-64 flex-col items-center justify-center rounded-2xl border border-dashed border-[#DEDCD5] bg-[#FAF9F7] px-5 py-12 text-center">
      <div className="flex h-14 w-14 items-center justify-center rounded-2xl border border-[#E9E6E0] bg-white text-[#98A2B3]">
        <Activity size={23} strokeWidth={1.5} />
      </div>

      <h3 className="mt-4 text-[13px] font-semibold text-[#0F172A]">
        No activity yet
      </h3>

      <p className="mt-2 max-w-xs text-[11px] leading-6 text-[#667085]">
        Workspace updates will appear here as tasks progress, files are shared,
        and projects move forward.
      </p>
    </div>
  );
}

export const ActivityTimeline = ({
  activities,
  loading,
}: {
  activities: ActivityItem[];
  loading: boolean;
}) => {
  if (loading) return <ActivityLoading />;

  if (activities.length === 0) return <ActivityEmptyState />;

  const groups = activities.reduce<Record<string, ActivityItem[]>>(
    (result, activity) => {
      const label = getDateLabel(activity.createdAt);
      (result[label] ??= []).push(activity);
      return result;
    },
    {}
  );

  return (
    <div className="space-y-9">
      {Object.entries(groups).map(([dateLabel, items]) => (
        <section key={dateLabel} aria-label={`${dateLabel} activity`}>
          {/* Date heading */}
          <div className="mb-4 flex items-center gap-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[#E9E6E0] bg-[#F8F7F4] text-[#667085]">
              <CalendarDaysIcon />
            </div>

            <div className="min-w-0">
              <h2 className="text-[12px] font-semibold text-[#0F172A]">
                {dateLabel}
              </h2>
              <p className="mt-0.5 text-[10px] text-[#98A2B3]">
                {items.length} {items.length === 1 ? "event" : "events"}
              </p>
            </div>

            <div className="h-px flex-1 bg-[#E9E6E0]" />
          </div>

          {/* Events */}
          <div className="relative ml-[17px] border-l border-[#E9E6E0] pl-5 sm:ml-[18px] sm:pl-7">
            <div className="space-y-2">
              {items.map((item) => {
                const style = getActivityStyle(item);
                const Icon = style.Icon;
                const actorName = getActorName(item);
                const isLinked = Boolean(item.href);

                const content = (
                  <div className="flex min-w-0 items-start gap-3 sm:gap-4">
                    {/* Event icon */}
                    <div
                      className={`relative z-10 -ml-[42px] mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border ring-[5px] ring-white transition duration-200 sm:-ml-[51px] sm:h-9 sm:w-9 ${style.icon}`}
                    >
                      <Icon size={15} strokeWidth={1.8} />
                    </div>

                    {/* Event information */}
                    <div className="min-w-0 flex-1 pb-0.5">
                      <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1.5">
                        <p className="break-words text-[12px] font-semibold leading-5 text-[#0F172A] sm:text-[13px]">
                          {item.title}
                        </p>

                        <span className="inline-flex items-center gap-1.5 rounded-md border border-[#E9E6E0] bg-[#F8F7F4] px-2 py-1 text-[9px] font-semibold text-[#667085]">
                          <span
                            className={`h-1.5 w-1.5 rounded-full ${style.dot}`}
                          />
                          {style.label}
                        </span>
                      </div>

                      {item.description && (
                        <p className="mt-1.5 max-w-3xl break-words text-[11px] leading-[1.7] text-[#667085]">
                          {item.description}
                        </p>
                      )}

                      {/* Event metadata */}
                      <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-2">
                        <div className="inline-flex min-w-0 items-center gap-2">
                          {item.actor?.image ? (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img
                              src={item.actor.image}
                              alt=""
                              loading="lazy"
                              className="h-6 w-6 shrink-0 rounded-full border border-[#E9E6E0] object-cover"
                            />
                          ) : (
                            <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-[#E9E6E0] bg-[#F8F7F4] text-[9px] font-semibold text-[#667085]">
                              {getInitials(item)}
                            </span>
                          )}

                          <span className="max-w-40 truncate text-[10px] font-medium text-[#667085]">
                            {actorName}
                          </span>
                        </div>

                        {item.project?.title && (
                          <span className="inline-flex max-w-full items-center gap-1.5 rounded-lg border border-[#E9E6E0] bg-[#FAF9F7] px-2 py-1 text-[9px] font-medium text-[#667085]">
                            <BriefcaseBusiness
                              size={11}
                              className="shrink-0 text-[#98A2B3]"
                            />
                            <span className="max-w-44 truncate">
                              {item.project.title}
                            </span>
                          </span>
                        )}

                        {item.task?.title && (
                          <span className="inline-flex max-w-full items-center gap-1.5 rounded-lg border border-[#E9E6E0] bg-[#FAF9F7] px-2 py-1 text-[9px] font-medium text-[#667085]">
                            <ListTodo
                              size={11}
                              className="shrink-0 text-[#98A2B3]"
                            />
                            <span className="max-w-44 truncate">
                              {item.task.title}
                            </span>
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Timestamp */}
                    <div className="flex shrink-0 flex-col items-end gap-1 pt-1">
                      <time
                        dateTime={item.createdAt}
                        className="text-[10px] font-semibold tabular-nums text-[#667085]"
                      >
                        {formatTime(item.createdAt)}
                      </time>

                      <span className="hidden text-[9px] text-[#98A2B3] sm:block">
                        {formatDate(item.createdAt)}
                      </span>

                      {isLinked && (
                        <ArrowUpRight
                          size={14}
                          aria-hidden="true"
                          className="mt-1 text-[#B8C0C9] transition-colors group-hover:text-[#438F80]"
                        />
                      )}
                    </div>
                  </div>
                );

                return (
                  <article key={item._id} className="relative">
                    {item.href ? (
                      <a
                        href={item.href}
                        aria-label={`${item.title} — view details`}
                        className="group block rounded-xl border border-transparent px-3 py-3 transition duration-200 hover:border-[#E9E6E0] hover:bg-[#FAF9F7] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#5FB3A2] focus-visible:ring-offset-2 sm:px-4 sm:py-4"
                      >
                        {content}
                      </a>
                    ) : (
                      <div className="rounded-xl border border-transparent px-3 py-3 sm:px-4 sm:py-4">
                        {content}
                      </div>
                    )}
                  </article>
                );
              })}
            </div>
          </div>
        </section>
      ))}
    </div>
  );
};

function CalendarDaysIcon() {
  return <Clock3 size={15} strokeWidth={1.7} />;
}