
"use client";

import { motion } from "framer-motion";
import {
  CalendarDays,
  Check,
  Clock3,
  FolderKanban,
  LoaderCircle,
} from "lucide-react";
import type { ClientTask, TaskStatus } from "./index";

interface TaskRowProps {
  task: ClientTask;
  updating: boolean;
  onStatusChange: (taskId: string, status: TaskStatus) => void;
}

const statuses: TaskStatus[] = [
  "Pending",
  "In Progress",
  "Completed",
  "On Hold",
  "Cancelled",
];

const formatDate = (value?: string) => {
  if (!value) return "No due date";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return value;

  return new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(date);
};

const getDueState = (value?: string, completed?: boolean) => {
  if (completed || !value) return "neutral";

  const due = new Date(value);
  if (Number.isNaN(due.getTime())) return "neutral";

  const today = new Date();
  today.setHours(0, 0, 0, 0);
  due.setHours(0, 0, 0, 0);

  if (due < today) return "overdue";
  if (due.getTime() === today.getTime()) return "today";

  return "upcoming";
};

const statusStyles: Record<TaskStatus, string> = {
  Pending: "bg-[#F8F2E7] text-[#A77B32]",
  "In Progress": "bg-[#EAF1FB] text-[#426AAB]",
  Completed: "bg-[#EDF5F0] text-[#397B62]",
  "On Hold": "bg-[#F1EFF8] text-[#7663A5]",
  Cancelled: "bg-[#F8EEEE] text-[#A34E4B]",
};

export const TaskRow = ({
  task,
  updating,
  onStatusChange,
}: TaskRowProps) => {
  const completed = task.status === "Completed";
  const dueState = getDueState(task.dueDate, completed);

  const dueStyles = {
    neutral: "text-[#98A2B3]",
    upcoming: "text-[#667085]",
    today: "text-[#A77B32]",
    overdue: "text-[#B65B58]",
  };

  return (
    <motion.article
      initial={{ opacity: 0, y: 5 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -5 }}
      transition={{
        duration: 0.22,
        ease: [0.22, 1, 0.36, 1],
      }}
      className="group flex items-start gap-3.5 px-4 py-4 transition-colors hover:bg-[#F9F8F6] sm:gap-4 sm:px-6"
    >
      <div
        className={[
          "mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-lg border transition-colors",
          completed
            ? "border-[#5FB3A2] bg-[#5FB3A2] text-white"
            : "border-[#D9D6CF] bg-white text-transparent",
        ].join(" ")}
        aria-label={completed ? "Completed task" : "Task not completed"}
      >
        {completed && <Check size={14} strokeWidth={2.5} />}
      </div>

      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2">
          <h3
            className={[
              "min-w-0 break-words text-sm font-semibold leading-5 transition-colors",
              completed
                ? "text-[#98A2B3] line-through decoration-[#C9C6BF]"
                : "text-[#0F172A]",
            ].join(" ")}
          >
            {task.title}
          </h3>

          {completed && (
            <span className="inline-flex items-center rounded-full bg-[#EDF5F0] px-2 py-0.5 text-[10px] font-semibold text-[#397B62]">
              Done
            </span>
          )}
        </div>

        {task.description && (
          <p className="mt-1.5 line-clamp-2 text-xs leading-5 text-[#667085]">
            {task.description}
          </p>
        )}

        <div className="mt-2.5 flex flex-wrap items-center gap-x-4 gap-y-2">
          <span className="inline-flex items-center gap-1.5 text-xs text-[#667085]">
            <FolderKanban size={13} className="shrink-0 text-[#98A2B3]" />
            <span className="truncate">{task.projectName}</span>
          </span>

          <span
            className={[
              "inline-flex items-center gap-1.5 text-xs",
              dueStyles[dueState],
            ].join(" ")}
          >
            {dueState === "overdue" ? (
              <Clock3 size={13} />
            ) : (
              <CalendarDays size={13} />
            )}

            {task.dueDate
              ? dueState === "overdue"
                ? `Overdue · ${formatDate(task.dueDate)}`
                : dueState === "today"
                  ? "Due today"
                  : `Due ${formatDate(task.dueDate)}`
              : "No due date"}
          </span>
        </div>
      </div>

      <div className="mt-0.5 flex shrink-0 items-center gap-1.5">
        {updating && (
          <LoaderCircle
            size={13}
            className="animate-spin text-[#5FB3A2]"
            aria-label="Updating status"
          />
        )}

        <label className="sr-only" htmlFor={`task-status-${task.id}`}>
          Update status for {task.title}
        </label>

        <select
          id={`task-status-${task.id}`}
          value={task.status}
          disabled={updating}
          onChange={(event) =>
            onStatusChange(task.id, event.target.value as TaskStatus)
          }
          className={[
            "max-w-[125px] cursor-pointer appearance-none rounded-full border-0 px-2.5 py-1.5 text-[10px] font-semibold outline-none transition sm:max-w-none sm:px-3 sm:text-[11px]",
            statusStyles[task.status],
            "focus-visible:ring-2 focus-visible:ring-[#5FB3A2] focus-visible:ring-offset-2",
            "disabled:cursor-wait disabled:opacity-60",
          ].join(" ")}
        >
          {statuses.map((status) => (
            <option key={status} value={status}>
              {status}
            </option>
          ))}
        </select>
      </div>
    </motion.article>
  );
};
