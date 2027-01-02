"use client";
import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import Link from "next/link";
import {
  Activity,
  ArrowRight,
  ArrowUpRight,
  BriefcaseBusiness,
  CalendarDays,
  CheckCircle2,
  CheckSquare,
  CircleAlert,
  Clock3,
  FolderKanban,
  MessageSquare,
  Users,
} from "lucide-react";
import DashboardStatCard from "./StatsCard";
import ProjectsRequiringAttention from "./RequiringAttention";
import AdminRecentActivity from "./RecentActivity";

interface DashboardStats {
  clients: number;
  activeProjects: number;
  pendingTasks: number;
  unreadMessages: number;
}

type ApiRecord = Record<string, unknown>;

interface ApiResponse {
  success?: boolean;
  error?: string;
  clients?: ApiRecord[];
  users?: ApiRecord[];
  projects?: ApiRecord[];
  tasks?: ApiRecord[];
  messages?: ApiRecord[];
  unreadCount?: number;
  count?: number;
  total?: number;
  pagination?: {
    total?: number;
  };
  data?: unknown;
}

interface CurrentUser {
  fname?: string;
  lname?: string;
}

interface AuthResponse {
  user?: CurrentUser;
  fname?: string;
}

const initialStats: DashboardStats = {
  clients: 0,
  activeProjects: 0,
  pendingTasks: 0,
  unreadMessages: 0,
};

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.065,
    },
  },
};

const itemVariants = {
  hidden: {
    opacity: 0,
    y: 12,
  },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.35,
      ease: "easeOut" as const,
    },
  },
};

function getGreeting(date = new Date()) {
  const hour = date.getHours();

  if (hour >= 5 && hour < 12) return "Good morning";
  if (hour >= 12 && hour < 17) return "Good afternoon";
  if (hour >= 17 && hour < 21) return "Good evening";

  return "Good night";
}

