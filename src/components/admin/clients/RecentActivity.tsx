"use client";
import Link from "next/link";
import { ArrowRight, Bell, CheckCircle2, FileUp, MessageCircle, Plus, RefreshCw } from "lucide-react";
import type { ClientActivity, ClientProject } from "./ClientDetailTypes";
import { formatRelativeTime } from "./ClientDetailTypes";


interface ClientRecentActivityProps {
  activities: ClientActivity[];
  loading?: boolean;
  onViewAll?: () => void;
  compact?: boolean;
}



function ActivityIcon({ activity }: { activity: ClientActivity }) {
  const action = activity.action?.toLowerCase() ?? "";

  if (activity.type === "file" || activity.type === "deliverable") {
    return <FileUp size={15} />;
  }

  if (activity.type === "message") {
    return <MessageCircle size={15} />;
  }

  if (action.includes("completed")) {
    return <CheckCircle2 size={15} />;
  }

  if (action.includes("created")) {
    return <Plus size={15} />;
  }

  if (activity.type === "task") {
    return <CheckCircle2 size={15} />;
  }

  return <Bell size={15} />;
}

export const ClientRecentActivity = ({
  activities,
  loading = false,
  onViewAll,
  compact = false,
}: ClientRecentActivityProps) => {
  const visibleActivities = compact ? activities.slice(0, 4) : activities;

  return (
    <section className="overflow-hidden rounded-2xl border border-[#E9E6E0] bg-white shadow-[0_2px_12px_rgba(15,23,42,0.025)]">
      <div className="flex items-center justify-between border-b border-[#E9E6E0] px-5 py-4">
        <div className="flex items-center gap-3">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#EAF4F1] text-[#4C9F8E]">
            <Bell size={17} strokeWidth={1.8} />
          </span>

          <div>
            <h2 className="text-sm font-semibold tracking-tight text-[#0F172A]">
              Recent activity
            </h2>
            <p className="mt-0.5 text-xs text-[#98A2B3]">
              Latest client-related updates
            </p>
          </div>
        </div>

        {onViewAll && (
          <button
            type="button"
            onClick={onViewAll}
            className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-2 text-xs font-semibold text-[#667085] transition-colors hover:bg-[#EAF4F1] hover:text-[#397F70]"
          >
            View all
            <ArrowRight size={14} />
          </button>
        )}
      </div>

      <div className="divide-y divide-[#F0EEEA] px-5">
        {loading &&
          Array.from({ length: compact ? 3 : 5 }).map((_, index) => (
            <div key={index} className="flex gap-3 py-4">
              <div className="h-10 w-10 shrink-0 animate-pulse rounded-xl bg-[#F0EEEA]" />

              <div className="flex-1 space-y-2 pt-1">
                <div className="h-3 w-3/4 animate-pulse rounded bg-[#F0EEEA]" />
                <div className="h-2.5 w-1/3 animate-pulse rounded bg-[#F4F2EE]" />
              </div>
            </div>
          ))}

        {!loading && visibleActivities.length === 0 && (
          <div className="px-3 py-12 text-center">
            <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[#F4F2EE] text-[#98A2B3]">
              <RefreshCw size={19} strokeWidth={1.6} />
            </span>

            <p className="mt-3 text-sm font-semibold text-[#344054]">
              No recent activity
            </p>

            <p className="mx-auto mt-1 max-w-[230px] text-xs leading-5 text-[#98A2B3]">
              Activity will appear here as work progresses.
            </p>
          </div>
        )}

        {!loading &&
          visibleActivities.map((activity) => {
            const content = (
              <div className="flex min-w-0 items-start gap-3 py-4">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#E9E6E0] bg-[#F8F7F4] text-[#667085]">
                  <ActivityIcon activity={activity} />
                </span>

                <div className="min-w-0 flex-1 pt-0.5">
                  <p className="text-[13px] font-medium leading-5 text-[#344054]">
                    {activity.title}
                  </p>

                  {activity.description && (
                    <p className="mt-1 truncate text-xs text-[#98A2B3]">
                      {activity.description}
                    </p>
                  )}
                </div>

                <time
                  dateTime={activity.createdAt}
                  className="shrink-0 pt-1 text-[10px] font-medium text-[#98A2B3]"
                >
                  {formatRelativeTime(activity.createdAt)}
                </time>
              </div>
            );

            return activity.href ? (
              <Link
                key={activity.id}
                href={activity.href}
                className="group -mx-2 block rounded-xl px-2 transition-colors hover:bg-[#F8F7F4]"
              >
                {content}
              </Link>
            ) : (
              <div key={activity.id}>{content}</div>
            );
          })}
      </div>
    </section>
  );
};

export type { ClientProject };