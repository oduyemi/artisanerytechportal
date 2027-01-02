"use client";
import { Bell, ChevronLeft, ChevronRight, LoaderCircle, RefreshCw } from "lucide-react";
import { NotificationItem, type AdminNotification } from "./Item";


interface NotificationListProps {
  notifications: AdminNotification[];
  loading: boolean;
  error: string;
  page: number;
  totalPages: number;
  total: number;
  onOpen: (notification: AdminNotification) => void;
  onToggleRead: (notification: AdminNotification) => void;
  onDelete: (notification: AdminNotification) => void;
  onPageChange: (page: number) => void;
  onRetry: () => void;
}

export const NotificationList = ({
  notifications,
  loading,
  error,
  page,
  totalPages,
  total,
  onOpen,
  onToggleRead,
  onDelete,
  onPageChange,
  onRetry,
}: NotificationListProps) => {
  const start = total === 0 ? 0 : (page - 1) * 20 + 1;
  const end = Math.min(page * 20, total);

  return (
    <section className="overflow-hidden rounded-2xl border border-[#E9E6E0] bg-white shadow-[0_2px_14px_rgba(15,23,42,0.025)]">
      {/* List heading */}
      <div className="flex flex-col gap-3 border-b border-[#E9E6E0] px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#F4F2EE] text-[#667085]">
            <Bell size={17} strokeWidth={1.8} />
          </span>

          <div>
            <h2 className="text-sm font-semibold tracking-tight text-[#0F172A]">
              Notification activity
            </h2>

            <p className="mt-0.5 text-xs text-[#98A2B3]">
              Updates and activity from your workspace
            </p>
          </div>
        </div>

        <span className="inline-flex w-fit items-center gap-2 rounded-full border border-[#E9E6E0] bg-[#FAF9F7] px-3 py-1.5 text-[11px] font-medium tabular-nums text-[#667085]">
          <span className="h-1.5 w-1.5 rounded-full bg-[#5FB3A2]" />
          {loading ? "Updating..." : `${total} total`}
        </span>
      </div>

      {/* Error state */}
      {error ? (
        <div className="flex flex-col items-center justify-center px-5 py-16 text-center">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-[#E8C9C7] bg-[#F8EEEE] text-[#B65B58]">
            <Bell size={19} />
          </div>

          <h3 className="mt-4 text-sm font-semibold text-[#0F172A]">
            Could not load notifications
          </h3>

          <p className="mt-1 max-w-sm text-xs leading-5 text-[#667085]">
            {error}
          </p>

          <button
            type="button"
            onClick={onRetry}
            className="mt-5 inline-flex h-10 items-center gap-2 rounded-xl bg-[#0F172A] px-4 text-xs font-semibold text-white transition-colors hover:bg-[#1B2A48] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#5FB3A2] focus-visible:ring-offset-2"
          >
            <RefreshCw size={14} />
            Try again
          </button>
        </div>
      ) : loading ? (
        /* Loading state */
        <div className="divide-y divide-[#F0EEEA]">
          {Array.from({ length: 6 }).map((_, index) => (
            <div
              key={index}
              className="flex animate-pulse items-start gap-3.5 px-5 py-4"
            >
              <div className="h-10 w-10 shrink-0 rounded-xl bg-[#F0EEEA]" />

              <div className="min-w-0 flex-1 space-y-2.5 pt-1">
                <div className="h-3 w-2/5 rounded bg-[#F0EEEA]" />
                <div className="h-2.5 w-4/5 rounded bg-[#F4F2EE]" />
                <div className="h-2 w-1/4 rounded bg-[#F4F2EE]" />
              </div>

              <div className="h-2.5 w-12 rounded bg-[#F0EEEA]" />
            </div>
          ))}
        </div>
      ) : notifications.length === 0 ? (
        /* Empty state */
        <div className="flex flex-col items-center justify-center px-5 py-16 text-center">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl border border-[#E9E6E0] bg-[#F8F7F4] text-[#98A2B3]">
            <Bell size={22} strokeWidth={1.5} />
          </div>

          <h3 className="mt-4 text-sm font-semibold text-[#0F172A]">
            You&apos;re all caught up
          </h3>

          <p className="mt-1 max-w-xs text-xs leading-5 text-[#667085]">
            There are no notifications matching your current filters.
            New workspace updates will appear here.
          </p>
        </div>
      ) : (
        <>
          {/* Notification rows */}
          <div>
            {notifications.map((notification) => (
              <NotificationItem
                key={notification._id}
                notification={notification}
                onOpen={onOpen}
                onToggleRead={onToggleRead}
                onDelete={onDelete}
              />
            ))}
          </div>

          {/* Pagination */}
          <div className="flex flex-col gap-3 border-t border-[#E9E6E0] bg-[#FAF9F7] px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-xs text-[#667085]">
              Showing{" "}
              <span className="font-semibold tabular-nums text-[#0F172A]">
                {start}–{end}
              </span>{" "}
              of{" "}
              <span className="font-semibold tabular-nums text-[#0F172A]">
                {total}
              </span>{" "}
              notifications
            </p>

            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={page <= 1}
                onClick={() => onPageChange(page - 1)}
                aria-label="Previous page"
                className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#E9E6E0] bg-white text-[#667085] transition-all hover:border-[#B8D9D1] hover:bg-[#EAF4F1] hover:text-[#397F70] disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:border-[#E9E6E0] disabled:hover:bg-white disabled:hover:text-[#667085]"
              >
                <ChevronLeft size={16} />
              </button>

              <span className="min-w-[90px] text-center text-xs font-medium tabular-nums text-[#667085]">
                Page{" "}
                <span className="font-semibold text-[#0F172A]">
                  {page}
                </span>{" "}
                of {Math.max(1, totalPages)}
              </span>

              <button
                type="button"
                disabled={page >= totalPages}
                onClick={() => onPageChange(page + 1)}
                aria-label="Next page"
                className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#E9E6E0] bg-white text-[#667085] transition-all hover:border-[#B8D9D1] hover:bg-[#EAF4F1] hover:text-[#397F70] disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:border-[#E9E6E0] disabled:hover:bg-white disabled:hover:text-[#667085]"
              >
                <ChevronRight size={16} />
              </button>
            </div>
          </div>
        </>
      )}

      {/* Background refresh indicator */}
      {loading && (
        <div className="flex items-center justify-center gap-2 border-t border-[#E9E6E0] bg-[#FAF9F7] py-2.5 text-[11px] font-medium text-[#98A2B3]">
          <LoaderCircle size={13} className="animate-spin text-[#5FB3A2]" />
          Updating notifications
        </div>
      )}
    </section>
  );
};