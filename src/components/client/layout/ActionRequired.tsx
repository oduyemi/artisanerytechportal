"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  AlertCircle,
  ArrowUpRight,
  CalendarDays,
  CheckCircle2,
  CircleAlert,
  ClipboardCheck,
  FolderKanban,
  RefreshCw,
} from "lucide-react";

interface ActionTask {
  _id: string;
  title: string;
  status:
    | "Pending"
    | "In Progress"
    | "Completed"
    | "On Hold"
    | "Cancelled";
  priority: "Low" | "Medium" | "High" | "Urgent";
  dueDate?: string | null;
  project?: {
    _id: string;
    title: string;
  } | null;
}

const priorityStyles = {
  Low: "bg-[#F1F3F2] text-[#78847F]",
  Medium: "bg-[#F0F3F8] text-[#637895]",
  High: "bg-[#FBF2E8] text-[#A47736]",
  Urgent: "bg-[#F9EEEE] text-[#AC6262]",
};

const formatDeadline = (date?: string | null) => {
  if (!date) return null;

  const deadline = new Date(date);
  if (Number.isNaN(deadline.getTime())) return null;

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const due = new Date(deadline);
  due.setHours(0, 0, 0, 0);

  const overdue = due < today;

  return {
    label: new Intl.DateTimeFormat("en-GB", {
      day: "numeric",
      month: "short",
    }).format(deadline),
    overdue,
  };
};

