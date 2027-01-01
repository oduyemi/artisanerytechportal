"use client";
import {
  AlertCircle,
  ArrowUpRight,
  Check,
  CheckCircle2,
  ClipboardList,
  Clock3,
  FolderKanban,
  ListTodo,
  LoaderCircle,
  RefreshCw,
  Sparkles,
} from "lucide-react";
import { useCallback, useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import { TaskFilters, type TaskFilter } from "./Filters";import { TaskList } from "./List";
import { CreateTask } from "./CreateTask";

export type TaskStatus =
  | "Pending"
  | "In Progress"
  | "Completed"
  | "On Hold"
  | "Cancelled";

export interface ClientTask {
  id: string;
  title: string;
  description?: string;
  projectId: string;
  projectName: string;
  projectType: string;
  dueDate?: string;
  status: TaskStatus;
  createdAt?: string;
  completedAt?: string;
}

interface ApiTask {
  _id: string;
  title: string;
  description?: string;
  project?: {
    _id: string;
    title: string;
    type?: string;
  } | null;
  dueDate?: string | null;
  status: TaskStatus;
  createdAt?: string;
  completedAt?: string | null;
}

interface TasksApiResponse {
  success?: boolean;
  tasks?: ApiTask[];
  data?: ApiTask[];
  error?: string;
}

const normalizeTask = (task: ApiTask): ClientTask => ({
  id: task._id,
  title: task.title,
  description: task.description,
  projectId: task.project?._id || "",
  projectName: task.project?.title || "General task",
  projectType: task.project?.type || "Project",
  dueDate: task.dueDate || undefined,
  status: task.status,
  createdAt: task.createdAt,
  completedAt: task.completedAt || undefined,
});

function TaskSkeleton() {
  return (
    <div
      aria-label="Loading tasks"
      aria-busy="true"
      className="divide-y divide-[#F0EDE8]"
    >
      {Array.from({ length: 4 }).map((_, index) => (
        <div
          key={index}
          className="flex animate-pulse items-start gap-4 px-5 py-5 sm:px-6"
        >
          <div className="h-10 w-10 shrink-0 rounded-xl bg-[#F4F2EE]" />

          <div className="min-w-0 flex-1 space-y-3 pt-1">
            <div className="h-3.5 w-2/5 rounded-full bg-[#E9E6E0]" />
            <div className="h-3 w-3/5 rounded-full bg-[#F0EDE8]" />
            <div className="flex gap-3">
              <div className="h-3 w-24 rounded-full bg-[#F0EDE8]" />
              <div className="h-3 w-28 rounded-full bg-[#F0EDE8]" />
            </div>
          </div>

          <div className="h-6 w-20 shrink-0 rounded-full bg-[#F0EDE8]" />
        </div>
      ))}
    </div>
  );
}

function SummaryCard({
  icon: Icon,
  label,
  value,
  detail,
  iconClass,
  accent,
}: {
  icon: typeof ClipboardList;
  label: string;
  value: number;
  detail: string;
  iconClass: string;
  accent: string;
}) {
  return (
    <div className="group relative overflow-hidden rounded-[16px] border border-[#E9E6E0] bg-white p-5 shadow-[0_2px_8px_rgba(15,23,42,0.025)] transition duration-200 hover:-translate-y-0.5 hover:border-[#D7E8E2] hover:shadow-[0_8px_22px_rgba(15,23,42,0.055)] sm:p-6">
      <div
        className={`absolute inset-x-0 top-0 h-[2px] ${accent} opacity-70 transition group-hover:opacity-100`}
      />

      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-xs font-semibold text-[#667085]">
            {label}
          </p>

          <p className="mt-3 text-[28px] font-semibold tracking-[-0.045em] text-[#0F172A] sm:text-[30px]">
            {value.toLocaleString()}
          </p>
        </div>

        <div
          className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl ${iconClass}`}
        >
          <Icon className="h-5 w-5" strokeWidth={1.7} />
        </div>
      </div>

      <p className="mt-3 text-xs leading-5 text-[#98A2B3]">
        {detail}
      </p>
    </div>
  );
}

function FeedbackBanner({
  type,
  message,
  onDismiss,
}: {
  type: "error" | "success";
  message: string;
  onDismiss: () => void;
}) {
  const isError = type === "error";

  return (
    <div
      role={isError ? "alert" : "status"}
      className={`mt-5 flex items-start gap-3 rounded-2xl border px-4 py-3.5 text-sm ${
        isError
          ? "border-[#F0D7D5] bg-[#F8EEEE] text-[#A34E4B]"
          : "border-[#D8E9DF] bg-[#EDF5F0] text-[#397B62]"
      }`}
    >
      {isError ? (
        <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
      ) : (
        <Check className="mt-0.5 h-4 w-4 shrink-0" />
      )}

      <p className="min-w-0 flex-1 leading-5">{message}</p>

      <button
        type="button"
        onClick={onDismiss}
        aria-label="Dismiss message"
        className="shrink-0 opacity-70 transition hover:opacity-100"
      >
        <span className="sr-only">Dismiss</span>
        ×
      </button>
    </div>
  );
}

function TaskError({
  message,
  onRetry,
  retrying,
}: {
  message: string;
  onRetry: () => void;
  retrying: boolean;
}) {
  return (
    <div className="mx-4 my-6 rounded-[18px] border border-[#F0D7D5] bg-[#F8EEEE]/70 p-6 sm:mx-6 sm:p-8">
      <div className="mx-auto flex max-w-md flex-col items-center text-center">
        <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white text-[#B65B58] shadow-sm">
          <AlertCircle size={23} strokeWidth={1.7} />
        </div>

        <h3 className="mt-5 text-base font-semibold text-[#0F172A]">
          We couldn&apos;t load your tasks
        </h3>

        <p className="mt-2 text-sm leading-6 text-[#667085]">
          {message}
        </p>

        <button
          type="button"
          disabled={retrying}
          onClick={onRetry}
          className="mt-5 inline-flex h-10 items-center justify-center gap-2 rounded-xl bg-[#0F172A] px-4 text-xs font-bold text-white shadow-sm transition hover:bg-[#1B2944] disabled:cursor-not-allowed disabled:opacity-60"
        >
          {retrying ? (
            <LoaderCircle size={14} className="animate-spin" />
          ) : (
            <RefreshCw size={14} />
          )}
          {retrying ? "Retrying..." : "Try again"}
        </button>
      </div>
    </div>
  );
}

function EmptyTasks({
  onCreate,
}: {
  onCreate: () => void;
}) {
  return (
    <div className="flex min-h-[320px] flex-col items-center justify-center px-6 py-14 text-center">
      <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#EAF4F1] text-[#397B62]">
        <ClipboardList size={25} strokeWidth={1.7} />
      </div>

      <h3 className="mt-5 text-lg font-semibold tracking-[-0.025em] text-[#0F172A]">
        Your task list is clear
      </h3>

      <p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-[#667085]">
        Tasks assigned to you will appear here. Create a task to
        start organising your workspace and keeping things moving.
      </p>

      <div className="mt-6">
        <button
          type="button"
          onClick={onCreate}
          className="inline-flex h-10 items-center justify-center gap-2 rounded-xl bg-[#5FB3A2] px-4 text-xs font-bold text-[#0F172A] shadow-sm transition hover:bg-[#4C9F8E]"
        >
          <ListTodo size={15} />
          Create your first task
        </button>
      </div>
    </div>
  );
}

function EmptyFilter({
  filter,
  onReset,
}: {
  filter: TaskFilter;
  onReset: () => void;
}) {
  return (
    <div className="flex min-h-[280px] flex-col items-center justify-center px-6 py-12 text-center">
      <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#EAF4F1] text-[#397B62]">
        <CheckCircle2 size={25} strokeWidth={1.7} />
      </div>

      <h3 className="mt-5 text-base font-semibold text-[#0F172A]">
        No {filter} tasks
      </h3>

      <p className="mt-2 max-w-xs text-sm leading-6 text-[#667085]">
        There are no tasks matching this view. Try another
        category to see more of your work.
      </p>

      <button
        type="button"
        onClick={onReset}
        className="mt-5 inline-flex h-10 items-center gap-2 rounded-xl border border-[#E9E6E0] bg-white px-4 text-xs font-semibold text-[#475467] transition hover:border-[#B8D8D0] hover:bg-[#EAF4F1] hover:text-[#0F172A]"
      >
        View all tasks
        <ArrowUpRight size={14} />
      </button>
    </div>
  );
}

export const TasksDashboard = () => {
  const [activeFilter, setActiveFilter] = useState<TaskFilter>("all");
  const [tasks, setTasks] = useState<ClientTask[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");
  const [updatingTaskId, setUpdatingTaskId] = useState<string | null>(null);
  const [statusFeedback, setStatusFeedback] = useState<{type: "error" | "success"; message: string} | null>(null);

  const fetchTasks = useCallback(async () => {
    const isInitialLoad = tasks.length === 0;

    if (isInitialLoad) {
      setLoading(true);
    } else {
      setRefreshing(true);
    }

    setError("");

    try {
      const response = await fetch("/api/tasks?limit=100", {
        method: "GET",
        credentials: "include",
        cache: "no-store",
      });

      const data = (await response.json()) as TasksApiResponse;

      if (!response.ok || data.success === false) {
        throw new Error(data.error || "Unable to load tasks.");
      }

      const apiTasks = data.tasks ?? data.data ?? [];

      setTasks(
        apiTasks
          .filter(
            (task): task is ApiTask =>
              Boolean(task && task._id && task.title)
          )
          .map(normalizeTask)
      );
    } catch (err) {
      console.error("FETCH TASKS ERROR:", err);

      setError(
        err instanceof Error ? err.message : "Unable to load tasks."
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [tasks.length]);

  useEffect(() => {
    void fetchTasks();
  }, [fetchTasks]);

  const pendingCount = useMemo(
    () => tasks.filter((task) => task.status === "Pending").length,
    [tasks]
  );
  
  const completedCount = useMemo(
    () => tasks.filter((task) => task.status === "Completed").length,
    [tasks]
  );

  const filteredTasks = useMemo(() => {
    if (activeFilter === "all") {
      return tasks;
    }
  
    return tasks.filter((task) => task.status === activeFilter);
  }, [activeFilter, tasks]);

  const completionRate =
    tasks.length > 0
      ? Math.round((completedCount / tasks.length) * 100)
      : 0;

      const updateTaskStatus = useCallback(
        async (taskId: string, status: TaskStatus) => {
          const currentTask = tasks.find((task) => task.id === taskId);
      
          if (!currentTask || currentTask.status === status || updatingTaskId) {
            return;
          }
      
          const previousStatus = currentTask.status;
      
          setUpdatingTaskId(taskId);
          setStatusFeedback(null);
      
          try {
            const response = await fetch(`/api/tasks/${taskId}/status`, {
              method: "PATCH",
              credentials: "include",
              headers: {
                "Content-Type": "application/json",
              },
              body: JSON.stringify({ status }),
            });
      
            const data = await response.json();
      
            if (!response.ok || data.success === false) {
              throw new Error(
                data.error || data.message || "Unable to update task status."
              );
            }
      
            const updatedStatus: TaskStatus =
              data.task?.status || data.data?.status || status;
      
            setTasks((previousTasks) =>
              previousTasks.map((task) =>
                task.id === taskId
                  ? {
                      ...task,
                      status: updatedStatus,
                      completedAt:
                        updatedStatus === "Completed"
                          ? data.task?.completedAt ||
                            data.data?.completedAt ||
                            task.completedAt ||
                            new Date().toISOString()
                          : undefined,
                    }
                  : task
              )
            );
      
            setStatusFeedback({
              type: "success",
              message: `Task status updated to ${updatedStatus}.`,
            });
          } catch (err) {
            console.error("UPDATE TASK STATUS ERROR:", err);
      
            setStatusFeedback({
              type: "error",
              message:
                err instanceof Error
                  ? err.message
                  : "Unable to update task status. Please try again.",
            });
      
            void previousStatus;
          } finally {
            setUpdatingTaskId(null);
          }
        },
        [tasks, updatingTaskId]
      );

  return (
    <section className="min-h-full w-full bg-[#F8F7F4] text-[#0F172A]">
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{
          duration: 0.4,
          ease: [0.22, 1, 0.36, 1],
        }}
        className="mx-auto w-full max-w-[1440px] px-4 pb-10 pt-6 sm:px-6 sm:pt-8 lg:px-9 lg:pt-10"
      >
        {/* Page hero */}
        <header className="relative isolate overflow-hidden rounded-[24px] bg-[#0F172A] px-5 py-7 text-white shadow-[0_12px_32px_rgba(15,23,42,0.09)] sm:px-8 sm:py-9 lg:px-10 lg:py-10">
          <div className="pointer-events-none absolute -right-16 -top-32 h-80 w-80 rounded-full border border-white/[0.07]" />
          <div className="pointer-events-none absolute -right-4 -top-20 h-56 w-56 rounded-full border border-white/[0.08]" />
          <div className="pointer-events-none absolute right-20 top-10 h-48 w-48 rounded-full bg-[#5FB3A2]/10 blur-[75px]" />

          <div className="relative z-10 flex flex-col gap-7 lg:flex-row lg:items-end lg:justify-between">
            <div className="min-w-0 max-w-2xl">
              <div className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.06] px-3 py-1.5 text-[11px] font-medium text-white/75">
                <FolderKanban className="h-3.5 w-3.5 text-[#76C6B3]" />
                Workspace
                <span className="text-white/35">›</span>
                <span className="text-white">Tasks</span>
              </div>

              <div className="mt-5 flex flex-wrap items-center gap-3">
                <h1 className="text-[30px] font-semibold tracking-[-0.045em] sm:text-[38px] lg:text-[42px]">
                  Your tasks<span className="text-[#76C6B3]">.</span>
                </h1>

                <span className="inline-flex h-7 items-center rounded-full border border-[#5FB3A2]/25 bg-[#5FB3A2]/10 px-3 text-xs font-semibold tabular-nums text-[#A9DED2]">
                  {tasks.length} {tasks.length === 1 ? "task" : "tasks"}
                </span>
              </div>

              <p className="mt-3 max-w-xl text-sm leading-6 text-white/60 sm:text-[15px]">
                Keep track of what needs to be done, see what
                you&apos;ve accomplished, and keep every project
                moving forward.
              </p>

              <div className="mt-5 flex flex-wrap items-center gap-2.5">
                <span className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-white/[0.06] px-3 py-2 text-xs text-white/75">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#D9B875]" />
                  <span className="text-white/45">Pending</span>
                  <span className="font-semibold text-white">
                    {pendingCount}
                  </span>
                </span>

                <span className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-white/[0.06] px-3 py-2 text-xs text-white/75">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#76C6B3]" />
                  <span className="text-white/45">Completed</span>
                  <span className="font-semibold text-white">
                    {completedCount}
                  </span>
                </span>
              </div>
            </div>

            <div className="flex shrink-0 flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={() => void fetchTasks()}
                disabled={loading || refreshing}
                className="inline-flex h-10 items-center justify-center gap-2 rounded-xl border border-white/15 bg-white/[0.07] px-4 text-xs font-semibold text-white/80 transition hover:border-white/25 hover:bg-white/[0.12] hover:text-white disabled:cursor-not-allowed disabled:opacity-50"
              >
                <RefreshCw
                  className={`h-3.5 w-3.5 ${
                    loading || refreshing ? "animate-spin" : ""
                  }`}
                />
                Refresh
              </button>

              <CreateTask onCreated={fetchTasks} />
            </div>
          </div>

          <div className="absolute inset-x-0 bottom-0 h-[3px] bg-gradient-to-r from-[#5FB3A2] via-[#76C6B3] to-transparent" />
        </header>

        {statusFeedback && (
          <FeedbackBanner
            type={statusFeedback.type}
            message={statusFeedback.message}
            onDismiss={() => setStatusFeedback(null)}
          />
        )}

        {/* Statistics */}
        <section className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-3 sm:gap-4">
          <SummaryCard
            icon={ClipboardList}
            label="Total tasks"
            value={tasks.length}
            detail="Tasks across your workspace"
            iconClass="bg-[#EAF4F1] text-[#397B62]"
            accent="bg-[#5FB3A2]"
          />

          <SummaryCard
            icon={Clock3}
            label="Pending tasks"
            value={pendingCount}
            detail={
              pendingCount > 0
                ? "Items awaiting completion"
                : "Nothing outstanding"
            }
            iconClass="bg-[#F8F2E7] text-[#A77B32]"
            accent="bg-[#D9B875]"
          />

          <SummaryCard
            icon={CheckCircle2}
            label="Completed tasks"
            value={completedCount}
            detail={`${completionRate}% of loaded tasks completed`}
            iconClass="bg-[#EDF5F0] text-[#397B62]"
            accent="bg-[#6DAB88]"
          />
        </section>

        {/* Progress overview */}
        {!loading && !error && tasks.length > 0 && (
          <section className="relative mt-6 overflow-hidden rounded-[18px] border border-[#E9E6E0] bg-white p-5 shadow-[0_3px_12px_rgba(15,23,42,0.025)] sm:p-6">
            <div className="pointer-events-none absolute -right-12 -top-20 h-48 w-48 rounded-full bg-[#EAF4F1] blur-3xl" />

            <div className="relative flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-start gap-3.5">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#EAF4F1] text-[#397B62]">
                  <Sparkles className="h-5 w-5" />
                </div>

                <div>
                  <p className="text-[10px] font-bold uppercase tracking-[0.13em] text-[#98A2B3]">
                    Workspace overview
                  </p>

                  <h2 className="mt-1 text-base font-semibold tracking-[-0.025em] text-[#0F172A]">
                    Overall progress
                  </h2>

                  <p className="mt-1 text-xs leading-5 text-[#667085]">
                    A snapshot of how your tasks are progressing.
                  </p>
                </div>
              </div>

              <div className="sm:text-right">
                <p className="text-[30px] font-semibold tracking-[-0.045em] text-[#0F172A]">
                  {completionRate}
                  <span className="ml-0.5 text-base font-medium text-[#98A2B3]">
                    %
                  </span>
                </p>

                <p className="mt-0.5 text-xs font-semibold text-[#568F83]">
                  Completion rate
                </p>
              </div>
            </div>

            <div
              className="relative mt-5 h-2.5 overflow-hidden rounded-full bg-[#F0EDE8]"
              role="progressbar"
              aria-label="Task completion"
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={completionRate}
            >
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${completionRate}%` }}
                transition={{ duration: 0.7, ease: "easeOut" }}
                className="h-full rounded-full bg-gradient-to-r from-[#5FB3A2] to-[#76C6B3]"
              />
            </div>

            <div className="relative mt-3 flex items-center justify-between gap-3 text-xs">
              <span className="font-medium text-[#397B62]">
                {completedCount} completed
              </span>

              <span className="font-medium text-[#A77B32]">
                {pendingCount} pending
              </span>
            </div>
          </section>
        )}

        {/* Main task workspace */}
        <section className="mt-8">
          <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <div className="flex items-center gap-2">
                <span className="h-1.5 w-1.5 rounded-full bg-[#5FB3A2]" />
                <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-[#667085]">
                  Workspace
                </p>
              </div>

              <h2 className="mt-2 text-xl font-semibold tracking-[-0.035em] text-[#0F172A] sm:text-[22px]">
                Your task list
              </h2>

              <p className="mt-1 text-sm text-[#667085]">
                Stay on top of your responsibilities and project milestones.
              </p>
            </div>

            {!loading && !error && (
              <span className="inline-flex w-fit items-center gap-2 rounded-full border border-[#DCEBE5] bg-[#EDF5F0] px-3 py-1.5 text-[11px] font-semibold text-[#397B62]">
                <span className="h-1.5 w-1.5 rounded-full bg-[#5FB3A2]" />
                {filteredTasks.length} shown
              </span>
            )}
          </div>

          <div className="overflow-hidden rounded-[16px] border border-[#E9E6E0] bg-white shadow-[0_2px_8px_rgba(15,23,42,0.025)]">
            {/* List header */}
            <div className="border-b border-[#F0EDE8] px-4 py-5 sm:px-6 sm:py-6">
              <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex min-w-0 items-center gap-3.5">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#EAF4F1] text-[#397B62]">
                    <FolderKanban className="h-5 w-5" strokeWidth={1.7} />
                  </div>

                  <div className="min-w-0">
                    <h3 className="text-sm font-semibold text-[#0F172A]">
                      All action items
                    </h3>

                    <p className="mt-1 text-xs text-[#98A2B3]">
                      {loading
                        ? "Retrieving your tasks..."
                        : `${filteredTasks.length} ${
                            filteredTasks.length === 1 ? "task" : "tasks"
                          } ${
                            activeFilter === "all"
                              ? "in your workspace"
                              : `matching the ${activeFilter} filter`
                          }`}
                    </p>
                  </div>
                </div>

                {!loading && !error && (
                  <span className="inline-flex w-fit items-center gap-2 rounded-full border border-[#E9E6E0] bg-[#F9F8F6] px-3 py-1.5 text-[11px] font-semibold text-[#667085]">
                    <ListTodo className="h-3.5 w-3.5 text-[#5FB3A2]" />
                    {tasks.length} loaded
                  </span>
                )}
              </div>

              <div className="mt-5">
                <TaskFilters
                  activeFilter={activeFilter}
                  onChange={setActiveFilter}
                />
              </div>
            </div>

            {/* Task content */}
            {loading ? (
              <TaskSkeleton />
            ) : error ? (
              <TaskError
                message={error}
                onRetry={() => void fetchTasks()}
                retrying={refreshing || loading}
              />
            ) : tasks.length === 0 ? (
              <EmptyTasks
                onCreate={() => {
                  // The CreateTask component in the hero remains the
                  // primary creation entry point.
                  const button = document.querySelector<HTMLButtonElement>(
                    "[data-create-task-trigger]"
                  );
                  button?.click();
                }}
              />
            ) : filteredTasks.length === 0 ? (
              <EmptyFilter
                filter={activeFilter}
                onReset={() => setActiveFilter("all")}
              />
            ) : (
              <TaskList
                tasks={filteredTasks}
                updatingTaskId={updatingTaskId}
                onStatusChange={updateTaskStatus}
              />
            )}

            {/* List footer */}
            {!loading && !error && tasks.length > 0 && (
              <div className="flex flex-col gap-2 border-t border-[#F0EDE8] bg-[#F9F8F6]/70 px-4 py-3.5 sm:flex-row sm:items-center sm:justify-between sm:px-6">
                <p className="text-[11px] text-[#98A2B3]">
                  Showing {filteredTasks.length} of {tasks.length} loaded tasks
                </p>

                {refreshing && (
                  <span className="inline-flex items-center gap-2 text-[11px] font-medium text-[#667085]">
                    <LoaderCircle className="h-3 w-3 animate-spin text-[#5FB3A2]" />
                    Updating tasks...
                  </span>
                )}
              </div>
            )}
          </div>
        </section>

        <p className="mt-5 text-center text-[11px] leading-5 text-[#98A2B3]">
          A clear view of your work, one task at a time.
        </p>
      </motion.div>
    </section>
  );
};