function getFormattedDate(date = new Date()) {
  return new Intl.DateTimeFormat("en-GB", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(date);
}

function asRecord(value: unknown): ApiRecord | null {
  return value !== null && typeof value === "object"
    ? (value as ApiRecord)
    : null;
}

function readArray(
  result: ApiResponse | null,
  keys: string[]
): ApiRecord[] {
  if (!result) return [];

  for (const key of keys as (keyof ApiResponse)[]) {
    const value = result[key];

    if (Array.isArray(value)) {
      return value.filter(
        (item): item is ApiRecord => asRecord(item) !== null
      );
    }
  }

  const nested = asRecord(result.data);

  if (nested) {
    for (const key of keys) {
      const value = nested[key];

      if (Array.isArray(value)) {
        return value.filter(
          (item): item is ApiRecord => asRecord(item) !== null
        );
      }
    }
  }

  if (Array.isArray(result.data)) {
    return result.data.filter(
      (item): item is ApiRecord => asRecord(item) !== null
    );
  }

  return [];
}

async function fetchDashboardEndpoint(
  url: string,
  signal: AbortSignal
): Promise<ApiResponse | null> {
  try {
    const response = await fetch(url, {
      credentials: "include",
      cache: "no-store",
      signal,
    });

    if (!response.ok) return null;

    return (await response.json()) as ApiResponse;
  } catch (error) {
    if (error instanceof Error && error.name === "AbortError") {
      throw error;
    }

    return null;
  }
}

function getClientCount(result: ApiResponse | null) {
  return readArray(result, ["users", "clients"]).filter(
    (user) => String(user.role ?? "").toLowerCase() === "user"
  ).length;
}

function getPendingTaskCount(result: ApiResponse | null) {
  if (!result) return 0;

  if (typeof result.count === "number") {
    return Math.max(0, result.count);
  }

  if (typeof result.total === "number") {
    return Math.max(0, result.total);
  }

  if (typeof result.pagination?.total === "number") {
    return Math.max(0, result.pagination.total);
  }

  const tasks = readArray(result, ["tasks"]);

  return tasks.filter((task) => {
    const status = String(task.status ?? "").toLowerCase();

    return !["completed", "cancelled", "canceled"].includes(status);
  }).length;
}

function getUnreadMessageCount(result: ApiResponse | null) {
  if (!result) return 0;

  if (typeof result.unreadCount === "number") {
    return Math.max(0, result.unreadCount);
  }

  return readArray(result, ["messages"]).filter(
    (message) => message.read === false
  ).length;
}

function SectionHeading({
  eyebrow,
  title,
  description,
  action,
}: {
  eyebrow: string;
  title: string;
  description?: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-4">
      <div className="min-w-0">
        <div className="mb-2 flex items-center gap-2">
          <span className="text-[10px] font-bold uppercase tracking-[0.17em] text-[#397B62]">
            {eyebrow}
          </span>
        </div>

        <h2 className="text-xl font-semibold tracking-[-0.045em] text-[#0F172A] sm:text-[22px]">
          {title}
        </h2>

        {description && (
          <p className="mt-1.5 max-w-xl text-xs leading-5 text-[#667085]">
            {description}
          </p>
        )}
      </div>

      {action}
    </div>
  );
}

function OverviewSkeleton() {
  return (
    <div className="h-7 w-10 animate-pulse rounded-md bg-white/10" />
  );
}

export default function AdminDashboard() {
  const [stats, setStats] = useState<DashboardStats>(initialStats);
  const [loading, setLoading] = useState(true);
  const [partialFailure, setPartialFailure] = useState(false);

  const [firstName, setFirstName] = useState("");
  const [greeting, setGreeting] = useState("Hello");
  const [currentDate, setCurrentDate] = useState("");

  useEffect(() => {
    let mounted = true;

    const updateDateAndGreeting = () => {
      const now = new Date();

      setGreeting(getGreeting(now));
      setCurrentDate(getFormattedDate(now));
    };

    async function loadCurrentUser() {
      try {
        const response = await fetch("/api/auth/me", {
          credentials: "include",
          cache: "no-store",
        });

        if (!response.ok) return;

        const result = (await response.json()) as AuthResponse;

        if (!mounted) return;

        setFirstName((result.user?.fname ?? result.fname ?? "").trim());
      } catch {
        // Keep the generic greeting if profile information is unavailable.
      }
    }

    updateDateAndGreeting();
    void loadCurrentUser();

    const interval = window.setInterval(
      updateDateAndGreeting,
      60_000
    );

    return () => {
      mounted = false;
      window.clearInterval(interval);
    };
  }, []);

  useEffect(() => {
    const controller = new AbortController();

    async function loadDashboard() {
      setLoading(true);

      const results = await Promise.all([
        fetchDashboardEndpoint(
          "/api/users?role=user",
          controller.signal
        ),
        fetchDashboardEndpoint(
          "/api/projects",
          controller.signal
        ),
        fetchDashboardEndpoint(
          "/api/tasks/action-required",
          controller.signal
        ),
        fetchDashboardEndpoint(
          "/api/messages?limit=100",
          controller.signal
        ),
      ]);

      if (controller.signal.aborted) return;

      const [
        clientsResult,
        projectsResult,
        tasksResult,
        messagesResult,
      ] = results;

      const projects = readArray(projectsResult, ["projects"]);

      const activeProjects = projects.filter((project) => {
        const status = String(project.status ?? "").toLowerCase();

        return !["completed", "cancelled", "canceled"].includes(status);
      }).length;

      setStats({
        clients: getClientCount(clientsResult),
        activeProjects,
        pendingTasks: getPendingTaskCount(tasksResult),
        unreadMessages: getUnreadMessageCount(messagesResult),
      });

      setPartialFailure(results.some((result) => result === null));
      setLoading(false);
    }

    void loadDashboard();

    return () => controller.abort();
  }, []);

  const attentionCount =
    stats.pendingTasks + stats.unreadMessages;

  const hasAttention = attentionCount > 0;

  return (
    <motion.main
      variants={containerVariants}
      initial="hidden"
      animate="visible"
      className="mx-auto w-full max-w-[1800px] space-y-9 pb-10"
    >
      {/* -------------------------------------------------- */}
      {/* PAGE INTRODUCTION */}
      {/* -------------------------------------------------- */}

      <motion.section
        variants={itemVariants}
        className="relative"
      >
        <div className="flex flex-col justify-between gap-6 xl:flex-row xl:items-end">
          <div className="min-w-0">
            <h1 className="text-[30px] font-semibold leading-[1.15] tracking-[-0.055em] text-[#0F172A] sm:text-[38px]">
              {greeting}
              {firstName ? `, ${firstName}` : ""}.
            </h1>

            <p className="mt-3 max-w-xl text-sm leading-6 text-[#667085]">
              Here&apos;s what&apos;s happening across your workspace.
              Keep an eye on your projects, clients, and priorities.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-3 rounded-xl border border-[#E9E6E0] bg-white px-4 py-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#F4F2EE] text-[#667085]">
                <CalendarDays size={16} />
              </div>

              <div>
                <p className="text-[9px] font-semibold uppercase tracking-[0.12em] text-[#98A2B3]">
                  Today
                </p>

                <p className="mt-1 text-xs font-semibold text-[#0F172A]">
                  {currentDate || "Loading date..."}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3 rounded-xl border border-[#E9E6E0] bg-white px-4 py-3">
              <span
                className={`h-2 w-2 rounded-full ${
                  loading
                    ? "animate-pulse bg-[#A77B32]"
                    : partialFailure
                      ? "bg-[#A77B32]"
                      : "bg-[#5FB3A2]"
                }`}
              />

              <div>
                <p className="text-[9px] font-semibold uppercase tracking-[0.12em] text-[#98A2B3]">
                  Workspace
                </p>

                <p className="mt-1 text-xs font-semibold text-[#0F172A]">
                  {loading
                    ? "Updating"
                    : partialFailure
                      ? "Partially available"
                      : "Overview ready"}
                </p>
              </div>
            </div>
          </div>
        </div>
      </motion.section>

      {/* -------------------------------------------------- */}
      {/* FEATURED OVERVIEW */}
      {/* -------------------------------------------------- */}

      <motion.section
        variants={itemVariants}
        className="relative isolate overflow-hidden rounded-[22px] bg-[#0F172A]"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 -z-10 overflow-hidden"
        >
          <div className="absolute -right-20 -top-32 h-[340px] w-[340px] rounded-full bg-[#5FB3A2]/15 blur-[85px]" />

          <div className="absolute bottom-[-130px] left-[28%] h-[250px] w-[250px] rounded-full bg-[#5FB3A2]/10 blur-[80px]" />

          <div className="absolute inset-y-0 right-0 hidden w-[38%] border-l border-white/[0.06] lg:block" />

          <div className="absolute bottom-0 left-0 h-px w-full bg-gradient-to-r from-transparent via-[#5FB3A2]/60 to-transparent" />
        </div>

        <div className="grid lg:grid-cols-[1fr_0.62fr]">
          <div className="relative flex flex-col justify-between gap-8 p-6 sm:p-8 lg:p-9">
            <div>
              <div className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.06] px-3 py-1.5">
                <Activity size={12} className="text-[#82CCBB]" />

                <span className="text-[9px] font-bold uppercase tracking-[0.15em] text-white/65">
                  Your workspace at a glance
                </span>
              </div>

              <h2 className="mt-6 max-w-lg text-[25px] font-semibold leading-[1.2] tracking-[-0.045em] text-white sm:text-[30px]">
                Good work starts with a clear picture.
              </h2>

              <p className="mt-3 max-w-lg text-xs leading-6 text-[#AAB4C5] sm:text-sm">
                Monitor what&apos;s moving, identify what needs
                attention, and keep your team&apos;s work progressing.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <Link
                href="/admin/projects"
                className="group inline-flex items-center gap-2 rounded-xl bg-[#5FB3A2] px-4 py-3 text-xs font-semibold text-[#0F172A] transition-all hover:bg-[#82CCBB]"
              >
                Explore projects

                <ArrowUpRight
                  size={15}
                  className="transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                />
              </Link>

              <Link
                href="/admin/tasks"
                className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-white/[0.05] px-4 py-3 text-xs font-semibold text-white transition-colors hover:bg-white/10"
              >
                View tasks

                <ArrowRight size={14} />
              </Link>
            </div>
          </div>

          {/* Right-side attention panel */}
          <div className="relative flex flex-col justify-between border-t border-white/[0.08] p-6 sm:p-8 lg:border-l lg:border-t-0 lg:p-9">
            <div className="flex items-center justify-between gap-3">
              <span className="text-[10px] font-semibold uppercase tracking-[0.15em] text-white/45">
                Action overview
              </span>

              <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-white/10 bg-white/[0.05] text-[#82CCBB]">
                <CircleAlert size={17} />
              </div>
            </div>

            <div className="mt-7">
              <p className="text-[48px] font-semibold leading-none tracking-[-0.07em] text-white tabular-nums">
                {loading ? (
                  <OverviewSkeleton />
                ) : (
                  attentionCount.toLocaleString("en-GB")
                )}
              </p>

              <p className="mt-3 text-sm font-medium text-white/80">
                Items requiring attention
              </p>

              <p className="mt-1.5 text-xs leading-5 text-white/45">
                Pending tasks and unread messages.
              </p>
            </div>

            <div className="mt-8 grid grid-cols-2 gap-3">
              <div className="rounded-xl border border-white/[0.08] bg-white/[0.045] p-3.5">
                <div className="flex items-center gap-2 text-[#82CCBB]">
                  <CheckSquare size={14} />

                  <span className="text-[9px] font-semibold uppercase tracking-wider text-white/50">
                    Tasks
                  </span>
                </div>

                <p className="mt-3 text-xl font-semibold tracking-tight text-white tabular-nums">
                  {loading ? "—" : stats.pendingTasks}
                </p>
              </div>

              <div className="rounded-xl border border-white/[0.08] bg-white/[0.045] p-3.5">
                <div className="flex items-center gap-2 text-[#82CCBB]">
                  <MessageSquare size={14} />

                  <span className="text-[9px] font-semibold uppercase tracking-wider text-white/50">
                    Messages
                  </span>
                </div>

                <p className="mt-3 text-xl font-semibold tracking-tight text-white tabular-nums">
                  {loading ? "—" : stats.unreadMessages}
                </p>
              </div>
            </div>
          </div>
        </div>
      </motion.section>
      
      <motion.section
        variants={itemVariants}
        className="space-y-5"
      >
        <SectionHeading
          eyebrow="Workspace performance"
          title="The numbers that matter."
          description="An overview of your current clients, projects, and outstanding work."
          action={
            <span className="hidden items-center gap-2 rounded-lg border border-[#E9E6E0] bg-white px-3 py-2 text-[10px] font-semibold text-[#667085] sm:inline-flex">
              <Activity size={13} className="text-[#5FB3A2]" />
              Live workspace figures
            </span>
          }
        />

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <DashboardStatCard
            label="Total Clients"
            value={stats.clients}
            description="Registered client accounts"
            icon={Users}
            loading={loading}
            href="/admin/client"
          />

          <DashboardStatCard
            label="Active Projects"
            value={stats.activeProjects}
            description="Projects not yet completed"
            icon={BriefcaseBusiness}
            loading={loading}
            href="/admin/projects"
          />

          <DashboardStatCard
            label="Pending Tasks"
            value={stats.pendingTasks}
            description="Tasks requiring action"
            icon={CheckSquare}
            loading={loading}
            href="/admin/tasks"
          />

          <DashboardStatCard
            label="Unread Messages"
            value={stats.unreadMessages}
            description="Messages awaiting a response"
            icon={MessageSquare}
            loading={loading}
            href="/admin/messages"
          />
        </div>
      </motion.section>

      {/* -------------------------------------------------- */}
      {/* DATA AVAILABILITY */}
      {/* -------------------------------------------------- */}

      {partialFailure && (
        <motion.div
          variants={itemVariants}
          role="status"
          className="flex items-start gap-3 rounded-xl border border-[#E9DEC7] bg-[#F8F2E7] px-4 py-3.5"
        >
          <CircleAlert
            size={17}
            className="mt-0.5 shrink-0 text-[#A77B32]"
          />

          <div>
            <p className="text-xs font-semibold text-[#755823]">
              Some dashboard information is unavailable
            </p>

            <p className="mt-1 text-xs leading-5 text-[#8B713E]">
              The available information is still displayed, but
              some figures may be incomplete.
            </p>
          </div>
        </motion.div>
      )}

      {/* -------------------------------------------------- */}
      {/* OPERATIONS */}
      {/* -------------------------------------------------- */}

      <motion.section
        variants={itemVariants}
        className="space-y-5"
      >
        <div className="flex flex-wrap items-end justify-between gap-4">
          <SectionHeading
            eyebrow="Operations"
            title="Keep things moving."
            description="A closer look at ongoing work and the latest workspace updates."
          />

          <div
            className={`inline-flex items-center gap-2 rounded-lg border px-3 py-2 ${
              hasAttention
                ? "border-[#E9DEC7] bg-[#F8F2E7] text-[#A77B32]"
                : "border-[#D6E7DC] bg-[#EDF5F0] text-[#397B62]"
            }`}
          >
            {hasAttention ? (
              <Clock3 size={13} />
            ) : (
              <CheckCircle2 size={13} />
            )}

            <span className="text-[10px] font-semibold">
              {loading
                ? "Checking priorities"
                : hasAttention
                  ? `${attentionCount} outstanding items`
                  : "All caught up"}
            </span>
          </div>
        </div>

        <div className="grid min-w-0 grid-cols-1 items-start gap-5 2xl:grid-cols-[minmax(0,1.55fr)_minmax(320px,0.85fr)]">
          <div className="min-w-0">
            <ProjectsRequiringAttention />
          </div>

          <div className="min-w-0">
            <AdminRecentActivity />
          </div>
        </div>
      </motion.section>

      {/* -------------------------------------------------- */}
      {/* BOTTOM NAVIGATION */}
      {/* -------------------------------------------------- */}

      <motion.section
        variants={itemVariants}
        className="grid grid-cols-1 gap-3 border-t border-[#E9E6E0] pt-6 sm:grid-cols-3"
      >
        <Link
          href="/admin/projects"
          className="group flex items-center justify-between gap-3 rounded-xl border border-[#E9E6E0] bg-white p-4 transition-all hover:-translate-y-0.5 hover:border-[#C9DED7] hover:shadow-[0_5px_20px_rgba(15,23,42,0.045)]"
        >
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#EAF4F1] text-[#397B62]">
              <FolderKanban size={17} />
            </div>

            <div>
              <p className="text-xs font-semibold text-[#0F172A]">
                Project management
              </p>

              <p className="mt-1 text-[10px] text-[#98A2B3]">
                Manage your projects
              </p>
            </div>
          </div>

          <ArrowUpRight
            size={16}
            className="text-[#98A2B3] transition-colors group-hover:text-[#397B62]"
          />
        </Link>

        <Link
          href="/admin/tasks"
          className="group flex items-center justify-between gap-3 rounded-xl border border-[#E9E6E0] bg-white p-4 transition-all hover:-translate-y-0.5 hover:border-[#C9DED7] hover:shadow-[0_5px_20px_rgba(15,23,42,0.045)]"
        >
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#EEF3F6] text-[#587F9B]">
              <CheckSquare size={17} />
            </div>

            <div>
              <p className="text-xs font-semibold text-[#0F172A]">
                Task management
              </p>

              <p className="mt-1 text-[10px] text-[#98A2B3]">
                Review outstanding tasks
              </p>
            </div>
          </div>

          <ArrowUpRight
            size={16}
            className="text-[#98A2B3] transition-colors group-hover:text-[#397B62]"
          />
        </Link>

        <Link
          href="/admin/messages"
          className="group flex items-center justify-between gap-3 rounded-xl border border-[#E9E6E0] bg-white p-4 transition-all hover:-translate-y-0.5 hover:border-[#C9DED7] hover:shadow-[0_5px_20px_rgba(15,23,42,0.045)]"
        >
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#F4F2EE] text-[#667085]">
              <MessageSquare size={17} />
            </div>

            <div>
              <p className="text-xs font-semibold text-[#0F172A]">
                Messages
              </p>

              <p className="mt-1 text-[10px] text-[#98A2B3]">
                Review client conversations
              </p>
            </div>
          </div>

          <ArrowUpRight
            size={16}
            className="text-[#98A2B3] transition-colors group-hover:text-[#397B62]"
          />
        </Link>
      </motion.section>
    </motion.main>
  );
}