export const ActionRequired = () => {
  const [tasks, setTasks] = useState<ActionTask[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [refreshing, setRefreshing] = useState(false);

  const fetchActions = async (silent = false) => {
    try {
      if (silent) setRefreshing(true);
      else setLoading(true);

      setError("");

      const response = await fetch("/api/tasks/action-required", {
        method: "GET",
        credentials: "include",
        cache: "no-store",
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data?.error || "Unable to load required actions."
        );
      }

      setTasks(Array.isArray(data.tasks) ? data.tasks : []);
    } catch (err) {
      console.error("FETCH ACTION REQUIRED ERROR:", err);

      setError(
        err instanceof Error
          ? err.message
          : "Unable to load required actions."
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    const controller = new AbortController();

    const load = async () => {
      try {
        const response = await fetch("/api/tasks/action-required", {
          credentials: "include",
          cache: "no-store",
          signal: controller.signal,
        });

        const data = await response.json();

        if (!response.ok) {
          throw new Error(
            data?.error || "Unable to load required actions."
          );
        }

        if (!controller.signal.aborted) {
          setTasks(Array.isArray(data.tasks) ? data.tasks : []);
        }
      } catch (err) {
        if (
          err instanceof Error &&
          err.name === "AbortError"
        ) return;

        if (!controller.signal.aborted) {
          setError(
            err instanceof Error
              ? err.message
              : "Unable to load required actions."
          );
        }
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    };

    void load();

    return () => controller.abort();
  }, []);

  return (
    <section className="overflow-hidden rounded-xl border border-[#EAE9E5] bg-white">
      <div className="flex items-center justify-between border-b border-[#F0EFEC] px-5 py-4">
        <div>
          <div className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#F0F5F2] text-[#568F83]">
              <ClipboardCheck size={16} strokeWidth={1.7} />
            </div>

            <h2 className="text-[13px] font-semibold tracking-[-0.02em] text-[#202B3D]">
              Action required
            </h2>
          </div>

          <p className="mt-2 pl-10 text-[10px] text-[#9299A2]">
            {loading
              ? "Checking your outstanding tasks..."
              : error
                ? "Unable to retrieve your tasks"
                : tasks.length === 0
                  ? "You're all caught up"
                  : `${tasks.length} outstanding ${tasks.length === 1 ? "item" : "items"} need your attention`}
          </p>
        </div>

        {!loading && !error && tasks.length > 0 && (
          <span className="flex h-7 min-w-7 items-center justify-center rounded-lg bg-[#F8F2E9] px-2 text-[11px] font-semibold text-[#A47736]">
            {tasks.length}
          </span>
        )}
      </div>

      {loading && (
        <div className="divide-y divide-[#F3F2EF]">
          {[1, 2, 3].map((item) => (
            <div key={item} className="flex items-center gap-3 px-5 py-4">
              <div className="h-9 w-9 animate-pulse rounded-xl bg-[#F2F2EF]" />

              <div className="flex-1">
                <div className="h-2.5 w-3/5 animate-pulse rounded bg-[#F0EFEC]" />
                <div className="mt-2 h-2 w-2/5 animate-pulse rounded bg-[#F5F4F1]" />
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Error */}
      {!loading && error && (
        <div className="flex flex-col items-center justify-center px-5 py-9 text-center">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#F9EEEE] text-[#AC6262]">
            <AlertCircle size={18} />
          </div>

          <p className="mt-3 text-xs font-medium text-[#394557]">
            Couldn't load your tasks
          </p>

          <p className="mt-1 max-w-xs text-[10px] leading-5 text-[#9299A2]">
            {error}
          </p>

          <button
            type="button"
            onClick={() => void fetchActions()}
            className="mt-4 inline-flex items-center gap-2 rounded-lg border border-[#EAE9E5] px-3 py-2 text-[10px] font-medium text-[#394557] transition hover:bg-[#F8F7F4]"
          >
            <RefreshCw size={12} />
            Try again
          </button>
        </div>
      )}

      {!loading && !error && tasks.length === 0 && (
        <div className="flex flex-col items-center justify-center px-5 py-10 text-center">
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#EDF5F1] text-[#568F83]">
            <CheckCircle2 size={21} strokeWidth={1.6} />
          </div>

          <p className="mt-3 text-[12px] font-semibold text-[#28364A]">
            You're all caught up
          </p>

          <p className="mt-1 text-[10px] leading-5 text-[#9299A2]">
            Nothing currently requires your attention.
          </p>
        </div>
      )}

      {!loading && !error && tasks.length > 0 && (
        <div className="divide-y divide-[#F1F0ED]">
          {tasks.map((task, index) => {
            const deadline = formatDeadline(task.dueDate);

            return (
              <motion.div
                key={task._id}
                initial={{ opacity: 0, y: 5 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.2, delay: index * 0.04 }}
              >
                <Link
                  href={`/client/tasks`}
                  className="group flex items-center gap-3 px-5 py-4 transition-colors hover:bg-[#FAFBF9]"
                >
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#F0F5F2] text-[#568F83] transition-colors group-hover:bg-[#E5F0EB]">
                    <FileTaskIcon />
                  </div>

                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="truncate text-[11px] font-semibold text-[#28364A]">
                        {task.title}
                      </p>

                      <span
                        className={`rounded-md px-1.5 py-0.5 text-[8px] font-medium ${priorityStyles[task.priority]}`}
                      >
                        {task.priority}
                      </span>
                    </div>

                    <div className="mt-1.5 flex min-w-0 items-center gap-1.5 text-[10px] text-[#9299A2]">
                      <FolderKanban size={11} strokeWidth={1.6} />
                      <span className="truncate">
                        {task.project?.title ?? "Project"}
                      </span>
                    </div>
                  </div>

                  <div className="flex shrink-0 flex-col items-end gap-1">
                    {deadline && (
                      <span
                        className={`inline-flex items-center gap-1 text-[9px] font-medium ${
                          deadline.overdue
                            ? "text-[#AC6262]"
                            : "text-[#89919D]"
                        }`}
                      >
                        {deadline.overdue ? (
                          <CircleAlert size={11} />
                        ) : (
                          <CalendarDays size={11} />
                        )}
                        {deadline.overdue ? "Overdue" : deadline.label}
                      </span>
                    )}

                    <ArrowUpRight
                      size={13}
                      className="text-[#B1B8B5] transition-all group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-[#568F83]"
                    />
                  </div>
                </Link>
              </motion.div>
            );
          })}
        </div>
      )}

      {!loading && tasks.length > 0 && (
        <div className="border-t border-[#F0EFEC] px-5 py-3">
          <Link
            href="/client/tasks"
            className="inline-flex items-center gap-1.5 text-[10px] font-semibold text-[#568F83] transition hover:text-[#3F7569]"
          >
            View all tasks
            <ArrowUpRight size={12} />
          </Link>
        </div>
      )}
    </section>
  );
};

const FileTaskIcon = () => (
  <ClipboardCheck size={17} strokeWidth={1.6} />
);
