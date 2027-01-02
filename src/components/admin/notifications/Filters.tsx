"use client";
import { RotateCcw, SlidersHorizontal } from "lucide-react";


export type NotificationTypeFilter =
  | "all"
  | "task"
  | "message"
  | "file"
  | "project"
  | "deliverable"
  | "milestone"
  | "system";

export type NotificationReadFilter = "all" | "unread" | "read";

interface NotificationFiltersProps {
  type: NotificationTypeFilter;
  readStatus: NotificationReadFilter;
  onTypeChange: (value: NotificationTypeFilter) => void;
  onReadStatusChange: (value: NotificationReadFilter) => void;
  onReset: () => void;
}

const typeOptions: {
  value: NotificationTypeFilter;
  label: string;
}[] = [
  { value: "all", label: "All types" },
  { value: "task", label: "Tasks" },
  { value: "message", label: "Messages" },
  { value: "file", label: "Files" },
  { value: "project", label: "Projects" },
  { value: "deliverable", label: "Deliverables" },
  { value: "milestone", label: "Milestones" },
  { value: "system", label: "System" },
];

const readOptions: {
  value: NotificationReadFilter;
  label: string;
}[] = [
  { value: "all", label: "All notifications" },
  { value: "unread", label: "Unread only" },
  { value: "read", label: "Read only" },
];

const selectClass =
  "h-10 w-full rounded-xl border border-[#E9E6E0] bg-[#FAF9F7] px-3.5 text-xs font-medium text-[#344054] outline-none transition-all hover:border-[#D5D0C7] focus:border-[#5FB3A2] focus:bg-white focus:ring-2 focus:ring-[#EAF4F1]";

export const NotificationFilters = ({
  type,
  readStatus,
  onTypeChange,
  onReadStatusChange,
  onReset,
}: NotificationFiltersProps) => {
  const hasActiveFilters =
    type !== "all" || readStatus !== "all";

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#EAF4F1] text-[#397F70]">
            <SlidersHorizontal size={15} />
          </span>

          <div>
            <h3 className="text-xs font-semibold text-[#0F172A]">
              Filter notifications
            </h3>
            <p className="mt-0.5 text-[11px] text-[#98A2B3]">
              Narrow down the updates you want to see.
            </p>
          </div>
        </div>

        {hasActiveFilters && (
          <button
            type="button"
            onClick={onReset}
            className="inline-flex h-8 items-center justify-center gap-1.5 rounded-lg px-2.5 text-xs font-semibold text-[#667085] transition-colors hover:bg-[#F4F2EE] hover:text-[#0F172A]"
          >
            <RotateCcw size={13} />
            Reset filters
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="space-y-2">
          <label
            htmlFor="notification-type"
            className="block text-[11px] font-semibold text-[#667085]"
          >
            Notification type
          </label>

          <select
            id="notification-type"
            value={type}
            onChange={(event) =>
              onTypeChange(
                event.target.value as NotificationTypeFilter
              )
            }
            className={selectClass}
          >
            {typeOptions.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>

        <div className="space-y-2">
          <label
            htmlFor="notification-read-status"
            className="block text-[11px] font-semibold text-[#667085]"
          >
            Read status
          </label>

          <select
            id="notification-read-status"
            value={readStatus}
            onChange={(event) =>
              onReadStatusChange(
                event.target.value as NotificationReadFilter
              )
            }
            className={selectClass}
          >
            {readOptions.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      {hasActiveFilters && (
        <div className="flex flex-wrap items-center gap-2 border-t border-[#F0EEEA] pt-3">
          <span className="text-[11px] text-[#98A2B3]">
            Active filters:
          </span>

          {type !== "all" && (
            <span className="rounded-full border border-[#D5EAE5] bg-[#EAF4F1] px-2.5 py-1 text-[10px] font-semibold capitalize text-[#397F70]">
              {type}
            </span>
          )}

          {readStatus !== "all" && (
            <span className="rounded-full border border-[#E9E6E0] bg-[#F4F2EE] px-2.5 py-1 text-[10px] font-semibold capitalize text-[#667085]">
              {readStatus}
            </span>
          )}
        </div>
      )}
    </div>
  );
};